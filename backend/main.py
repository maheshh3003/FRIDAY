import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, HTTPException
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from auth import router as auth_router
from extension_api import router as extension_router
from identity import router as identity_router
from forms import extract_form_fields


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Setup Background Scheduler
    from apscheduler.schedulers.background import BackgroundScheduler
    from sync import run_sync_all
    from reminders import generate_reminders

    scheduler = BackgroundScheduler()
    scheduler.add_job(run_sync_all, id='initial_sync')  # Runs once on startup
    scheduler.add_job(run_sync_all, 'interval', seconds=15, id='interval_sync')
    scheduler.add_job(generate_reminders, 'interval', minutes=15, id='reminder_gen')
    scheduler.start()

    yield

    scheduler.shutdown()

app = FastAPI(title="FRIDAY Operations Agent", lifespan=lifespan)

# CORS — required so the Chrome Extension can reach us from any webpage origin
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include the routers
app.include_router(auth_router)

from api import router as core_router
app.include_router(core_router)
app.include_router(extension_router)
app.include_router(identity_router)


@app.post("/api/forms/upload")
async def upload_form_for_analysis(file: UploadFile):
    """
    Accepts a raw form (PDF/Image), passes it into the intelligence pipeline,
    and returns LLM-proposed field mappings checked against the MongoDB Vault.
    """
    if not file:
        raise HTTPException(status_code=400, detail="No file attached.")

    extracted_data = await extract_form_fields(file)
    return {"status": "success", "fields": extracted_data}


@app.get("/")
def read_root():
    return {"message": "FRIDAY is running. All systems backed by MongoDB."}
