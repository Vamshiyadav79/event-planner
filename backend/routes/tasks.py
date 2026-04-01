from fastapi import APIRouter, Depends, HTTPException, Request
from core import db, get_user_from_header, TaskCreate
from datetime import datetime, timezone
import uuid, json

router = APIRouter(prefix="/api", tags=["tasks"])

@router.get("/events/{event_id}/tasks")
def get_tasks(event_id: str, user=Depends(get_user_from_header)):
    return list(db.tasks.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}))

@router.post("/events/{event_id}/tasks")
def create_task(event_id: str, data: TaskCreate, user=Depends(get_user_from_header)):
    tid = str(uuid.uuid4())
    t = {"task_id": tid, "event_id": event_id, "user_id": user["user_id"], **data.dict(), "created_at": datetime.now(timezone.utc).isoformat()}
    db.tasks.insert_one(t)
    t.pop("_id", None)
    return t

@router.put("/events/{event_id}/tasks/{task_id}")
def update_task(event_id: str, task_id: str, data: TaskCreate, user=Depends(get_user_from_header)):
    r = db.tasks.update_one({"task_id": task_id, "event_id": event_id, "user_id": user["user_id"]}, {"$set": data.dict()})
    if r.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return db.tasks.find_one({"task_id": task_id}, {"_id": 0})

@router.patch("/events/{event_id}/tasks/{task_id}")
async def patch_task(event_id: str, task_id: str, request: Request, user=Depends(get_user_from_header)):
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

@router.delete("/events/{event_id}/tasks/{task_id}")
def delete_task(event_id: str, task_id: str, user=Depends(get_user_from_header)):
    r = db.tasks.delete_one({"task_id": task_id, "event_id": event_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")
    return {"message": "Task deleted"}
