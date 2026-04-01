from fastapi import APIRouter, Depends, HTTPException, Request
from core import db, get_user_from_header, SeatingCreate
from datetime import datetime, timezone
import uuid, json

router = APIRouter(prefix="/api", tags=["seating"])

@router.get("/events/{event_id}/seating")
def get_seating(event_id: str, user=Depends(get_user_from_header)):
    return list(db.seating.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@router.post("/events/{event_id}/seating")
def create_seating(event_id: str, data: SeatingCreate, user=Depends(get_user_from_header)):
    tid = str(uuid.uuid4())
    t = {"table_id": tid, "event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    db.seating.insert_one(t)
    t.pop("_id", None)
    return t

@router.put("/events/{event_id}/seating/{table_id}")
def update_seating(event_id: str, table_id: str, data: SeatingCreate, user=Depends(get_user_from_header)):
    r = db.seating.update_one({"table_id": table_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": data.dict()})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Table not found")
    return db.seating.find_one({"table_id": table_id}, {"_id": 0})

@router.patch("/events/{event_id}/seating/{table_id}")
async def patch_seating(event_id: str, table_id: str, request: Request, user=Depends(get_user_from_header)):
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

@router.post("/events/{event_id}/seating/{table_id}/assign")
async def assign_guest_to_table(event_id: str, table_id: str, request: Request, user=Depends(get_user_from_header)):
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

@router.post("/events/{event_id}/seating/{table_id}/unassign")
async def unassign_guest_from_table(event_id: str, table_id: str, request: Request, user=Depends(get_user_from_header)):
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

@router.delete("/events/{event_id}/seating/{table_id}")
def delete_seating(event_id: str, table_id: str, user=Depends(get_user_from_header)):
    r = db.seating.delete_one({"table_id": table_id, "event_id": event_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Table not found")
    return {"message": "Table deleted"}
