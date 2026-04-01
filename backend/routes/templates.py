from fastapi import APIRouter, Depends, HTTPException, Request
from core import db, get_user_from_header
from datetime import datetime, timezone
import uuid

router = APIRouter(prefix="/api", tags=["templates"])

TEMPLATES = {
    "wedding": {
        "budget": [
            {"category": "Venue", "description": "Ceremony & reception venue", "estimated_cost": 15000},
            {"category": "Catering", "description": "Dinner service & bar", "estimated_cost": 12000},
            {"category": "Photography", "description": "Photographer & videographer", "estimated_cost": 5000},
            {"category": "Entertainment", "description": "DJ / Live band", "estimated_cost": 3000},
            {"category": "Decor", "description": "Florals, centerpieces & lighting", "estimated_cost": 4000},
            {"category": "Transportation", "description": "Guest shuttles & limo", "estimated_cost": 1500},
            {"category": "Miscellaneous", "description": "Wedding cake & favors", "estimated_cost": 2000},
            {"category": "Miscellaneous", "description": "Invitations & stationery", "estimated_cost": 800},
        ],
        "vendors": [],
    },
    "corporate": {
        "budget": [
            {"category": "Venue", "description": "Conference hall rental", "estimated_cost": 8000},
            {"category": "Catering", "description": "Lunch & coffee breaks", "estimated_cost": 5000},
            {"category": "Entertainment", "description": "Keynote speaker fee", "estimated_cost": 3000},
            {"category": "Miscellaneous", "description": "AV equipment & tech support", "estimated_cost": 2500},
            {"category": "Decor", "description": "Stage setup & branding", "estimated_cost": 2000},
            {"category": "Miscellaneous", "description": "Printed materials & badges", "estimated_cost": 1000},
            {"category": "Transportation", "description": "Airport transfers", "estimated_cost": 1500},
        ],
        "vendors": [],
    },
    "birthday": {
        "budget": [
            {"category": "Venue", "description": "Party venue rental", "estimated_cost": 2000},
            {"category": "Catering", "description": "Food & drinks", "estimated_cost": 1500},
            {"category": "Entertainment", "description": "Entertainment / activities", "estimated_cost": 800},
            {"category": "Decor", "description": "Decorations & balloons", "estimated_cost": 500},
            {"category": "Miscellaneous", "description": "Birthday cake", "estimated_cost": 300},
            {"category": "Photography", "description": "Photo booth", "estimated_cost": 600},
        ],
        "vendors": [],
    },
    "conference": {
        "budget": [
            {"category": "Venue", "description": "Convention center", "estimated_cost": 12000},
            {"category": "Catering", "description": "Full-day catering", "estimated_cost": 8000},
            {"category": "Entertainment", "description": "Panel speakers", "estimated_cost": 5000},
            {"category": "Miscellaneous", "description": "AV production & streaming", "estimated_cost": 4000},
            {"category": "Marketing", "description": "Marketing & promotion", "estimated_cost": 3000},
            {"category": "Staffing", "description": "Event staff & volunteers", "estimated_cost": 2000},
            {"category": "Miscellaneous", "description": "Registration system & badges", "estimated_cost": 1500},
        ],
        "vendors": [],
    },
    "social": {
        "budget": [
            {"category": "Venue", "description": "Event space rental", "estimated_cost": 3000},
            {"category": "Catering", "description": "Appetizers & cocktails", "estimated_cost": 2500},
            {"category": "Entertainment", "description": "DJ / music", "estimated_cost": 1200},
            {"category": "Decor", "description": "Themed decorations", "estimated_cost": 1000},
            {"category": "Photography", "description": "Event photographer", "estimated_cost": 800},
        ],
        "vendors": [],
    },
    "custom": {
        "budget": [
            {"category": "Venue", "description": "Venue rental", "estimated_cost": 5000},
            {"category": "Catering", "description": "Food & beverages", "estimated_cost": 3000},
            {"category": "Miscellaneous", "description": "Supplies & materials", "estimated_cost": 1000},
        ],
        "vendors": [],
    },
}

@router.get("/templates/{event_type}")
def get_template(event_type: str):
    return TEMPLATES.get(event_type, TEMPLATES["custom"])

@router.post("/events/{event_id}/apply-template")
async def apply_template(event_id: str, request: Request, user=Depends(get_user_from_header)):
    body = await request.json()
    event_type = body.get("event_type", "custom")
    template = TEMPLATES.get(event_type, TEMPLATES["custom"])
    event = db.events.find_one({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    budget_added = 0
    total_estimated = 0
    for item in template.get("budget", []):
        budget_doc = {
            "item_id": str(uuid.uuid4()), "event_id": event_id, "user_id": user["user_id"],
            "category": item["category"], "description": item["description"],
            "estimated_cost": item["estimated_cost"], "actual_cost": 0, "amount_paid": 0,
            "payment_method": "", "notes": "Added from template",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        db.budget_items.insert_one(budget_doc)
        budget_added += 1
        total_estimated += item["estimated_cost"]
    if total_estimated > 0 and not event.get("budget_total"):
        db.events.update_one({"event_id": event_id}, {"$set": {"budget_total": total_estimated}})
    return {"budget_added": budget_added, "vendor_added": 0, "total_estimated": total_estimated}

@router.get("/pricing")
def get_pricing():
    return {
        "tiers": [
            {"id": "starter", "name": "Starter", "price": 9, "features": ["Up to 5 events", "Vendor management", "Budget tracker", "Guest list & RSVP", "Timeline & checklist", "Seating arrangements"]},
            {"id": "professional", "name": "Professional", "price": 24, "features": ["Unlimited events", "Everything in Starter", "AI Event Assistant", "Client Portal (Magic Links)", "Smart-Nudge reminders", "Priority support"]},
        ],
        "trial": {"days": 14, "tier": "professional", "requires_card": False}
    }

@router.get("/health")
def health():
    return {"status": "ok"}
