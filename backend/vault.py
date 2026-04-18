"""
MongoDB Identity Vault — manages user profiles and form mapping history.
Uses the shared database connection from database.py.
"""
from database import db

profiles_col = db.profiles
form_mappings_col = db.form_mappings


async def get_vault_profile(user_id: str) -> dict:
    """Retrieves a single user's unstructured profile from MongoDB."""
    profile = await profiles_col.find_one({"user_id": user_id}, {"_id": 0})
    if not profile:
        return {}
    return profile


async def get_all_vault_profiles() -> list:
    """Retrieves all defined profiles from the Identity Vault."""
    cursor = profiles_col.find({"profile_id": {"$exists": True}}, {"_id": 0})
    profiles = await cursor.to_list(length=100)

    # Also fetch the original 'default_user' if it exists (migration support)
    legacy = await profiles_col.find_one(
        {"user_id": "default_user", "profile_id": {"$exists": False}}, {"_id": 0}
    )
    if legacy:
        legacy["profile_id"] = "Personal"
        profiles.append(legacy)

    return profiles


async def save_form_mapping(form_data: dict):
    """Saves an AI-extracted form mapping to historical logs."""
    await form_mappings_col.insert_one(form_data)
