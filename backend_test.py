#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
import time

class EventCraftAPITester:
    def __init__(self, base_url="https://event-coordinator-8.preview.emergentagent.com"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.event_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/api/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                error_msg = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail = response.json().get('detail', '')
                    if error_detail:
                        error_msg += f" - {error_detail}"
                except:
                    pass
                self.log_test(name, False, error_msg)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Request failed: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test health endpoint"""
        return self.run_test("Health Check", "GET", "health", 200)

    def test_pricing_endpoint(self):
        """Test pricing endpoint"""
        success, data = self.run_test("Get Pricing", "GET", "pricing", 200)
        if success:
            # Verify pricing structure
            if 'tiers' in data and len(data['tiers']) == 2:
                starter = next((t for t in data['tiers'] if t['id'] == 'starter'), None)
                professional = next((t for t in data['tiers'] if t['id'] == 'professional'), None)
                
                if starter and starter['price'] == 9:
                    self.log_test("Starter Tier Price ($9)", True)
                else:
                    self.log_test("Starter Tier Price ($9)", False, f"Expected $9, got ${starter['price'] if starter else 'N/A'}")
                
                if professional and professional['price'] == 24:
                    self.log_test("Professional Tier Price ($24)", True)
                else:
                    self.log_test("Professional Tier Price ($24)", False, f"Expected $24, got ${professional['price'] if professional else 'N/A'}")
                
                if 'trial' in data and data['trial']['days'] == 14:
                    self.log_test("14-Day Trial Configuration", True)
                else:
                    self.log_test("14-Day Trial Configuration", False, "Trial not configured correctly")
        
        return success, data

    def test_user_registration(self):
        """Test user registration with professional_trial tier"""
        timestamp = int(time.time())
        test_user = {
            "name": f"Test User {timestamp}",
            "email": f"test{timestamp}@example.com",
            "password": "TestPass123!"
        }
        
        success, data = self.run_test("User Registration", "POST", "auth/register", 200, test_user)
        
        if success:
            self.token = data.get('token')
            self.user_id = data.get('user', {}).get('user_id')
            
            # Verify professional_trial tier
            user_tier = data.get('user', {}).get('tier')
            if user_tier == 'professional_trial':
                self.log_test("Professional Trial Tier Assignment", True)
            else:
                self.log_test("Professional Trial Tier Assignment", False, f"Expected professional_trial, got {user_tier}")
            
            # Verify trial_ends_at is set
            trial_ends = data.get('user', {}).get('trial_ends_at')
            if trial_ends:
                self.log_test("Trial End Date Set", True)
            else:
                self.log_test("Trial End Date Set", False, "trial_ends_at not found")
        
        return success, data

    def test_user_login(self):
        """Test user login"""
        if not hasattr(self, 'test_email'):
            return False, {}
        
        login_data = {
            "email": self.test_email,
            "password": "TestPass123!"
        }
        
        success, data = self.run_test("User Login", "POST", "auth/login", 200, login_data)
        
        if success:
            self.token = data.get('token')
            # Verify tier info is returned
            user_tier = data.get('user', {}).get('tier')
            if user_tier:
                self.log_test("Login Returns Tier Info", True)
            else:
                self.log_test("Login Returns Tier Info", False, "Tier info missing")
        
        return success, data

    def test_dashboard_stats(self):
        """Test dashboard stats endpoint"""
        success, data = self.run_test("Dashboard Stats", "GET", "dashboard/stats", 200)
        
        if success:
            # Check for required fields
            required_fields = ['total_events', 'active_events', 'total_guests', 'confirmed_guests', 
                             'total_vendors', 'total_tasks', 'completed_tasks', 'notifications']
            
            missing_fields = [field for field in required_fields if field not in data]
            if not missing_fields:
                self.log_test("Dashboard Stats Structure", True)
            else:
                self.log_test("Dashboard Stats Structure", False, f"Missing fields: {missing_fields}")
        
        return success, data

    def test_create_event(self):
        """Test event creation"""
        event_data = {
            "title": "Test Wedding Event",
            "event_type": "wedding",
            "date": "2026-06-15",
            "location": "Test Venue",
            "description": "Test wedding description",
            "budget_total": 15000,
            "guest_count_estimate": 100
        }
        
        success, data = self.run_test("Create Event", "POST", "events", 200, event_data)
        
        if success:
            self.event_id = data.get('event_id')
            if self.event_id:
                self.log_test("Event ID Generated", True)
            else:
                self.log_test("Event ID Generated", False, "event_id not found in response")
        
        return success, data

    def test_get_events(self):
        """Test getting user events"""
        return self.run_test("Get Events", "GET", "events", 200)

    def test_event_detail(self):
        """Test getting event details"""
        if not self.event_id:
            self.log_test("Get Event Detail", False, "No event_id available")
            return False, {}
        
        return self.run_test("Get Event Detail", "GET", f"events/{self.event_id}", 200)

    def test_add_vendor(self):
        """Test adding vendor to event"""
        if not self.event_id:
            self.log_test("Add Vendor", False, "No event_id available")
            return False, {}
        
        vendor_data = {
            "name": "Test Catering Co",
            "category": "Catering",
            "contact_email": "catering@test.com",
            "cost": 5000,
            "status": "pending"
        }
        
        return self.run_test("Add Vendor", "POST", f"events/{self.event_id}/vendors", 200, vendor_data)

    def test_add_budget_item(self):
        """Test adding budget item"""
        if not self.event_id:
            self.log_test("Add Budget Item", False, "No event_id available")
            return False, {}
        
        budget_data = {
            "category": "Venue",
            "description": "Wedding venue rental",
            "estimated_cost": 8000,
            "actual_cost": 7500,
            "paid": True
        }
        
        return self.run_test("Add Budget Item", "POST", f"events/{self.event_id}/budget", 200, budget_data)

    def test_add_guest(self):
        """Test adding guest"""
        if not self.event_id:
            self.log_test("Add Guest", False, "No event_id available")
            return False, {}
        
        guest_data = {
            "name": "John Doe",
            "email": "john@example.com",
            "rsvp_status": "pending",
            "meal_preference": "Vegetarian",
            "plus_one": True
        }
        
        return self.run_test("Add Guest", "POST", f"events/{self.event_id}/guests", 200, guest_data)

    def test_add_task(self):
        """Test adding task"""
        if not self.event_id:
            self.log_test("Add Task", False, "No event_id available")
            return False, {}
        
        task_data = {
            "title": "Book photographer",
            "description": "Find and book wedding photographer",
            "due_date": "2026-05-01",
            "priority": "high",
            "status": "pending"
        }
        
        return self.run_test("Add Task", "POST", f"events/{self.event_id}/tasks", 200, task_data)

    def test_add_seating(self):
        """Test adding seating table"""
        if not self.event_id:
            self.log_test("Add Seating", False, "No event_id available")
            return False, {}
        
        seating_data = {
            "table_name": "Table 1",
            "capacity": 8,
            "guests": ["John Doe", "Jane Smith"],
            "notes": "VIP table"
        }
        
        return self.run_test("Add Seating", "POST", f"events/{self.event_id}/seating", 200, seating_data)

    def test_ai_chat(self):
        """Test AI chat functionality"""
        if not self.event_id:
            self.log_test("AI Chat", False, "No event_id available")
            return False, {}
        
        ai_data = {
            "message": "Help me plan a wedding timeline",
            "event_id": self.event_id
        }
        
        success, data = self.run_test("AI Chat", "POST", "ai/chat", 200, ai_data)
        
        if success:
            # Check if response contains AI response
            if 'response' in data and data['response']:
                self.log_test("AI Response Generated", True)
            else:
                self.log_test("AI Response Generated", False, "No response in AI chat")
        
        return success, data

    def test_magic_link_creation(self):
        """Test magic link creation (Pro feature)"""
        if not self.event_id:
            self.log_test("Magic Link Creation", False, "No event_id available")
            return False, {}
        
        link_data = {
            "event_id": self.event_id,
            "client_email": "client@example.com",
            "expires_hours": 72
        }
        
        success, data = self.run_test("Magic Link Creation", "POST", f"events/{self.event_id}/magic-link", 200, link_data)
        
        if success:
            # Verify token is generated
            if 'token' in data and data['token']:
                self.log_test("Magic Link Token Generated", True)
                # Test portal access
                self.test_portal_access(data['token'])
            else:
                self.log_test("Magic Link Token Generated", False, "No token in response")
        
        return success, data

    def test_portal_access(self, token):
        """Test client portal access"""
        success, data = self.run_test("Client Portal Access", "GET", f"portal/{token}", 200)
        
        if success:
            # Verify portal data structure
            required_fields = ['event', 'vendors', 'budget', 'guests', 'tasks']
            missing_fields = [field for field in required_fields if field not in data]
            
            if not missing_fields:
                self.log_test("Portal Data Structure", True)
            else:
                self.log_test("Portal Data Structure", False, f"Missing fields: {missing_fields}")
        
        return success, data

    def test_smart_nudge(self):
        """Test smart nudge functionality"""
        if not self.event_id:
            self.log_test("Smart Nudge", False, "No event_id available")
            return False, {}
        
        nudge_data = {
            "event_id": self.event_id,
            "nudge_type": "rsvp_reminder",
            "message": "Please RSVP for our wedding!"
        }
        
        success, data = self.run_test("Smart Nudge", "POST", f"events/{self.event_id}/nudge", 200, nudge_data)
        
        if success:
            # Check nudge response
            if 'sent_to' in data:
                self.log_test("Nudge Sent Count", True)
            else:
                self.log_test("Nudge Sent Count", False, "sent_to field missing")
        
        return success, data

    def test_delete_event_cascade(self):
        """Test event deletion with cascade"""
        if not self.event_id:
            self.log_test("Delete Event Cascade", False, "No event_id available")
            return False, {}
        
        success, data = self.run_test("Delete Event", "DELETE", f"events/{self.event_id}", 200)
        
        if success:
            # Verify event is deleted
            deleted_success, _ = self.run_test("Verify Event Deleted", "GET", f"events/{self.event_id}", 404)
            if not deleted_success:  # 404 is expected, so success means test passed
                self.log_test("Event Cascade Deletion", True)
            else:
                self.log_test("Event Cascade Deletion", False, "Event still exists after deletion")
        
        return success, data

    def run_all_tests(self):
        """Run all tests in sequence"""
        print("🚀 Starting EventCraft API Tests...")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Basic tests
        self.test_health_check()
        self.test_pricing_endpoint()
        
        # Auth tests
        reg_success, reg_data = self.test_user_registration()
        if reg_success:
            self.test_email = reg_data.get('user', {}).get('email')
        
        # Dashboard tests
        self.test_dashboard_stats()
        
        # Event management tests
        self.test_create_event()
        self.test_get_events()
        self.test_event_detail()
        
        # Event components tests
        self.test_add_vendor()
        self.test_add_budget_item()
        self.test_add_guest()
        self.test_add_task()
        self.test_add_seating()
        
        # Pro features tests (should work with professional_trial)
        self.test_ai_chat()
        self.test_magic_link_creation()
        self.test_smart_nudge()
        
        # Cleanup test
        self.test_delete_event_cascade()
        
        # Print summary
        print("=" * 60)
        print(f"📊 Tests completed: {self.tests_passed}/{self.tests_run} passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed. Check the details above.")
            return 1

def main():
    tester = EventCraftAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())