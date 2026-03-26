#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime, timedelta

class EventPlannerAPITester:
    def __init__(self, base_url="https://30443c19-af01-4d6d-ae74-74cefabe5725.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.test_event_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
            self.failed_tests.append({"test": name, "error": details})

    def make_request(self, method, endpoint, data=None, expected_status=200):
        """Make HTTP request with proper headers"""
        url = f"{self.base_url}{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if self.token:
            headers['Authorization'] = f'Bearer {self.token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)
            else:
                return False, f"Unsupported method: {method}"

            success = response.status_code == expected_status
            if success:
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                try:
                    error_detail = response.json().get('detail', f'Status {response.status_code}')
                except:
                    error_detail = f'Status {response.status_code}'
                return False, error_detail

        except requests.exceptions.RequestException as e:
            return False, f"Request failed: {str(e)}"

    def test_health_check(self):
        """Test health endpoint"""
        success, response = self.make_request('GET', '/api/health')
        self.log_test("Health Check", success and response.get('status') == 'ok', 
                     "Health endpoint not responding correctly" if not success else "")

    def test_user_registration(self):
        """Test user registration"""
        timestamp = datetime.now().strftime('%H%M%S')
        test_user = {
            "name": f"Test User {timestamp}",
            "email": f"test{timestamp}@example.com",
            "password": "testpass123"
        }
        
        success, response = self.make_request('POST', '/api/auth/register', test_user)
        if success and 'token' in response and 'user' in response:
            self.token = response['token']
            self.user_id = response['user']['user_id']
            self.log_test("User Registration", True)
            return True
        else:
            self.log_test("User Registration", False, str(response))
            return False

    def test_user_login(self):
        """Test user login with existing credentials"""
        if not self.token:
            self.log_test("User Login", False, "No token from registration")
            return False
            
        # Test /api/auth/me to verify token works
        success, response = self.make_request('GET', '/api/auth/me')
        self.log_test("Get Current User", success and 'user_id' in response, 
                     str(response) if not success else "")
        return success

    def test_create_event(self):
        """Test event creation"""
        if not self.token:
            self.log_test("Create Event", False, "No authentication token")
            return False

        event_data = {
            "title": "Test Corporate Event",
            "event_type": "corporate",
            "date": (datetime.now() + timedelta(days=30)).strftime('%Y-%m-%d'),
            "end_date": (datetime.now() + timedelta(days=31)).strftime('%Y-%m-%d'),
            "location": "Grand Ballroom",
            "description": "Annual company meeting",
            "budget_total": 50000,
            "guest_count_estimate": 100,
            "status": "planning"
        }

        success, response = self.make_request('POST', '/api/events', event_data, 200)
        if success and 'event_id' in response:
            self.test_event_id = response['event_id']
            self.log_test("Create Event", True)
            return True
        else:
            self.log_test("Create Event", False, str(response))
            return False

    def test_get_events(self):
        """Test getting all events"""
        success, response = self.make_request('GET', '/api/events')
        self.log_test("Get Events", success and isinstance(response, list), 
                     str(response) if not success else "")
        return success

    def test_get_single_event(self):
        """Test getting single event"""
        if not self.test_event_id:
            self.log_test("Get Single Event", False, "No test event ID")
            return False

        success, response = self.make_request('GET', f'/api/events/{self.test_event_id}')
        self.log_test("Get Single Event", success and response.get('event_id') == self.test_event_id,
                     str(response) if not success else "")
        return success

    def test_update_event(self):
        """Test updating event"""
        if not self.test_event_id:
            self.log_test("Update Event", False, "No test event ID")
            return False

        update_data = {
            "title": "Updated Test Event",
            "status": "in_progress"
        }

        success, response = self.make_request('PUT', f'/api/events/{self.test_event_id}', update_data)
        self.log_test("Update Event", success and response.get('title') == "Updated Test Event",
                     str(response) if not success else "")
        return success

    def test_vendors_crud(self):
        """Test vendor CRUD operations"""
        if not self.test_event_id:
            self.log_test("Vendors CRUD", False, "No test event ID")
            return False

        # Create vendor
        vendor_data = {
            "name": "Test Catering Co",
            "category": "Catering",
            "contact_email": "contact@testcatering.com",
            "contact_phone": "555-0123",
            "cost": 15000,
            "status": "pending",
            "notes": "Specializes in corporate events"
        }

        success, vendor = self.make_request('POST', f'/api/events/{self.test_event_id}/vendors', vendor_data)
        if not success:
            self.log_test("Create Vendor", False, str(vendor))
            return False

        vendor_id = vendor.get('vendor_id')
        self.log_test("Create Vendor", True)

        # Get vendors
        success, vendors = self.make_request('GET', f'/api/events/{self.test_event_id}/vendors')
        self.log_test("Get Vendors", success and isinstance(vendors, list) and len(vendors) > 0,
                     str(vendors) if not success else "")

        # Delete vendor
        if vendor_id:
            success, response = self.make_request('DELETE', f'/api/events/{self.test_event_id}/vendors/{vendor_id}')
            self.log_test("Delete Vendor", success, str(response) if not success else "")

        return True

    def test_budget_crud(self):
        """Test budget CRUD operations"""
        if not self.test_event_id:
            self.log_test("Budget CRUD", False, "No test event ID")
            return False

        # Create budget item
        budget_data = {
            "category": "Venue",
            "description": "Main event hall rental",
            "estimated_cost": 20000,
            "actual_cost": 18500,
            "paid": True,
            "notes": "Includes setup and cleanup"
        }

        success, budget_item = self.make_request('POST', f'/api/events/{self.test_event_id}/budget', budget_data)
        if not success:
            self.log_test("Create Budget Item", False, str(budget_item))
            return False

        item_id = budget_item.get('item_id')
        self.log_test("Create Budget Item", True)

        # Get budget items
        success, budget = self.make_request('GET', f'/api/events/{self.test_event_id}/budget')
        self.log_test("Get Budget Items", success and isinstance(budget, list) and len(budget) > 0,
                     str(budget) if not success else "")

        # Delete budget item
        if item_id:
            success, response = self.make_request('DELETE', f'/api/events/{self.test_event_id}/budget/{item_id}')
            self.log_test("Delete Budget Item", success, str(response) if not success else "")

        return True

    def test_guests_crud(self):
        """Test guest CRUD operations"""
        if not self.test_event_id:
            self.log_test("Guests CRUD", False, "No test event ID")
            return False

        # Create guest
        guest_data = {
            "name": "John Doe",
            "email": "john.doe@example.com",
            "phone": "555-0199",
            "rsvp_status": "confirmed",
            "meal_preference": "Vegetarian",
            "plus_one": True,
            "table_number": 5,
            "notes": "VIP guest"
        }

        success, guest = self.make_request('POST', f'/api/events/{self.test_event_id}/guests', guest_data)
        if not success:
            self.log_test("Create Guest", False, str(guest))
            return False

        guest_id = guest.get('guest_id')
        self.log_test("Create Guest", True)

        # Get guests
        success, guests = self.make_request('GET', f'/api/events/{self.test_event_id}/guests')
        self.log_test("Get Guests", success and isinstance(guests, list) and len(guests) > 0,
                     str(guests) if not success else "")

        # Update guest RSVP
        if guest_id:
            update_data = {**guest_data, "rsvp_status": "declined"}
            success, response = self.make_request('PUT', f'/api/events/{self.test_event_id}/guests/{guest_id}', update_data)
            self.log_test("Update Guest", success, str(response) if not success else "")

            # Delete guest
            success, response = self.make_request('DELETE', f'/api/events/{self.test_event_id}/guests/{guest_id}')
            self.log_test("Delete Guest", success, str(response) if not success else "")

        return True

    def test_tasks_crud(self):
        """Test task CRUD operations"""
        if not self.test_event_id:
            self.log_test("Tasks CRUD", False, "No test event ID")
            return False

        # Create task
        task_data = {
            "title": "Book photographer",
            "description": "Find and book event photographer",
            "due_date": (datetime.now() + timedelta(days=14)).strftime('%Y-%m-%d'),
            "priority": "high",
            "status": "pending",
            "assigned_to": "Event Coordinator"
        }

        success, task = self.make_request('POST', f'/api/events/{self.test_event_id}/tasks', task_data)
        if not success:
            self.log_test("Create Task", False, str(task))
            return False

        task_id = task.get('task_id')
        self.log_test("Create Task", True)

        # Get tasks
        success, tasks = self.make_request('GET', f'/api/events/{self.test_event_id}/tasks')
        self.log_test("Get Tasks", success and isinstance(tasks, list) and len(tasks) > 0,
                     str(tasks) if not success else "")

        # Update task status
        if task_id:
            update_data = {**task_data, "status": "completed"}
            success, response = self.make_request('PUT', f'/api/events/{self.test_event_id}/tasks/{task_id}', update_data)
            self.log_test("Update Task", success, str(response) if not success else "")

            # Delete task
            success, response = self.make_request('DELETE', f'/api/events/{self.test_event_id}/tasks/{task_id}')
            self.log_test("Delete Task", success, str(response) if not success else "")

        return True

    def test_seating_crud(self):
        """Test seating CRUD operations"""
        if not self.test_event_id:
            self.log_test("Seating CRUD", False, "No test event ID")
            return False

        # Create seating table
        seating_data = {
            "table_name": "VIP Table 1",
            "capacity": 8,
            "guests": ["John Doe", "Jane Smith"],
            "notes": "Near the stage"
        }

        success, table = self.make_request('POST', f'/api/events/{self.test_event_id}/seating', seating_data)
        if not success:
            self.log_test("Create Seating Table", False, str(table))
            return False

        table_id = table.get('table_id')
        self.log_test("Create Seating Table", True)

        # Get seating
        success, seating = self.make_request('GET', f'/api/events/{self.test_event_id}/seating')
        self.log_test("Get Seating", success and isinstance(seating, list) and len(seating) > 0,
                     str(seating) if not success else "")

        # Delete seating table
        if table_id:
            success, response = self.make_request('DELETE', f'/api/events/{self.test_event_id}/seating/{table_id}')
            self.log_test("Delete Seating Table", success, str(response) if not success else "")

        return True

    def test_dashboard_stats(self):
        """Test dashboard statistics"""
        success, response = self.make_request('GET', '/api/dashboard/stats')
        expected_fields = ['total_events', 'active_events', 'total_guests', 'confirmed_guests', 
                          'total_vendors', 'total_estimated_budget', 'total_actual_budget', 
                          'total_tasks', 'completed_tasks', 'upcoming_events']
        
        if success and all(field in response for field in expected_fields):
            self.log_test("Dashboard Stats", True)
        else:
            self.log_test("Dashboard Stats", False, f"Missing fields or failed: {response}")

    def test_delete_event(self):
        """Test event deletion (cleanup)"""
        if not self.test_event_id:
            self.log_test("Delete Event", False, "No test event ID")
            return False

        success, response = self.make_request('DELETE', f'/api/events/{self.test_event_id}')
        self.log_test("Delete Event", success, str(response) if not success else "")
        return success

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting EventCraft API Tests...")
        print(f"📍 Testing against: {self.base_url}")
        print("-" * 60)

        # Health check
        self.test_health_check()

        # Authentication tests
        if self.test_user_registration():
            self.test_user_login()

        # Event management tests
        if self.test_create_event():
            self.test_get_events()
            self.test_get_single_event()
            self.test_update_event()

            # Feature tests (require event)
            self.test_vendors_crud()
            self.test_budget_crud()
            self.test_guests_crud()
            self.test_tasks_crud()
            self.test_seating_crud()

            # Dashboard
            self.test_dashboard_stats()

            # Cleanup
            self.test_delete_event()

        # Results
        print("-" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for failure in self.failed_tests:
                print(f"  • {failure['test']}: {failure['error']}")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"✨ Success Rate: {success_rate:.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = EventPlannerAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())