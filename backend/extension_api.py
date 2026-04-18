import os
import json
from openai import OpenAI
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

from vault import get_all_vault_profiles
from database import db

client = OpenAI(
    api_key=os.getenv("GROQ_API_KEY", ""),
    base_url="https://api.groq.com/openai/v1"
)

router = APIRouter()


class DOMField(BaseModel):
    id: str
    context: str


class DOMPayload(BaseModel):
    fields: List[DOMField]
    profile_id: Optional[str] = None


@router.post("/api/extension/autofill")
async def process_dom_autofill(payload: DOMPayload):
    """
    Accepts scraped DOM input context strings from the Chrome Extension.
    If profile_id is provided, uses ONLY that profile. Otherwise, uses all.
    """
    if payload.profile_id:
        # Fetch only the selected profile
        profile = await db.profiles.find_one(
            {"profile_id": payload.profile_id}, {"_id": 0}
        )
        user_identities = [profile] if profile else await get_all_vault_profiles()
        profile_instruction = f'Use ONLY the "{payload.profile_id}" profile below.'
    else:
        user_identities = await get_all_vault_profiles()
        profile_instruction = 'Autonomously determine which profile best correlates with the context of these inputs.'

    prompt = f"""You are the FRIDAY Auto-Fill DOM Agent.
I am providing you with a list of extracted web-form <input> fields. Their 'context' is their label or placeholder.

{profile_instruction}
Then answer exactly what should be typed into each field using that profile.
If you do not know the answer based on the profile, return an empty string "".

--- IDENTITY PROFILE(S) ---
{json.dumps(user_identities, indent=2)}
-----------------------------

--- DOM FIELDS TO PROCESS ---
{json.dumps([{"id": f.id, "context": f.context} for f in payload.fields], indent=2)}
-----------------------------

You MUST respond with pure JSON in this exact structure:
[
  {{"id": "the_dom_id", "value": "Mapped Answer Here"}}
]
Do not add any Markdown wrappers like ```json.
"""

    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are an expert form-filling AI. Always respond with valid JSON only."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.1
        )
        raw = response.choices[0].message.content or ""
        raw = raw.replace("```json", "").replace("```", "").strip()
        print(f"[FRIDAY] Profile: {payload.profile_id or 'Auto'}")
        print(f"[FRIDAY] Fields: {[f.context for f in payload.fields]}")
        print(f"[FRIDAY] Groq response: {raw[:500]}")
        answers = json.loads(raw)
        return {"status": "success", "answers": answers}
    except Exception as e:
        print(f"FRIDAY Extension Groq Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))
