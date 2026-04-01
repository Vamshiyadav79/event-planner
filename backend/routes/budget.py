from fastapi import APIRouter, Depends, HTTPException, Request
from core import db, get_user_from_header, BudgetItemCreate
from datetime import datetime, timezone
import uuid, json

router = APIRouter(prefix="/api", tags=["budget"])

@router.get("/events/{event_id}/budget")
def get_budget(event_id: str, user=Depends(get_user_from_header)):
    return list(db.budget_items.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@router.post("/events/{event_id}/budget")
def create_budget_item(event_id: str, data: BudgetItemCreate, user=Depends(get_user_from_header)):
    iid = str(uuid.uuid4())
    item = {"item_id": iid, "event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    db.budget_items.insert_one(item)
    item.pop("_id", None)
    return item

@router.put("/events/{event_id}/budget/{item_id}")
def update_budget_item(event_id: str, item_id: str, data: BudgetItemCreate, user=Depends(get_user_from_header)):
    r = db.budget_items.update_one({"item_id": item_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": data.dict()})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Budget item not found")
    return db.budget_items.find_one({"item_id": item_id}, {"_id": 0})

@router.patch("/events/{event_id}/budget/{item_id}")
async def patch_budget_item(event_id: str, item_id: str, request: Request, user=Depends(get_user_from_header)):
    raw = await request.body()
    body = json.loads(raw) if raw else {}
    if not body:
        raise HTTPException(status_code=400, detail="No fields to update")
    allowed = {"category", "description", "estimated_cost", "actual_cost", "amount_paid", "payment_method", "payment_status", "notes"}
    updates = {k: v for k, v in body.items() if k in allowed}
    if not updates:
        raise HTTPException(status_code=400, detail="No valid fields")
    r = db.budget_items.update_one({"item_id": item_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": updates})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Budget item not found")
    return db.budget_items.find_one({"item_id": item_id}, {"_id": 0})

@router.delete("/events/{event_id}/budget/{item_id}")
def delete_budget_item(event_id: str, item_id: str, user=Depends(get_user_from_header)):
    r = db.budget_items.delete_one({"item_id": item_id, "event_id": event_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Budget item not found")
    return {"message": "Budget item deleted"}
