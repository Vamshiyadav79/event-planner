from fastapi import FastAPI, HTTPException, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime, timezone
from bson import ObjectId
from pymongo import MongoClient
from passlib.context import CryptContext
from jose import jwt, JWTError
from dotenv import load_dotenv
import os
import uuid

load_dotenv()

app = FastAPI(title="EventCraft API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGO_URL = os.environ.get("MONGO_URL")
DB_NAME = os.environ.get("DB_NAME")
JWT_SECRET = os.environ.get("JWT_SECRET")
ALGORITHM = "HS256"

client = MongoClient(MONGO_URL)
db = client[DB_NAME]

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ─── Models ───────────────────────────────────────────────────

class UserRegister(BaseModel):
    name: str
    email: str
    password: str

class UserLogin(BaseModel):
    email: str
    password: str

class EventCreate(BaseModel):
    title: str
    event_type: str  # wedding, corporate, birthday, conference, social, custom
    date: str
    end_date: Optional[str] = None
    location: str = ""
    description: str = ""
    budget_total: float = 0
    guest_count_estimate: int = 0
    status: str = "planning"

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
    paid: bool = False
    notes: str = ""

class GuestCreate(BaseModel):
    name: str
    email: str = ""
    phone: str = ""
    rsvp_status: str = "pending"
    meal_preference: str = ""
    plus_one: bool = False
    table_number: Optional[int] = None
    notes: str = ""

class TaskCreate(BaseModel):
    title: str
    description: str = ""
    due_date: str = ""
    priority: str = "medium"
    status: str = "pending"
    assigned_to: str = ""

class SeatingCreate(BaseModel):
    table_name: str
    capacity: int = 8
    guests: List[str] = []
    notes: str = ""

# ─── Auth Helpers ─────────────────────────────────────────────

def create_token(user_id: str, email: str):
    return jwt.encode({"user_id": user_id, "email": email}, JWT_SECRET, algorithm=ALGORITHM)

def get_current_user(authorization: str = Query(None, alias="token")):
    # Check header-style or query param
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = authorization.replace("Bearer ", "")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

from fastapi import Request

def get_user_from_header(request: Request):
    auth = request.headers.get("Authorization", "")
    if not auth.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    token = auth.split(" ")[1]
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ─── Auth Routes ──────────────────────────────────────────────

@app.post("/api/auth/register")
def register(data: UserRegister):
    if db.users.find_one({"email": data.email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user_id = str(uuid.uuid4())
    db.users.insert_one({
        "user_id": user_id,
        "name": data.name,
        "email": data.email,
        "password": pwd_context.hash(data.password),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })
    token = create_token(user_id, data.email)
    return {"token": token, "user": {"user_id": user_id, "name": data.name, "email": data.email}}

@app.post("/api/auth/login")
def login(data: UserLogin):
    user = db.users.find_one({"email": data.email})
    if not user or not pwd_context.verify(data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(user["user_id"], user["email"])
    return {"token": token, "user": {"user_id": user["user_id"], "name": user["name"], "email": user["email"]}}

@app.get("/api/auth/me")
def get_me(user=Depends(get_user_from_header)):
    u = db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "password": 0})
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    return u

# ─── Events Routes ────────────────────────────────────────────

@app.get("/api/events")
def get_events(user=Depends(get_user_from_header)):
    events = list(db.events.find({"user_id": user["user_id"]}, {"_id": 0}))
    return events

@app.post("/api/events")
def create_event(data: EventCreate, user=Depends(get_user_from_header)):
    event_id = str(uuid.uuid4())
    event = {
        "event_id": event_id,
        "user_id": user["user_id"],
        **data.dict(),
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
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
    result = db.events.update_one(
        {"event_id": event_id, "user_id": user["user_id"]},
        {"$set": updates}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return db.events.find_one({"event_id": event_id}, {"_id": 0})

@app.delete("/api/events/{event_id}")
def delete_event(event_id: str, user=Depends(get_user_from_header)):
    result = db.events.delete_one({"event_id": event_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    db.vendors.delete_many({"event_id": event_id})
    db.budget_items.delete_many({"event_id": event_id})
    db.guests.delete_many({"event_id": event_id})
    db.tasks.delete_many({"event_id": event_id})
    db.seating.delete_many({"event_id": event_id})
    return {"message": "Event deleted"}

# ─── Vendors Routes ───────────────────────────────────────────

@app.get("/api/events/{event_id}/vendors")
def get_vendors(event_id: str, user=Depends(get_user_from_header)):
    return list(db.vendors.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events/{event_id}/vendors")
def create_vendor(event_id: str, data: VendorCreate, user=Depends(get_user_from_header)):
    vendor_id = str(uuid.uuid4())
    vendor = {
        "vendor_id": vendor_id,
        "event_id": event_id,
        "user_id": user["user_id"],
        **data.dict(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    db.vendors.insert_one(vendor)
    vendor.pop("_id", None)
    return vendor

@app.put("/api/events/{event_id}/vendors/{vendor_id}")
def update_vendor(event_id: str, vendor_id: str, data: VendorCreate, user=Depends(get_user_from_header)):
    result = db.vendors.update_one(
        {"vendor_id": vendor_id, "event_id": event_id, "user_id": user["user_id"]},
        {"$set": data.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Vendor not found")
    return db.vendors.find_one({"vendor_id": vendor_id}, {"_id": 0})

@app.delete("/api/events/{event_id}/vendors/{vendor_id}")
def delete_vendor(event_id: str, vendor_id: str, user=Depends(get_user_from_header)):
    result = db.vendors.delete_one({"vendor_id": vendor_id, "event_id": event_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Vendor not found")
    return {"message": "Vendor deleted"}

# ─── Budget Routes ────────────────────────────────────────────

@app.get("/api/events/{event_id}/budget")
def get_budget(event_id: str, user=Depends(get_user_from_header)):
    return list(db.budget_items.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events/{event_id}/budget")
def create_budget_item(event_id: str, data: BudgetItemCreate, user=Depends(get_user_from_header)):
    item_id = str(uuid.uuid4())
    item = {
        "item_id": item_id,
        "event_id": event_id,
        "user_id": user["user_id"],
        **data.dict(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    db.budget_items.insert_one(item)
    item.pop("_id", None)
    return item

@app.put("/api/events/{event_id}/budget/{item_id}")
def update_budget_item(event_id: str, item_id: str, data: BudgetItemCreate, user=Depends(get_user_from_header)):
    result = db.budget_items.update_one(
        {"item_id": item_id, "event_id": event_id, "user_id": user["user_id"]},
        {"$set": data.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Budget item not found")
    return db.budget_items.find_one({"item_id": item_id}, {"_id": 0})

@app.delete("/api/events/{event_id}/budget/{item_id}")
def delete_budget_item(event_id: str, item_id: str, user=Depends(get_user_from_header)):
    result = db.budget_items.delete_one({"item_id": item_id, "event_id": event_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Budget item not found")
    return {"message": "Budget item deleted"}

# ─── Guest Routes ─────────────────────────────────────────────

@app.get("/api/events/{event_id}/guests")
def get_guests(event_id: str, user=Depends(get_user_from_header)):
    return list(db.guests.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events/{event_id}/guests")
def create_guest(event_id: str, data: GuestCreate, user=Depends(get_user_from_header)):
    guest_id = str(uuid.uuid4())
    guest = {
        "guest_id": guest_id,
        "event_id": event_id,
        "user_id": user["user_id"],
        **data.dict(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    db.guests.insert_one(guest)
    guest.pop("_id", None)
    return guest

@app.put("/api/events/{event_id}/guests/{guest_id}")
def update_guest(event_id: str, guest_id: str, data: GuestCreate, user=Depends(get_user_from_header)):
    result = db.guests.update_one(
        {"guest_id": guest_id, "event_id": event_id, "user_id": user["user_id"]},
        {"$set": data.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Guest not found")
    return db.guests.find_one({"guest_id": guest_id}, {"_id": 0})

@app.delete("/api/events/{event_id}/guests/{guest_id}")
def delete_guest(event_id: str, guest_id: str, user=Depends(get_user_from_header)):
    result = db.guests.delete_one({"guest_id": guest_id, "event_id": event_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Guest not found")
    return {"message": "Guest deleted"}

# ─── Tasks/Timeline Routes ───────────────────────────────────

@app.get("/api/events/{event_id}/tasks")
def get_tasks(event_id: str, user=Depends(get_user_from_header)):
    return list(db.tasks.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events/{event_id}/tasks")
def create_task(event_id: str, data: TaskCreate, user=Depends(get_user_from_header)):
    task_id = str(uuid.uuid4())
    task = {
        "task_id": task_id,
        "event_id": event_id,
        "user_id": user["user_id"],
        **data.dict(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    db.tasks.insert_one(task)
    task.pop("_id", None)
    return task

@app.put("/api/events/{event_id}/tasks/{task_id}")
def update_task(event_id: str, task_id: str, data: TaskCreate, user=Depends(get_user_from_header)):
    result = db.tasks.update_one(
        {"task_id": task_id, "event_id": event_id, "user_id": user["user_id"]},
        {"$set": data.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return db.tasks.find_one({"task_id": task_id}, {"_id": 0})

@app.delete("/api/events/{event_id}/tasks/{task_id}")
def delete_task(event_id: str, task_id: str, user=Depends(get_user_from_header)):
    result = db.tasks.delete_one({"task_id": task_id, "event_id": event_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted"}

# ─── Seating Routes ───────────────────────────────────────────

@app.get("/api/events/{event_id}/seating")
def get_seating(event_id: str, user=Depends(get_user_from_header)):
    return list(db.seating.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@app.post("/api/events/{event_id}/seating")
def create_seating(event_id: str, data: SeatingCreate, user=Depends(get_user_from_header)):
    table_id = str(uuid.uuid4())
    table = {
        "table_id": table_id,
        "event_id": event_id,
        "user_id": user["user_id"],
        **data.dict(),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    db.seating.insert_one(table)
    table.pop("_id", None)
    return table

@app.put("/api/events/{event_id}/seating/{table_id}")
def update_seating(event_id: str, table_id: str, data: SeatingCreate, user=Depends(get_user_from_header)):
    result = db.seating.update_one(
        {"table_id": table_id, "event_id": event_id, "user_id": user["user_id"]},
        {"$set": data.dict()}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Table not found")
    return db.seating.find_one({"table_id": table_id}, {"_id": 0})

@app.delete("/api/events/{event_id}/seating/{table_id}")
def delete_seating(event_id: str, table_id: str, user=Depends(get_user_from_header)):
    result = db.seating.delete_one({"table_id": table_id, "event_id": event_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Table not found")
    return {"message": "Table deleted"}

# ─── Dashboard Stats ──────────────────────────────────────────

@app.get("/api/dashboard/stats")
def get_dashboard_stats(user=Depends(get_user_from_header)):
    uid = user["user_id"]
    total_events = db.events.count_documents({"user_id": uid})
    active_events = db.events.count_documents({"user_id": uid, "status": {"$in": ["planning", "in_progress"]}})
    total_guests = db.guests.count_documents({"user_id": uid})
    confirmed_guests = db.guests.count_documents({"user_id": uid, "rsvp_status": "confirmed"})
    total_vendors = db.vendors.count_documents({"user_id": uid})
    
    # Budget stats
    budget_items = list(db.budget_items.find({"user_id": uid}, {"_id": 0}))
    total_estimated = sum(b.get("estimated_cost", 0) for b in budget_items)
    total_actual = sum(b.get("actual_cost", 0) for b in budget_items)
    
    # Tasks stats
    total_tasks = db.tasks.count_documents({"user_id": uid})
    completed_tasks = db.tasks.count_documents({"user_id": uid, "status": "completed"})
    
    # Upcoming events
    upcoming = list(db.events.find(
        {"user_id": uid, "status": {"$in": ["planning", "in_progress"]}},
        {"_id": 0}
    ).sort("date", 1).limit(5))
    
    return {
        "total_events": total_events,
        "active_events": active_events,
        "total_guests": total_guests,
        "confirmed_guests": confirmed_guests,
        "total_vendors": total_vendors,
        "total_estimated_budget": total_estimated,
        "total_actual_budget": total_actual,
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "upcoming_events": upcoming,
    }

@app.get("/api/health")
def health():
    return {"status": "ok"}
