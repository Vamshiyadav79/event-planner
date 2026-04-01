from fastapi import APIRouter, Depends, HTTPException, Request
from core import db, get_user_from_header, GuestCreate
from datetime import datetime, timezone
import uuid, json

router = APIRouter(prefix="/api", tags=["guests"])

@router.get("/events/{event_id}/guests")
def get_guests(event_id: str, user=Depends(get_user_from_header)):
    return list(db.guests.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@router.post("/events/{event_id}/guests")
def create_guest(event_id: str, data: GuestCreate, user=Depends(get_user_from_header)):
    gid = str(uuid.uuid4())
    g = {"guest_id": gid, "event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    db.guests.insert_one(g)
    g.pop("_id", None)
    return g

@router.put("/events/{event_id}/guests/{guest_id}")
def update_guest(event_id: str, guest_id: str, data: GuestCreate, user=Depends(get_user_from_header)):
    r = db.guests.update_one({"guest_id": guest_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": data.dict()})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Guest not found")
    return db.guests.find_one({"guest_id": guest_id}, {"_id": 0})

@router.delete("/events/{event_id}/guests/{guest_id}")
def delete_guest(event_id: str, guest_id: str, user=Depends(get_user_from_header)):
    r = db.guests.delete_one({"guest_id": guest_id, "event_id": event_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Guest not found")
    return {"message": "Guest deleted"}

@router.patch("/events/{event_id}/guests/{guest_id}")
async def patch_guest(event_id: str, guest_id: str, request: Request, user=Depends(get_user_from_header)):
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
