"""
EventCraft V4 Backend Tests - UI/UX Overhaul Features
Tests for: Budget PATCH, Guest PATCH with RSVP, Seating PATCH/Assign/Unassign
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
TEST_EMAIL = "test_smoke@example.com"
TEST_PASSWORD = "Test1234"
EVENT_ID = "51eb6a08-bdcc-4f06-8f5f-7018f35d2ece"


class TestHealthAndAuth:
    """Basic health and authentication tests"""
    
    def test_health_check(self):
        """Test API health endpoint"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "ok"
        print("✓ Health check passed")
    
    def test_login_success(self):
        """Test login with valid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert "user" in data
        assert data["user"]["email"] == TEST_EMAIL
        print(f"✓ Login successful, tier: {data['user'].get('tier')}")
        return data["token"]


class TestBudgetFeatures:
    """Budget tab features - PATCH endpoint, partial payments, color coding"""
    
    @pytest.fixture
    def auth_headers(self):
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL, "password": TEST_PASSWORD
        })
        token = response.json()["token"]
        return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    
    def test_get_budget_items(self, auth_headers):
        """Test fetching budget items"""
        response = requests.get(f"{BASE_URL}/api/events/{EVENT_ID}/budget", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Got {len(data)} budget items")
        return data
    
    def test_create_budget_item_with_partial_payment(self, auth_headers):
        """Test creating budget item with amount_paid and payment_method"""
        item_data = {
            "category": "Catering",
            "description": f"TEST_Catering_{uuid.uuid4().hex[:6]}",
            "estimated_cost": 5000,
            "actual_cost": 4800,
            "amount_paid": 2400,  # Partial payment (50%)
            "payment_method": "Credit Card",
            "notes": "Test partial payment"
        }
        response = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/budget", 
                                json=item_data, headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["amount_paid"] == 2400
        assert data["payment_method"] == "Credit Card"
        assert "item_id" in data
        print(f"✓ Created budget item with partial payment: {data['item_id']}")
        return data["item_id"]
    
    def test_patch_budget_item_description(self, auth_headers):
        """Test PATCH endpoint for budget item description"""
        # First create an item
        item_data = {
            "category": "Venue",
            "description": f"TEST_Venue_{uuid.uuid4().hex[:6]}",
            "estimated_cost": 10000,
            "actual_cost": 9500,
            "amount_paid": 0,
            "payment_method": "",
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/budget", 
                                   json=item_data, headers=auth_headers)
        item_id = create_resp.json()["item_id"]
        
        # PATCH the description
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{item_id}",
                                   json={"description": "Updated Venue Description"},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["description"] == "Updated Venue Description"
        print(f"✓ PATCH budget description works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{item_id}", headers=auth_headers)
    
    def test_patch_budget_item_actual_cost(self, auth_headers):
        """Test PATCH endpoint for actual_cost field"""
        item_data = {
            "category": "Entertainment",
            "description": f"TEST_DJ_{uuid.uuid4().hex[:6]}",
            "estimated_cost": 2000,
            "actual_cost": 1800,
            "amount_paid": 0,
            "payment_method": "",
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/budget", 
                                   json=item_data, headers=auth_headers)
        item_id = create_resp.json()["item_id"]
        
        # PATCH actual_cost
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{item_id}",
                                   json={"actual_cost": 2100},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["actual_cost"] == 2100
        print(f"✓ PATCH budget actual_cost works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{item_id}", headers=auth_headers)
    
    def test_patch_budget_item_amount_paid(self, auth_headers):
        """Test PATCH endpoint for amount_paid field"""
        item_data = {
            "category": "Photography",
            "description": f"TEST_Photo_{uuid.uuid4().hex[:6]}",
            "estimated_cost": 3000,
            "actual_cost": 2800,
            "amount_paid": 0,
            "payment_method": "",
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/budget", 
                                   json=item_data, headers=auth_headers)
        item_id = create_resp.json()["item_id"]
        
        # PATCH amount_paid
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{item_id}",
                                   json={"amount_paid": 1400},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["amount_paid"] == 1400
        print(f"✓ PATCH budget amount_paid works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{item_id}", headers=auth_headers)
    
    def test_patch_budget_item_payment_method(self, auth_headers):
        """Test PATCH endpoint for payment_method field"""
        item_data = {
            "category": "Decor",
            "description": f"TEST_Decor_{uuid.uuid4().hex[:6]}",
            "estimated_cost": 1500,
            "actual_cost": 1400,
            "amount_paid": 700,
            "payment_method": "",
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/budget", 
                                   json=item_data, headers=auth_headers)
        item_id = create_resp.json()["item_id"]
        
        # PATCH payment_method
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{item_id}",
                                   json={"payment_method": "Bank Transfer"},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["payment_method"] == "Bank Transfer"
        print(f"✓ PATCH budget payment_method works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{item_id}", headers=auth_headers)


class TestGuestFeatures:
    """Guest tab features - RSVP dropdown, +1 logic, inline editing"""
    
    @pytest.fixture
    def auth_headers(self):
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL, "password": TEST_PASSWORD
        })
        token = response.json()["token"]
        return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    
    def test_get_guests(self, auth_headers):
        """Test fetching guests"""
        response = requests.get(f"{BASE_URL}/api/events/{EVENT_ID}/guests", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Got {len(data)} guests")
        return data
    
    def test_create_guest_with_plus_one(self, auth_headers):
        """Test creating guest with +1 fields"""
        guest_data = {
            "name": f"TEST_Guest_{uuid.uuid4().hex[:6]}",
            "email": "testguest@example.com",
            "phone": "555-1234",
            "rsvp_status": "confirmed",
            "meal_preference": "Vegetarian",
            "plus_one": True,
            "plus_one_name": "Guest's Partner",
            "plus_one_meal": "Vegan",
            "table_number": None,
            "notes": ""
        }
        response = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", 
                                json=guest_data, headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["plus_one"] == True
        assert data["plus_one_name"] == "Guest's Partner"
        assert data["plus_one_meal"] == "Vegan"
        print(f"✓ Created guest with +1: {data['guest_id']}")
        return data["guest_id"]
    
    def test_patch_guest_rsvp_status(self, auth_headers):
        """Test PATCH endpoint for RSVP status change"""
        # Create a guest
        guest_data = {
            "name": f"TEST_RSVP_{uuid.uuid4().hex[:6]}",
            "email": "rsvptest@example.com",
            "rsvp_status": "pending",
            "meal_preference": "",
            "plus_one": False,
            "plus_one_name": "",
            "plus_one_meal": "",
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", 
                                   json=guest_data, headers=auth_headers)
        guest_id = create_resp.json()["guest_id"]
        
        # PATCH RSVP status to confirmed
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
                                   json={"rsvp_status": "confirmed"},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["rsvp_status"] == "confirmed"
        print(f"✓ PATCH guest RSVP status works (pending -> confirmed)")
        
        # PATCH RSVP status to declined
        patch_resp2 = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
                                    json={"rsvp_status": "declined"},
                                    headers=auth_headers)
        assert patch_resp2.status_code == 200
        data2 = patch_resp2.json()
        assert data2["rsvp_status"] == "declined"
        print(f"✓ PATCH guest RSVP status works (confirmed -> declined)")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}", headers=auth_headers)
    
    def test_patch_guest_add_plus_one(self, auth_headers):
        """Test PATCH endpoint to add +1 to existing guest"""
        # Create a guest without +1
        guest_data = {
            "name": f"TEST_NoPlusOne_{uuid.uuid4().hex[:6]}",
            "email": "noplusone@example.com",
            "rsvp_status": "confirmed",
            "meal_preference": "Regular",
            "plus_one": False,
            "plus_one_name": "",
            "plus_one_meal": "",
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", 
                                   json=guest_data, headers=auth_headers)
        guest_id = create_resp.json()["guest_id"]
        
        # PATCH to add +1
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
                                   json={"plus_one": True},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["plus_one"] == True
        print(f"✓ PATCH guest plus_one works (false -> true)")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}", headers=auth_headers)
    
    def test_patch_guest_plus_one_details(self, auth_headers):
        """Test PATCH endpoint for +1 name and meal"""
        # Create a guest with +1
        guest_data = {
            "name": f"TEST_PlusOneDetails_{uuid.uuid4().hex[:6]}",
            "email": "plusonedetails@example.com",
            "rsvp_status": "confirmed",
            "meal_preference": "Regular",
            "plus_one": True,
            "plus_one_name": "",
            "plus_one_meal": "",
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", 
                                   json=guest_data, headers=auth_headers)
        guest_id = create_resp.json()["guest_id"]
        
        # PATCH +1 name
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
                                   json={"plus_one_name": "John Doe"},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["plus_one_name"] == "John Doe"
        print(f"✓ PATCH guest plus_one_name works")
        
        # PATCH +1 meal
        patch_resp2 = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
                                    json={"plus_one_meal": "Gluten-Free"},
                                    headers=auth_headers)
        assert patch_resp2.status_code == 200
        data2 = patch_resp2.json()
        assert data2["plus_one_meal"] == "Gluten-Free"
        print(f"✓ PATCH guest plus_one_meal works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}", headers=auth_headers)
    
    def test_patch_guest_inline_edit_name(self, auth_headers):
        """Test PATCH endpoint for inline name editing"""
        guest_data = {
            "name": f"TEST_InlineEdit_{uuid.uuid4().hex[:6]}",
            "email": "inlineedit@example.com",
            "rsvp_status": "pending",
            "meal_preference": "",
            "plus_one": False,
            "plus_one_name": "",
            "plus_one_meal": "",
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", 
                                   json=guest_data, headers=auth_headers)
        guest_id = create_resp.json()["guest_id"]
        
        # PATCH name
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
                                   json={"name": "Updated Guest Name"},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["name"] == "Updated Guest Name"
        print(f"✓ PATCH guest name (inline edit) works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}", headers=auth_headers)


class TestSeatingFeatures:
    """Seating tab features - PATCH, assign, unassign endpoints"""
    
    @pytest.fixture
    def auth_headers(self):
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL, "password": TEST_PASSWORD
        })
        token = response.json()["token"]
        return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    
    def test_get_seating(self, auth_headers):
        """Test fetching seating tables"""
        response = requests.get(f"{BASE_URL}/api/events/{EVENT_ID}/seating", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"✓ Got {len(data)} seating tables")
        return data
    
    def test_create_table_with_shape(self, auth_headers):
        """Test creating table with shape field"""
        table_data = {
            "table_name": f"TEST_Table_{uuid.uuid4().hex[:6]}",
            "capacity": 10,
            "shape": "rectangle",
            "guests": [],
            "notes": ""
        }
        response = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating", 
                                json=table_data, headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert data["shape"] == "rectangle"
        assert data["capacity"] == 10
        print(f"✓ Created table with shape: {data['table_id']}")
        return data["table_id"]
    
    def test_patch_seating_table_name(self, auth_headers):
        """Test PATCH endpoint for table name"""
        table_data = {
            "table_name": f"TEST_PatchName_{uuid.uuid4().hex[:6]}",
            "capacity": 8,
            "shape": "round",
            "guests": [],
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating", 
                                   json=table_data, headers=auth_headers)
        table_id = create_resp.json()["table_id"]
        
        # PATCH table name
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}",
                                   json={"table_name": "VIP Table"},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["table_name"] == "VIP Table"
        print(f"✓ PATCH seating table_name works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}", headers=auth_headers)
    
    def test_patch_seating_shape(self, auth_headers):
        """Test PATCH endpoint for table shape"""
        table_data = {
            "table_name": f"TEST_PatchShape_{uuid.uuid4().hex[:6]}",
            "capacity": 8,
            "shape": "round",
            "guests": [],
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating", 
                                   json=table_data, headers=auth_headers)
        table_id = create_resp.json()["table_id"]
        
        # PATCH shape
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}",
                                   json={"shape": "rectangle"},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["shape"] == "rectangle"
        print(f"✓ PATCH seating shape works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}", headers=auth_headers)
    
    def test_patch_seating_capacity(self, auth_headers):
        """Test PATCH endpoint for table capacity"""
        table_data = {
            "table_name": f"TEST_PatchCapacity_{uuid.uuid4().hex[:6]}",
            "capacity": 8,
            "shape": "round",
            "guests": [],
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating", 
                                   json=table_data, headers=auth_headers)
        table_id = create_resp.json()["table_id"]
        
        # PATCH capacity
        patch_resp = requests.patch(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}",
                                   json={"capacity": 12},
                                   headers=auth_headers)
        assert patch_resp.status_code == 200
        data = patch_resp.json()
        assert data["capacity"] == 12
        print(f"✓ PATCH seating capacity works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}", headers=auth_headers)
    
    def test_assign_guest_to_table(self, auth_headers):
        """Test POST assign endpoint"""
        # Create a table
        table_data = {
            "table_name": f"TEST_AssignTable_{uuid.uuid4().hex[:6]}",
            "capacity": 8,
            "shape": "round",
            "guests": [],
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating", 
                                   json=table_data, headers=auth_headers)
        table_id = create_resp.json()["table_id"]
        
        # Assign a guest
        assign_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}/assign",
                                   json={"guest_name": "Test Guest"},
                                   headers=auth_headers)
        assert assign_resp.status_code == 200
        data = assign_resp.json()
        assert "Test Guest" in data["guests"]
        print(f"✓ POST assign guest to table works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}", headers=auth_headers)
    
    def test_unassign_guest_from_table(self, auth_headers):
        """Test POST unassign endpoint"""
        # Create a table with a guest
        table_data = {
            "table_name": f"TEST_UnassignTable_{uuid.uuid4().hex[:6]}",
            "capacity": 8,
            "shape": "round",
            "guests": ["Guest To Remove"],
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating", 
                                   json=table_data, headers=auth_headers)
        table_id = create_resp.json()["table_id"]
        
        # Unassign the guest
        unassign_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}/unassign",
                                     json={"guest_name": "Guest To Remove"},
                                     headers=auth_headers)
        assert unassign_resp.status_code == 200
        data = unassign_resp.json()
        assert "Guest To Remove" not in data["guests"]
        print(f"✓ POST unassign guest from table works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}", headers=auth_headers)
    
    def test_assign_multiple_guests(self, auth_headers):
        """Test assigning multiple guests to same table"""
        table_data = {
            "table_name": f"TEST_MultiAssign_{uuid.uuid4().hex[:6]}",
            "capacity": 8,
            "shape": "round",
            "guests": [],
            "notes": ""
        }
        create_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating", 
                                   json=table_data, headers=auth_headers)
        table_id = create_resp.json()["table_id"]
        
        # Assign first guest
        requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}/assign",
                     json={"guest_name": "Guest One"}, headers=auth_headers)
        
        # Assign second guest
        assign_resp = requests.post(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}/assign",
                                   json={"guest_name": "Guest Two"}, headers=auth_headers)
        assert assign_resp.status_code == 200
        data = assign_resp.json()
        assert "Guest One" in data["guests"]
        assert "Guest Two" in data["guests"]
        assert len(data["guests"]) == 2
        print(f"✓ Multiple guest assignment works")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table_id}", headers=auth_headers)


class TestDashboardStats:
    """Dashboard stats endpoint tests"""
    
    @pytest.fixture
    def auth_headers(self):
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL, "password": TEST_PASSWORD
        })
        token = response.json()["token"]
        return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    
    def test_dashboard_stats_structure(self, auth_headers):
        """Test dashboard stats returns correct structure"""
        response = requests.get(f"{BASE_URL}/api/dashboard/stats", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        
        # Check required fields
        assert "total_events" in data
        assert "active_events" in data
        assert "total_guests" in data
        assert "confirmed_guests" in data
        assert "total_vendors" in data
        assert "total_estimated_budget" in data
        assert "total_actual_budget" in data
        assert "total_tasks" in data
        assert "completed_tasks" in data
        assert "upcoming_events" in data
        
        print(f"✓ Dashboard stats structure correct")
        print(f"  - Events: {data['total_events']}, Guests: {data['total_guests']}, Tasks: {data['total_tasks']}")


class TestEventDetail:
    """Event detail endpoint tests"""
    
    @pytest.fixture
    def auth_headers(self):
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL, "password": TEST_PASSWORD
        })
        token = response.json()["token"]
        return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    
    def test_get_event_detail(self, auth_headers):
        """Test fetching event detail"""
        response = requests.get(f"{BASE_URL}/api/events/{EVENT_ID}", headers=auth_headers)
        assert response.status_code == 200
        data = response.json()
        assert "event_id" in data
        assert "title" in data
        assert "status" in data
        print(f"✓ Event detail: {data['title']}")


class TestCleanup:
    """Cleanup test data"""
    
    @pytest.fixture
    def auth_headers(self):
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL, "password": TEST_PASSWORD
        })
        token = response.json()["token"]
        return {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    
    def test_cleanup_test_budget_items(self, auth_headers):
        """Clean up TEST_ prefixed budget items"""
        response = requests.get(f"{BASE_URL}/api/events/{EVENT_ID}/budget", headers=auth_headers)
        items = response.json()
        deleted = 0
        for item in items:
            if item.get("description", "").startswith("TEST_"):
                requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/budget/{item['item_id']}", 
                              headers=auth_headers)
                deleted += 1
        print(f"✓ Cleaned up {deleted} test budget items")
    
    def test_cleanup_test_guests(self, auth_headers):
        """Clean up TEST_ prefixed guests"""
        response = requests.get(f"{BASE_URL}/api/events/{EVENT_ID}/guests", headers=auth_headers)
        guests = response.json()
        deleted = 0
        for guest in guests:
            if guest.get("name", "").startswith("TEST_"):
                requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest['guest_id']}", 
                              headers=auth_headers)
                deleted += 1
        print(f"✓ Cleaned up {deleted} test guests")
    
    def test_cleanup_test_tables(self, auth_headers):
        """Clean up TEST_ prefixed seating tables"""
        response = requests.get(f"{BASE_URL}/api/events/{EVENT_ID}/seating", headers=auth_headers)
        tables = response.json()
        deleted = 0
        for table in tables:
            if table.get("table_name", "").startswith("TEST_"):
                requests.delete(f"{BASE_URL}/api/events/{EVENT_ID}/seating/{table['table_id']}", 
                              headers=auth_headers)
                deleted += 1
        print(f"✓ Cleaned up {deleted} test tables")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
