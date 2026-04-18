import datetime
import asyncio
import motor.motor_asyncio
import os

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://2024maheshr_db_user:tVakrsZ0WmNDwDRf@cluster0.zdq4nyn.mongodb.net/2024maheshr_db")
_client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
_db = _client.ops_vault


async def generate_reminders_async():
    """
    Scans life_items, financial_commitments, and calendar_events for upcoming deadlines.
    Auto-creates reminder documents 24h and 48h before each due date.
    """
    items_col = _db.life_items
    comms_col = _db.financial_commitments
    events_col = _db.calendar_events
    reminders_col = _db.reminders
    audit_col = _db.audit_events

    now = datetime.datetime.utcnow()
    horizon = now + datetime.timedelta(days=7)
    created = 0

    # 1. LifeItems with due dates
    cursor = items_col.find({
        "due_date": {"$ne": None}
    })
    async for item in cursor:
        due = item.get("due_date")
        if not due:
            continue
        if isinstance(due, str):
            try:
                due = datetime.datetime.fromisoformat(due)
            except Exception:
                continue

        if due < now or due > horizon:
            continue

        item_id = str(item["_id"])
        for hours_before in [48, 24]:
            trigger = due - datetime.timedelta(hours=hours_before)
            if trigger < now:
                continue
            exists = await reminders_col.find_one({
                "life_item_id": item_id,
                "trigger_time": trigger.isoformat()
            })
            if not exists:
                await reminders_col.insert_one({
                    "life_item_id": item_id,
                    "title": item.get("title", "Unknown"),
                    "type": item.get("item_type", "unknown"),
                    "due_date": due.isoformat(),
                    "trigger_time": trigger.isoformat(),
                    "status": "pending"
                })
                created += 1

    # 2. Financial Commitments
    cursor = comms_col.find({"is_active": True, "next_due_date": {"$ne": None}})
    async for comm in cursor:
        due = comm.get("next_due_date")
        if not due:
            continue
        if isinstance(due, str):
            try:
                due = datetime.datetime.fromisoformat(due)
            except Exception:
                continue

        if due < now or due > horizon:
            continue

        comm_id = str(comm["_id"])
        for hours_before in [48, 24]:
            trigger = due - datetime.timedelta(hours=hours_before)
            if trigger < now:
                continue
            exists = await reminders_col.find_one({
                "life_item_id": comm_id,
                "trigger_time": trigger.isoformat()
            })
            if not exists:
                await reminders_col.insert_one({
                    "life_item_id": comm_id,
                    "title": f"Payment Due: {comm.get('name', 'Unknown')} (${comm.get('amount', 0)})",
                    "type": "bill",
                    "due_date": due.isoformat(),
                    "trigger_time": trigger.isoformat(),
                    "status": "pending"
                })
                created += 1

    # 3. Calendar Events
    cursor = events_col.find({"start_time": {"$ne": None}})
    async for event in cursor:
        start = event.get("start_time")
        if not start:
            continue
        if isinstance(start, str):
            try:
                start = datetime.datetime.fromisoformat(start)
            except Exception:
                continue

        if start < now or start > horizon:
            continue

        event_id = str(event["_id"])
        for hours_before in [24, 1]:
            trigger = start - datetime.timedelta(hours=hours_before)
            if trigger < now:
                continue
            exists = await reminders_col.find_one({
                "life_item_id": event_id,
                "trigger_time": trigger.isoformat()
            })
            if not exists:
                await reminders_col.insert_one({
                    "life_item_id": event_id,
                    "title": event.get("summary", "Calendar Event"),
                    "type": "appointment",
                    "due_date": start.isoformat(),
                    "trigger_time": trigger.isoformat(),
                    "status": "pending"
                })
                created += 1

    if created > 0:
        await audit_col.insert_one({
            "timestamp": datetime.datetime.utcnow().isoformat(),
            "action": "reminders_generated",
            "details": {"count": created, "horizon_days": 7}
        })

    print(f"Reminder Engine: Generated {created} new reminders.")


async def fire_due_reminders():
    """
    Checks for pending reminders whose trigger_time has passed and marks them as 'sent'.
    """
    reminders_col = _db.reminders
    audit_col = _db.audit_events

    now = datetime.datetime.utcnow().isoformat()
    fired = []

    cursor = reminders_col.find({
        "status": "pending",
        "trigger_time": {"$lte": now}
    })

    async for r in cursor:
        await reminders_col.update_one(
            {"_id": r["_id"]},
            {"$set": {"status": "sent"}}
        )
        fired.append({
            "reminder_id": str(r["_id"]),
            "title": r.get("title", "Unknown"),
            "due_date": r.get("due_date"),
            "trigger_time": r.get("trigger_time"),
            "type": r.get("type", "unknown")
        })

    if fired:
        await audit_col.insert_one({
            "timestamp": datetime.datetime.utcnow().isoformat(),
            "action": "reminders_fired",
            "details": {"count": len(fired), "items": [f["title"] for f in fired]}
        })

    return fired


def generate_reminders():
    """Sync wrapper for APScheduler thread."""
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    try:
        loop.run_until_complete(generate_reminders_async())
    finally:
        loop.close()
