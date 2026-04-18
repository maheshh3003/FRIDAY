"""
Pydantic models for request/response validation.
MongoDB is schemaless, so these are used for API contracts, not DB schema enforcement.
"""
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime


class MessageDoc(BaseModel):
    id: str
    thread_id: Optional[str] = None
    subject: Optional[str] = None
    sender: Optional[str] = None
    date: Optional[datetime] = None
    body_extracted: Optional[str] = None
    handled: bool = False


class CalendarEventDoc(BaseModel):
    id: str
    summary: Optional[str] = None
    start_time: Optional[datetime] = None
    end_time: Optional[datetime] = None
    location: Optional[str] = None
    handled: bool = False


class LifeItemDoc(BaseModel):
    item_type: str  # bill, renewal, subscription, appointment, form, document
    title: str
    due_date: Optional[datetime] = None
    amount: Optional[float] = None
    source_message_id: Optional[str] = None
    source_event_id: Optional[str] = None
    attention_score: float = 0.0


class FinancialCommitmentDoc(BaseModel):
    name: str
    amount: float
    cadence: str  # monthly, yearly, one-off
    next_due_date: Optional[datetime] = None
    source_life_item_id: Optional[str] = None
    is_active: bool = True


class ReminderDoc(BaseModel):
    life_item_id: str
    trigger_time: datetime
    status: str = "pending"  # pending, sent, snoozed, dismissed


class AuditEventDoc(BaseModel):
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    action: str
    details: Optional[dict] = None
