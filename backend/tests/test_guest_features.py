"""
Guest Management Feature Tests
Tests for: unlimited dependents, meal dropdown, phone column, auto-save, RSVP dropdown
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

# Test credentials
TEST_EMAIL = "test_smoke@example.com"
TEST_PASSWORD = "Test1234"
EVENT_ID = "51eb6a08-bdcc-4f06-8f5f-7018f35d2ece"

# Meal options as per requirements
MEAL_OPTIONS = ['', 'Beef', 'Chicken', 'Fish', 'Vegetarian', 'Vegan', 'Gluten-Free']
RSVP_OPTIONS = ['pending', 'confirmed', 'declined', 'maybe']


class TestGuestManagement:
    """Guest management endpoint tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Login and get auth token"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
        
        # Login
        response = self.session.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD
        })
        assert response.status_code == 200, f"Login failed: {response.text}"
        data = response.json()
        self.token = data.get("token")
        self.session.headers.update({"Authorization": f"Bearer {self.token}"})
        
        yield
        
        # Cleanup: delete any TEST_ prefixed guests
        try:
            guests = self.session.get(f"{BASE_URL}/api/events/{EVENT_ID}/guests").json()
            for g in guests:
                if g.get("name", "").startswith("TEST_"):
                    self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{g['guest_id']}")
        except:
            pass
    
    # ── GET Guests ──────────────────────────────────────────
    def test_get_guests_returns_list(self):
        """GET /api/events/{event_id}/guests returns list of guests"""
        response = self.session.get(f"{BASE_URL}/api/events/{EVENT_ID}/guests")
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"Found {len(data)} guests")
    
    def test_guest_has_required_fields(self):
        """Guests have all required fields including phone and dependents"""
        response = self.session.get(f"{BASE_URL}/api/events/{EVENT_ID}/guests")
        assert response.status_code == 200
        guests = response.json()
        
        if len(guests) > 0:
            guest = guests[0]
            # Check required fields exist
            assert "guest_id" in guest
            assert "name" in guest
            assert "email" in guest
            assert "phone" in guest  # New phone field
            assert "rsvp_status" in guest
            assert "meal_preference" in guest
            assert "dependents" in guest  # New dependents array
            print(f"Guest fields verified: {list(guest.keys())}")
    
    # ── POST Create Guest ───────────────────────────────────
    def test_create_guest_basic(self):
        """POST /api/events/{event_id}/guests creates a new guest"""
        payload = {
            "name": "TEST_Basic Guest",
            "email": "test_basic@example.com",
            "phone": "+1234567890",
            "rsvp_status": "pending",
            "meal_preference": "Chicken",
            "dependents": [],
            "notes": "Test guest"
        }
        response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["name"] == payload["name"]
        assert data["email"] == payload["email"]
        assert data["phone"] == payload["phone"]
        assert data["meal_preference"] == payload["meal_preference"]
        assert "guest_id" in data
        print(f"Created guest: {data['guest_id']}")
        
        # Cleanup
        self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{data['guest_id']}")
    
    def test_create_guest_with_dependents(self):
        """POST /api/events/{event_id}/guests creates guest with dependents array"""
        payload = {
            "name": "TEST_Parent Guest",
            "email": "test_parent@example.com",
            "phone": "+1987654321",
            "rsvp_status": "confirmed",
            "meal_preference": "Beef",
            "dependents": [
                {"name": "Child One", "meal_preference": "Chicken"},
                {"name": "Child Two", "meal_preference": "Vegetarian"}
            ],
            "notes": "Family of 3"
        }
        response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json=payload)
        assert response.status_code == 200
        data = response.json()
        
        assert data["name"] == payload["name"]
        assert len(data["dependents"]) == 2
        assert data["dependents"][0]["name"] == "Child One"
        assert data["dependents"][0]["meal_preference"] == "Chicken"
        assert data["dependents"][1]["name"] == "Child Two"
        assert data["dependents"][1]["meal_preference"] == "Vegetarian"
        print(f"Created guest with {len(data['dependents'])} dependents")
        
        # Cleanup
        self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{data['guest_id']}")
    
    def test_create_guest_all_meal_options(self):
        """Verify all meal options are accepted"""
        for meal in MEAL_OPTIONS:
            payload = {
                "name": f"TEST_Meal_{meal or 'Empty'}",
                "email": "",
                "phone": "",
                "rsvp_status": "pending",
                "meal_preference": meal,
                "dependents": [],
                "notes": ""
            }
            response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json=payload)
            assert response.status_code == 200, f"Failed for meal: {meal}"
            data = response.json()
            assert data["meal_preference"] == meal
            
            # Cleanup
            self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{data['guest_id']}")
        
        print(f"All {len(MEAL_OPTIONS)} meal options accepted")
    
    def test_create_guest_all_rsvp_options(self):
        """Verify all RSVP options are accepted"""
        for rsvp in RSVP_OPTIONS:
            payload = {
                "name": f"TEST_RSVP_{rsvp}",
                "email": "",
                "phone": "",
                "rsvp_status": rsvp,
                "meal_preference": "",
                "dependents": [],
                "notes": ""
            }
            response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json=payload)
            assert response.status_code == 200, f"Failed for RSVP: {rsvp}"
            data = response.json()
            assert data["rsvp_status"] == rsvp
            
            # Cleanup
            self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{data['guest_id']}")
        
        print(f"All {len(RSVP_OPTIONS)} RSVP options accepted")
    
    # ── PATCH Update Guest ──────────────────────────────────
    def test_patch_guest_rsvp_status(self):
        """PATCH /api/events/{event_id}/guests/{guest_id} updates RSVP status"""
        # Create guest first
        create_response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json={
            "name": "TEST_RSVP_Update",
            "email": "",
            "phone": "",
            "rsvp_status": "pending",
            "meal_preference": "",
            "dependents": [],
            "notes": ""
        })
        guest_id = create_response.json()["guest_id"]
        
        # Patch RSVP status
        patch_response = self.session.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
            json={"rsvp_status": "confirmed"}
        )
        assert patch_response.status_code == 200
        data = patch_response.json()
        assert data["rsvp_status"] == "confirmed"
        
        # Verify persistence
        get_response = self.session.get(f"{BASE_URL}/api/events/{EVENT_ID}/guests")
        guests = get_response.json()
        updated_guest = next((g for g in guests if g["guest_id"] == guest_id), None)
        assert updated_guest is not None
        assert updated_guest["rsvp_status"] == "confirmed"
        print("RSVP status update verified")
        
        # Cleanup
        self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}")
    
    def test_patch_guest_meal_preference(self):
        """PATCH /api/events/{event_id}/guests/{guest_id} updates meal preference"""
        # Create guest first
        create_response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json={
            "name": "TEST_Meal_Update",
            "email": "",
            "phone": "",
            "rsvp_status": "pending",
            "meal_preference": "",
            "dependents": [],
            "notes": ""
        })
        guest_id = create_response.json()["guest_id"]
        
        # Patch meal preference
        patch_response = self.session.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
            json={"meal_preference": "Vegan"}
        )
        assert patch_response.status_code == 200
        data = patch_response.json()
        assert data["meal_preference"] == "Vegan"
        print("Meal preference update verified")
        
        # Cleanup
        self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}")
    
    def test_patch_guest_phone(self):
        """PATCH /api/events/{event_id}/guests/{guest_id} updates phone number"""
        # Create guest first
        create_response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json={
            "name": "TEST_Phone_Update",
            "email": "",
            "phone": "",
            "rsvp_status": "pending",
            "meal_preference": "",
            "dependents": [],
            "notes": ""
        })
        guest_id = create_response.json()["guest_id"]
        
        # Patch phone
        patch_response = self.session.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
            json={"phone": "+15551234567"}
        )
        assert patch_response.status_code == 200
        data = patch_response.json()
        assert data["phone"] == "+15551234567"
        print("Phone update verified")
        
        # Cleanup
        self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}")
    
    def test_patch_guest_dependents_array(self):
        """PATCH /api/events/{event_id}/guests/{guest_id} accepts dependents array"""
        # Create guest first
        create_response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json={
            "name": "TEST_Dependents_Update",
            "email": "",
            "phone": "",
            "rsvp_status": "pending",
            "meal_preference": "",
            "dependents": [],
            "notes": ""
        })
        guest_id = create_response.json()["guest_id"]
        
        # Patch with dependents
        new_dependents = [
            {"name": "Dependent A", "meal_preference": "Fish"},
            {"name": "Dependent B", "meal_preference": "Gluten-Free"},
            {"name": "Dependent C", "meal_preference": "Beef"}
        ]
        patch_response = self.session.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
            json={"dependents": new_dependents}
        )
        assert patch_response.status_code == 200
        data = patch_response.json()
        assert len(data["dependents"]) == 3
        assert data["dependents"][0]["name"] == "Dependent A"
        assert data["dependents"][1]["meal_preference"] == "Gluten-Free"
        print(f"Dependents array update verified: {len(data['dependents'])} dependents")
        
        # Cleanup
        self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}")
    
    def test_patch_guest_name(self):
        """PATCH /api/events/{event_id}/guests/{guest_id} updates name"""
        # Create guest first
        create_response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json={
            "name": "TEST_Name_Original",
            "email": "",
            "phone": "",
            "rsvp_status": "pending",
            "meal_preference": "",
            "dependents": [],
            "notes": ""
        })
        guest_id = create_response.json()["guest_id"]
        
        # Patch name
        patch_response = self.session.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
            json={"name": "TEST_Name_Updated"}
        )
        assert patch_response.status_code == 200
        data = patch_response.json()
        assert data["name"] == "TEST_Name_Updated"
        print("Name update verified")
        
        # Cleanup
        self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}")
    
    def test_patch_guest_notes(self):
        """PATCH /api/events/{event_id}/guests/{guest_id} updates notes/allergies"""
        # Create guest first
        create_response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json={
            "name": "TEST_Notes_Update",
            "email": "",
            "phone": "",
            "rsvp_status": "pending",
            "meal_preference": "",
            "dependents": [],
            "notes": ""
        })
        guest_id = create_response.json()["guest_id"]
        
        # Patch notes
        patch_response = self.session.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
            json={"notes": "Allergic to nuts"}
        )
        assert patch_response.status_code == 200
        data = patch_response.json()
        assert data["notes"] == "Allergic to nuts"
        print("Notes update verified")
        
        # Cleanup
        self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}")
    
    # ── DELETE Guest ────────────────────────────────────────
    def test_delete_guest(self):
        """DELETE /api/events/{event_id}/guests/{guest_id} removes guest"""
        # Create guest first
        create_response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json={
            "name": "TEST_Delete_Me",
            "email": "",
            "phone": "",
            "rsvp_status": "pending",
            "meal_preference": "",
            "dependents": [],
            "notes": ""
        })
        guest_id = create_response.json()["guest_id"]
        
        # Delete
        delete_response = self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}")
        assert delete_response.status_code == 200
        
        # Verify deletion
        get_response = self.session.get(f"{BASE_URL}/api/events/{EVENT_ID}/guests")
        guests = get_response.json()
        deleted_guest = next((g for g in guests if g["guest_id"] == guest_id), None)
        assert deleted_guest is None
        print("Guest deletion verified")
    
    # ── Existing Guests Verification ────────────────────────
    def test_existing_guests_data(self):
        """Verify existing guests have expected data structure"""
        response = self.session.get(f"{BASE_URL}/api/events/{EVENT_ID}/guests")
        assert response.status_code == 200
        guests = response.json()
        
        print(f"\nExisting guests in event {EVENT_ID}:")
        for g in guests:
            deps = g.get("dependents", [])
            plus_one = g.get("plus_one_name", "")
            dep_info = f"dependents: {len(deps)}" if deps else (f"plus_one: {plus_one}" if plus_one else "no dependents")
            print(f"  - {g['name']}: RSVP={g['rsvp_status']}, meal={g.get('meal_preference', '-')}, {dep_info}")
        
        assert len(guests) > 0, "Expected at least one guest in the event"


class TestGuestModel:
    """Test GuestCreate model has all required fields"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Login and get auth token"""
        self.session = requests.Session()
        self.session.headers.update({"Content-Type": "application/json"})
        
        response = self.session.post(f"{BASE_URL}/api/auth/login", json={
            "email": TEST_EMAIL,
            "password": TEST_PASSWORD
        })
        assert response.status_code == 200
        self.token = response.json().get("token")
        self.session.headers.update({"Authorization": f"Bearer {self.token}"})
    
    def test_guest_model_accepts_dependents_field(self):
        """GuestCreate model accepts dependents field"""
        payload = {
            "name": "TEST_Model_Check",
            "email": "model@test.com",
            "phone": "+1111111111",
            "rsvp_status": "pending",
            "meal_preference": "Chicken",
            "dependents": [{"name": "Dep1", "meal_preference": "Beef"}],
            "notes": "Model test"
        }
        response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert "dependents" in data
        assert len(data["dependents"]) == 1
        
        # Cleanup
        self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{data['guest_id']}")
        print("GuestCreate model accepts dependents field")
    
    def test_patch_allowed_fields_include_dependents(self):
        """PATCH endpoint allows dependents in update"""
        # Create guest
        create_response = self.session.post(f"{BASE_URL}/api/events/{EVENT_ID}/guests", json={
            "name": "TEST_Patch_Fields",
            "email": "",
            "phone": "",
            "rsvp_status": "pending",
            "meal_preference": "",
            "dependents": [],
            "notes": ""
        })
        guest_id = create_response.json()["guest_id"]
        
        # Patch with dependents
        patch_response = self.session.patch(
            f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}",
            json={"dependents": [{"name": "New Dep", "meal_preference": "Fish"}]}
        )
        assert patch_response.status_code == 200
        assert len(patch_response.json()["dependents"]) == 1
        
        # Cleanup
        self.session.delete(f"{BASE_URL}/api/events/{EVENT_ID}/guests/{guest_id}")
        print("PATCH endpoint allows dependents field")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
