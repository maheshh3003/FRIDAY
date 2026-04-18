from fastapi import APIRouter
from pydantic import BaseModel
from typing import Optional

from vault import get_all_vault_profiles
from database import db

router = APIRouter()


class ProfileUpdate(BaseModel):
    profile_id: str
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pin_code: Optional[str] = None
    context: Optional[str] = None


@router.get("/api/vault/profiles")
async def fetch_profiles():
    """Fetches all of the current user's MongoDB identity profiles."""
    profiles = await get_all_vault_profiles()
    return {"status": "success", "profiles": profiles}


@router.post("/api/vault/profile")
async def update_profile(data: ProfileUpdate):
    """Updates specific fields in a specific MongoDB vault profile."""
    collection = db.profiles

    # Filter out None values and primary identifier
    update_data = {k: v for k, v in data.model_dump().items() if v is not None and k != "profile_id"}

    if not update_data:
        return {"status": "success", "message": "No changes applied."}

    await collection.update_one(
        {"profile_id": data.profile_id},
        {"$set": update_data},
        upsert=True
    )

    return {"status": "success", "message": f"Profile '{data.profile_id}' updated securely."}
