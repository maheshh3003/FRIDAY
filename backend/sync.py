import os
import json
import base64
import datetime
import asyncio
from bs4 import BeautifulSoup
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from dateutil.parser import isoparse
from email.utils import parsedate_to_datetime

import motor.motor_asyncio

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://2024maheshr_db_user:tVakrsZ0WmNDwDRf@cluster0.zdq4nyn.mongodb.net/2024maheshr_db")
_client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI)
_db = _client.ops_vault


def get_google_credentials():
    if os.path.exists("token.json"):
        with open("token.json", "r") as token_file:
            creds_data = json.load(token_file)
            return Credentials(**creds_data)
    return None


def normalize_email_body(html_body: str) -> str:
    """Takes HTML or plain text body and strips out signatures/noise."""
    soup = BeautifulSoup(html_body, "html.parser")
    text = soup.get_text(separator="\n", strip=True)
    text = text.split("-- ")[0]
    return text.strip()


async def sync_gmail_async(credentials, max_results=50):
    service = build("gmail", "v1", credentials=credentials)
    last_30_days = (datetime.datetime.utcnow() - datetime.timedelta(days=30)).strftime("%Y/%m/%d")
    query = f"after:{last_30_days} in:inbox"

    try:
        results = service.users().messages().list(userId="me", q=query, maxResults=max_results).execute()
        messages = results.get('messages', [])
    except Exception as e:
        print(f"Error fetching Gmail list: {e}")
        return 0

    if not messages:
        return 0

    col = _db.messages
    count = 0
    for msg in messages:
        existing = await col.find_one({"_id": msg['id']})
        if existing:
            continue

        try:
            full_msg = service.users().messages().get(userId="me", id=msg['id'], format="full").execute()

            headers = full_msg['payload'].get('headers', [])
            subject = next((h['value'] for h in headers if h['name'] == 'Subject'), "No Subject")
            sender = next((h['value'] for h in headers if h['name'] == 'From'), "Unknown")
            date_str = next((h['value'] for h in headers if h['name'] == 'Date'), None)

            try:
                parsed_date = parsedate_to_datetime(date_str).replace(tzinfo=None) if date_str else datetime.datetime.utcnow()
            except Exception:
                parsed_date = datetime.datetime.utcnow()

            body = ""
            payload = full_msg['payload']
            if 'parts' in payload:
                for part in payload['parts']:
                    if part['mimeType'] == 'text/plain':
                        data = part['body'].get('data')
                        if data:
                            body += base64.urlsafe_b64decode(data).decode('utf-8', errors='ignore')
                    elif part['mimeType'] == 'text/html':
                        data = part['body'].get('data')
                        if data:
                            html_text = base64.urlsafe_b64decode(data).decode('utf-8', errors='ignore')
                            body += normalize_email_body(html_text)
            elif 'body' in payload and 'data' in payload['body']:
                data = payload['body']['data']
                if payload['mimeType'] == 'text/html':
                    body = normalize_email_body(base64.urlsafe_b64decode(data).decode('utf-8', errors='ignore'))
                else:
                    body = base64.urlsafe_b64decode(data).decode('utf-8', errors='ignore')

            doc = {
                "_id": full_msg['id'],
                "thread_id": full_msg.get('threadId', msg['id']),
                "subject": subject,
                "sender": sender,
                "date": parsed_date.isoformat(),
                "body_extracted": body[:2000],
                "handled": False
            }
            await col.insert_one(doc)
            count += 1
        except Exception as e:
            print(f"Error parsing message {msg['id']}: {e}")

    return count


async def sync_calendar_async(credentials, time_min=None, time_max=None):
    service = build("calendar", "v3", credentials=credentials)

    if not time_min:
        time_min = datetime.datetime.utcnow().isoformat() + "Z"
    if not time_max:
        time_max = (datetime.datetime.utcnow() + datetime.timedelta(days=30)).isoformat() + "Z"

    try:
        events_result = service.events().list(
            calendarId='primary', timeMin=time_min, timeMax=time_max,
            singleEvents=True, orderBy='startTime').execute()
        events = events_result.get('items', [])
    except Exception as e:
        print(f"Error fetching Calendar events: {e}")
        return 0

    col = _db.calendar_events
    count = 0
    for event in events:
        existing = await col.find_one({"_id": event['id']})
        if existing:
            continue

        start = event['start'].get('dateTime', event['start'].get('date'))
        end = event['end'].get('dateTime', event['end'].get('date'))

        try:
            start_date = isoparse(start).replace(tzinfo=None)
            end_date = isoparse(end).replace(tzinfo=None)
        except Exception:
            start_date = datetime.datetime.utcnow()
            end_date = datetime.datetime.utcnow()

        doc = {
            "_id": event['id'],
            "summary": event.get('summary', 'No Title'),
            "start_time": start_date.isoformat(),
            "end_time": end_date.isoformat(),
            "location": event.get('location', ''),
            "handled": False
        }
        await col.insert_one(doc)
        count += 1

    return count


def run_sync_all():
    """Synchronous wrapper for APScheduler (runs in a thread)."""
    creds = get_google_credentials()
    if creds:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        try:
            print("Syncing Calendar...")
            cal_count = loop.run_until_complete(sync_calendar_async(creds))
            print(f"Saved {cal_count} new calendar events.")

            print("Syncing Gmail...")
            msg_count = loop.run_until_complete(sync_gmail_async(creds))
            print(f"Saved {msg_count} new email messages.")

            print("Running intelligence pipeline...")
            from intelligence import process_unhandled_data
            loop.run_until_complete(process_unhandled_data())
        finally:
            loop.close()
    else:
        print("No credentials found. Authenticate first (token.json is missing).")


if __name__ == "__main__":
    run_sync_all()
