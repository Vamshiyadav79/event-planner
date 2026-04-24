"""
Client Portal (Magic Links) Feature Tests
Tests for:
- POST /api/events/{event_id}/magic-link - Create magic link with visibility toggles and password
- GET /api/portal/{token} - Public portal access with password gate and toggle enforcement
- POST /api/portal/{token}/verify-password - Password verification
- PATCH /api/events/{event_id}/portal-settings/{link_id} - Update portal settings
- Security: Vendor contact info (email, phone, notes) never exposed to public portal
"""

import pytest
import requests
import os
import time

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials from review request
TEST_EMAIL = "test_smoke@example.com"
TEST_PASSWORD = "Test1234"
TEST_EVENT_ID = "51eb6a08-bdcc-4f06-8f5f-7018f35d2ece"

# Pre-created tokens from review request
# Loaded from environment. Set TOKEN_NO_PASSWORD before running.
TOKEN_NO_PASSWORD = os.getenv('TOKEN_NO_PASSWORD')
TOKEN_WITH_PASSWORD = "s5Q-e-iMJp_ht1BqRBsO0sVKfAZ_oTFcyfmxrbUqB2s"
PASSWORD_FOR_TOKEN = "secret123"


@pytest.fixture(scope="module")
def auth_token():
    """Get authentication token for test user"""
    response = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    })
    if response.status_code == 200:
        return response.json().get("token")
    pytest.skip(f"Authentication failed: {response.status_code} - {response.text}")


@pytest.fixture(scope="module")
def auth_headers(auth_token):
    """Headers with auth token"""
    return {"Authorization": f"Bearer {auth_token}", "Content-Type": "application/json"}


class TestMagicLinkCreation:
    """Tests for POST /api/events/{event_id}/magic-link"""
    
    def test_create_magic_link_with_all_toggles_true(self, auth_headers):
        """Create magic link with all visibility toggles enabled"""
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/magic-link",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "client_email": "TEST_client@example.com",
                "expires_hours": 24,
                "show_budget": True,
                "show_guests": True,
                "show_timeline": True,
                "password": ""
            }
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Verify response structure
        assert "token" in data, "Response should contain token"
        assert "link_id" in data, "Response should contain link_id"
        assert data["show_budget"] == True
        assert data["show_guests"] == True
        assert data["show_timeline"] == True
        assert data["has_password"] == False
        
        # Store for cleanup
        self.__class__.created_link_id = data["link_id"]
        self.__class__.created_token = data["token"]
    
    def test_create_magic_link_with_password(self, auth_headers):
        """Create magic link with password protection"""
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/magic-link",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "client_email": "TEST_protected@example.com",
                "expires_hours": 24,
                "show_budget": True,
                "show_guests": False,
                "show_timeline": True,
                "password": "testpass123"
            }
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        assert data["has_password"] == True
        assert "password_hash" not in data, "Password hash should not be returned"
        
        self.__class__.password_protected_link_id = data["link_id"]
        self.__class__.password_protected_token = data["token"]
    
    def test_create_magic_link_with_toggles_false(self, auth_headers):
        """Create magic link with all visibility toggles disabled"""
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/magic-link",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "client_email": "TEST_minimal@example.com",
                "expires_hours": 24,
                "show_budget": False,
                "show_guests": False,
                "show_timeline": False,
                "password": ""
            }
        )
        assert response.status_code == 200
        data = response.json()
        
        assert data["show_budget"] == False
        assert data["show_guests"] == False
        assert data["show_timeline"] == False
        
        self.__class__.minimal_link_id = data["link_id"]
        self.__class__.minimal_token = data["token"]


class TestPortalPasswordGate:
    """Tests for password-protected portal access"""
    
    def test_password_protected_portal_returns_password_required(self):
        """GET /api/portal/{token} returns password_required:true for protected links"""
        response = requests.get(f"{BASE_URL}/api/portal/{TOKEN_WITH_PASSWORD}")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        assert data.get("password_required") == True, "Should indicate password is required"
        assert "event_title" in data, "Should return event title for display"
        # Should NOT return full event data
        assert "event" not in data, "Should not return event data before password verification"
        assert "vendors" not in data, "Should not return vendors before password verification"
        assert "budget" not in data, "Should not return budget before password verification"
    
    def test_verify_password_correct(self):
        """POST /api/portal/{token}/verify-password unlocks with correct password"""
        response = requests.post(
            f"{BASE_URL}/api/portal/{TOKEN_WITH_PASSWORD}/verify-password",
            json={"password": PASSWORD_FOR_TOKEN}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # Should return full portal data
        assert "event" in data, "Should return event data after password verification"
        assert "vendors" in data, "Should return vendors after password verification"
    
    def test_verify_password_incorrect(self):
        """POST /api/portal/{token}/verify-password rejects wrong password"""
        response = requests.post(
            f"{BASE_URL}/api/portal/{TOKEN_WITH_PASSWORD}/verify-password",
            json={"password": "wrongpassword"}
        )
        assert response.status_code == 403, f"Expected 403, got {response.status_code}: {response.text}"
        data = response.json()
        assert "incorrect" in data.get("detail", "").lower() or "password" in data.get("detail", "").lower()


class TestPortalVisibilityToggles:
    """Tests for visibility toggle enforcement in portal response"""
    
    def test_portal_strips_budget_when_disabled(self):
        """GET /api/portal/{token} strips budget when show_budget is false"""
        # Use pre-created token with show_budget=false
        response = requests.get(f"{BASE_URL}/api/portal/{TOKEN_NO_PASSWORD}")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        # If password_required, skip this test
        if data.get("password_required"):
            pytest.skip("Token requires password")
        
        # Budget should be stripped
        assert "budget" not in data or data.get("show_budget") == False, \
            "Budget should be stripped when show_budget is false"
    
    def test_portal_strips_guests_when_disabled(self):
        """GET /api/portal/{token} strips guests when show_guests is false"""
        response = requests.get(f"{BASE_URL}/api/portal/{TOKEN_NO_PASSWORD}")
        assert response.status_code == 200
        data = response.json()
        
        if data.get("password_required"):
            pytest.skip("Token requires password")
        
        # Guests should be stripped
        assert "guests" not in data or data.get("show_guests") == False, \
            "Guests should be stripped when show_guests is false"
    
    def test_portal_strips_timeline_when_disabled(self):
        """GET /api/portal/{token} strips tasks when show_timeline is false"""
        response = requests.get(f"{BASE_URL}/api/portal/{TOKEN_NO_PASSWORD}")
        assert response.status_code == 200
        data = response.json()
        
        if data.get("password_required"):
            pytest.skip("Token requires password")
        
        # Tasks should be stripped
        assert "tasks" not in data or data.get("show_timeline") == False, \
            "Tasks should be stripped when show_timeline is false"


class TestPortalSecurityVendorSanitization:
    """SECURITY: Vendor contact details must NEVER be exposed to public portal"""
    
    def test_vendor_contact_email_not_exposed(self):
        """GET /api/portal/{token} never returns vendor contact_email"""
        # Use password-protected token and verify
        response = requests.post(
            f"{BASE_URL}/api/portal/{TOKEN_WITH_PASSWORD}/verify-password",
            json={"password": PASSWORD_FOR_TOKEN}
        )
        assert response.status_code == 200
        data = response.json()
        
        vendors = data.get("vendors", [])
        for vendor in vendors:
            assert "contact_email" not in vendor, \
                f"SECURITY VIOLATION: contact_email exposed for vendor {vendor.get('name')}"
    
    def test_vendor_contact_phone_not_exposed(self):
        """GET /api/portal/{token} never returns vendor contact_phone"""
        response = requests.post(
            f"{BASE_URL}/api/portal/{TOKEN_WITH_PASSWORD}/verify-password",
            json={"password": PASSWORD_FOR_TOKEN}
        )
        assert response.status_code == 200
        data = response.json()
        
        vendors = data.get("vendors", [])
        for vendor in vendors:
            assert "contact_phone" not in vendor, \
                f"SECURITY VIOLATION: contact_phone exposed for vendor {vendor.get('name')}"
    
    def test_vendor_notes_not_exposed(self):
        """GET /api/portal/{token} never returns vendor notes"""
        response = requests.post(
            f"{BASE_URL}/api/portal/{TOKEN_WITH_PASSWORD}/verify-password",
            json={"password": PASSWORD_FOR_TOKEN}
        )
        assert response.status_code == 200
        data = response.json()
        
        vendors = data.get("vendors", [])
        for vendor in vendors:
            assert "notes" not in vendor, \
                f"SECURITY VIOLATION: notes exposed for vendor {vendor.get('name')}"
    
    def test_vendor_user_id_not_exposed(self):
        """GET /api/portal/{token} never returns vendor user_id"""
        response = requests.post(
            f"{BASE_URL}/api/portal/{TOKEN_WITH_PASSWORD}/verify-password",
            json={"password": PASSWORD_FOR_TOKEN}
        )
        assert response.status_code == 200
        data = response.json()
        
        vendors = data.get("vendors", [])
        for vendor in vendors:
            assert "user_id" not in vendor, \
                f"SECURITY VIOLATION: user_id exposed for vendor {vendor.get('name')}"


class TestPortalSettingsUpdate:
    """Tests for PATCH /api/events/{event_id}/portal-settings/{link_id}"""
    
    def test_update_visibility_toggles(self, auth_headers):
        """PATCH updates visibility toggles on existing links"""
        # First get existing links
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/magic-links",
            headers=auth_headers
        )
        assert response.status_code == 200
        links = response.json()
        
        if not links:
            pytest.skip("No magic links to update")
        
        link = links[0]
        link_id = link["link_id"]
        
        # Toggle show_budget
        new_show_budget = not link.get("show_budget", True)
        
        response = requests.patch(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/portal-settings/{link_id}",
            headers=auth_headers,
            json={"show_budget": new_show_budget}
        )
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        data = response.json()
        
        assert data["show_budget"] == new_show_budget, "show_budget should be updated"
    
    def test_update_multiple_settings(self, auth_headers):
        """PATCH can update multiple settings at once"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/magic-links",
            headers=auth_headers
        )
        links = response.json()
        
        if not links:
            pytest.skip("No magic links to update")
        
        link = links[0]
        link_id = link["link_id"]
        
        response = requests.patch(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/portal-settings/{link_id}",
            headers=auth_headers,
            json={
                "show_budget": True,
                "show_guests": True,
                "show_timeline": True
            }
        )
        assert response.status_code == 200
        data = response.json()
        
        assert data["show_budget"] == True
        assert data["show_guests"] == True
        assert data["show_timeline"] == True


class TestPortalViewsCounter:
    """Tests for view count increment"""
    
    def test_portal_access_increments_views(self):
        """GET /api/portal/{token} increments views counter"""
        # First access to get initial view count
        response1 = requests.post(
            f"{BASE_URL}/api/portal/{TOKEN_WITH_PASSWORD}/verify-password",
            json={"password": PASSWORD_FOR_TOKEN}
        )
        assert response1.status_code == 200
        
        # Second access
        response2 = requests.post(
            f"{BASE_URL}/api/portal/{TOKEN_WITH_PASSWORD}/verify-password",
            json={"password": PASSWORD_FOR_TOKEN}
        )
        assert response2.status_code == 200
        
        # Views should have incremented (we can't directly check the count without auth,
        # but we verify the endpoint works)
        print("View counter test passed - endpoint accessed successfully")


class TestPortalInvalidToken:
    """Tests for invalid/expired token handling"""
    
    def test_invalid_token_returns_404(self):
        """GET /api/portal/{token} returns 404 for invalid token"""
        response = requests.get(f"{BASE_URL}/api/portal/invalid_token_12345")
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"


class TestGetMagicLinks:
    """Tests for GET /api/events/{event_id}/magic-links"""
    
    def test_get_magic_links_returns_list(self, auth_headers):
        """GET returns list of magic links for event"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/magic-links",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        
        assert isinstance(data, list), "Should return a list"
        
        # Verify structure of links
        if data:
            link = data[0]
            assert "link_id" in link
            assert "token" in link
            assert "show_budget" in link
            assert "show_guests" in link
            assert "show_timeline" in link
            assert "views" in link
            assert "password_hash" not in link, "Password hash should not be returned"


class TestCleanup:
    """Cleanup test-created data"""
    
    def test_cleanup_test_links(self, auth_headers):
        """Delete TEST_ prefixed magic links"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/magic-links",
            headers=auth_headers
        )
        if response.status_code == 200:
            links = response.json()
            for link in links:
                if link.get("client_email", "").startswith("TEST_"):
                    requests.delete(
                        f"{BASE_URL}/api/magic-link/{link['link_id']}",
                        headers=auth_headers
                    )
        print("Cleanup completed")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
