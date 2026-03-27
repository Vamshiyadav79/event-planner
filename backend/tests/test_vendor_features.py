"""
Test suite for EventCraft Vendor Management Features
Tests: Status dropdown, PATCH endpoint, saved vendors, budget sync, inline editing
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://event-coordinator-8.preview.emergentagent.com')

# Test credentials
TEST_EMAIL = "test_smoke@example.com"
TEST_PASSWORD = "Test1234"
EVENT_ID = "51eb6a08-bdcc-4f06-8f5f-7018f35d2ece"


@pytest.fixture(scope="module")
def auth_token():
    """Get authentication token"""
    response = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    })
    assert response.status_code == 200, f"Login failed: {response.text}"
    return response.json()["token"]


@pytest.fixture(scope="module")
def api_client(auth_token):
    """Shared requests session with auth"""
    session = requests.Session()
    session.headers.update({
        "Content-Type": "application/json",
        "Authorization": f"Bearer {auth_token}"
    })
    return session


class TestVendorStatusDropdown:
    """Tests for dynamic vendor status dropdown with PATCH endpoint"""
    
    def test_get_vendors_returns_status_field(self, api_client):
        """Verify vendors have status field with valid values"""
        response = api_client.get(f"{BASE_URL}/api/events/{EVENT_ID}/vendors")
        assert response.status_code == 200
        vendors = response.json()
        
        valid_statuses = ['inquiry', 'negotiating', 'contract_sent', 'booked', 'completed']
        for vendor in vendors:
            assert 'status' in vendor, "Vendor missing status field"
            assert vendor['status'] in valid_statuses, f"Invalid status: {vendor['status']}"
    
    def test_patch_vendor_status_to_negotiating(self, api_client):
        """Test changing vendor status via PATCH"""
        # Get existing vendor
        response = api_client.get(f"{BASE_URL}/api/events/{EVENT_ID}/vendors")
        vendors = response.json()
        if not vendors:
            pytest.skip("No vendors to test")
        
        vendor = vendors[0]
        vendor_id = vendor['vendor_id']
        original_status = vendor['status']
        
        # Change status to negotiating
        patch_response = api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}",
            json={"status": "negotiating"}
        )
        assert patch_response.status_code == 200
        updated = patch_response.json()
        assert updated['status'] == 'negotiating'
        
        # Restore original status
        api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}",
            json={"status": original_status}
        )
    
    def test_patch_vendor_status_all_values(self, api_client):
        """Test all valid status values"""
        response = api_client.get(f"{BASE_URL}/api/events/{EVENT_ID}/vendors")
        vendors = response.json()
        if not vendors:
            pytest.skip("No vendors to test")
        
        vendor = vendors[0]
        vendor_id = vendor['vendor_id']
        original_status = vendor['status']
        
        valid_statuses = ['inquiry', 'negotiating', 'contract_sent', 'booked', 'completed']
        for status in valid_statuses:
            patch_response = api_client.patch(
                f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}",
                json={"status": status}
            )
            assert patch_response.status_code == 200
            assert patch_response.json()['status'] == status
        
        # Restore original
        api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}",
            json={"status": original_status}
        )


class TestSavedVendorsEndpoint:
    """Tests for GET /api/vendors/saved - aggregation pipeline"""
    
    def test_get_saved_vendors_returns_list(self, api_client):
        """Verify saved vendors endpoint returns array"""
        response = api_client.get(f"{BASE_URL}/api/vendors/saved")
        assert response.status_code == 200
        saved = response.json()
        assert isinstance(saved, list)
    
    def test_saved_vendors_have_required_fields(self, api_client):
        """Verify saved vendors have name, category, contact fields"""
        response = api_client.get(f"{BASE_URL}/api/vendors/saved")
        saved = response.json()
        
        if not saved:
            pytest.skip("No saved vendors to test")
        
        for vendor in saved:
            assert 'name' in vendor
            assert 'category' in vendor
            assert 'contact_email' in vendor
            assert 'contact_phone' in vendor
            assert 'cost' in vendor
    
    def test_saved_vendors_deduplication(self, api_client):
        """Verify saved vendors are deduplicated by name"""
        response = api_client.get(f"{BASE_URL}/api/vendors/saved")
        saved = response.json()
        
        names = [v['name'] for v in saved]
        assert len(names) == len(set(names)), "Saved vendors should be unique by name"


class TestVendorInlineEditing:
    """Tests for inline-editable Cost and Phone fields via PATCH"""
    
    def test_patch_vendor_cost(self, api_client):
        """Test inline editing of vendor cost"""
        response = api_client.get(f"{BASE_URL}/api/events/{EVENT_ID}/vendors")
        vendors = response.json()
        if not vendors:
            pytest.skip("No vendors to test")
        
        vendor = vendors[0]
        vendor_id = vendor['vendor_id']
        original_cost = vendor['cost']
        
        # Update cost
        new_cost = 5000
        patch_response = api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}",
            json={"cost": new_cost}
        )
        assert patch_response.status_code == 200
        assert patch_response.json()['cost'] == new_cost
        
        # Verify persistence
        get_response = api_client.get(f"{BASE_URL}/api/events/{EVENT_ID}/vendors")
        updated_vendor = next(v for v in get_response.json() if v['vendor_id'] == vendor_id)
        assert updated_vendor['cost'] == new_cost
        
        # Restore original
        api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}",
            json={"cost": original_cost}
        )
    
    def test_patch_vendor_phone(self, api_client):
        """Test inline editing of vendor phone"""
        response = api_client.get(f"{BASE_URL}/api/events/{EVENT_ID}/vendors")
        vendors = response.json()
        if not vendors:
            pytest.skip("No vendors to test")
        
        vendor = vendors[0]
        vendor_id = vendor['vendor_id']
        original_phone = vendor['contact_phone']
        
        # Update phone
        new_phone = "555-TEST-123"
        patch_response = api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}",
            json={"contact_phone": new_phone}
        )
        assert patch_response.status_code == 200
        assert patch_response.json()['contact_phone'] == new_phone
        
        # Restore original
        api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}",
            json={"contact_phone": original_phone}
        )


class TestVendorBudgetSync:
    """Tests for budget sync when vendor cost is entered
    NOTE: Budget sync is handled by frontend, not backend. 
    Frontend makes two API calls: POST vendor + POST budget item.
    These tests verify the budget endpoint works correctly for vendor-related items.
    """
    
    def test_frontend_budget_sync_flow(self, api_client):
        """Simulate frontend budget sync: create vendor then create matching budget item"""
        # Create a test vendor with cost
        test_vendor = {
            "name": f"TEST_Vendor_{uuid.uuid4().hex[:8]}",
            "category": "Music/DJ",
            "contact_email": "test@vendor.com",
            "contact_phone": "555-0000",
            "cost": 1500,
            "status": "inquiry",
            "notes": "Test vendor for budget sync"
        }
        
        create_response = api_client.post(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors",
            json=test_vendor
        )
        assert create_response.status_code == 200
        created_vendor = create_response.json()
        vendor_id = created_vendor['vendor_id']
        
        # Frontend budget sync: create budget item with "Vendor: {name}" description
        budget_item = {
            "category": test_vendor['category'],
            "description": f"Vendor: {test_vendor['name']}",
            "estimated_cost": test_vendor['cost'],
            "actual_cost": test_vendor['cost'],
            "amount_paid": 0,
            "payment_method": "",
            "notes": f"Auto-synced from vendor {test_vendor['name']}"
        }
        
        budget_response = api_client.post(
            f"{BASE_URL}/api/events/{EVENT_ID}/budget",
            json=budget_item
        )
        assert budget_response.status_code == 200
        created_budget = budget_response.json()
        
        # Verify budget item was created correctly
        assert created_budget['description'] == f"Vendor: {test_vendor['name']}"
        assert created_budget['estimated_cost'] == test_vendor['cost']
        assert created_budget['actual_cost'] == test_vendor['cost']
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}")
        api_client.delete(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{created_budget['item_id']}")
    
    def test_budget_patch_for_vendor_cost_update(self, api_client):
        """Test PATCH budget item when vendor cost changes (frontend sync)"""
        # Create vendor and budget item
        test_vendor = {
            "name": f"TEST_CostUpdate_{uuid.uuid4().hex[:8]}",
            "category": "Photography",
            "cost": 2000,
            "status": "inquiry"
        }
        
        vendor_response = api_client.post(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors",
            json=test_vendor
        )
        vendor_id = vendor_response.json()['vendor_id']
        
        budget_item = {
            "category": test_vendor['category'],
            "description": f"Vendor: {test_vendor['name']}",
            "estimated_cost": test_vendor['cost'],
            "actual_cost": test_vendor['cost'],
            "amount_paid": 0,
            "payment_method": "",
            "notes": ""
        }
        
        budget_response = api_client.post(
            f"{BASE_URL}/api/events/{EVENT_ID}/budget",
            json=budget_item
        )
        budget_id = budget_response.json()['item_id']
        
        # Simulate vendor cost update + budget sync
        new_cost = 2500
        api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}",
            json={"cost": new_cost}
        )
        
        # Frontend would then update budget item
        patch_budget = api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/budget/{budget_id}",
            json={"estimated_cost": new_cost, "actual_cost": new_cost}
        )
        assert patch_budget.status_code == 200
        assert patch_budget.json()['estimated_cost'] == new_cost
        assert patch_budget.json()['actual_cost'] == new_cost
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}")
        api_client.delete(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{budget_id}")


class TestVendorCRUD:
    """Basic CRUD tests for vendors"""
    
    def test_create_vendor(self, api_client):
        """Test creating a new vendor"""
        test_vendor = {
            "name": f"TEST_NewVendor_{uuid.uuid4().hex[:8]}",
            "category": "Photography",
            "contact_email": "photo@test.com",
            "contact_phone": "555-1234",
            "cost": 0,
            "status": "inquiry",
            "notes": ""
        }
        
        response = api_client.post(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors",
            json=test_vendor
        )
        assert response.status_code == 200
        created = response.json()
        assert created['name'] == test_vendor['name']
        assert created['category'] == test_vendor['category']
        assert 'vendor_id' in created
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{created['vendor_id']}")
    
    def test_delete_vendor(self, api_client):
        """Test deleting a vendor"""
        # Create vendor first
        test_vendor = {
            "name": f"TEST_DeleteVendor_{uuid.uuid4().hex[:8]}",
            "category": "Other",
            "cost": 0,
            "status": "inquiry"
        }
        
        create_response = api_client.post(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors",
            json=test_vendor
        )
        vendor_id = create_response.json()['vendor_id']
        
        # Delete
        delete_response = api_client.delete(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}"
        )
        assert delete_response.status_code == 200
        
        # Verify deleted
        get_response = api_client.get(f"{BASE_URL}/api/events/{EVENT_ID}/vendors")
        vendor_ids = [v['vendor_id'] for v in get_response.json()]
        assert vendor_id not in vendor_ids


class TestVendorPatchValidation:
    """Tests for PATCH endpoint validation"""
    
    def test_patch_empty_body_returns_400(self, api_client):
        """PATCH with empty body should return 400"""
        response = api_client.get(f"{BASE_URL}/api/events/{EVENT_ID}/vendors")
        vendors = response.json()
        if not vendors:
            pytest.skip("No vendors to test")
        
        vendor_id = vendors[0]['vendor_id']
        patch_response = api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{vendor_id}",
            json={}
        )
        assert patch_response.status_code == 400
    
    def test_patch_invalid_vendor_returns_404(self, api_client):
        """PATCH non-existent vendor should return 404"""
        fake_id = str(uuid.uuid4())
        patch_response = api_client.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/vendors/{fake_id}",
            json={"status": "booked"}
        )
        assert patch_response.status_code == 404


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
