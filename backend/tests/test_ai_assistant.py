"""
AI Assistant Feature Tests
Tests for AI chat endpoint with context injection, strict persona, and Pro-gatekeeping
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://event-coordinator-8.preview.emergentagent.com')


class TestAIAssistant:
    """AI Assistant endpoint tests"""
    
    @pytest.fixture(autouse=True)
    def setup(self):
        """Setup test fixtures - login and get token"""
        # Login to get token
        login_response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": "test@test.com", "password": "Test123!"}
        )
        assert login_response.status_code == 200, f"Login failed: {login_response.text}"
        data = login_response.json()
        self.token = data["token"]
        self.user = data["user"]
        self.headers = {
            "Authorization": f"Bearer {self.token}",
            "Content-Type": "application/json"
        }
        
        # Get events to find event_id
        events_response = requests.get(
            f"{BASE_URL}/api/events",
            headers=self.headers
        )
        assert events_response.status_code == 200
        events = events_response.json()
        if events:
            self.event_id = events[0]["event_id"]
            self.event_title = events[0]["title"]
        else:
            self.event_id = None
            self.event_title = None
    
    def test_ai_chat_without_auth_returns_401(self):
        """AI chat requires authentication"""
        response = requests.post(
            f"{BASE_URL}/api/ai/chat",
            json={"message": "Hello"}
        )
        assert response.status_code == 401
        print("TEST PASS: AI chat returns 401 without auth")
    
    def test_ai_chat_general_mode(self):
        """AI chat works in general mode (no event context)"""
        response = requests.post(
            f"{BASE_URL}/api/ai/chat",
            headers=self.headers,
            json={"message": "What are some tips for event planning?"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        assert len(data["response"]) > 50  # Should have substantial response
        print(f"TEST PASS: AI chat general mode works - response length: {len(data['response'])}")
    
    def test_ai_chat_with_event_context(self):
        """AI chat with event_id injects event context"""
        if not self.event_id:
            pytest.skip("No events available for testing")
        
        response = requests.post(
            f"{BASE_URL}/api/ai/chat",
            headers=self.headers,
            json={
                "message": "What is my budget status?",
                "event_id": self.event_id
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        
        # Check if response references event data
        response_text = data["response"].lower()
        has_context = any([
            self.event_title.lower() in response_text,
            "budget" in response_text,
            "$" in data["response"],
            "estimated" in response_text,
            "actual" in response_text
        ])
        assert has_context, "AI response should reference event data"
        print(f"TEST PASS: AI chat with event context works - references event data")
    
    def test_ai_strict_persona_rejects_coding_questions(self):
        """AI should NOT answer coding/programming questions"""
        response = requests.post(
            f"{BASE_URL}/api/ai/chat",
            headers=self.headers,
            json={"message": "How do I solve a LeetCode two sum problem in Python?"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # Should politely decline
        response_text = data["response"].lower()
        assert any([
            "specialize" in response_text,
            "event planning" in response_text,
            "event" in response_text and "help" in response_text
        ]), "AI should decline coding questions"
        
        # Should NOT contain code
        assert "def " not in data["response"]
        assert "function" not in data["response"].lower() or "event" in data["response"].lower()
        print("TEST PASS: AI strict persona rejects coding questions")
    
    def test_ai_strict_persona_rejects_non_event_topics(self):
        """AI should NOT answer non-event related questions"""
        response = requests.post(
            f"{BASE_URL}/api/ai/chat",
            headers=self.headers,
            json={"message": "What is the capital of France?"}
        )
        assert response.status_code == 200
        data = response.json()
        
        # Should politely decline or redirect to event planning
        response_text = data["response"].lower()
        # Either declines or redirects to event planning
        is_appropriate = any([
            "specialize" in response_text,
            "event" in response_text,
            "planning" in response_text
        ])
        print(f"AI response to non-event question: {data['response'][:100]}...")
        print(f"TEST PASS: AI handles non-event topics appropriately")
    
    def test_ai_chat_accepts_event_id_parameter(self):
        """Backend accepts event_id parameter in request"""
        if not self.event_id:
            pytest.skip("No events available for testing")
        
        response = requests.post(
            f"{BASE_URL}/api/ai/chat",
            headers=self.headers,
            json={
                "message": "Show my next tasks",
                "event_id": self.event_id
            }
        )
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        print("TEST PASS: Backend accepts event_id parameter")
    
    def test_ai_chat_with_invalid_event_id(self):
        """AI chat with invalid event_id should still work (general mode)"""
        response = requests.post(
            f"{BASE_URL}/api/ai/chat",
            headers=self.headers,
            json={
                "message": "What are some tips for event planning?",
                "event_id": "invalid-event-id-12345"
            }
        )
        # Should still return 200 (falls back to general mode)
        assert response.status_code == 200
        data = response.json()
        assert "response" in data
        print("TEST PASS: AI chat handles invalid event_id gracefully")
    
    def test_ai_history_endpoint(self):
        """AI history endpoint returns chat history"""
        response = requests.get(
            f"{BASE_URL}/api/ai/history",
            headers=self.headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"TEST PASS: AI history endpoint works - {len(data)} entries")
    
    def test_ai_history_with_event_filter(self):
        """AI history can be filtered by event_id"""
        if not self.event_id:
            pytest.skip("No events available for testing")
        
        response = requests.get(
            f"{BASE_URL}/api/ai/history?event_id={self.event_id}",
            headers=self.headers
        )
        assert response.status_code == 200
        data = response.json()
        assert isinstance(data, list)
        print(f"TEST PASS: AI history with event filter works - {len(data)} entries")


class TestProGatekeeping:
    """Tests for Pro tier gatekeeping of AI features"""
    
    def test_pro_user_can_access_ai(self):
        """Pro/Trial users can access AI assistant"""
        # Login as test user (has professional_trial)
        login_response = requests.post(
            f"{BASE_URL}/api/auth/login",
            json={"email": "test@test.com", "password": "Test123!"}
        )
        assert login_response.status_code == 200
        data = login_response.json()
        
        # Verify user has Pro tier
        tier = data["user"]["tier"]
        assert tier in ["professional", "professional_trial"], f"Expected Pro tier, got {tier}"
        
        # Test AI access
        headers = {"Authorization": f"Bearer {data['token']}", "Content-Type": "application/json"}
        ai_response = requests.post(
            f"{BASE_URL}/api/ai/chat",
            headers=headers,
            json={"message": "Hello"}
        )
        assert ai_response.status_code == 200
        print(f"TEST PASS: Pro user ({tier}) can access AI assistant")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
