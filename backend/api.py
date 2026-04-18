from fastapi import APIRouter
from database import life_items_col, financial_commitments_col, reminders_col, audit_events_col
import datetime

router = APIRouter(prefix="/api", tags=["core"])


def serialize(doc):
    """Convert MongoDB doc _id to string id."""
    if doc and "_id" in doc:
        doc["id"] = str(doc["_id"])
        del doc["_id"]
    return doc


@router.get("/briefing")
async def get_daily_briefing():
    cursor = life_items_col.find().sort("attention_score", -1).limit(20)
    items = [serialize(doc) async for doc in cursor]
    return {"attention_today": items}


@router.get("/commitments")
async def get_commitments():
    cursor = financial_commitments_col.find({"is_active": True})
    commitments = [serialize(doc) async for doc in cursor]
    return commitments


@router.post("/commitments")
async def add_manual_commitment(name: str, amount: float, cadence: str):
    doc = {
        "name": name,
        "amount": amount,
        "cadence": cadence,
        "next_due_date": datetime.datetime.utcnow().isoformat(),
        "is_active": True
    }
    result = await financial_commitments_col.insert_one(doc)
    return {"message": "Commitment added", "id": str(result.inserted_id)}


@router.get("/reminders")
async def get_reminders():
    cursor = reminders_col.find(
        {"status": {"$in": ["pending", "sent"]}}
    ).sort("trigger_time", 1).limit(50)

    result = []
    async for r in cursor:
        result.append({
            "id": str(r["_id"]),
            "title": r.get("title", "Unknown"),
            "type": r.get("type", "unknown"),
            "due_date": r.get("due_date"),
            "trigger_time": r.get("trigger_time"),
            "status": r.get("status")
        })
    return result


@router.get("/notifications")
async def get_notifications():
    from reminders import fire_due_reminders
    fired = await fire_due_reminders()

    cursor = reminders_col.find(
        {"status": "sent"}
    ).sort("trigger_time", -1).limit(20)

    result = []
    async for r in cursor:
        result.append({
            "id": str(r["_id"]),
            "title": r.get("title", "Unknown"),
            "type": r.get("type", "unknown"),
            "due_date": r.get("due_date"),
            "trigger_time": r.get("trigger_time"),
            "status": r.get("status")
        })
    return {"notifications": result, "newly_fired": fired}


@router.patch("/reminders/{reminder_id}")
async def update_reminder(reminder_id: str, action: str = "dismiss"):
    from bson import ObjectId

    try:
        filter_q = {"_id": ObjectId(reminder_id)}
    except Exception:
        filter_q = {"_id": reminder_id}

    if action == "dismiss":
        await reminders_col.update_one(filter_q, {"$set": {"status": "dismissed"}})
    elif action == "snooze":
        new_trigger = (datetime.datetime.utcnow() + datetime.timedelta(hours=1)).isoformat()
        await reminders_col.update_one(filter_q, {"$set": {"trigger_time": new_trigger, "status": "pending"}})

    return {"message": f"Reminder {action}ed", "id": reminder_id}


@router.get("/audit")
async def get_audit_log():
    cursor = audit_events_col.find().sort("timestamp", -1).limit(100)
    events = [serialize(doc) async for doc in cursor]
    return {"events": events}
