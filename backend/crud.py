import math
from sqlalchemy.orm import Session
import models, schemas
from valuation import estimate_fair_value

def get_user(db: Session, user_id: int):
    return db.query(models.User).filter(models.User.user_id == user_id).first()

def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()

def create_user(db: Session, user: schemas.UserCreate):
    db_user = models.User(
        username=user.username or "",
        email=user.email,
        password=user.password or "",
        state=user.state or "",
        city=user.city or "",
        university=user.university or "",
        college=user.college or "",
        course=user.course or "",
        semester=user.semester or 1,
        hostel=user.hostel or "",
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_items(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Item).offset(skip).limit(limit).all()

def _safe_float(value, fallback: float = 0.0) -> float:
    if value is None:
        return fallback
    try:
        num = float(value)
        return fallback if math.isnan(num) or math.isinf(num) or num < 0 else num
    except (TypeError, ValueError):
        return fallback

def _safe_int(value, fallback: int = 0) -> int:
    if value is None:
        return fallback
    try:
        num = float(value)
        return fallback if math.isnan(num) or math.isinf(num) or num < 0 else int(round(num))
    except (TypeError, ValueError):
        return fallback

def create_item(db: Session, item: schemas.ItemCreate, user_id: int):
    data = item.model_dump()
    listing_type = data.get("listing_type") or "Swap/Sell"
    is_giveaway = "giveaway" in listing_type.lower()

    est_val = _safe_float(data.get("estimated_value"), 0.0)
    est_price = _safe_int(data.get("estimated_price"), 0)
    orig_price = _safe_int(data.get("original_price"), 0)

    if not is_giveaway and est_val <= 0:
        if est_price > 0:
            est_val = float(est_price)
        elif orig_price > 0:
            est_val = float(
                estimate_fair_value(
                    category=data["category"],
                    sub_category=data.get("sub_category") or "",
                    condition=data.get("condition_grade") or data.get("condition") or "Gently Used",
                    original_price=float(orig_price),
                    age=data.get("age"),
                    model_name=data["title"],
                )["estimated_price"]
            )
        else:
            est_val = float(
                estimate_fair_value(
                    category=data["category"],
                    sub_category=data.get("sub_category") or "",
                    condition=data.get("condition_grade") or data.get("condition") or "Gently Used",
                    age=data.get("age"),
                    model_name=data["title"],
                )["estimated_price"]
            )
    if est_price <= 0 and est_val > 0:
        est_price = int(round(est_val))

    db_item = models.Item(
        user_id=user_id,
        owner_id=user_id,
        title=data["title"],
        category=data["category"],
        sub_category=data.get("sub_category") or "",
        condition_grade=data.get("condition_grade") or data.get("condition") or "Gently Used",
        estimated_value=est_val,
        looking_for=data.get("looking_for") or "",
        course_code=data.get("course_code") or "",
        listing_type=listing_type,
        location=data.get("location") or "On-Campus",
        age=data.get("age") or "N/A",
        condition=data.get("condition") or data.get("condition_grade") or "Gently Used",
        condition_report=data.get("condition_report") or "",
        original_price=orig_price,
        estimated_price=est_price,
        pricing_justification=data.get("pricing_justification") or "",
    )
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item
