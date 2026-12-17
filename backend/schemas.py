from typing import Optional
from pydantic import BaseModel, ConfigDict

class ItemBase(BaseModel):
    title: str
    category: str
    location: Optional[str] = "On-Campus"
    sub_category: Optional[str] = ""
    condition_grade: Optional[str] = "Gently Used"
    estimated_value: Optional[float] = 0.0
    looking_for: Optional[str] = ""
    course_code: Optional[str] = ""
    listing_type: Optional[str] = "Swap/Sell"
    age: Optional[str] = None
    condition: Optional[str] = None

class ItemCreate(ItemBase):
    condition_report: Optional[str] = ""
    original_price: Optional[int] = 0
    estimated_price: Optional[int] = 0
    pricing_justification: Optional[str] = ""

class ItemResponse(ItemBase):
    id: int
    user_id: int
    owner_id: Optional[int] = None
    status: Optional[str] = "active"
    condition_report: Optional[str] = None
    original_price: Optional[int] = 0
    estimated_price: Optional[int] = 0
    pricing_justification: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)

class UserBase(BaseModel):
    email: str
    username: Optional[str] = ""

class UserCreate(UserBase):
    password: Optional[str] = ""
    state: Optional[str] = ""
    city: Optional[str] = ""
    university: Optional[str] = ""
    college: Optional[str] = ""
    course: Optional[str] = ""
    semester: Optional[int] = 1
    hostel: Optional[str] = ""

class UserResponse(UserBase):
    user_id: int
    is_active: Optional[bool] = True
    eco_credits: int = 50
    swaps_completed: int = 0
    co2_saved: float = 12.5
    total_value: float = 450.0
    items: list[ItemResponse] = []

    model_config = ConfigDict(from_attributes=True)
