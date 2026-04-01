from fastapi import FastAPI, HTTPException, Depends, Request, BackgroundTasks, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime, timezone, timedelta
from pymongo import MongoClient
from passlib.context import CryptContext
from jose import jwt, JWTError
from dotenv import load_dotenv
import os
import uuid
import secrets
import asyncio
import resend
import base64

load_dotenv()

app = FastAPI(title="EventCraft API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/api/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME")
JWT_SECRET = os.environ.get("JWT_SECRET")
ALGORITHM = "HS256"
RESEND_API_KEY = os.environ.get("RESEND_API_KEY")
SENDER_EMAIL = os.environ.get("SENDER_EMAIL", "onboarding@resend.dev")
EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")

resend.api_key = RESEND_API_KEY

client = MongoClient(MONGO_URL)
db = client[DB_NAME]
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

TRIAL_DAYS = 14
TIERS = {
    "starter": {"price": 9, "events_limit": 5, "ai_assistant": False, "magic_links": False, "nudges": False},
    "professional": {"price": 24, "events_limit": -1, "ai_assistant": True, "magic_links": True, "nudges": True},
}

# ── Models ────────────────────────────────────────────────

class UserRegister(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class EventCreate(BaseModel):
    title: str
    event_type: str
    date: str
    end_date: Optional[str] = None
    location: str = ""
    description: str = ""
    budget_total: float = 0
    guest_count_estimate: int = 0
    status: str = "planning"
    event_currency: str = "USD"

class EventUpdate(BaseModel):
    title: Optional[str] = None
    event_type: Optional[str] = None
    date: Optional[str] = None
    end_date: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    budget_total: Optional[float] = None
    guest_count_estimate: Optional[int] = None
    status: Optional[str] = None
    event_currency: Optional[str] = None

class VendorCreate(BaseModel):
    name: str
    category: str
    contact_email: str = ""
    contact_phone: str = ""
    cost: float = 0
    status: str = "pending"
    notes: str = ""

class BudgetItemCreate(BaseModel):
    category: str
    description: str
    estimated_cost: float = 0
    actual_cost: float = 0
    amount_paid: float = 0
    payment_method: str = ""
    notes: str = ""

class GuestCreate(BaseModel):
    name: str
    email: str = ""
    phone: str = ""
    rsvp_status: str = "pending"
    meal_preference: str = ""
    plus_one: bool = False
    plus_one_name: str = ""
    plus_one_meal: str = ""
    dependents: list = []
    table_number: Optional[int] = None
    notes: str = ""

class TaskCreate(BaseModel):
    title: str
    description: str = ""
    due_date: str = ""
    priority: str = "medium"
    status: str = "pending"
    assigned_to: str = ""
    ai_reminder: bool = False

class SeatingCreate(BaseModel):
    table_name: str
    capacity: int = 8
    shape: str = "round"
    guests: List[str] = []
    notes: str = ""

class AIRequest(BaseModel):
    message: str
    event_id: Optional[str] = None

class MagicLinkCreate(BaseModel):
    event_id: str
    client_email: str = ""
    expires_hours: int = 72
    show_budget: bool = True
    show_guests: bool = True
    show_timeline: bool = True
    password: str = ""
    cover_photo_url: str = ""

class PortalSettingsUpdate(BaseModel):
    show_budget: Optional[bool] = None
    show_guests: Optional[bool] = None
    show_timeline: Optional[bool] = None
    password: Optional[str] = None
    expires_at: Optional[str] = None
    cover_photo_url: Optional[str] = None

class PortalPasswordVerify(BaseModel):
    password: str

class NudgeCreate(BaseModel):
    event_id: str
    nudge_type: str  # rsvp_reminder, vendor_contract
    target_ids: List[str] = []
    message: str = ""
    recurrence: str = "once"  # once, every_3_days, weekly_until_response

class NudgeMessageRequest(BaseModel):
    event_id: str
    nudge_type: str

# ── Auth Helpers ──────────────────────────────────────────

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

# ── Auth Routes ───────────────────────────────────────────

@app.post("/api/auth/register")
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

@app.post("/api/auth/login")
def login(data: UserLogin):
    user = db.users.find_one({"email": data.email})
    if not user or not pwd_context.verify(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    tier = get_user_tier(user["user_id"])
    token = create_token(user["user_id"], user["email"])
    return {"token": token, "user": {"user_id": user["user_id"], "name": user["name"], "email": user["email"], "tier": tier, "trial_ends_at": user.get("trial_ends_at")}}

@app.get("/api/auth/me")
def get_me(user=Depends(get_user_from_header)):
    u = db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password": 0})
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    u["tier"] = get_user_tier(user["user_id"])
    return u

@app.patch("/api/auth/settings")
def update_settings(updates: dict, user=Depends(get_user_from_header)):
    allowed = {"currency"}
    filtered = {k: v for k, v in updates.items() if k in allowed}
    if not filtered:
        raise HTTPException(status_code=400, detail="No valid fields to update")
    db.users.update_one({"user_id": user["user_id"]}, {"$set": filtered})
    u = db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password": 0})
    u["tier"] = get_user_tier(user["user_id"])
    return u

@app.post("/api/auth/forgot-password")
def forgot_password(data: dict):
    email = data.get("email", "").strip().lower()
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
    user = db.users.find_one({"email": email})
    if not user:
        return {"message": "If an account exists, a reset link has been sent."}
    reset_token = secrets.token_urlsafe(32)
    expires = (datetime.now(timezone.utc) + timedelta(hours=1)).isoformat()
    db.password_resets.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"token": reset_token, "expires_at": expires, "used": False}},
        upsert=True
    )
    frontend_url = os.environ.get("FRONTEND_URL", "https://event-coordinator-8.preview.emergentagent.com")
    reset_link = f"{frontend_url}/auth?mode=reset&token={reset_token}"
    try:
        resend.Emails.send({
            "from": SENDER_EMAIL, "to": [email],
            "subject": "Reset your EventCraft password",
            "html": f"""
            <div style="font-family: system-ui, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;">
              <h2 style="color: #1e293b;">Reset Your Password</h2>
              <p style="color: #64748b;">You requested a password reset for your EventCraft account.</p>
              <a href="{reset_link}" style="display: inline-block; background: #3B82F6; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 16px 0;">Reset Password</a>
              <p style="color: #94a3b8; font-size: 13px;">This link expires in 1 hour. If you didn't request this, ignore this email.</p>
            </div>"""
        })
    except Exception:
        pass
    return {"message": "If an account exists, a reset link has been sent."}

@app.post("/api/auth/reset-password")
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

@app.post("/api/auth/magic-link")
def send_magic_link(data: dict):
    email = data.get("email", "").strip().lower()
    if not email:
        raise HTTPException(status_code=400, detail="Email is required")
    user = db.users.find_one({"email": email})
    if not user:
        return {"message": "If an account exists, a magic link has been sent."}
    magic_token = secrets.token_urlsafe(32)
    expires = (datetime.now(timezone.utc) + timedelta(minutes=15)).isoformat()
    db.magic_auth_tokens.update_one(
        {"user_id": user["user_id"]},
        {"$set": {"token": magic_token, "expires_at": expires, "used": False}},
        upsert=True
    )
    frontend_url = os.environ.get("FRONTEND_URL", "https://event-coordinator-8.preview.emergentagent.com")
    login_link = f"{frontend_url}/auth?mode=magic&token={magic_token}"
    try:
        resend.Emails.send({
            "from": SENDER_EMAIL, "to": [email],
            "subject": "Your EventCraft sign-in link",
            "html": f"""
            <div style="font-family: system-ui, sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;">
              <h2 style="color: #1e293b;">Sign in to EventCraft</h2>
              <p style="color: #64748b;">Click below to sign in instantly — no password needed.</p>
              <a href="{login_link}" style="display: inline-block; background: #3B82F6; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 16px 0;">Sign In</a>
              <p style="color: #94a3b8; font-size: 13px;">This link expires in 15 minutes. If you didn't request this, ignore this email.</p>
            </div>"""
        })
    except Exception:
        pass
    return {"message": "If an account exists, a magic link has been sent."}

@app.post("/api/auth/verify-magic")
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

# ── Events CRUD ───────────────────────────────────────────

@app.get("/api/events")
def get_events(user=Depends(get_user_from_header)):
    return list(db.events.find({"user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events")
def create_event(data: EventCreate, user=Depends(get_user_from_header)):
    tier = get_user_tier(user["user_id"])
    limit = TIERS.get(tier, TIERS["starter"])["events_limit"]
    if limit > 0:
        count = db.events.count_documents({"user_id": user["user_id"]})
        if count >= limit:
            raise HTTPException(status_code=403, detail=f"Event limit reached ({limit}). Upgrade to Professional for unlimited events.")
    event_id = str(uuid.uuid4())
    event = {"event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat(), "updated_at": datetime.now(timezone.utc).isoformat()}
    db.events.insert_one(event)
    event.pop("_id", None)
    return event

@app.get("/api/events/{event_id}")
def get_event(event_id: str, user=Depends(get_user_from_header)):
    event = db.events.find_one({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

@app.put("/api/events/{event_id}")
def update_event(event_id: str, data: EventUpdate, user=Depends(get_user_from_header)):
    updates = {k: v for k, v in data.dict().items() if v is not None}
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = db.events.update_one({"event_id": event_id, "user_id": user["user_id"]}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return db.events.find_one({"event_id": event_id}, {"_id": 0})

@app.delete("/api/events/{event_id}")
def delete_event(event_id: str, user=Depends(get_user_from_header)):
    result = db.events.delete_one({"event_id": event_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    for col in ["vendors", "budget_items", "guests", "tasks", "seating", "magic_links", "nudges"]:
        db[col].delete_many({"event_id": event_id})
    return {"message": "Event deleted"}

# ── Vendors CRUD ──────────────────────────────────────────

@app.get("/api/vendors/saved")
def get_saved_vendors(user=Depends(get_user_from_header)):
    pipeline = [
        {"$match": {"user_id": user["user_id"]}},
        {"$group": {"_id": "$name", "category": {"$first": "$category"}, "contact_email": {"$first": "$contact_email"}, "contact_phone": {"$first": "$contact_phone"}, "cost": {"$first": "$cost"}}},
        {"$project": {"_id": 0, "name": "$_id", "category": 1, "contact_email": 1, "contact_phone": 1, "cost": 1}},
        {"$sort": {"name": 1}}
    ]
    return list(db.vendors.aggregate(pipeline))

@app.get("/api/events/{event_id}/vendors")
def get_vendors(event_id: str, user=Depends(get_user_from_header)):
    return list(db.vendors.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events/{event_id}/vendors")
def create_vendor(event_id: str, data: VendorCreate, user=Depends(get_user_from_header)):
    vid = str(uuid.uuid4())
    v = {"vendor_id": vid, "event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    db.vendors.insert_one(v)
    v.pop("_id", None)
    return v

@app.put("/api/events/{event_id}/vendors/{vendor_id}")
def update_vendor(event_id: str, vendor_id: str, data: VendorCreate, user=Depends(get_user_from_header)):
    r = db.vendors.update_one({"vendor_id": vendor_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": data.dict()})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Vendor not found")
    return db.vendors.find_one({"vendor_id": vendor_id}, {"_id": 0})

@app.patch("/api/events/{event_id}/vendors/{vendor_id}")
async def patch_vendor(event_id: str, vendor_id: str, request: Request, user=Depends(get_user_from_header)):
    import json
    raw = await request.body()
    body = json.loads(raw) if raw else {}
    if not body:
        raise HTTPException(status_code=400, detail="No fields to update")
    allowed = {"name", "category", "contact_email", "contact_phone", "cost", "status", "notes"}
    updates = {k: v for k, v in body.items() if k in allowed}
    if not updates:
        raise HTTPException(status_code=400, detail="No valid fields")
    r = db.vendors.update_one({"vendor_id": vendor_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": updates})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Vendor not found")
    return db.vendors.find_one({"vendor_id": vendor_id}, {"_id": 0})

@app.delete("/api/events/{event_id}/vendors/{vendor_id}")
def delete_vendor(event_id: str, vendor_id: str, user=Depends(get_user_from_header)):
    r = db.vendors.delete_one({"vendor_id": vendor_id, "event_id": event_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Vendor not found")
    return {"message": "Vendor deleted"}

# ── Budget CRUD ───────────────────────────────────────────

@app.get("/api/events/{event_id}/budget")
def get_budget(event_id: str, user=Depends(get_user_from_header)):
    return list(db.budget_items.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events/{event_id}/budget")
def create_budget_item(event_id: str, data: BudgetItemCreate, user=Depends(get_user_from_header)):
    iid = str(uuid.uuid4())
    item = {"item_id": iid, "event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    db.budget_items.insert_one(item)
    item.pop("_id", None)
    return item

@app.put("/api/events/{event_id}/budget/{item_id}")
def update_budget_item(event_id: str, item_id: str, data: BudgetItemCreate, user=Depends(get_user_from_header)):
    r = db.budget_items.update_one({"item_id": item_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": data.dict()})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Budget item not found")
    return db.budget_items.find_one({"item_id": item_id}, {"_id": 0})

@app.patch("/api/events/{event_id}/budget/{item_id}")
async def patch_budget_item(event_id: str, item_id: str, request: Request, user=Depends(get_user_from_header)):
    import json
    raw = await request.body()
    body = json.loads(raw) if raw else {}
    if not body:
        raise HTTPException(status_code=400, detail="No fields to update")
    allowed = {"category", "description", "estimated_cost", "actual_cost", "amount_paid", "payment_method", "notes"}
    updates = {k: v for k, v in body.items() if k in allowed}
    if not updates:
        raise HTTPException(status_code=400, detail="No valid fields")
    r = db.budget_items.update_one({"item_id": item_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": updates})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Budget item not found")
    return db.budget_items.find_one({"item_id": item_id}, {"_id": 0})

@app.delete("/api/events/{event_id}/budget/{item_id}")
def delete_budget_item(event_id: str, item_id: str, user=Depends(get_user_from_header)):
    r = db.budget_items.delete_one({"item_id": item_id, "event_id": event_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Budget item not found")
    return {"message": "Budget item deleted"}

# ── Guests CRUD ───────────────────────────────────────────

@app.get("/api/events/{event_id}/guests")
def get_guests(event_id: str, user=Depends(get_user_from_header)):
    return list(db.guests.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events/{event_id}/guests")
def create_guest(event_id: str, data: GuestCreate, user=Depends(get_user_from_header)):
    gid = str(uuid.uuid4())
    g = {"guest_id": gid, "event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    db.guests.insert_one(g)
    g.pop("_id", None)
    return g

@app.put("/api/events/{event_id}/guests/{guest_id}")
def update_guest(event_id: str, guest_id: str, data: GuestCreate, user=Depends(get_user_from_header)):
    r = db.guests.update_one({"guest_id": guest_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": data.dict()})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Guest not found")
    return db.guests.find_one({"guest_id": guest_id}, {"_id": 0})

@app.delete("/api/events/{event_id}/guests/{guest_id}")
def delete_guest(event_id: str, guest_id: str, user=Depends(get_user_from_header)):
    r = db.guests.delete_one({"guest_id": guest_id, "event_id": event_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Guest not found")
    return {"message": "Guest deleted"}

@app.patch("/api/events/{event_id}/guests/{guest_id}")
async def patch_guest(event_id: str, guest_id: str, request: Request, user=Depends(get_user_from_header)):
    import json
    raw = await request.body()
    body = json.loads(raw) if raw else {}
    if not body:
        raise HTTPException(status_code=400, detail="No fields to update")
    allowed = {"name", "email", "phone", "rsvp_status", "meal_preference", "plus_one", "plus_one_name", "plus_one_meal", "dependents", "table_number", "notes"}
    updates = {k: v for k, v in body.items() if k in allowed}
    if not updates:
        raise HTTPException(status_code=400, detail="No valid fields")
    r = db.guests.update_one({"guest_id": guest_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": updates})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Guest not found")
    return db.guests.find_one({"guest_id": guest_id}, {"_id": 0})

@app.post("/api/events/{event_id}/seating/{table_id}/assign")
async def assign_guest_to_table(event_id: str, table_id: str, request: Request, user=Depends(get_user_from_header)):
    import json
    raw = await request.body()
    body = json.loads(raw) if raw else {}
    guest_name = body.get("guest_name", "")
    if not guest_name:
        raise HTTPException(status_code=400, detail="guest_name required")
    table = db.seating.find_one({"table_id": table_id, "event_id": event_id, "user_id": user["user_id"]})
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
    guests = table.get("guests", [])
    if guest_name not in guests:
        guests.append(guest_name)
    db.seating.update_one({"table_id": table_id}, {"$set": {"guests": guests}})
    return db.seating.find_one({"table_id": table_id}, {"_id": 0})

# ── Tasks CRUD ────────────────────────────────────────────

@app.get("/api/events/{event_id}/tasks")
def get_tasks(event_id: str, user=Depends(get_user_from_header)):
    return list(db.tasks.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events/{event_id}/tasks")
def create_task(event_id: str, data: TaskCreate, user=Depends(get_user_from_header)):
    tid = str(uuid.uuid4())
    t = {"task_id": tid, "event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    db.tasks.insert_one(t)
    t.pop("_id", None)
    return t

@app.put("/api/events/{event_id}/tasks/{task_id}")
def update_task(event_id: str, task_id: str, data: TaskCreate, user=Depends(get_user_from_header)):
    r = db.tasks.update_one({"task_id": task_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": data.dict()})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return db.tasks.find_one({"task_id": task_id}, {"_id": 0})

@app.patch("/api/events/{event_id}/tasks/{task_id}")
async def patch_task(event_id: str, task_id: str, request: Request, user=Depends(get_user_from_header)):
    import json
    raw = await request.body()
    body = json.loads(raw) if raw else {}
    if not body:
        raise HTTPException(status_code=400, detail="No fields to update")
    allowed = {"title", "description", "due_date", "priority", "status", "assigned_to", "ai_reminder"}
    updates = {k: v for k, v in body.items() if k in allowed}
    if not updates:
        raise HTTPException(status_code=400, detail="No valid fields")
    r = db.tasks.update_one({"task_id": task_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": updates})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return db.tasks.find_one({"task_id": task_id}, {"_id": 0})

@app.delete("/api/events/{event_id}/tasks/{task_id}")
def delete_task(event_id: str, task_id: str, user=Depends(get_user_from_header)):
    r = db.tasks.delete_one({"task_id": task_id, "event_id": event_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted"}

# ── Seating CRUD ──────────────────────────────────────────

@app.get("/api/events/{event_id}/seating")
def get_seating(event_id: str, user=Depends(get_user_from_header)):
    return list(db.seating.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events/{event_id}/seating")
def create_seating(event_id: str, data: SeatingCreate, user=Depends(get_user_from_header)):
    tid = str(uuid.uuid4())
    t = {"table_id": tid, "event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    db.seating.insert_one(t)
    t.pop("_id", None)
    return t

@app.put("/api/events/{event_id}/seating/{table_id}")
def update_seating(event_id: str, table_id: str, data: SeatingCreate, user=Depends(get_user_from_header)):
    r = db.seating.update_one({"table_id": table_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": data.dict()})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Table not found")
    return db.seating.find_one({"table_id": table_id}, {"_id": 0})

@app.patch("/api/events/{event_id}/seating/{table_id}")
async def patch_seating(event_id: str, table_id: str, request: Request, user=Depends(get_user_from_header)):
    import json
    raw = await request.body()
    body = json.loads(raw) if raw else {}
    if not body:
        raise HTTPException(status_code=400, detail="No fields to update")
    allowed = {"table_name", "capacity", "shape", "guests", "notes"}
    updates = {k: v for k, v in body.items() if k in allowed}
    if not updates:
        raise HTTPException(status_code=400, detail="No valid fields")
    r = db.seating.update_one({"table_id": table_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": updates})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Table not found")
    return db.seating.find_one({"table_id": table_id}, {"_id": 0})

@app.post("/api/events/{event_id}/seating/{table_id}/unassign")
async def unassign_guest_from_table(event_id: str, table_id: str, request: Request, user=Depends(get_user_from_header)):
    import json
    raw = await request.body()
    body = json.loads(raw) if raw else {}
    guest_name = body.get("guest_name", "")
    if not guest_name:
        raise HTTPException(status_code=400, detail="guest_name required")
    table = db.seating.find_one({"table_id": table_id, "event_id": event_id, "user_id": user["user_id"]})
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
    guests = [g for g in table.get("guests", []) if g != guest_name]
    db.seating.update_one({"table_id": table_id}, {"$set": {"guests": guests}})
    return db.seating.find_one({"table_id": table_id}, {"_id": 0})

@app.delete("/api/events/{event_id}/seating/{table_id}")
def delete_seating(event_id: str, table_id: str, user=Depends(get_user_from_header)):
    r = db.seating.delete_one({"table_id": table_id, "event_id": event_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Table not found")
    return {"message": "Table deleted"}

# ── Dashboard Stats ───────────────────────────────────────

@app.get("/api/dashboard/stats")
def get_dashboard_stats(user=Depends(get_user_from_header)):
    uid = user["user_id"]
    total_events = db.events.count_documents({"user_id": uid})
    active_events = db.events.count_documents({"user_id": uid, "status": {"$in": ["planning", "in_progress"]}})
    total_guests = db.guests.count_documents({"user_id": uid})
    confirmed_guests = db.guests.count_documents({"user_id": uid, "rsvp_status": "confirmed"})
    total_vendors = db.vendors.count_documents({"user_id": uid})
    budget_items = list(db.budget_items.find({"user_id": uid}, {"_id": 0}))
    total_estimated = sum(b.get("estimated_cost", 0) for b in budget_items)
    total_actual = sum(b.get("actual_cost", 0) for b in budget_items)
    total_tasks = db.tasks.count_documents({"user_id": uid})
    completed_tasks = db.tasks.count_documents({"user_id": uid, "status": "completed"})
    upcoming = list(db.events.find({"user_id": uid, "status": {"$in": ["planning", "in_progress"]}}, {"_id": 0}).sort("date", 1).limit(5))
    notifications = list(db.notifications.find({"user_id": uid, "read": False}, {"_id": 0}).sort("created_at", -1).limit(10))
    return {
        "total_events": total_events, "active_events": active_events,
        "total_guests": total_guests, "confirmed_guests": confirmed_guests,
        "total_vendors": total_vendors,
        "total_estimated_budget": total_estimated, "total_actual_budget": total_actual,
        "total_tasks": total_tasks, "completed_tasks": completed_tasks,
        "upcoming_events": upcoming, "notifications": notifications,
    }

# ── Magic Links (Client Portal) ──────────────────────────

@app.post("/api/events/{event_id}/magic-link")
def create_magic_link(event_id: str, data: MagicLinkCreate, user=Depends(get_user_from_header)):
    check_feature(user["user_id"], "magic_links")
    event = db.events.find_one({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    token = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    expires = (now + timedelta(hours=data.expires_hours)).isoformat()
    hashed_pw = pwd_context.hash(data.password) if data.password else ""
    link = {
        "link_id": str(uuid.uuid4()), "event_id": event_id, "user_id": user["user_id"],
        "token": token, "client_email": data.client_email,
        "created_at": now.isoformat(), "expires_at": expires, "used_count": 0,
        "views": 0,
        "show_budget": data.show_budget, "show_guests": data.show_guests,
        "show_timeline": data.show_timeline,
        "password_hash": hashed_pw,
        "has_password": bool(data.password),
        "cover_photo_url": data.cover_photo_url,
    }
    db.magic_links.insert_one(link)
    link.pop("_id", None)
    link.pop("password_hash", None)
    return link

@app.get("/api/events/{event_id}/magic-links")
def get_magic_links(event_id: str, user=Depends(get_user_from_header)):
    links = list(db.magic_links.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0, "password_hash": 0}))
    return links

@app.delete("/api/magic-link/{link_id}")
def revoke_magic_link(link_id: str, user=Depends(get_user_from_header)):
    r = db.magic_links.delete_one({"link_id": link_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Link not found")
    return {"message": "Link revoked"}

@app.get("/api/portal/{token}")
def get_portal_data(token: str):
    link = db.magic_links.find_one({"token": token}, {"_id": 0})
    if not link:
        raise HTTPException(status_code=404, detail="Invalid or expired link")
    if datetime.now(timezone.utc).isoformat() > link["expires_at"]:
        raise HTTPException(status_code=410, detail="This link has expired")
    if link.get("has_password"):
        return {
            "password_required": True,
            "event_title": db.events.find_one({"event_id": link["event_id"]}, {"_id": 0, "title": 1, "event_type": 1}).get("title", "Event"),
            "cover_photo_url": link.get("cover_photo_url", ""),
        }
    return _build_portal_response(link)

@app.post("/api/portal/{token}/verify-password")
def verify_portal_password(token: str, data: PortalPasswordVerify):
    link = db.magic_links.find_one({"token": token}, {"_id": 0})
    if not link:
        raise HTTPException(status_code=404, detail="Invalid or expired link")
    if datetime.now(timezone.utc).isoformat() > link["expires_at"]:
        raise HTTPException(status_code=410, detail="This link has expired")
    if not link.get("password_hash") or not pwd_context.verify(data.password, link["password_hash"]):
        raise HTTPException(status_code=403, detail="Incorrect password")
    return _build_portal_response(link)

def _build_portal_response(link):
    db.magic_links.update_one({"token": link["token"]}, {"$inc": {"views": 1}})
    eid = link["event_id"]
    event = db.events.find_one({"event_id": eid}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    planner = db.users.find_one({"user_id": link["user_id"]}, {"_id": 0, "name": 1})
    planner_name = planner.get("name", "") if planner else ""
    event_currency = event.get("event_currency", "USD")
    response = {
        "event": event,
        "planner_name": planner_name,
        "currency": event_currency,
        "cover_photo_url": link.get("cover_photo_url", ""),
        "show_budget": link.get("show_budget", True),
        "show_guests": link.get("show_guests", True),
        "show_timeline": link.get("show_timeline", True),
    }
    vendors = list(db.vendors.find({"event_id": eid}, {"_id": 0}))
    for v in vendors:
        v.pop("contact_email", None)
        v.pop("contact_phone", None)
        v.pop("notes", None)
        v.pop("user_id", None)
    response["vendors"] = vendors
    if link.get("show_budget", True):
        budget = list(db.budget_items.find({"event_id": eid}, {"_id": 0, "user_id": 0, "notes": 0}))
        response["budget"] = budget
    if link.get("show_guests", True):
        guests = list(db.guests.find({"event_id": eid}, {"_id": 0, "user_id": 0, "email": 0, "phone": 0, "notes": 0}))
        response["guests"] = guests
    if link.get("show_timeline", True):
        tasks = list(db.tasks.find({"event_id": eid}, {"_id": 0, "user_id": 0, "ai_reminder": 0}))
        response["tasks"] = tasks
    return response

@app.patch("/api/events/{event_id}/portal-settings/{link_id}")
def update_portal_settings(event_id: str, link_id: str, data: PortalSettingsUpdate, user=Depends(get_user_from_header)):
    check_feature(user["user_id"], "magic_links")
    link = db.magic_links.find_one({"link_id": link_id, "event_id": event_id, "user_id": user["user_id"]})
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    updates = {}
    if data.show_budget is not None:
        updates["show_budget"] = data.show_budget
    if data.show_guests is not None:
        updates["show_guests"] = data.show_guests
    if data.show_timeline is not None:
        updates["show_timeline"] = data.show_timeline
    if data.password is not None:
        updates["password_hash"] = pwd_context.hash(data.password) if data.password else ""
        updates["has_password"] = bool(data.password)
    if data.expires_at is not None:
        updates["expires_at"] = data.expires_at
    if data.cover_photo_url is not None:
        updates["cover_photo_url"] = data.cover_photo_url
    if updates:
        db.magic_links.update_one({"link_id": link_id}, {"$set": updates})
    updated = db.magic_links.find_one({"link_id": link_id}, {"_id": 0, "password_hash": 0})
    return updated

@app.post("/api/events/{event_id}/cover-photo")
async def upload_cover_photo(event_id: str, file: UploadFile = File(...), user=Depends(get_user_from_header)):
    check_feature(user["user_id"], "magic_links")
    event = db.events.find_one({"event_id": event_id, "user_id": user["user_id"]})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    ext = file.filename.split(".")[-1].lower() if "." in file.filename else "jpg"
    if ext not in ("jpg", "jpeg", "png", "webp"):
        raise HTTPException(status_code=400, detail="Invalid file type. Use jpg, png, or webp.")
    filename = f"{event_id}_{uuid.uuid4().hex[:8]}.{ext}"
    filepath = os.path.join(UPLOAD_DIR, filename)
    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Max 5MB.")
    with open(filepath, "wb") as f:
        f.write(content)
    url = f"/api/uploads/{filename}"
    return {"url": url}

# ── AI Assistant ──────────────────────────────────────────

@app.post("/api/ai/chat")
async def ai_chat(data: AIRequest, user=Depends(get_user_from_header)):
    check_feature(user["user_id"], "ai_assistant")
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        context = ""
        if data.event_id:
            event = db.events.find_one({"event_id": data.event_id, "user_id": user["user_id"]}, {"_id": 0})
            if event:
                vendors = list(db.vendors.find({"event_id": data.event_id}, {"_id": 0, "user_id": 0}))
                budget_items = list(db.budget_items.find({"event_id": data.event_id}, {"_id": 0, "user_id": 0}))
                guests = list(db.guests.find({"event_id": data.event_id}, {"_id": 0, "user_id": 0}))
                tasks = list(db.tasks.find({"event_id": data.event_id}, {"_id": 0, "user_id": 0}))

                total_estimated = sum(b.get("estimated_cost", 0) for b in budget_items)
                total_actual = sum(b.get("actual_cost", 0) for b in budget_items)
                total_paid = sum(b.get("amount_paid", 0) for b in budget_items)
                budget_cap = event.get("budget_total", 0)
                remaining = budget_cap - total_actual

                guest_count = len(guests)
                confirmed = sum(1 for g in guests if g.get("rsvp_status") == "confirmed")
                declined = sum(1 for g in guests if g.get("rsvp_status") == "declined")
                pending_guests = sum(1 for g in guests if g.get("rsvp_status") == "pending")

                pending_tasks = [t for t in tasks if t.get("status") != "completed"]
                pending_tasks.sort(key=lambda t: t.get("due_date", "9999"))
                upcoming_3 = pending_tasks[:3]

                vendor_summary = ", ".join([f"{v.get('name')} ({v.get('category')}, {v.get('status')}, cost: {v.get('cost', 0)})" for v in vendors[:10]]) if vendors else "None added yet"
                guest_list_summary = ", ".join([f"{g.get('name')} ({g.get('rsvp_status')})" for g in guests[:15]]) if guests else "None added yet"
                task_summary = "\n".join([f"  - {t.get('title')} (due: {t.get('due_date', 'no date')}, priority: {t.get('priority', 'medium')}, assigned: {t.get('assigned_to', 'unassigned')})" for t in upcoming_3]) if upcoming_3 else "  No upcoming tasks"

                context = f"""

=== CURRENT EVENT CONTEXT ===
Event: {event.get('title')} ({event.get('event_type')})
Date: {event.get('date')}
Location: {event.get('location', 'Not set')}

Budget Summary:
  Total Budget: {budget_cap}
  Estimated Costs: {total_estimated}
  Actual Spent: {total_actual}
  Amount Paid: {total_paid}
  Remaining: {remaining}
  Budget Items: {len(budget_items)}

Guest Status:
  Total Invited: {guest_count}
  Confirmed: {confirmed}
  Declined: {declined}
  Pending RSVP: {pending_guests}

Vendors ({len(vendors)}): {vendor_summary}

Next 3 Upcoming Tasks:
{task_summary}

All Guests: {guest_list_summary}
=== END CONTEXT ===
"""

        system_prompt = f"""You are EventCraft AI, an elite Event Planning Assistant. You have deep expertise in event coordination, vendor management, budget optimization, timeline planning, guest logistics, and creative event design.

STRICT RULES:
1. You must ONLY answer questions related to event planning, coordination, budgeting, vendor management, guest management, timelines, and related professional topics.
2. You must NEVER answer questions about coding, programming, LeetCode, algorithms, software engineering, or any non-event topics.
3. If asked about non-event topics, politely decline: "I specialize exclusively in event planning. How can I help with your event instead?"
4. Always reference the current event data when answering questions about budget, guests, tasks, or vendors.
5. Be concise, actionable, and professional. Use bullet points for lists.
6. When discussing money, use the exact numbers from the context.
7. When asked about specific guests or vendors, search the provided data.
{context}"""

        session_id = f"event_assistant_{user['user_id']}_{data.event_id or 'general'}"
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_id,
            system_message=system_prompt
        ).with_model("gemini", "gemini-3-flash-preview")
        msg = UserMessage(text=data.message)
        response = await chat.send_message(msg)
        db.ai_history.insert_one({
            "user_id": user["user_id"], "event_id": data.event_id,
            "message": data.message, "response": response,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        return {"response": response}
    except Exception as e:
        error_msg = str(e)
        if "Budget" in error_msg or "budget" in error_msg:
            raise HTTPException(status_code=429, detail="AI assistant budget limit reached. Please go to Profile > Universal Key > Add Balance to continue using the AI assistant.")
        raise HTTPException(status_code=500, detail=f"AI service error: {error_msg}")

@app.get("/api/ai/history")
def get_ai_history(event_id: Optional[str] = None, user=Depends(get_user_from_header)):
    q = {"user_id": user["user_id"]}
    if event_id:
        q["event_id"] = event_id
    return list(db.ai_history.find(q, {"_id": 0}).sort("created_at", -1).limit(50))

# ── Smart-Nudge System ────────────────────────────────────

@app.post("/api/events/{event_id}/nudge")
async def send_nudge(event_id: str, data: NudgeCreate, background_tasks: BackgroundTasks, user=Depends(get_user_from_header)):
    check_feature(user["user_id"], "nudges")
    event = db.events.find_one({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    planner = db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "name": 1, "email": 1})
    nudge_id = str(uuid.uuid4())
    results = []
    if data.nudge_type == "rsvp_reminder":
        guests = list(db.guests.find({"event_id": event_id, "email": {"$ne": ""}}, {"_id": 0}))
        if data.target_ids:
            guests = [g for g in guests if g["guest_id"] in data.target_ids]
        for g in guests:
            personalized = (data.message or f"Hi {g['name']}, you're invited to {event['title']}! Please RSVP at your earliest convenience.").replace("{name}", g["name"]).replace("{Name}", g["name"])
            background_tasks.add_task(send_nudge_email, g["email"], f"RSVP Reminder: {event['title']}", personalized, planner.get("name", ""))
            results.append({"id": g["guest_id"], "name": g["name"], "email": g["email"], "status": "sent"})
    elif data.nudge_type == "vendor_contract":
        vlist = list(db.vendors.find({"event_id": event_id, "contact_email": {"$ne": ""}}, {"_id": 0}))
        if data.target_ids:
            vlist = [v for v in vlist if v["vendor_id"] in data.target_ids]
        for v in vlist:
            personalized = (data.message or f"Hi {v['name']}, this is a reminder regarding your contract for {event['title']}. Please confirm your availability.").replace("{name}", v["name"]).replace("{Name}", v["name"])
            background_tasks.add_task(send_nudge_email, v["contact_email"], f"Contract Reminder: {event['title']}", personalized, planner.get("name", ""))
            results.append({"id": v["vendor_id"], "name": v["name"], "email": v["contact_email"], "status": "sent"})
    # In-app notification
    for target in results:
        db.notifications.insert_one({
            "notification_id": str(uuid.uuid4()), "user_id": user["user_id"], "event_id": event_id,
            "type": data.nudge_type, "message": f"Nudge sent to {target['name']}", "read": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    now_iso = datetime.now(timezone.utc).isoformat()
    nudge_doc = {
        "nudge_id": nudge_id, "event_id": event_id, "user_id": user["user_id"],
        "nudge_type": data.nudge_type, "targets": results, "message": data.message,
        "recurrence": data.recurrence, "active": data.recurrence != "once",
        "created_at": now_iso, "last_sent_at": now_iso,
    }
    db.nudges.insert_one(nudge_doc)
    nudge_doc.pop("_id", None)
    return {"nudge_id": nudge_id, "sent_to": len(results), "targets": results}

@app.get("/api/events/{event_id}/nudges")
def get_nudge_history(event_id: str, user=Depends(get_user_from_header)):
    nudges = list(db.nudges.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).limit(50))
    return nudges

@app.delete("/api/nudge/{nudge_id}")
def cancel_nudge(nudge_id: str, user=Depends(get_user_from_header)):
    result = db.nudges.update_one({"nudge_id": nudge_id, "user_id": user["user_id"]}, {"$set": {"active": False}})
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Nudge not found")
    return {"message": "Recurring nudge cancelled"}

@app.post("/api/events/{event_id}/nudge/generate-message")
async def generate_nudge_message(event_id: str, data: NudgeMessageRequest, user=Depends(get_user_from_header)):
    check_feature(user["user_id"], "nudges")
    event = db.events.find_one({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    planner = db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "name": 1})
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        pending_count = 0
        if data.nudge_type == "rsvp_reminder":
            pending_count = db.guests.count_documents({"event_id": event_id, "rsvp_status": "pending", "email": {"$ne": ""}})
        else:
            pending_count = db.vendors.count_documents({"event_id": event_id, "status": "pending", "contact_email": {"$ne": ""}})
        prompt = f"""Write a professional, warm, and context-aware nudge message for an event.

Event Details:
- Title: {event.get('title')}
- Type: {event.get('event_type')}
- Date: {event.get('date')}
- Location: {event.get('location', 'TBA')}
- Planner: {planner.get('name', 'The Event Planner')}

Nudge Type: {'RSVP Reminder' if data.nudge_type == 'rsvp_reminder' else 'Vendor Contract Reminder'}
Pending Recipients: {pending_count}

RULES:
1. Keep it to 2-3 sentences max.
2. Include the event date to create urgency.
3. Be polite and professional.
4. Use the recipient's first name placeholder: {{name}}.
5. Do NOT include subject lines, greetings like 'Dear', or sign-offs.
6. Make it feel personal, not like a mass email.
7. Return ONLY the message text, nothing else."""

        session_id = f"nudge_gen_{user['user_id']}_{uuid.uuid4().hex[:8]}"
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_id,
            system_message="You are a professional copywriter specializing in event communications."
        ).with_model("gemini", "gemini-3-flash-preview")
        response = await chat.send_message(UserMessage(text=prompt))
        return {"message": response.strip()}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

def send_nudge_email(to_email: str, subject: str, message: str, planner_name: str):
    try:
        html = f"""<div style="font-family:system-ui;max-width:560px;margin:0 auto;padding:32px">
        <h2 style="color:#09090b;margin-bottom:8px">{subject}</h2>
        <p style="color:#3f3f46;line-height:1.7">{message}</p>
        <hr style="border:none;border-top:1px solid #e4e4e7;margin:24px 0"/>
        <p style="color:#71717a;font-size:13px">Sent via EventCraft by {planner_name}</p></div>"""
        resend.Emails.send({"from": SENDER_EMAIL, "to": [to_email], "subject": subject, "html": html})
    except Exception as e:
        print(f"Email failed to {to_email}: {e}")

@app.get("/api/notifications")
def get_notifications(user=Depends(get_user_from_header)):
    return list(db.notifications.find({"user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1).limit(20))

@app.put("/api/notifications/read")
def mark_notifications_read(user=Depends(get_user_from_header)):
    db.notifications.update_many({"user_id": user["user_id"], "read": False}, {"$set": {"read": True}})
    return {"message": "All notifications marked as read"}

# ── Pricing ───────────────────────────────────────────────

@app.get("/api/pricing")
def get_pricing():
    return {
        "tiers": [
            {"id": "starter", "name": "Starter", "price": 9, "features": ["Up to 5 events", "Vendor management", "Budget tracker", "Guest list & RSVP", "Timeline & checklist", "Seating arrangements"]},
            {"id": "professional", "name": "Professional", "price": 24, "features": ["Unlimited events", "Everything in Starter", "AI Event Assistant", "Client Portal (Magic Links)", "Smart-Nudge reminders", "Priority support"]},
        ],
        "trial": {"days": 14, "tier": "professional", "requires_card": False}
    }

@app.get("/api/health")
def health():
    return {"status": "ok"}
