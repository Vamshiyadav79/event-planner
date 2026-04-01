from fastapi import APIRouter, Depends, HTTPException
from core import db, get_user_from_header, get_user_tier, TIERS, EventCreate, EventUpdate
from datetime import datetime, timezone
import uuid

router = APIRouter(prefix="/api", tags=["events"])

@router.get("/events")
def get_events(user=Depends(get_user_from_header)):
    return list(db.events.find({"user_id": user["user_id"]}, {"_id": 0}))

@router.post("/events")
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

@router.get("/events/{event_id}")
def get_event(event_id: str, user=Depends(get_user_from_header)):
    event = db.events.find_one({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    return event

@router.put("/events/{event_id}")
def update_event(event_id: str, data: EventUpdate, user=Depends(get_user_from_header)):
    updates = {k: v for k, v in data.dict().items() if v is not None}
    updates["updated_at"] = datetime.now(timezone.utc).isoformat()
    result = db.events.update_one({"event_id": event_id, "user_id": user["user_id"]}, {"$set": updates})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return db.events.find_one({"event_id": event_id}, {"_id": 0})

@router.delete("/events/{event_id}")
def delete_event(event_id: str, user=Depends(get_user_from_header)):
    result = db.events.delete_one({"event_id": event_id, "user_id": user["user_id"]})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    for col in ["vendors", "budget_items", "guests", "tasks", "seating", "magic_links", "nudges"]:
        db[col].delete_many({"event_id": event_id})
    return {"message": "Event deleted"}

@router.get("/dashboard/stats")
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
