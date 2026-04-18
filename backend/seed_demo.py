"""
FRIDAY Demo Mode — Seeds MongoDB with realistic synthetic data
for a polished end-to-end demonstration.

Usage: python seed_demo.py
"""
import asyncio
import datetime
import motor.motor_asyncio

MONGO_URI = "mongodb+srv://2024maheshr_db_user:tVakrsZ0WmNDwDRf@cluster0.zdq4nyn.mongodb.net/2024maheshr_db"  
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
db = client.ops_vault

NOW = datetime.datetime.utcnow()


async def seed():
    print("🚀 FRIDAY Demo Seed — Populating MongoDB...")

    # 1. Identity Vault Profiles
    await db.profiles.delete_many({"profile_id": {"$exists": True}})
    profiles = [
        {
            "profile_id": "Personal",
            "name": "Abdullah Haque",
            "email": "abdullahhaque663@gmail.com",
            "phone": "+91-9876543210",
            "address": "42 Nehru Road, Andheri West",
            "city": "Mumbai",
            "state": "Maharashtra",
            "pin_code": "400706",
            "context": "B.Tech student. Interested in AI/ML. Prefers text over calls."
        },
        {
            "profile_id": "Business",
            "name": "AH Consulting LLP",
            "email": "ops@ahconsulting.dev",
            "phone": "+91-2248001234",
            "address": "Floor 8, WeWork BKC",
            "city": "Mumbai",
            "state": "Maharashtra",
            "pin_code": "400051",
            "context": "AI consulting firm. GST: 27AABCA1234M1Z5. Founded 2025."
        }
    ]
    await db.profiles.insert_many(profiles)
    print(f"  ✓ {len(profiles)} Identity Profiles seeded")

    # 2. Life Items (Attention Today)
    await db.life_items.delete_many({})
    life_items = [
        {
            "item_type": "bill",
            "title": "AWS Infrastructure Invoice — April",
            "due_date": (NOW + datetime.timedelta(days=2)).isoformat(),
            "amount": 247.50,
            "attention_score": 15.0
        },
        {
            "item_type": "renewal",
            "title": "Adobe Creative Cloud — Annual Renewal",
            "due_date": (NOW + datetime.timedelta(days=5)).isoformat(),
            "amount": 659.88,
            "attention_score": 10.0
        },
        {
            "item_type": "appointment",
            "title": "Hackathon Final Demo Presentation",
            "due_date": (NOW + datetime.timedelta(days=1)).isoformat(),
            "amount": None,
            "attention_score": 17.0
        },
        {
            "item_type": "form",
            "title": "University Semester Registration Form",
            "due_date": (NOW + datetime.timedelta(days=3)).isoformat(),
            "amount": None,
            "attention_score": 12.0
        },
        {
            "item_type": "bill",
            "title": "Figma Team Plan — Monthly",
            "due_date": (NOW + datetime.timedelta(days=6)).isoformat(),
            "amount": 45.00,
            "attention_score": 8.0
        },
    ]
    await db.life_items.insert_many(life_items)
    print(f"  ✓ {len(life_items)} Life Items seeded")

    # 3. Financial Commitments (Active Radar)
    await db.financial_commitments.delete_many({})
    commitments = [
        {"name": "AWS", "amount": 247.50, "cadence": "monthly", "next_due_date": (NOW + datetime.timedelta(days=2)).isoformat(), "is_active": True},
        {"name": "Adobe CC", "amount": 54.99, "cadence": "monthly", "next_due_date": (NOW + datetime.timedelta(days=5)).isoformat(), "is_active": True},
        {"name": "Figma Team", "amount": 45.00, "cadence": "monthly", "next_due_date": (NOW + datetime.timedelta(days=6)).isoformat(), "is_active": True},
        {"name": "Vercel Pro", "amount": 20.00, "cadence": "monthly", "next_due_date": (NOW + datetime.timedelta(days=12)).isoformat(), "is_active": True},
        {"name": "MongoDB Atlas", "amount": 57.00, "cadence": "monthly", "next_due_date": (NOW + datetime.timedelta(days=15)).isoformat(), "is_active": True},
    ]
    await db.financial_commitments.insert_many(commitments)
    print(f"  ✓ {len(commitments)} Financial Commitments seeded")

    # 4. Reminders
    await db.reminders.delete_many({})
    reminders = [
        {
            "life_item_id": "demo",
            "title": "AWS Invoice — Payment Due in 24h",
            "type": "bill",
            "due_date": (NOW + datetime.timedelta(days=2)).isoformat(),
            "trigger_time": (NOW + datetime.timedelta(days=1)).isoformat(),
            "status": "pending"
        },
        {
            "life_item_id": "demo",
            "title": "Hackathon Demo — Tomorrow!",
            "type": "appointment",
            "due_date": (NOW + datetime.timedelta(days=1)).isoformat(),
            "trigger_time": (NOW + datetime.timedelta(hours=12)).isoformat(),
            "status": "sent"
        },
        {
            "life_item_id": "demo",
            "title": "University Registration — 48h Warning",
            "type": "form",
            "due_date": (NOW + datetime.timedelta(days=3)).isoformat(),
            "trigger_time": (NOW + datetime.timedelta(days=1)).isoformat(),
            "status": "pending"
        },
    ]
    await db.reminders.insert_many(reminders)
    print(f"  ✓ {len(reminders)} Reminders seeded")

    # 5. Audit Events (Timeline)
    await db.audit_events.delete_many({})
    audit_events = [
        {"timestamp": (NOW - datetime.timedelta(hours=6)).isoformat(), "action": "intelligence_pipeline_run", "details": {"status": "complete", "emails_processed": 12, "items_extracted": 5}},
        {"timestamp": (NOW - datetime.timedelta(hours=5)).isoformat(), "action": "reminders_generated", "details": {"count": 3, "horizon_days": 7}},
        {"timestamp": (NOW - datetime.timedelta(hours=4)).isoformat(), "action": "intelligence_pipeline_run", "details": {"status": "complete", "emails_processed": 3, "items_extracted": 1}},
        {"timestamp": (NOW - datetime.timedelta(hours=3)).isoformat(), "action": "vault_updated", "details": {"profile": "Personal", "fields_changed": ["phone", "address"]}},
        {"timestamp": (NOW - datetime.timedelta(hours=2)).isoformat(), "action": "reminders_fired", "details": {"count": 1, "items": ["Hackathon Demo — Tomorrow!"]}},
        {"timestamp": (NOW - datetime.timedelta(hours=1)).isoformat(), "action": "intelligence_pipeline_run", "details": {"status": "complete", "emails_processed": 2, "items_extracted": 0}},
        {"timestamp": NOW.isoformat(), "action": "reminders_generated", "details": {"count": 2, "horizon_days": 7}},
    ]
    await db.audit_events.insert_many(audit_events)
    print(f"  ✓ {len(audit_events)} Audit Events seeded")

    print("\n✅ FRIDAY Demo Mode is LIVE. Open http://localhost:3000 to see the populated dashboard.")


if __name__ == "__main__":
    asyncio.run(seed())
