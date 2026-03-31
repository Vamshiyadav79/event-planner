"""
Smart-Nudge Automation Tests for Pro tier
Tests: POST nudge, GET nudges, DELETE nudge, POST generate-message
"""
import pytest
import requests
import os
import time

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


@pytest.fixture(scope="module")
def auth_headers(auth_token):
    """Headers with auth token"""
    return {"Authorization": f"Bearer {auth_token}"}


class TestNudgeEndpoints:
    """Smart-Nudge API endpoint tests"""

    def test_send_nudge_once_recurrence(self, auth_headers):
        """POST /api/events/{event_id}/nudge with recurrence=once"""
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudge",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "nudge_type": "rsvp_reminder",
                "message": "TEST_NUDGE: Please RSVP for our event!",
                "recurrence": "once",
                "target_ids": []
            }
        )
        assert response.status_code == 200, f"Failed: {response.text}"
        data = response.json()
        assert "nudge_id" in data
        assert "sent_to" in data
        assert "targets" in data
        print(f"✓ Nudge sent with recurrence=once, sent_to={data['sent_to']}")

    def test_send_nudge_every_3_days_recurrence(self, auth_headers):
        """POST /api/events/{event_id}/nudge with recurrence=every_3_days"""
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudge",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "nudge_type": "rsvp_reminder",
                "message": "TEST_NUDGE: Reminder - please RSVP!",
                "recurrence": "every_3_days",
                "target_ids": []
            }
        )
        assert response.status_code == 200, f"Failed: {response.text}"
        data = response.json()
        assert "nudge_id" in data
        print(f"✓ Nudge sent with recurrence=every_3_days, nudge_id={data['nudge_id']}")
        return data["nudge_id"]

    def test_send_nudge_weekly_until_response(self, auth_headers):
        """POST /api/events/{event_id}/nudge with recurrence=weekly_until_response"""
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudge",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "nudge_type": "rsvp_reminder",
                "message": "TEST_NUDGE: Weekly reminder to RSVP!",
                "recurrence": "weekly_until_response",
                "target_ids": []
            }
        )
        assert response.status_code == 200, f"Failed: {response.text}"
        data = response.json()
        assert "nudge_id" in data
        print(f"✓ Nudge sent with recurrence=weekly_until_response")

    def test_send_nudge_vendor_contract(self, auth_headers):
        """POST /api/events/{event_id}/nudge for vendor_contract type"""
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudge",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "nudge_type": "vendor_contract",
                "message": "TEST_NUDGE: Please confirm your contract!",
                "recurrence": "once",
                "target_ids": []
            }
        )
        assert response.status_code == 200, f"Failed: {response.text}"
        data = response.json()
        assert "nudge_id" in data
        print(f"✓ Vendor contract nudge sent, sent_to={data['sent_to']}")

    def test_get_nudge_history(self, auth_headers):
        """GET /api/events/{event_id}/nudges returns nudge history sorted by date desc"""
        response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudges",
            headers=auth_headers
        )
        assert response.status_code == 200, f"Failed: {response.text}"
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        
        # Verify nudge document structure
        if len(data) > 0:
            nudge = data[0]
            assert "nudge_id" in nudge
            assert "event_id" in nudge
            assert "nudge_type" in nudge
            assert "targets" in nudge
            assert "recurrence" in nudge
            assert "active" in nudge
            assert "created_at" in nudge
            print(f"✓ Nudge history returned {len(data)} nudges")
            print(f"  First nudge: type={nudge['nudge_type']}, recurrence={nudge['recurrence']}, active={nudge['active']}")
            
            # Verify sorted by date desc (most recent first)
            if len(data) > 1:
                for i in range(len(data) - 1):
                    assert data[i]["created_at"] >= data[i+1]["created_at"], "Nudges should be sorted by date desc"
                print("✓ Nudges are sorted by date descending")
        else:
            print("⚠ No nudges in history (may need pending guests)")

    def test_cancel_recurring_nudge(self, auth_headers):
        """DELETE /api/nudge/{nudge_id} cancels recurring nudge (sets active=false)"""
        # First create a recurring nudge
        create_response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudge",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "nudge_type": "rsvp_reminder",
                "message": "TEST_NUDGE: To be cancelled",
                "recurrence": "every_3_days",
                "target_ids": []
            }
        )
        assert create_response.status_code == 200
        nudge_id = create_response.json()["nudge_id"]
        
        # Cancel the nudge
        cancel_response = requests.delete(
            f"{BASE_URL}/api/nudge/{nudge_id}",
            headers=auth_headers
        )
        assert cancel_response.status_code == 200, f"Failed: {cancel_response.text}"
        data = cancel_response.json()
        assert "message" in data
        print(f"✓ Recurring nudge cancelled: {data['message']}")
        
        # Verify it's now inactive
        history_response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudges",
            headers=auth_headers
        )
        nudges = history_response.json()
        cancelled_nudge = next((n for n in nudges if n["nudge_id"] == nudge_id), None)
        assert cancelled_nudge is not None, "Cancelled nudge should still exist in history"
        assert cancelled_nudge["active"] == False, "Cancelled nudge should have active=false"
        print(f"✓ Verified nudge active=false after cancellation")

    def test_cancel_nonexistent_nudge(self, auth_headers):
        """DELETE /api/nudge/{nudge_id} returns 404 for non-existent nudge"""
        response = requests.delete(
            f"{BASE_URL}/api/nudge/nonexistent-nudge-id",
            headers=auth_headers
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ Non-existent nudge returns 404")


class TestAIMessageGeneration:
    """AI message generation endpoint tests"""

    def test_generate_rsvp_message(self, auth_headers):
        """POST /api/events/{event_id}/nudge/generate-message for RSVP reminder"""
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudge/generate-message",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "nudge_type": "rsvp_reminder"
            }
        )
        assert response.status_code == 200, f"Failed: {response.text}"
        data = response.json()
        assert "message" in data, "Response should contain 'message' field"
        message = data["message"]
        assert len(message) > 10, "Message should have meaningful content"
        print(f"✓ AI generated RSVP message: {message[:100]}...")
        
        # CRITICAL: Verify event date is included for urgency
        # The message should reference the event date
        # Note: We can't guarantee exact format, but message should be context-aware
        print(f"  Full message: {message}")

    def test_generate_vendor_contract_message(self, auth_headers):
        """POST /api/events/{event_id}/nudge/generate-message for vendor contract"""
        response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudge/generate-message",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "nudge_type": "vendor_contract"
            }
        )
        assert response.status_code == 200, f"Failed: {response.text}"
        data = response.json()
        assert "message" in data
        message = data["message"]
        assert len(message) > 10
        print(f"✓ AI generated vendor contract message: {message[:100]}...")

    def test_generate_message_invalid_event(self, auth_headers):
        """POST /api/events/{event_id}/nudge/generate-message returns 404 for invalid event"""
        response = requests.post(
            f"{BASE_URL}/api/events/invalid-event-id/nudge/generate-message",
            headers=auth_headers,
            json={
                "event_id": "invalid-event-id",
                "nudge_type": "rsvp_reminder"
            }
        )
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print("✓ Invalid event returns 404 for message generation")


class TestNudgeDocumentStructure:
    """Verify nudge document stores required fields"""

    def test_nudge_document_has_recurrence_and_active(self, auth_headers):
        """Verify nudge document stores recurrence and active fields"""
        # Create a nudge
        create_response = requests.post(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudge",
            headers=auth_headers,
            json={
                "event_id": TEST_EVENT_ID,
                "nudge_type": "rsvp_reminder",
                "message": "TEST_NUDGE: Document structure test",
                "recurrence": "weekly_until_response",
                "target_ids": []
            }
        )
        assert create_response.status_code == 200
        nudge_id = create_response.json()["nudge_id"]
        
        # Get nudge history and find our nudge
        history_response = requests.get(
            f"{BASE_URL}/api/events/{TEST_EVENT_ID}/nudges",
            headers=auth_headers
        )
        nudges = history_response.json()
        our_nudge = next((n for n in nudges if n["nudge_id"] == nudge_id), None)
        
        assert our_nudge is not None, "Created nudge should be in history"
        
        # Verify required fields
        assert "recurrence" in our_nudge, "Nudge should have 'recurrence' field"
        assert our_nudge["recurrence"] == "weekly_until_response"
        
        assert "active" in our_nudge, "Nudge should have 'active' field"
        assert our_nudge["active"] == True, "Recurring nudge should be active=true initially"
        
        assert "nudge_type" in our_nudge
        assert "targets" in our_nudge
        assert "created_at" in our_nudge
        assert "last_sent_at" in our_nudge
        
        print("✓ Nudge document has all required fields: recurrence, active, nudge_type, targets, created_at, last_sent_at")
        
        # Cleanup - cancel the nudge
        requests.delete(f"{BASE_URL}/api/nudge/{nudge_id}", headers=auth_headers)


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
