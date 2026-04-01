from fastapi import APIRouter, Depends, HTTPException, Request
from core import db, get_user_from_header, VendorCreate
from datetime import datetime, timezone
import uuid, json

router = APIRouter(prefix="/api", tags=["vendors"])

@router.get("/vendors/saved")
def get_saved_vendors(user=Depends(get_user_from_header)):
    pipeline = [
        {"$match": {"user_id": user["user_id"]}},
        {"$group": {"_id": "$name", "category": {"$first": "$category"}, "contact_email": {"$first": "$contact_email"}, "contact_phone": {"$first": "$contact_phone"}, "cost": {"$first": "$cost"}}},
        {"$project": {"_id": 0, "name": "$_id", "category": 1, "contact_email": 1, "contact_phone": 1, "cost": 1}},
        {"$sort": {"name": 1}}
    ]
    return list(db.vendors.aggregate(pipeline))

@router.get("/events/{event_id}/vendors")
def get_vendors(event_id: str, user=Depends(get_user_from_header)):
    return list(db.vendors.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@router.post("/events/{event_id}/vendors")
def create_vendor(event_id: str, data: VendorCreate, user=Depends(get_user_from_header)):
    vid = str(uuid.uuid4())
    v = {"vendor_id": vid, "event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    db.vendors.insert_one(v)
    v.pop("_id", None)
    return v

@router.put("/events/{event_id}/vendors/{vendor_id}")
def update_vendor(event_id: str, vendor_id: str, data: VendorCreate, user=Depends(get_user_from_header)):
    r = db.vendors.update_one({"vendor_id": vendor_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": data.dict()})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Vendor not found")
    return db.vendors.find_one({"vendor_id": vendor_id}, {"_id": 0})

@router.patch("/events/{event_id}/vendors/{vendor_id}")
async def patch_vendor(event_id: str, vendor_id: str, request: Request, user=Depends(get_user_from_header)):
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

@router.delete("/events/{event_id}/vendors/{vendor_id}")
def delete_vendor(event_id: str, vendor_id: str, user=Depends(get_user_from_header)):
    r = db.vendors.delete_one({"vendor_id": vendor_id, "event_id": event_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Vendor not found")
    return {"message": "Vendor deleted"}
