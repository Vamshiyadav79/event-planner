"""EventCraft API — thin app initializer with router registration."""
import os
import sys
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from apscheduler.schedulers.background import BackgroundScheduler
from datetime import datetime, timezone, timedelta

# Ensure backend dir is on sys.path for core imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from core import db, send_nudge_email, UPLOAD_DIR

app = FastAPI(title="EventCraft API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/api/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# ── Register Routers ─────────────────────────────────────

from routes.auth import router as auth_router
from routes.events import router as events_router
from routes.vendors import router as vendors_router
from routes.budget import router as budget_router
from routes.guests import router as guests_router
from routes.tasks import router as tasks_router
from routes.seating import router as seating_router
from routes.portal import router as portal_router
from routes.ai_nudge import router as ai_nudge_router
from routes.templates import router as templates_router

app.include_router(auth_router)
app.include_router(events_router)
app.include_router(vendors_router)
app.include_router(budget_router)
app.include_router(guests_router)
app.include_router(tasks_router)
app.include_router(seating_router)
app.include_router(portal_router)
app.include_router(ai_nudge_router)
app.include_router(templates_router)

# ── Nudge Cron Scheduler ─────────────────────────────────

def process_recurring_nudges():
    """Check and re-send recurring nudges that are due."""
    try:
        import uuid
        now = datetime.now(timezone.utc)
        active_nudges = list(db.nudges.find({"active": True, "recurrence": {"$ne": "once"}}, {"_id": 0}))

        for nudge in active_nudges:
            last_sent = datetime.fromisoformat(nudge.get("last_sent_at", nudge["created_at"]))
            recurrence = nudge.get("recurrence", "once")

            if recurrence == "every_3_days":
                next_send = last_sent + timedelta(days=3)
            elif recurrence == "weekly_until_response":
                next_send = last_sent + timedelta(weeks=1)
            else:
                continue

            if now < next_send:
                continue

            event = db.events.find_one({"event_id": nudge["event_id"]}, {"_id": 0})
            if not event:
                db.nudges.update_one({"nudge_id": nudge["nudge_id"]}, {"$set": {"active": False}})
                continue

            planner = db.users.find_one({"user_id": nudge["user_id"]}, {"_id": 0, "name": 1})
            planner_name = planner.get("name", "") if planner else ""

            still_pending = []
            if nudge["nudge_type"] == "rsvp_reminder":
                for target in nudge.get("targets", []):
                    guest = db.guests.find_one({"guest_id": target["id"], "event_id": nudge["event_id"]}, {"_id": 0})
                    if guest and guest.get("rsvp_status") == "pending" and guest.get("email"):
                        still_pending.append(target)
            elif nudge["nudge_type"] == "vendor_contract":
                for target in nudge.get("targets", []):
                    vendor = db.vendors.find_one({"vendor_id": target["id"], "event_id": nudge["event_id"]}, {"_id": 0})
                    if vendor and vendor.get("status") in ("inquiry", "negotiating", "contract_sent") and vendor.get("contact_email"):
                        still_pending.append(target)

            if not still_pending:
                db.nudges.update_one({"nudge_id": nudge["nudge_id"]}, {"$set": {"active": False}})
                continue

            msg = nudge.get("message", "")
            subject_prefix = "RSVP Reminder" if nudge["nudge_type"] == "rsvp_reminder" else "Contract Reminder"
            for target in still_pending:
                email = target.get("email", "")
                if email:
                    personalized = msg.replace("{name}", target.get("name", "")).replace("{Name}", target.get("name", ""))
                    send_nudge_email(email, f"{subject_prefix}: {event['title']}", personalized, planner_name)

            db.nudges.update_one(
                {"nudge_id": nudge["nudge_id"]},
                {"$set": {
                    "last_sent_at": now.isoformat(),
                    "targets": still_pending,
                    "send_count": nudge.get("send_count", 1) + 1,
                }}
            )

            db.notifications.insert_one({
                "notification_id": str(uuid.uuid4()), "user_id": nudge["user_id"],
                "event_id": nudge["event_id"], "type": nudge["nudge_type"],
                "message": f"Auto-nudge sent to {len(still_pending)} recipient(s)",
                "read": False, "created_at": now.isoformat()
            })

        print(f"[Scheduler] Processed {len(active_nudges)} active nudges at {now.isoformat()}")
    except Exception as e:
        print(f"[Scheduler] Error processing nudges: {e}")

scheduler = BackgroundScheduler()
scheduler.add_job(process_recurring_nudges, 'interval', hours=1, id='nudge_cron', replace_existing=True)
scheduler.start()

@app.on_event("shutdown")
def shutdown_scheduler():
    scheduler.shutdown()
