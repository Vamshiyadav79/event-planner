from fastapi import APIRouter, Depends, HTTPException
from core import db, pwd_context, create_token, get_user_from_header, get_user_tier, UserRegister, UserLogin, TRIAL_DAYS, SENDER_EMAIL
from datetime import datetime, timezone, timedelta
import uuid, secrets, os, resend

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/register")
def register(data: UserRegister):
    if db.users.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    now = datetime.now(timezone.utc)
    trial_ends = (now + timedelta(days=TRIAL_DAYS)).isoformat()
    db.users.insert_one({
        "user_id": user_id, "name": data.name, "email": data.email,
        "password": pwd_context.hash(data.password),
        "tier": "professional_trial", "trial_ends_at": trial_ends,
        "created_at": now.isoformat(),
    })
    token = create_token(user_id, data.email)
    return {"token": token, "user": {"user_id": user_id, "name": data.name, "email": data.email, "tier": "professional_trial", "trial_ends_at": trial_ends}}

@router.post("/login")
def login(data: UserLogin):
    user = db.users.find_one({"email": data.email})
    if not user or not pwd_context.verify(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    tier = get_user_tier(user["user_id"])
    token = create_token(user["user_id"], user["email"])
    return {"token": token, "user": {"user_id": user["user_id"], "name": user["name"], "email": user["email"], "tier": tier, "trial_ends_at": user.get("trial_ends_at")}}

@router.get("/me")
def get_me(user=Depends(get_user_from_header)):
    u = db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password": 0})
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    u["tier"] = get_user_tier(user["user_id"])
    return u

@router.patch("/settings")
def update_settings(updates: dict, user=Depends(get_user_from_header)):
    allowed = {"currency"}
    filtered = {k: v for k, v in updates.items() if k in allowed}
    if not filtered:
        raise HTTPException(status_code=400, detail="No valid fields to update")
    db.users.update_one({"user_id": user["user_id"]}, {"$set": filtered})
    u = db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password": 0})
    u["tier"] = get_user_tier(user["user_id"])
    return u

@router.post("/forgot-password")
def forgot_password(data: dict):
    email = data.get("email", "").strip().lower()
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
    user = db.users.find_one({"email": email})
    if not user:
        return {"message": "If an account exists, a reset link has been sent."}
    reset_token = secrets.token_urlsafe(32)
    expires = (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat()
    db.password_resets.update_one({"user_id": user["user_id"]}, {"$set": {"token": reset_token, "expires_at": expires, "used": False}}, upsert=True)
    frontend_url = os.environ.get("FRONTEND_URL", "https://event-coordinator-8.preview.emergentagent.com")
    reset_link = f"{frontend_url}/auth?mode=reset&token={reset_token}"
    try:
        resend.Emails.send({
            "from": SENDER_EMAIL, "to": [email],
            "subject": "Reset your EventCraft password",
            "html": f'<div style="font-family: system-ui, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;"><h2 style="color: #1e293b;">Reset Your Password</h2><p style="color: #64748b;">You requested a password reset for your EventCraft account.</p><a href="{reset_link}" style="display: inline-block; background: #3B82F6; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 16px 0;">Reset Password</a><p style="color: #94a3b8; font-size: 13px;">This link expires in 1 hour. If you didn\'t request this, ignore this email.</p></div>'
        })
    except Exception:
        pass
    return {"message": "If an account exists, a reset link has been sent."}

@router.post("/reset-password")
def reset_password(data: dict):
    token = data.get("token", "")
    new_password = data.get("password", "")
    if not token or not new_password or len(new_password) < 6:
        raise HTTPException(status_code=400, detail="Valid token and password (min 6 chars) required")
    reset = db.password_resets.find_one({"token": token, "used": False})
    if not reset:
        raise HTTPException(status_code=400, detail="Invalid or expired reset link")
    if datetime.now(timezone.utc).isoformat() > reset["expires_at"]:
        raise HTTPException(status_code=400, detail="Reset link has expired")
    db.users.update_one({"user_id": reset["user_id"]}, {"$set": {"password": pwd_context.hash(new_password)}})
    db.password_resets.update_one({"token": token}, {"$set": {"used": True}})
    return {"message": "Password updated successfully"}

@router.post("/magic-link")
def send_magic_link(data: dict):
    email = data.get("email", "").strip().lower()
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
    user = db.users.find_one({"email": email})
    if not user:
        return {"message": "If an account exists, a magic link has been sent."}
    magic_token = secrets.token_urlsafe(32)
    expires = (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()
    db.magic_auth_tokens.update_one({"user_id": user["user_id"]}, {"$set": {"token": magic_token, "expires_at": expires, "used": False}}, upsert=True)
    frontend_url = os.environ.get("FRONTEND_URL", "https://event-coordinator-8.preview.emergentagent.com")
    login_link = f"{frontend_url}/auth?mode=magic&token={magic_token}"
    try:
        resend.Emails.send({
            "from": SENDER_EMAIL, "to": [email],
            "subject": "Your EventCraft sign-in link",
            "html": f'<div style="font-family: system-ui, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;"><h2 style="color: #1e293b;">Sign in to EventCraft</h2><p style="color: #64748b;">Click below to sign in instantly — no password needed.</p><a href="{login_link}" style="display: inline-block; background: #3B82F6; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 16px 0;">Sign In</a><p style="color: #94a3b8; font-size: 13px;">This link expires in 15 minutes. If you didn\'t request this, ignore this email.</p></div>'
        })
    except Exception:
        pass
    return {"message": "If an account exists, a magic link has been sent."}

@router.post("/verify-magic")
def verify_magic_link(data: dict):
    token = data.get("token", "")
    if not token:
        raise HTTPException(status_code=400, detail="Token required")
    record = db.magic_auth_tokens.find_one({"token": token, "used": False})
    if not record:
        raise HTTPException(status_code=400, detail="Invalid or expired magic link")
    if datetime.now(timezone.utc).isoformat() > record["expires_at"]:
        raise HTTPException(status_code=400, detail="Magic link has expired")
    db.magic_auth_tokens.update_one({"token": token}, {"$set": {"used": True}})
    user = db.users.find_one({"user_id": record["user_id"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    tier = get_user_tier(user["user_id"])
    jwt_token = create_token(user["user_id"], user["email"])
    return {"token": jwt_token, "user": {"user_id": user["user_id"], "name": user["name"], "email": user["email"], "tier": tier, "trial_ends_at": user.get("trial_ends_at")}}
