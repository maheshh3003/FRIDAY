import asyncio
import os
import motor.motor_asyncio
from pymongo.errors import ServerSelectionTimeoutError
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://2024maheshr_db_user:tVakrsZ0WmNDwDRf@cluster0.zdq4nyn.mongodb.net/2024maheshr_db")

async def setup_mongodb():
    print(f"🔄 Attempting to connect to MongoDB at {MONGO_URI}...")
    client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    
    try:
        # Ping the server to verify connection
        await client.admin.command('ping')
        print("✅ Successfully connected to MongoDB!")
    except ServerSelectionTimeoutError:
        print("❌ FAILED: Could not connect to MongoDB. Is your local mongod service running?")
        print("   If you have brew, try running: brew services start mongodb-community")
        return
    except Exception as e:
        print(f"❌ Error during MongoDB connection: {e}")
        return

    db = client.ops_vault
    
    # Check if the vault profile already exists
    profile_collection = db.profiles
    existing_profile = await profile_collection.find_one({"user_id": "default_user"})
    
    if not existing_profile:
        print("📁 Initializing empty Identity Vault profile...")
        initial_profile = {
            "user_id": "default_user",
            "name": "Jane Director",
            "address": "123 Silicon Valley Road, CA 94000",
            "phone": "+1-555-010-2020",
            "email": "jane.director@example.com",
            "context": "Prefers late afternoon meetings. Key contacts include marketing agency and legal firm."
        }
        await profile_collection.insert_one(initial_profile)
        print("✅ Seeded initial Vault profile for 'default_user'.")
    else:
        print("✅ Identity Vault profile already exists. Skipping seed.")
        
    print("\n🚀 MongoDB Setup Complete! The Forms AI is ready to use your Vault Identity.")

if __name__ == "__main__":
    asyncio.run(setup_mongodb())
