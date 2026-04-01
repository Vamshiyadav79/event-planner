from fastapi import APIRouter, Depends, HTTPException, Request, UploadFile, File
from core import db, pwd_context, get_user_from_header, check_feature, UPLOAD_DIR, MagicLinkCreate, PortalPasswordVerify, PortalSettingsUpdate
from datetime import datetime, timezone, timedelta
import uuid, secrets, os

router = APIRouter(prefix="/api", tags=["portal"])

@router.post("/events/{event_id}/magic-link")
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
        "created_at": now.isoformat(), "expires_at": expires, "used_count": 0, "views": 0,
        "show_budget": data.show_budget, "show_guests": data.show_guests, "show_timeline": data.show_timeline,
        "password_hash": hashed_pw, "has_password": bool(data.password), "cover_photo_url": data.cover_photo_url,
    }
    db.magic_links.insert_one(link)
    link.pop("_id", None)
    link.pop("password_hash", None)
    return link

@router.get("/events/{event_id}/magic-links")
def get_magic_links(event_id: str, user=Depends(get_user_from_header)):
    return list(db.magic_links.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0, "password_hash": 0}))

@router.delete("/magic-link/{link_id}")
def revoke_magic_link(link_id: str, user=Depends(get_user_from_header)):
    r = db.magic_links.delete_one({"link_id": link_id, "user_id": user["user_id"]})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Link not found")
    return {"message": "Link revoked"}

@router.get("/portal/{token}")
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

@router.post("/portal/{token}/verify-password")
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
        "event": event, "planner_name": planner_name, "currency": event_currency,
        "cover_photo_url": link.get("cover_photo_url", ""),
        "show_budget": link.get("show_budget", True), "show_guests": link.get("show_guests", True), "show_timeline": link.get("show_timeline", True),
    }
    vendors = list(db.vendors.find({"event_id": eid}, {"_id": 0}))
    for v in vendors:
        v.pop("contact_email", None); v.pop("contact_phone", None); v.pop("notes", None); v.pop("user_id", None)
    response["vendors"] = vendors
    if link.get("show_budget", True):
        response["budget"] = list(db.budget_items.find({"event_id": eid}, {"_id": 0, "user_id": 0, "notes": 0}))
    if link.get("show_guests", True):
        response["guests"] = list(db.guests.find({"event_id": eid}, {"_id": 0, "user_id": 0, "email": 0, "phone": 0, "notes": 0}))
    if link.get("show_timeline", True):
        response["tasks"] = list(db.tasks.find({"event_id": eid}, {"_id": 0, "user_id": 0, "ai_reminder": 0}))
    return response

@router.patch("/events/{event_id}/portal-settings/{link_id}")
def update_portal_settings(event_id: str, link_id: str, data: PortalSettingsUpdate, user=Depends(get_user_from_header)):
    check_feature(user["user_id"], "magic_links")
    link = db.magic_links.find_one({"link_id": link_id, "event_id": event_id, "user_id": user["user_id"]})
    if not link:
        raise HTTPException(status_code=404, detail="Link not found")
    updates = {}
    if data.show_budget is not None: updates["show_budget"] = data.show_budget
    if data.show_guests is not None: updates["show_guests"] = data.show_guests
    if data.show_timeline is not None: updates["show_timeline"] = data.show_timeline
    if data.password is not None:
        updates["password_hash"] = pwd_context.hash(data.password) if data.password else ""
        updates["has_password"] = bool(data.password)
    if data.expires_at is not None: updates["expires_at"] = data.expires_at
    if data.cover_photo_url is not None: updates["cover_photo_url"] = data.cover_photo_url
    if updates:
        db.magic_links.update_one({"link_id": link_id}, {"$set": updates})
    return db.magic_links.find_one({"link_id": link_id}, {"_id": 0, "password_hash": 0})

@router.post("/events/{event_id}/cover-photo")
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
    return {"url": f"/api/uploads/{filename}"}
