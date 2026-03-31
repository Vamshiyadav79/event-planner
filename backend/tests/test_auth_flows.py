"""
Test Auth Flows: Forgot Password, Magic Link, Reset Password
Tests the new authentication features added to EventCraft
"""
import pytest
import requests
import os

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')

class TestForgotPassword:
    """Tests for POST /api/auth/forgot-password endpoint"""
    
    def test_forgot_password_with_valid_email(self):
        """Should return success message for valid email"""
        response = requests.post(f"{BASE_URL}/api/auth/forgot-password", json={
            "email": "test@test.com"
        })
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "reset link" in data["message"].lower() or "account exists" in data["message"].lower()
        print(f"PASS: Forgot password with valid email - {data['message']}")
    
    def test_forgot_password_with_nonexistent_email(self):
        """Should return same success message for security (no email enumeration)"""
        response = requests.post(f"{BASE_URL}/api/auth/forgot-password", json={
            "email": "nonexistent_user_12345@example.com"
        })
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        # Security: same message for non-existent emails
        assert "account exists" in data["message"].lower() or "reset link" in data["message"].lower()
        print(f"PASS: Forgot password with non-existent email returns generic message - {data['message']}")
    
    def test_forgot_password_without_email(self):
        """Should return 400 when email is missing"""
        response = requests.post(f"{BASE_URL}/api/auth/forgot-password", json={})
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        print(f"PASS: Forgot password without email returns 400 - {data['detail']}")
    
    def test_forgot_password_with_empty_email(self):
        """Should return 400 when email is empty string"""
        response = requests.post(f"{BASE_URL}/api/auth/forgot-password", json={
            "email": ""
        })
        assert response.status_code == 400
        print("PASS: Forgot password with empty email returns 400")


class TestMagicLink:
    """Tests for POST /api/auth/magic-link endpoint"""
    
    def test_magic_link_with_valid_email(self):
        """Should return success message for valid email"""
        response = requests.post(f"{BASE_URL}/api/auth/magic-link", json={
            "email": "test@test.com"
        })
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        assert "magic link" in data["message"].lower() or "account exists" in data["message"].lower()
        print(f"PASS: Magic link with valid email - {data['message']}")
    
    def test_magic_link_with_nonexistent_email(self):
        """Should return same success message for security (no email enumeration)"""
        response = requests.post(f"{BASE_URL}/api/auth/magic-link", json={
            "email": "nonexistent_magic_user@example.com"
        })
        assert response.status_code == 200
        data = response.json()
        assert "message" in data
        print(f"PASS: Magic link with non-existent email returns generic message - {data['message']}")
    
    def test_magic_link_without_email(self):
        """Should return 400 when email is missing"""
        response = requests.post(f"{BASE_URL}/api/auth/magic-link", json={})
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        print(f"PASS: Magic link without email returns 400 - {data['detail']}")


class TestResetPassword:
    """Tests for POST /api/auth/reset-password endpoint"""
    
    def test_reset_password_with_invalid_token(self):
        """Should return 400 for invalid token"""
        response = requests.post(f"{BASE_URL}/api/auth/reset-password", json={
            "token": "invalid_token_12345",
            "password": "NewPassword123!"
        })
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        assert "invalid" in data["detail"].lower() or "expired" in data["detail"].lower()
        print(f"PASS: Reset password with invalid token returns 400 - {data['detail']}")
    
    def test_reset_password_without_token(self):
        """Should return 400 when token is missing"""
        response = requests.post(f"{BASE_URL}/api/auth/reset-password", json={
            "password": "NewPassword123!"
        })
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        print(f"PASS: Reset password without token returns 400 - {data['detail']}")
    
    def test_reset_password_with_short_password(self):
        """Should return 400 when password is too short"""
        response = requests.post(f"{BASE_URL}/api/auth/reset-password", json={
            "token": "some_token",
            "password": "12345"  # Less than 6 chars
        })
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        print(f"PASS: Reset password with short password returns 400 - {data['detail']}")


class TestVerifyMagicLink:
    """Tests for POST /api/auth/verify-magic endpoint"""
    
    def test_verify_magic_with_invalid_token(self):
        """Should return 400 for invalid magic link token"""
        response = requests.post(f"{BASE_URL}/api/auth/verify-magic", json={
            "token": "invalid_magic_token_12345"
        })
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        assert "invalid" in data["detail"].lower() or "expired" in data["detail"].lower()
        print(f"PASS: Verify magic with invalid token returns 400 - {data['detail']}")
    
    def test_verify_magic_without_token(self):
        """Should return 400 when token is missing"""
        response = requests.post(f"{BASE_URL}/api/auth/verify-magic", json={})
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        print(f"PASS: Verify magic without token returns 400 - {data['detail']}")


class TestLoginStillWorks:
    """Verify existing login functionality still works"""
    
    def test_login_with_valid_credentials(self):
        """Should successfully login with valid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "test@test.com",
            "password": "Test123!"
        })
        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert "user" in data
        assert data["user"]["email"] == "test@test.com"
        print(f"PASS: Login with valid credentials works - user: {data['user']['email']}")
    
    def test_login_with_invalid_credentials(self):
        """Should return 401 for invalid credentials"""
        response = requests.post(f"{BASE_URL}/api/auth/login", json={
            "email": "test@test.com",
            "password": "WrongPassword123!"
        })
        assert response.status_code == 401
        data = response.json()
        assert "detail" in data
        print(f"PASS: Login with invalid credentials returns 401 - {data['detail']}")


class TestRegisterStillWorks:
    """Verify existing register functionality still works"""
    
    def test_register_with_existing_email(self):
        """Should return 400 for already registered email"""
        response = requests.post(f"{BASE_URL}/api/auth/register", json={
            "name": "Test User",
            "email": "test@test.com",
            "password": "Test123!"
        })
        assert response.status_code == 400
        data = response.json()
        assert "detail" in data
        assert "already" in data["detail"].lower() or "registered" in data["detail"].lower()
        print(f"PASS: Register with existing email returns 400 - {data['detail']}")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
