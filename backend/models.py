from datetime import datetime
from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    user_id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    username = Column(String, index=True, default="")
    email = Column(String, unique=True, index=True)
    password = Column(String, default="")
    state = Column(String, default="")
    city = Column(String, default="")
    university = Column(String, default="")
    college = Column(String, default="")
    course = Column(String, default="")
    semester = Column(Integer, default=1)
    hostel = Column(String, nullable=True, default="")
    eco_credits = Column(Integer, default=50)
    swaps_completed = Column(Integer, default=0)
    co2_saved = Column(Float, default=12.5)
    total_value = Column(Float, default=450.0)
    is_active = Column(Boolean, default=True)
    rating = Column(Float, default=5.0)

    items = relationship("Item", back_populates="owner", foreign_keys="[Item.user_id]")
    swap_requests = relationship("SwapRequest", back_populates="sender", foreign_keys="[SwapRequest.sender_id]")

class Item(Base):
    __tablename__ = "items"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id"))
    owner_id = Column(Integer, ForeignKey("users.user_id"), nullable=True)
    title = Column(String, index=True)
    category = Column(String, index=True)
    sub_category = Column(String, nullable=True, default="")
    condition_grade = Column(String, nullable=True, default="Gently Used")
    estimated_value = Column(Float, nullable=True, default=0.0)
    looking_for = Column(String, nullable=True, default="")
    course_code = Column(String, nullable=True, default="")
    listing_type = Column(String, nullable=True, default="Swap/Sell")
    status = Column(String, nullable=True, default="active")
    location = Column(String, nullable=True, default="On-Campus")
    age = Column(String, nullable=True, default="N/A")
    condition = Column(String, nullable=True, default="Gently Used")
    condition_report = Column(Text, nullable=True, default="")
    original_price = Column(Integer, nullable=True, default=0)
    estimated_price = Column(Integer, nullable=True, default=0)
    pricing_justification = Column(Text, nullable=True, default="")
    created_at = Column(DateTime, nullable=True, default=datetime.utcnow)
    expires_at = Column(DateTime, nullable=True)

    owner = relationship("User", back_populates="items", foreign_keys=[user_id])

class SwapRequest(Base):
    __tablename__ = "swap_requests"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    sender_id = Column(Integer, ForeignKey("users.user_id"))
    target_item_id = Column(Integer, ForeignKey("items.id"))
    offered_item_ids = Column(Text, nullable=True, default="[]")
    cash_adjustment = Column(Float, nullable=True, default=0.0)
    eco_credits_adjustment = Column(Float, nullable=True, default=0.0)
    meetup_spot = Column(String, nullable=True, default="")
    meetup_time = Column(String, nullable=True, default="")
    status = Column(String, nullable=True, default="pending")
    rejection_note = Column(Text, nullable=True, default="")
    otp = Column(String, nullable=True)
    otp_expires_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=True, default=datetime.utcnow)

    sender = relationship("User", back_populates="swap_requests", foreign_keys=[sender_id])
    target_item = relationship("Item")

class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    sender_id = Column(Integer, ForeignKey("users.user_id"))
    receiver_id = Column(Integer, ForeignKey("users.user_id"))
    content = Column(Text)
    timestamp = Column(DateTime, nullable=True, default=datetime.utcnow)

class LostFound(Base):
    __tablename__ = "lost_found"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey("users.user_id"))
    type = Column(String)
    item_name = Column(String)
    description = Column(Text)
    location = Column(String)
    time = Column(DateTime, nullable=True, default=datetime.utcnow)

    user = relationship("User")
