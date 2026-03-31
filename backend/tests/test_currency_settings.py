"""
Test currency settings endpoint for EventCraft
Tests PATCH /api/auth/settings for currency persistence
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestCurrencySettings:
    """Test currency settings persistence"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Login and get auth token"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
        
        # Login with test credentials
        login_response = self.session.post(f"{BASE_URL}/api/auth/login", json={
            "email": "test@test.com",
            "password": "Test123!"
        })
        
        if login_response.status_code != 200:
            pytest.skip("Login failed - skipping authenticated tests")
        
        data = login_response.json()
        self.token = data.get("token")
        self.user = data.get("user")
        self.session.headers.update({"Authorization": f"Bearer {self.token}"})
    
    def test_get_current_user(self):
        """Test GET /api/auth/me returns user with currency field"""
        response = self.session.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 200
        data = response.json()
        assert "user_id" in data
        assert "email" in data
        print(f"Current user: {data.get('email')}, currency: {data.get('currency', 'not set')}")
    
    def test_update_currency_to_eur(self):
        """Test PATCH /api/auth/settings with currency=EUR"""
        response = self.session.patch(f"{BASE_URL}/api/auth/settings", json={
            "currency": "EUR"
        })
        assert response.status_code == 200
        data = response.json()
        assert data.get("currency") == "EUR"
        print(f"Currency updated to EUR: {data.get('currency')}")
    
    def test_update_currency_to_inr(self):
        """Test PATCH /api/auth/settings with currency=INR"""
        response = self.session.patch(f"{BASE_URL}/api/auth/settings", json={
            "currency": "INR"
        })
        assert response.status_code == 200
        data = response.json()
        assert data.get("currency") == "INR"
        print(f"Currency updated to INR: {data.get('currency')}")
    
    def test_update_currency_to_gbp(self):
        """Test PATCH /api/auth/settings with currency=GBP"""
        response = self.session.patch(f"{BASE_URL}/api/auth/settings", json={
            "currency": "GBP"
        })
        assert response.status_code == 200
        data = response.json()
        assert data.get("currency") == "GBP"
        print(f"Currency updated to GBP: {data.get('currency')}")
    
    def test_update_currency_to_usd(self):
        """Test PATCH /api/auth/settings with currency=USD (reset to default)"""
        response = self.session.patch(f"{BASE_URL}/api/auth/settings", json={
            "currency": "USD"
        })
        assert response.status_code == 200
        data = response.json()
        assert data.get("currency") == "USD"
        print(f"Currency reset to USD: {data.get('currency')}")
    
    def test_currency_persists_after_fetch(self):
        """Test that currency persists after setting and fetching user"""
        # Set to AED
        set_response = self.session.patch(f"{BASE_URL}/api/auth/settings", json={
            "currency": "AED"
        })
        assert set_response.status_code == 200
        
        # Fetch user again
        get_response = self.session.get(f"{BASE_URL}/api/auth/me")
        assert get_response.status_code == 200
        data = get_response.json()
        assert data.get("currency") == "AED"
        print(f"Currency persisted correctly: {data.get('currency')}")
        
        # Reset to USD
        self.session.patch(f"{BASE_URL}/api/auth/settings", json={"currency": "USD"})
    
    def test_invalid_field_rejected(self):
        """Test that invalid fields are rejected"""
        response = self.session.patch(f"{BASE_URL}/api/auth/settings", json={
            "invalid_field": "value"
        })
        assert response.status_code == 400
        print("Invalid field correctly rejected")


class TestHealthEndpoint:
    """Basic health check"""
    
    def test_health(self):
        """Test /api/health endpoint"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data.get("status") == "ok"
        print("Health check passed")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
