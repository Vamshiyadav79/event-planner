"""Shared database, models, helpers, and constants used by all route modules."""
import os
import uuid
import secrets
from datetime import datetime, timezone, timedelta
from typing import Optional, List
from fastapi import HTTPException, Request, Depends
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import jwt, JWTError
from pymongo import MongoClient

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME", "eventcraft")
JWT_SECRET = os.environ.get("JWT_SECRET", secrets.token_hex(32))
ALGORITHM = "HS256"
TRIAL_DAYS = 14
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")
UPLOAD_DIR = "/app/backend/uploads"

client = MongoClient(MONGO_URL)
db = client[DB_NAME]
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

TIERS = {
    "starter": {"price": 9, "events_limit": 5, "ai_assistant": False, "magic_links": False, "nudges": False},
    "professional": {"price": 24, "events_limit": 0, "ai_assistant": True, "magic_links": True, "nudges": True},
}

# ── Pydantic Models ────────────────────────────────────────

class UserRegister(BaseModel):
    email: str
    password: str
    name: str

class UserLogin(BaseModel):
    email: str
    password: str

class EventCreate(BaseModel):
    title: str
    date: Optional[str] = None
    location: Optional[str] = None
    event_type: str = "social"
    status: str = "planning"
    budget_total: Optional[float] = 0
    event_currency: Optional[str] = "USD"

class EventUpdate(BaseModel):
    title: Optional[str] = None
    date: Optional[str] = None
    location: Optional[str] = None
    event_type: Optional[str] = None
    status: Optional[str] = None
    budget_total: Optional[float] = None
    event_currency: Optional[str] = None

class VendorCreate(BaseModel):
    name: str
    category: str = "Other"
    contact_email: Optional[str] = ""
    contact_phone: Optional[str] = ""
    cost: Optional[float] = 0
    status: str = "inquiry"
    notes: Optional[str] = ""

class BudgetItemCreate(BaseModel):
    category: str
    description: Optional[str] = ""
    estimated_cost: Optional[float] = 0
    actual_cost: Optional[float] = 0
    amount_paid: Optional[float] = 0
    payment_method: Optional[str] = ""
    notes: Optional[str] = ""

class GuestCreate(BaseModel):
    name: str
    email: Optional[str] = ""
    phone: Optional[str] = ""
    rsvp_status: str = "pending"
    meal_preference: Optional[str] = ""
    plus_one: Optional[bool] = False
    plus_one_name: Optional[str] = ""
    plus_one_meal: Optional[str] = ""
    dependents: Optional[List[dict]] = []
    table_number: Optional[str] = ""
    notes: Optional[str] = ""

class TaskCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    due_date: Optional[str] = None
    priority: str = "medium"
    status: str = "pending"
    assigned_to: Optional[str] = ""
    ai_reminder: Optional[bool] = False

class SeatingCreate(BaseModel):
    table_name: str
    capacity: int = 8
    shape: str = "round"
    guests: Optional[List[str]] = []
    notes: Optional[str] = ""

class MagicLinkCreate(BaseModel):
    client_email: str
    expires_hours: int = 72
    show_budget: bool = True
    show_guests: bool = True
    show_timeline: bool = True
    password: Optional[str] = None
    cover_photo_url: Optional[str] = ""

class PortalPasswordVerify(BaseModel):
    password: str

class PortalSettingsUpdate(BaseModel):
    show_budget: Optional[bool] = None
    show_guests: Optional[bool] = None
    show_timeline: Optional[bool] = None
    password: Optional[str] = None
    expires_at: Optional[str] = None
    cover_photo_url: Optional[str] = None

class AIRequest(BaseModel):
    message: str
    event_id: Optional[str] = None

class NudgeCreate(BaseModel):
    nudge_type: str
    message: Optional[str] = ""
    target_ids: Optional[List[str]] = None
    recurrence: str = "once"

class NudgeCancelRequest(BaseModel):
    nudge_type: str

# ── Auth Helpers ───────────────────────────────────────────

def create_token(user_id: str, email: str):
    return jwt.encode({"user_id": user_id, "email": email}, JWT_SECRET, algorithm=ALGORITHM)

def get_user_from_header(request: Request):
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(auth.split(" ")[1], JWT_SECRET, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

def get_user_tier(user_id: str):
    u = db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not u:
        return "starter"
    tier = u.get("tier", "professional_trial")
    trial_ends = u.get("trial_ends_at")
    if tier == "professional_trial" and trial_ends:
        if datetime.now(timezone.utc).isoformat() > trial_ends:
            db.users.update_one({"user_id": user_id}, {"$set": {"tier": "starter"}})
            return "starter"
        return "professional"
    return tier

def check_feature(user_id: str, feature: str):
    tier = get_user_tier(user_id)
    tier_config = TIERS.get(tier, TIERS["starter"])
    if not tier_config.get(feature, False):
        raise HTTPException(status_code=403, detail=f"Upgrade to Professional to use {feature.replace('_', ' ')}")

def send_nudge_email(to_email: str, subject: str, message: str, planner_name: str):
    import resend
    resend_key = os.environ.get("RESEND_API_KEY")
    if not resend_key:
        print(f"[Nudge] No RESEND_API_KEY - would send to {to_email}: {subject}")
        return
    resend.api_key = resend_key
    html = f"""
    <div style="font-family: system-ui, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;">
      <h2 style="color: #1e293b;">{subject}</h2>
      <div style="color: #374151; line-height: 1.6; white-space: pre-wrap;">{message}</div>
      <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
      <p style="color: #94a3b8; font-size: 12px;">Sent via EventCraft{f' by {planner_name}' if planner_name else ''}</p>
    </div>"""
    try:
        resend.Emails.send({"from": SENDER_EMAIL, "to": [to_email], "subject": subject, "html": html})
        print(f"[Nudge] Sent to {to_email}: {subject}")
    except Exception as e:
        print(f"[Nudge] Failed to send to {to_email}: {e}")
