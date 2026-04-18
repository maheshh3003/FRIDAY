import asyncio
import motor.motor_asyncio
from dotenv import load_dotenv

load_dotenv()

async def reset_handled():
    client = motor.motor_asyncio.AsyncIOMotorClient('mongodb+srv://2024maheshr_db_user:tVakrsZ0WmNDwDRf@cluster0.zdq4nyn.mongodb.net/2024maheshr_db')
    db = client.ops_vault
    res = await db.messages.update_many({}, {"$set": {"handled": False}})
    print('Reset', res.modified_count, 'messages.')

asyncio.run(reset_handled())
