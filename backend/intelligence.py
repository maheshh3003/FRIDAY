import os
import json
import datetime
import asyncio
from openai import OpenAI
from dateutil.parser import isoparse

import motor.motor_asyncio

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://2024maheshr_db_user:tVakrsZ0WmNDwDRf@cluster0.zdq4nyn.mongodb.net/2024maheshr_db")
_client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
_db = _client.ops_vault

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY", ""),
    base_url="https://api.groq.com/openai/v1"
)

EXTRACTION_PROMPT = """You are an AI personal chief of staff. Your job is to read raw emails and calendar events and extract key life items.
Types of life items:
- bill: A request for payment. Needs amount and due_date.
- renewal: A subscription renewing soon. Needs amount (if available) and due_date.
- appointment: A fixed meeting or scheduled service. Needs due_date (start).
- form: A document or portal requiring the user's signature/input. Needs due_date if available.

Return a JSON strictly containing a list of items:
{
  "items": [
    {
      "item_type": "bill|renewal|appointment|form",
      "title": "Clear description",
      "due_date": "YYYY-MM-DDTHH:MM:SS" (if known, else null),
      "amount": numeric (float, if known, else null)
    }
  ]
}

Parse the following text:
"""


def extract_entities(text: str):
    if not text or len(text) < 15:
        return []

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are an expert entity extraction AI. Always respond with valid JSON only."},
                {"role": "user", "content": EXTRACTION_PROMPT + text}
            ],
            temperature=0.1
        )
        raw = response.choices[0].message.content or ""
        raw = raw.replace("```json", "").replace("```", "").strip()
        data = json.loads(raw)
        return data.get("items", [])
    except Exception as e:
        print(f"Error parsing Groq response or key not configured: {e}")
        return []


def calculate_attention_score(item_type, due_date, amount):
    """Multi-variate attention scoring."""
    score = 0.0

    if item_type == "bill": score += 5.0
    elif item_type == "form": score += 4.0
    elif item_type == "renewal": score += 3.0
    elif item_type == "appointment": score += 2.0

    if due_date:
        try:
            dd = isoparse(due_date) if isinstance(due_date, str) else due_date
            days_until = (dd - datetime.datetime.utcnow()).days
            if 0 <= days_until <= 3:
                score += 10.0
            elif 3 < days_until <= 7:
                score += 5.0
            elif days_until < 0:
                score -= 5.0
        except Exception:
            pass

    if amount and amount > 100:
        score += 2.0

    return score


async def process_unhandled_data():
    messages_col = _db.messages
    events_col = _db.calendar_events
    items_col = _db.life_items
    audit_col = _db.audit_events

    # Process unhandled emails
    cursor = messages_col.find({"handled": False})
    async for msg in cursor:
        text = f"Subject: {msg.get('subject', '')}\nFrom: {msg.get('sender', '')}\nBody: {msg.get('body_extracted', '')}"
        items = extract_entities(text[:5000])

        for item in items:
            due_date = item.get("due_date")

            existing = await items_col.find_one({
                "title": item.get("title"),
                "item_type": item.get("item_type")
            })

            if not existing:
                doc = {
                    "item_type": item.get("item_type"),
                    "title": (item.get("title", "Untitled") or "Untitled").strip()[:255],
                    "due_date": due_date,
                    "amount": item.get("amount"),
                    "source_message_id": msg["_id"],
                    "attention_score": calculate_attention_score(
                        item.get("item_type"), due_date, item.get("amount")
                    )
                }
                await items_col.insert_one(doc)

        await messages_col.update_one({"_id": msg["_id"]}, {"$set": {"handled": True}})

    # Process unhandled calendar events
    cursor = events_col.find({"handled": False})
    async for event in cursor:
        existing = await items_col.find_one({"source_event_id": event["_id"]})
        if not existing:
            doc = {
                "item_type": "appointment",
                "title": event.get("summary", "No Title"),
                "due_date": event.get("start_time"),
                "source_event_id": event["_id"],
                "attention_score": calculate_attention_score(
                    "appointment", event.get("start_time"), None
                )
            }
            await items_col.insert_one(doc)

        await events_col.update_one({"_id": event["_id"]}, {"$set": {"handled": True}})

    await audit_col.insert_one({
        "timestamp": datetime.datetime.utcnow().isoformat(),
        "action": "intelligence_pipeline_run",
        "details": {"status": "complete"}
    })


if __name__ == "__main__":
    print("Running intelligence pipeline...")
    asyncio.run(process_unhandled_data())
    print("Complete.")
