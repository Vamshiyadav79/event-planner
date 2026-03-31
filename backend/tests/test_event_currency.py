"""
Test suite for Event Currency feature
- Tests event_currency field in create/update endpoints
- Tests per-event currency persistence
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
TEST_EMAIL = "test_smoke@example.com"
TEST_PASSWORD = "Test1234"
TEST_EVENT_ID = "51eb6a08-bdcc-4f06-8f5f-7018f35d2ece"

@pytest.fixture(scope="module")
def auth_token():
    """Get authentication token"""
    response = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    })
    assert response.status_code == 200, f"Login failed: {response.text}"
    data = response.json()
    assert "token" in data, "No token in login response"
    return data["token"]

@pytest.fixture
def api_client(auth_token):
    """Authenticated requests session"""
    session = requests.Session()
    session.headers.update({
        "Content-Type": "application/json",
        "Authorization": f"Bearer {auth_token}"
    })
    return session


class TestEventCurrencyCreate:
    """Test event_currency field in POST /api/events"""
    
    def test_create_event_with_default_currency(self, api_client):
        """Create event without specifying currency - should default to USD"""
        payload = {
            "title": f"TEST_Currency_Default_{uuid.uuid4().hex[:6]}",
            "event_type": "wedding",
            "date": "2026-12-01",
            "budget_total": 5000,
            "guest_count_estimate": 50
        }
        response = api_client.post(f"{BASE_URL}/api/events", json=payload)
        assert response.status_code == 200, f"Create failed: {response.text}"
        
        data = response.json()
        assert "event_id" in data
        assert data.get("event_currency") == "USD", f"Expected USD default, got {data.get('event_currency')}"
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{data['event_id']}")
        print("PASS: Create event with default currency (USD)")
    
    def test_create_event_with_inr_currency(self, api_client):
        """Create event with INR currency"""
        payload = {
            "title": f"TEST_Currency_INR_{uuid.uuid4().hex[:6]}",
            "event_type": "wedding",
            "date": "2026-12-01",
            "budget_total": 500000,
            "guest_count_estimate": 200,
            "event_currency": "INR"
        }
        response = api_client.post(f"{BASE_URL}/api/events", json=payload)
        assert response.status_code == 200, f"Create failed: {response.text}"
        
        data = response.json()
        assert data.get("event_currency") == "INR", f"Expected INR, got {data.get('event_currency')}"
        assert data.get("budget_total") == 500000
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{data['event_id']}")
        print("PASS: Create event with INR currency")
    
    def test_create_event_with_eur_currency(self, api_client):
        """Create event with EUR currency"""
        payload = {
            "title": f"TEST_Currency_EUR_{uuid.uuid4().hex[:6]}",
            "event_type": "corporate",
            "date": "2026-12-01",
            "budget_total": 10000,
            "guest_count_estimate": 100,
            "event_currency": "EUR"
        }
        response = api_client.post(f"{BASE_URL}/api/events", json=payload)
        assert response.status_code == 200, f"Create failed: {response.text}"
        
        data = response.json()
        assert data.get("event_currency") == "EUR", f"Expected EUR, got {data.get('event_currency')}"
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{data['event_id']}")
        print("PASS: Create event with EUR currency")
    
    def test_create_event_with_all_currencies(self, api_client):
        """Test all supported currencies: USD, EUR, GBP, INR, CAD, AUD, AED"""
        currencies = ["USD", "EUR", "GBP", "INR", "CAD", "AUD", "AED"]
        
        for curr in currencies:
            payload = {
                "title": f"TEST_Currency_{curr}_{uuid.uuid4().hex[:6]}",
                "event_type": "wedding",
                "date": "2026-12-01",
                "budget_total": 1000,
                "event_currency": curr
            }
            response = api_client.post(f"{BASE_URL}/api/events", json=payload)
            assert response.status_code == 200, f"Create failed for {curr}: {response.text}"
            
            data = response.json()
            assert data.get("event_currency") == curr, f"Expected {curr}, got {data.get('event_currency')}"
            
            # Cleanup
            api_client.delete(f"{BASE_URL}/api/events/{data['event_id']}")
        
        print(f"PASS: Create event with all currencies ({', '.join(currencies)})")


class TestEventCurrencyUpdate:
    """Test event_currency field in PUT /api/events/{id}"""
    
    def test_update_event_currency_usd_to_inr(self, api_client):
        """Update event currency from USD to INR"""
        # Create event with USD
        create_payload = {
            "title": f"TEST_Update_Currency_{uuid.uuid4().hex[:6]}",
            "event_type": "wedding",
            "date": "2026-12-01",
            "budget_total": 10000,
            "event_currency": "USD"
        }
        create_response = api_client.post(f"{BASE_URL}/api/events", json=create_payload)
        assert create_response.status_code == 200
        event_id = create_response.json()["event_id"]
        
        # Update to INR
        update_response = api_client.put(f"{BASE_URL}/api/events/{event_id}", json={
            "event_currency": "INR"
        })
        assert update_response.status_code == 200, f"Update failed: {update_response.text}"
        
        updated_data = update_response.json()
        assert updated_data.get("event_currency") == "INR", f"Expected INR, got {updated_data.get('event_currency')}"
        
        # Verify with GET
        get_response = api_client.get(f"{BASE_URL}/api/events/{event_id}")
        assert get_response.status_code == 200
        assert get_response.json().get("event_currency") == "INR"
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{event_id}")
        print("PASS: Update event currency from USD to INR")
    
    def test_update_existing_event_currency(self, api_client):
        """Update existing test event currency to INR and back to USD"""
        # Get current event state
        get_response = api_client.get(f"{BASE_URL}/api/events/{TEST_EVENT_ID}")
        if get_response.status_code != 200:
            pytest.skip("Test event not found")
        
        original_currency = get_response.json().get("event_currency", "USD")
        
        # Update to INR
        update_response = api_client.put(f"{BASE_URL}/api/events/{TEST_EVENT_ID}", json={
            "event_currency": "INR"
        })
        assert update_response.status_code == 200, f"Update failed: {update_response.text}"
        assert update_response.json().get("event_currency") == "INR"
        
        # Verify persistence
        verify_response = api_client.get(f"{BASE_URL}/api/events/{TEST_EVENT_ID}")
        assert verify_response.json().get("event_currency") == "INR"
        
        # Restore original
        api_client.put(f"{BASE_URL}/api/events/{TEST_EVENT_ID}", json={
            "event_currency": original_currency or "USD"
        })
        
        print("PASS: Update existing event currency to INR and verify persistence")
    
    def test_update_budget_total_inline(self, api_client):
        """Test inline budget_total update via PUT"""
        # Create event
        create_payload = {
            "title": f"TEST_Budget_Update_{uuid.uuid4().hex[:6]}",
            "event_type": "wedding",
            "date": "2026-12-01",
            "budget_total": 5000,
            "event_currency": "USD"
        }
        create_response = api_client.post(f"{BASE_URL}/api/events", json=create_payload)
        assert create_response.status_code == 200
        event_id = create_response.json()["event_id"]
        
        # Update budget_total
        update_response = api_client.put(f"{BASE_URL}/api/events/{event_id}", json={
            "budget_total": 15000
        })
        assert update_response.status_code == 200
        assert update_response.json().get("budget_total") == 15000
        
        # Verify persistence
        get_response = api_client.get(f"{BASE_URL}/api/events/{event_id}")
        assert get_response.json().get("budget_total") == 15000
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{event_id}")
        print("PASS: Inline budget_total update via PUT")


class TestEventCurrencyWithVendors:
    """Test that vendors use event currency for cost display"""
    
    def test_vendor_cost_with_event_currency(self, api_client):
        """Create event with INR, add vendor, verify cost is stored correctly"""
        # Create event with INR
        create_payload = {
            "title": f"TEST_Vendor_Currency_{uuid.uuid4().hex[:6]}",
            "event_type": "wedding",
            "date": "2026-12-01",
            "budget_total": 500000,
            "event_currency": "INR"
        }
        create_response = api_client.post(f"{BASE_URL}/api/events", json=create_payload)
        assert create_response.status_code == 200
        event_id = create_response.json()["event_id"]
        
        # Add vendor with cost
        vendor_payload = {
            "name": "TEST_Vendor_INR",
            "category": "Venue",
            "cost": 100000,
            "status": "booked"
        }
        vendor_response = api_client.post(f"{BASE_URL}/api/events/{event_id}/vendors", json=vendor_payload)
        assert vendor_response.status_code == 200, f"Vendor create failed: {vendor_response.text}"
        
        vendor_data = vendor_response.json()
        assert vendor_data.get("cost") == 100000
        
        # Get event to verify currency
        event_response = api_client.get(f"{BASE_URL}/api/events/{event_id}")
        assert event_response.json().get("event_currency") == "INR"
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{event_id}")
        print("PASS: Vendor cost stored correctly with event currency INR")


class TestBudgetFieldValidation:
    """Test budget and guest fields accept empty/zero values correctly"""
    
    def test_create_event_with_empty_budget(self, api_client):
        """Create event with budget_total=0 (empty field)"""
        payload = {
            "title": f"TEST_Empty_Budget_{uuid.uuid4().hex[:6]}",
            "event_type": "wedding",
            "date": "2026-12-01",
            "budget_total": 0,
            "guest_count_estimate": 0
        }
        response = api_client.post(f"{BASE_URL}/api/events", json=payload)
        assert response.status_code == 200, f"Create failed: {response.text}"
        
        data = response.json()
        assert data.get("budget_total") == 0
        assert data.get("guest_count_estimate") == 0
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{data['event_id']}")
        print("PASS: Create event with empty budget (0)")
    
    def test_create_event_with_decimal_budget(self, api_client):
        """Create event with decimal budget value"""
        payload = {
            "title": f"TEST_Decimal_Budget_{uuid.uuid4().hex[:6]}",
            "event_type": "wedding",
            "date": "2026-12-01",
            "budget_total": 5000.50,
            "guest_count_estimate": 100
        }
        response = api_client.post(f"{BASE_URL}/api/events", json=payload)
        assert response.status_code == 200, f"Create failed: {response.text}"
        
        data = response.json()
        assert data.get("budget_total") == 5000.50
        
        # Cleanup
        api_client.delete(f"{BASE_URL}/api/events/{data['event_id']}")
        print("PASS: Create event with decimal budget")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
