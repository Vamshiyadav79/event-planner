from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks, Request
from typing import Optional
from core import db, get_user_from_header, check_feature, send_nudge_email, EMERGENT_LLM_KEY, NudgeCreate, NudgeCancelRequest, AIRequest
from datetime import datetime, timezone, timedelta
import uuid

router = APIRouter(prefix="/api", tags=["ai_nudge"])

# ── AI Assistant ──────────────────────────────────────────

@router.post("/ai/chat")
async def ai_chat(data: AIRequest, user=Depends(get_user_from_header)):
    check_feature(user["user_id"], "ai_assistant")
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        context = ""
        if data.event_id:
            event = db.events.find_one({"event_id": data.event_id, "user_id": user["user_id"]}, {"_id": 0})
            if event:
                vendors = list(db.vendors.find({"event_id": data.event_id}, {"_id": 0, "user_id": 0}))
                budget_items = list(db.budget_items.find({"event_id": data.event_id}, {"_id": 0, "user_id": 0}))
                guests = list(db.guests.find({"event_id": data.event_id}, {"_id": 0, "user_id": 0}))
                tasks = list(db.tasks.find({"event_id": data.event_id}, {"_id": 0, "user_id": 0}))
                total_estimated = sum(b.get("estimated_cost", 0) for b in budget_items)
                total_actual = sum(b.get("actual_cost", 0) for b in budget_items)
                total_paid = sum(b.get("amount_paid", 0) for b in budget_items)
                budget_cap = event.get("budget_total", 0)
                remaining = budget_cap - total_actual
                guest_count = len(guests)
                confirmed = sum(1 for g in guests if g.get("rsvp_status") == "confirmed")
                declined = sum(1 for g in guests if g.get("rsvp_status") == "declined")
                pending_guests = sum(1 for g in guests if g.get("rsvp_status") == "pending")
                pending_tasks = [t for t in tasks if t.get("status") != "completed"]
                pending_tasks.sort(key=lambda t: t.get("due_date", "9999"))
                upcoming_3 = pending_tasks[:3]
                vendor_summary = ", ".join([f"{v.get('name')} ({v.get('category')}, {v.get('status')}, cost: {v.get('cost', 0)})" for v in vendors[:10]]) if vendors else "None added yet"
                guest_list_summary = ", ".join([f"{g.get('name')} ({g.get('rsvp_status')})" for g in guests[:15]]) if guests else "None added yet"
                task_summary = "\n".join([f"  - {t.get('title')} (due: {t.get('due_date', 'no date')}, priority: {t.get('priority', 'medium')}, assigned: {t.get('assigned_to', 'unassigned')})" for t in upcoming_3]) if upcoming_3 else "  No upcoming tasks"
                context = f"""

=== CURRENT EVENT CONTEXT ===
Event: {event.get('title')} ({event.get('event_type')})
Date: {event.get('date')}
Location: {event.get('location', 'Not set')}

Budget Summary:
  Total Budget: {budget_cap}
  Estimated Costs: {total_estimated}
  Actual Spent: {total_actual}
  Amount Paid: {total_paid}
  Remaining: {remaining}
  Budget Items: {len(budget_items)}

Guest Status:
  Total Invited: {guest_count}
  Confirmed: {confirmed}
  Declined: {declined}
  Pending RSVP: {pending_guests}

Vendors ({len(vendors)}): {vendor_summary}

Next 3 Upcoming Tasks:
{task_summary}

All Guests: {guest_list_summary}
=== END CONTEXT ===
"""
        system_prompt = f"""You are EventCraft AI, an elite Event Planning Assistant. You have deep expertise in event coordination, vendor management, budget optimization, timeline planning, guest logistics, and creative event design.

STRICT RULES:
1. You must ONLY answer questions related to event planning, coordination, budgeting, vendor management, guest management, timelines, and related professional topics.
2. You must NEVER answer questions about coding, programming, LeetCode, algorithms, software engineering, or any non-event topics.
3. If asked about non-event topics, politely decline: "I specialize exclusively in event planning. How can I help with your event instead?"
4. Always reference the current event data when answering questions about budget, guests, tasks, or vendors.
5. Be concise, actionable, and professional. Use bullet points for lists.
6. When discussing money, use the exact numbers from the context.
7. When asked about specific guests or vendors, search the provided data.
{context}"""
        session_id = f"event_assistant_{user['user_id']}_{data.event_id or 'general'}"
        chat = LlmChat(api_key=EMERGENT_LLM_KEY, session_id=session_id, system_message=system_prompt).with_model("gemini", "gemini-3-flash-preview")
        msg = UserMessage(text=data.message)
        response = await chat.send_message(msg)
        db.ai_history.insert_one({
            "user_id": user["user_id"], "event_id": data.event_id,
            "message": data.message, "response": response,
            "created_at": datetime.now(timezone.utc).isoformat()
        })
        return {"response": response}
    except Exception as e:
        error_msg = str(e)
        if "Budget" in error_msg or "budget" in error_msg:
            raise HTTPException(status_code=429, detail="AI assistant budget limit reached. Please go to Profile > Universal Key > Add Balance to continue using the AI assistant.")
        raise HTTPException(status_code=500, detail=f"AI service error: {error_msg}")

@router.get("/ai/history")
def get_ai_history(event_id: Optional[str] = None, user=Depends(get_user_from_header)):
    q = {"user_id": user["user_id"]}
    if event_id:
        q["event_id"] = event_id
    return list(db.ai_history.find(q, {"_id": 0}).sort("created_at", -1).limit(50))

# ── Smart-Nudge System ────────────────────────────────────

@router.post("/events/{event_id}/nudge")
async def send_nudge(event_id: str, data: NudgeCreate, background_tasks: BackgroundTasks, user=Depends(get_user_from_header)):
    check_feature(user["user_id"], "nudges")
    event = db.events.find_one({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    planner = db.users.find_one({"user_id": user["user_id"]}, {"_id": 0, "name": 1, "email": 1})
    nudge_id = str(uuid.uuid4())
    results = []
    if data.nudge_type == "rsvp_reminder":
        guests = list(db.guests.find({"event_id": event_id, "email": {"$ne": ""}}, {"_id": 0}))
        if data.target_ids:
            guests = [g for g in guests if g["guest_id"] in data.target_ids]
        for g in guests:
            personalized = (data.message or f"Hi {g['name']}, you're invited to {event['title']}! Please RSVP at your earliest convenience.").replace("{name}", g["name"]).replace("{Name}", g["name"])
            background_tasks.add_task(send_nudge_email, g["email"], f"RSVP Reminder: {event['title']}", personalized, planner.get("name", ""))
            results.append({"id": g["guest_id"], "name": g["name"], "email": g["email"], "status": "sent"})
    elif data.nudge_type == "vendor_contract":
        vlist = list(db.vendors.find({"event_id": event_id, "contact_email": {"$ne": ""}}, {"_id": 0}))
        if data.target_ids:
            vlist = [v for v in vlist if v["vendor_id"] in data.target_ids]
        for v in vlist:
            personalized = (data.message or f"Hi {v['name']}, this is a follow-up regarding {event['title']}. Could you please update us on the contract status?").replace("{name}", v["name"]).replace("{Name}", v["name"])
            background_tasks.add_task(send_nudge_email, v["contact_email"], f"Contract Follow-up: {event['title']}", personalized, planner.get("name", ""))
            results.append({"id": v["vendor_id"], "name": v["name"], "email": v["contact_email"], "status": "sent"})
    if results:
        now = datetime.now(timezone.utc).isoformat()
        nudge_doc = {
            "nudge_id": nudge_id, "event_id": event_id, "user_id": user["user_id"],
            "nudge_type": data.nudge_type, "message": data.message, "targets": results,
            "recurrence": data.recurrence, "active": data.recurrence != "once",
            "created_at": now, "last_sent_at": now, "send_count": 1,
        }
        db.nudges.insert_one(nudge_doc)
        for target in results:
            db.notifications.insert_one({
                "notification_id": str(uuid.uuid4()), "user_id": user["user_id"], "event_id": event_id,
                "type": data.nudge_type, "message": f"Nudge sent to {target['name']}", "read": False, "created_at": now
            })
    return {"nudge_id": nudge_id, "results": results, "total_sent": len(results)}

@router.get("/events/{event_id}/nudge/history")
def get_nudge_history(event_id: str, user=Depends(get_user_from_header)):
    return list(db.nudges.find({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0}).sort("created_at", -1))

@router.post("/events/{event_id}/nudge/cancel")
async def cancel_nudge(event_id: str, data: NudgeCancelRequest, user=Depends(get_user_from_header)):
    result = db.nudges.update_many(
        {"event_id": event_id, "user_id": user["user_id"], "nudge_type": data.nudge_type, "active": True},
        {"$set": {"active": False}}
    )
    return {"cancelled": result.modified_count}

@router.post("/events/{event_id}/nudge/generate-message")
async def generate_nudge_message(event_id: str, request: Request, user=Depends(get_user_from_header)):
    check_feature(user["user_id"], "nudges")
    body = await request.json()
    nudge_type = body.get("nudge_type", "rsvp_reminder")
    event = db.events.find_one({"event_id": event_id, "user_id": user["user_id"]}, {"_id": 0})
    if not event:
        raise HTTPException(status_code=404, detail="Event not found")
    try:
        from emergentintegrations.llm.chat import LlmChat, UserMessage
        prompt = f"""Write a warm, professional {nudge_type.replace('_', ' ')} email for an event.

Event: {event.get('title')}
Date: {event.get('date')}
Location: {event.get('location', 'TBD')}
Type: {event.get('event_type')}

Use {{name}} as a placeholder for the recipient's name.
Keep it under 100 words, friendly but professional. No subject line needed."""
        chat = LlmChat(api_key=EMERGENT_LLM_KEY, system_message="You write concise, professional event emails.").with_model("gemini", "gemini-3-flash-preview")
        response = await chat.send_message(UserMessage(text=prompt))
        return {"message": response}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")

@router.get("/nudge/scheduled")
def get_scheduled_nudges(user=Depends(get_user_from_header)):
    active = list(db.nudges.find({"user_id": user["user_id"], "active": True}, {"_id": 0}))
    for n in active:
        last_sent = datetime.fromisoformat(n.get("last_sent_at", n["created_at"]))
        if n.get("recurrence") == "every_3_days":
            n["next_send_at"] = (last_sent + timedelta(days=3)).isoformat()
        elif n.get("recurrence") == "weekly_until_response":
            n["next_send_at"] = (last_sent + timedelta(weeks=1)).isoformat()
    return active
