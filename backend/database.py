"""
Unified MongoDB connection module.
All collections live in the 'ops_vault' database on the local MongoDB instance.
Replaces the old SQLAlchemy/SQLite database.py entirely.
"""
import os
import motor.motor_asyncio
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://2024maheshr_db_user:tVakrsZ0WmNDwDRf@cluster0.zdq4nyn.mongodb.net/2024maheshr_db")
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=5000)
db = client.ops_vault

# Collection references (equivalent to old SQLAlchemy tables)
messages_col = db.messages
calendar_events_col = db.calendar_events
life_items_col = db.life_items
financial_commitments_col = db.financial_commitments
reminders_col = db.reminders
audit_events_col = db.audit_events
profiles_col = db.profiles
