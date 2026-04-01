"""
Test suite for Seating Planner and Quick-Add Templates features.
Tests: seating CRUD, assign/unassign guests, template application, route splitting verification.
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials from review request
TEST_EMAIL = "test2@eventcraft.com"
TEST_PASSWORD = "Test123!"
TEST_EVENT_ID = "45e9ffbe-a5bf-4d86-92cd-dbfbe302a29e"


class TestHealthAndRoutes:
    """Verify backend health and route splitting"""
    
    def test_health_endpoint(self):
        """Health endpoint should return ok"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data.get("status") == "ok"
        print("PASS: Health endpoint returns ok")
    
    def test_pricing_endpoint(self):
        """Pricing endpoint should return tier info"""
        response = requests.get(f"{BASE_URL}/api/pricing")
        assert response.status_code == 200
        data = response.json()
        assert "tiers" in data
        assert len(data["tiers"]) == 2
        print("PASS: Pricing endpoint returns tier info")


class TestAuthentication:
    """Test auth login/register flows"""
    
    def test_login_success(self):
        """Login with valid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert "user" in data
        assert data["user"]["email"] == TEST_EMAIL
        print(f"PASS: Login successful for {TEST_EMAIL}")
        return data["token"]
    
    def test_login_invalid_credentials(self):
        """Login with invalid credentials should fail"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "wrong@example.com",
            "password": "wrongpass"
        })
        assert response.status_code == 401
        print("PASS: Invalid login returns 401")
    
    def test_register_duplicate_email(self):
        """Register with existing email should fail"""
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "email": TEST_EMAIL,
            "password": "Test123!",
            "name": "Test User"
        })
        assert response.status_code == 400
        print("PASS: Duplicate email registration returns 400")


@pytest.fixture
def auth_token():
    """Get authentication token"""
    response = requests.post(f"{BASE_URL}/api/auth/login", json={
        "email": TEST_EMAIL,
        "password": TEST_PASSWORD
    })
    if response.status_code == 200:
        return response.json().get("token")
    pytest.skip("Authentication failed")


@pytest.fixture
def auth_headers(auth_token):
    """Get headers with auth token"""
    return {"Authorization": f"Bearer {auth_token}", "Content-Type": "application/json"}


class TestSeatingCRUD:
    """Test seating table CRUD operations"""
    
    def test_get_seating_tables(self, auth_headers):
        """Get seating tables for event"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"PASS: Get seating returns {len(data)} tables")
        return data
    
    def test_create_seating_table(self, auth_headers):
        """Create a new seating table"""
        table_name = f"TEST_Table_{uuid.uuid4().hex[:6]}"
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating",
            headers=auth_headers,
            json={
                "table_name": table_name,
                "capacity": 8,
                "shape": "round",
                "guests": [],
                "notes": "Test table"
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["table_name"] == table_name
        assert data["capacity"] == 8
        assert data["shape"] == "round"
        assert "table_id" in data
        print(f"PASS: Created table {table_name}")
        return data
    
    def test_update_seating_table(self, auth_headers):
        """Update a seating table"""
        # First create a table
        table_name = f"TEST_Update_{uuid.uuid4().hex[:6]}"
        create_resp = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating",
            headers=auth_headers,
            json={"table_name": table_name, "capacity": 6, "shape": "round"}
        )
        assert create_resp.status_code == 200
        table_id = create_resp.json()["table_id"]
        
        # Update the table
        response = requests.patch(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating/{table_id}",
            headers=auth_headers,
            json={"capacity": 10, "shape": "rectangle"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["capacity"] == 10
        assert data["shape"] == "rectangle"
        print(f"PASS: Updated table {table_id}")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating/{table_id}", headers=auth_headers)
        return data
    
    def test_delete_seating_table(self, auth_headers):
        """Delete a seating table"""
        # First create a table
        table_name = f"TEST_Delete_{uuid.uuid4().hex[:6]}"
        create_resp = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating",
            headers=auth_headers,
            json={"table_name": table_name, "capacity": 4, "shape": "round"}
        )
        assert create_resp.status_code == 200
        table_id = create_resp.json()["table_id"]
        
        # Delete the table
        response = requests.delete(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating/{table_id}",
            headers=auth_headers
        )
        assert response.status_code == 200
        print(f"PASS: Deleted table {table_id}")
        
        # Verify deletion
        get_resp = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating",
            headers=auth_headers
        )
        tables = get_resp.json()
        assert not any(t["table_id"] == table_id for t in tables)
        print("PASS: Table no longer exists after deletion")


class TestSeatingAssignment:
    """Test guest assignment/unassignment to tables"""
    
    def test_assign_guest_to_table(self, auth_headers):
        """Assign a guest to a table"""
        # Create a test table
        table_name = f"TEST_Assign_{uuid.uuid4().hex[:6]}"
        create_resp = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating",
            headers=auth_headers,
            json={"table_name": table_name, "capacity": 8, "shape": "round", "guests": []}
        )
        assert create_resp.status_code == 200
        table_id = create_resp.json()["table_id"]
        
        # Assign a guest
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating/{table_id}/assign",
            headers=auth_headers,
            json={"guest_name": "Alice Smith"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "Alice Smith" in data.get("guests", [])
        print(f"PASS: Assigned Alice Smith to table {table_id}")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating/{table_id}", headers=auth_headers)
        return data
    
    def test_unassign_guest_from_table(self, auth_headers):
        """Unassign a guest from a table"""
        # Create a test table with a guest
        table_name = f"TEST_Unassign_{uuid.uuid4().hex[:6]}"
        create_resp = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating",
            headers=auth_headers,
            json={"table_name": table_name, "capacity": 8, "shape": "round", "guests": ["Bob Jones"]}
        )
        assert create_resp.status_code == 200
        table_id = create_resp.json()["table_id"]
        
        # Unassign the guest
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating/{table_id}/unassign",
            headers=auth_headers,
            json={"guest_name": "Bob Jones"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "Bob Jones" not in data.get("guests", [])
        print(f"PASS: Unassigned Bob Jones from table {table_id}")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating/{table_id}", headers=auth_headers)
        return data
    
    def test_assign_without_guest_name_fails(self, auth_headers):
        """Assign without guest_name should fail"""
        # Create a test table
        table_name = f"TEST_NoName_{uuid.uuid4().hex[:6]}"
        create_resp = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating",
            headers=auth_headers,
            json={"table_name": table_name, "capacity": 8, "shape": "round"}
        )
        table_id = create_resp.json()["table_id"]
        
        # Try to assign without guest_name
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating/{table_id}/assign",
            headers=auth_headers,
            json={}
        )
        assert response.status_code == 400
        print("PASS: Assign without guest_name returns 400")
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating/{table_id}", headers=auth_headers)


class TestQuickAddTemplates:
    """Test Quick-Add Template functionality"""
    
    def test_get_wedding_template(self):
        """Get wedding template"""
        response = requests.get(f"{BASE_URL}/api/templates/wedding")
        assert response.status_code == 200
        data = response.json()
        assert "budget" in data
        assert len(data["budget"]) == 8  # Wedding has 8 budget items
        print(f"PASS: Wedding template has {len(data['budget'])} budget items")
    
    def test_get_corporate_template(self):
        """Get corporate template"""
        response = requests.get(f"{BASE_URL}/api/templates/corporate")
        assert response.status_code == 200
        data = response.json()
        assert "budget" in data
        assert len(data["budget"]) == 7  # Corporate has 7 budget items
        print(f"PASS: Corporate template has {len(data['budget'])} budget items")
    
    def test_get_birthday_template(self):
        """Get birthday template"""
        response = requests.get(f"{BASE_URL}/api/templates/birthday")
        assert response.status_code == 200
        data = response.json()
        assert "budget" in data
        assert len(data["budget"]) == 6  # Birthday has 6 budget items
        print(f"PASS: Birthday template has {len(data['budget'])} budget items")
    
    def test_get_conference_template(self):
        """Get conference template"""
        response = requests.get(f"{BASE_URL}/api/templates/conference")
        assert response.status_code == 200
        data = response.json()
        assert "budget" in data
        assert len(data["budget"]) == 7  # Conference has 7 budget items
        print(f"PASS: Conference template has {len(data['budget'])} budget items")
    
    def test_get_social_template(self):
        """Get social template"""
        response = requests.get(f"{BASE_URL}/api/templates/social")
        assert response.status_code == 200
        data = response.json()
        assert "budget" in data
        assert len(data["budget"]) == 5  # Social has 5 budget items
        print(f"PASS: Social template has {len(data['budget'])} budget items")
    
    def test_get_custom_template(self):
        """Get custom template"""
        response = requests.get(f"{BASE_URL}/api/templates/custom")
        assert response.status_code == 200
        data = response.json()
        assert "budget" in data
        assert len(data["budget"]) == 3  # Custom has 3 budget items
        print(f"PASS: Custom template has {len(data['budget'])} budget items")
    
    def test_get_unknown_template_returns_custom(self):
        """Unknown template type should return custom template"""
        response = requests.get(f"{BASE_URL}/api/templates/unknown_type")
        assert response.status_code == 200
        data = response.json()
        assert "budget" in data
        assert len(data["budget"]) == 3  # Falls back to custom
        print("PASS: Unknown template type returns custom template")
    
    def test_apply_template_to_event(self, auth_headers):
        """Apply template to event creates budget items"""
        # Get current budget count
        budget_resp = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/budget",
            headers=auth_headers
        )
        initial_count = len(budget_resp.json())
        
        # Apply birthday template (6 items)
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/apply-template",
            headers=auth_headers,
            json={"event_type": "birthday"}
        )
        assert response.status_code == 200
        data = response.json()
        assert data["budget_added"] == 6
        assert data["total_estimated"] > 0
        print(f"PASS: Applied birthday template, added {data['budget_added']} items, total ${data['total_estimated']}")
        
        # Verify budget items were added
        budget_resp = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/budget",
            headers=auth_headers
        )
        new_count = len(budget_resp.json())
        assert new_count == initial_count + 6
        print(f"PASS: Budget count increased from {initial_count} to {new_count}")


class TestBudgetCRUD:
    """Test budget CRUD operations"""
    
    def test_get_budget_items(self, auth_headers):
        """Get budget items for event"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/budget",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"PASS: Get budget returns {len(data)} items")
        return data
    
    def test_create_budget_item(self, auth_headers):
        """Create a budget item"""
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/budget",
            headers=auth_headers,
            json={
                "category": "Miscellaneous",
                "description": "TEST_Budget_Item",
                "estimated_cost": 500,
                "actual_cost": 0,
                "amount_paid": 0
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert data["category"] == "Miscellaneous"
        assert data["description"] == "TEST_Budget_Item"
        assert "item_id" in data
        print(f"PASS: Created budget item {data['item_id']}")
        return data


class TestGuestsCRUD:
    """Test guests CRUD operations"""
    
    def test_get_guests(self, auth_headers):
        """Get guests for event"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/guests",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"PASS: Get guests returns {len(data)} guests")
        return data


class TestVendorsCRUD:
    """Test vendors CRUD operations"""
    
    def test_get_vendors(self, auth_headers):
        """Get vendors for event"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/vendors",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"PASS: Get vendors returns {len(data)} vendors")
        return data


class TestTasksCRUD:
    """Test tasks CRUD operations"""
    
    def test_get_tasks(self, auth_headers):
        """Get tasks for event"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/tasks",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"PASS: Get tasks returns {len(data)} tasks")
        return data


class TestEventsCRUD:
    """Test events CRUD operations"""
    
    def test_get_events(self, auth_headers):
        """Get all events for user"""
        response = requests.get(
            f"{BASE_URL}/api/events",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"PASS: Get events returns {len(data)} events")
        return data
    
    def test_get_single_event(self, auth_headers):
        """Get single event by ID"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}",
            headers=auth_headers
        )
        assert response.status_code == 200
        data = response.json()
        assert data["event_id"] == TEST_EVENT_ID
        print(f"PASS: Get event {TEST_EVENT_ID}")
        return data


class TestCleanup:
    """Cleanup test data"""
    
    def test_cleanup_test_tables(self, auth_headers):
        """Remove TEST_ prefixed tables"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating",
            headers=auth_headers
        )
        tables = response.json()
        deleted = 0
        for table in tables:
            if table.get("table_name", "").startswith("TEST_"):
                requests.delete(
                    f"{BASE_URL}/api/events/{TEST_EVENT_ID}/seating/{table['table_id']}",
                    headers=auth_headers
                )
                deleted += 1
        print(f"PASS: Cleaned up {deleted} test tables")
    
    def test_cleanup_test_budget_items(self, auth_headers):
        """Remove TEST_ prefixed budget items"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/budget",
            headers=auth_headers
        )
        items = response.json()
        deleted = 0
        for item in items:
            if item.get("description", "").startswith("TEST_") or item.get("notes") == "Added from template":
                requests.delete(
                    f"{BASE_URL}/api/events/{TEST_EVENT_ID}/budget/{item['item_id']}",
                    headers=auth_headers
                )
                deleted += 1
        print(f"PASS: Cleaned up {deleted} test budget items")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
