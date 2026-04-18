import asyncio
from dotenv import load_dotenv
load_dotenv()
from intelligence import process_unhandled_data
asyncio.run(process_unhandled_data())
