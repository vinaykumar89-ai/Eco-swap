import logging
import math
import re
from typing import Any, Dict, Optional

logger = logging.getLogger("ecoswap.valuation")

CATEGORY_BASE_MRP: Dict[str, float] = {
    "books & academics": 720.0,
    "books": 720.0,
    "short-term rentals": 3600.0,
    "lab & engineering gear": 1500.0,
    "electronics": 14500.0,
    "clothes & apparel": 1650.0,
    "clothes": 1650.0,
    "batteries & power": 1750.0,
    "batteries": 1750.0,
    "everyday essentials": 950.0,
    "everyday items": 950.0,
}

SUBCATEGORY_BASE_MRP: Dict[str, float] = {
    "engineering textbooks": 750.0,
    "study guides & notes": 380.0,
    "flashcards & past papers": 260.0,
    "cameras & media gear": 18500.0,
    "formal wear / blazers": 3200.0,
    "event props & gear": 1400.0,
    "calculators": 1450.0,
    "drafting tools": 950.0,
    "lab apparel": 850.0,
    "smartphones": 16000.0,
    "laptops": 38000.0,
    "accessories": 1600.0,
    "casual wear": 1200.0,
    "formal / blazers": 3200.0,
    "hostel essentials": 1100.0,
    "power banks": 1800.0,
    "laptop / aa batteries": 2400.0,
    "chargers & adapters": 1150.0,
    "dorm gear": 1100.0,
    "sports & fitness": 1600.0,
    "general": 850.0,
}

CATEGORY_RETENTION: Dict[str, float] = {
    "books & academics": 0.62,
    "books": 0.62,
    "short-term rentals": 0.58,
    "lab & engineering gear": 0.68,
    "electronics": 0.64,
    "clothes & apparel": 0.52,
    "clothes": 0.52,
    "batteries & power": 0.55,
    "batteries": 0.55,
    "everyday essentials": 0.56,
    "everyday items": 0.56,
}

CONDITION_MULTIPLIER: Dict[str, float] = {
    "new / unopened": 0.92,
    "new": 0.92,
    "excellent (no highlights)": 0.82,
    "excellent": 0.82,
    "good": 0.72,
    "gently used": 0.68,
    "fair": 0.54,
    "functional / fair": 0.50,
    "poor": 0.35,
}

KEYWORD_MRP_HINTS = [
    (r"\b(macbook|thinkpad|xps|rog|legion)\b", 55000.0),
    (r"\b(laptop|notebook|ultrabook)\b", 38000.0),
    (r"\b(iphone|galaxy s|pixel|oneplus)\b", 26000.0),
    (r"\b(ipad|tablet)\b", 22000.0),
    (r"\b(dslr|mirrorless|gopro|camera)\b", 24000.0),
    (r"\b(monitor|display)\b", 11000.0),
    (r"\b(headphone|airpods|earbuds|sony|bose|jbl)\b", 3500.0),
    (r"\b(casio|fx-?991|scientific calculator|calculator)\b", 1450.0),
    (r"\b(power\s*bank|anker|20000mah|10000mah)\b", 1850.0),
    (r"\b(battery|li-?ion|18650|ups|cell)\b", 2100.0),
    (r"\b(blazer|suit|jacket|coat)\b", 3000.0),
    (r"\b(hoodie|jeans|shirt|shoes|sneakers)\b", 1450.0),
    (r"\b(drafter|drawing board|lab coat|apron)\b", 950.0),
    (r"\b(textbook|pressman|tanenbaum|silberschatz|kurose|schaum|edition)\b", 780.0),
]


def parse_usage_months(age_raw: Optional[str], usage_months: Optional[float] = None) -> float:
    if usage_months is not None:
        try:
            val = float(usage_months)
            if not math.isnan(val) and not math.isinf(val) and val >= 0:
                return min(val, 120.0)
        except (TypeError, ValueError):
            pass

    if not age_raw:
        return 6.0

    text = str(age_raw).strip().lower()
    if "< 6" in text or "under 6" in text:
        return 3.0
    if "new" in text or "unopened" in text:
        return 0.5

    match = re.search(r"(\d+(?:\.\d+)?)", text)
    if match:
        num = float(match.group(1))
        if "year" in text or "yr" in text:
            return min(num * 12.0, 120.0)
        if "sem" in text:
            return min(num * 6.0, 60.0)
        if "week" in text:
            return max(0.5, num / 4.0)
        return min(num, 120.0)

    return 6.0


def infer_original_price(
    category: str,
    sub_category: str = "",
    brand: str = "",
    model_name: str = "",
    isbn: str = "",
    original_price: Optional[float] = None,
) -> float:
    if original_price is not None:
        try:
            val = float(original_price)
            if not math.isnan(val) and not math.isinf(val) and val > 0:
                return val
        except (TypeError, ValueError):
            pass

    combined = f"{brand} {model_name} {sub_category}".lower()
    for pattern, hint_mrp in KEYWORD_MRP_HINTS:
        if re.search(pattern, combined):
            return hint_mrp

    sub_key = (sub_category or "").strip().lower()
    if sub_key in SUBCATEGORY_BASE_MRP:
        base = SUBCATEGORY_BASE_MRP[sub_key]
    else:
        cat_key = (category or "").strip().lower()
        base = CATEGORY_BASE_MRP.get(cat_key, 1100.0)

    if isbn and isbn.strip():
        base = max(base, 780.0)

    return base


def _age_decay_factor(months: float, category: str) -> float:
    cat_lower = (category or "").lower()
    annual_rate = 0.24 if ("electron" in cat_lower or "batter" in cat_lower) else 0.16
    years = max(0.0, months) / 12.0
    return max(0.38, math.exp(-annual_rate * years))


def rule_based_estimate(
    category: str,
    sub_category: str = "",
    condition: str = "Gently Used",
    original_price: Optional[float] = None,
    age: Optional[str] = None,
    usage_months: Optional[float] = None,
    brand: str = "",
    model_name: str = "",
    isbn: str = "",
) -> Dict[str, Any]:
    mrp = infer_original_price(category, sub_category, brand, model_name, isbn, original_price)
    months = parse_usage_months(age, usage_months)
    cat_ret = CATEGORY_RETENTION.get((category or "").strip().lower(), 0.60)
    cond_mult = CONDITION_MULTIPLIER.get((condition or "").strip().lower(), 0.68)
    age_mult = _age_decay_factor(months, category)

    raw_price = mrp * cat_ret * cond_mult * age_mult
    if (condition or "").strip().lower() in ("new / unopened", "new") and months <= 1.0:
        raw_price = mrp * 0.88

    fair_price = max(50, int(round(raw_price / 10.0) * 10))
    return {
        "estimated_price": fair_price,
        "original_price": int(round(mrp)),
        "usage_months": round(months, 1),
        "fair_range": {
            "min": max(40, int(round(fair_price * 0.88 / 10.0) * 10)),
            "max": int(round(fair_price * 1.12 / 10.0) * 10),
        },
    }


def _build_sklearn_pipeline():
    import numpy as np
    from sklearn.compose import ColumnTransformer
    from sklearn.ensemble import RandomForestRegressor
    from sklearn.pipeline import Pipeline
    from sklearn.preprocessing import OneHotEncoder, StandardScaler

    categories = [
        "Books & Academics",
        "Electronics",
        "Batteries & Power",
        "Clothes & Apparel",
        "Lab & Engineering Gear",
        "Short-Term Rentals",
        "Everyday Essentials",
    ]
    conditions = [
        "New / Unopened",
        "Excellent (No Highlights)",
        "Gently Used",
        "Functional / Fair",
    ]
    rows = []
    targets = []

    for cat in categories:
        base_mrp = CATEGORY_BASE_MRP[cat.lower()]
        for cond in conditions:
            for months in (1.0, 3.0, 6.0, 12.0, 18.0, 24.0, 36.0):
                for scale in (0.6, 1.0, 1.8, 3.0):
                    mrp = base_mrp * scale
                    est = rule_based_estimate(
                        category=cat,
                        condition=cond,
                        original_price=mrp,
                        usage_months=months,
                    )["estimated_price"]
                    rows.append([cat, cond, mrp, months])
                    targets.append(float(est))

    X = np.array(rows, dtype=object)
    y = np.array(targets, dtype=float)

    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), [0, 1]),
            ("num", StandardScaler(), [2, 3]),
        ]
    )
    model = Pipeline(
        steps=[
            ("prep", preprocessor),
            ("reg", RandomForestRegressor(n_estimators=60, max_depth=12, random_state=42)),
        ]
    )
    model.fit(X, y)
    return model


_SKLEARN_MODEL = None
_MODEL_LOAD_ERROR: Optional[str] = None

try:
    _SKLEARN_MODEL = _build_sklearn_pipeline()
except Exception as exc:
    _MODEL_LOAD_ERROR = str(exc)
    logger.exception("Failed to initialize Scikit-learn valuation pipeline: %s", exc)


def estimate_fair_value(
    category: str = "Everyday Essentials",
    sub_category: str = "",
    condition: str = "Gently Used",
    original_price: Optional[float] = None,
    age: Optional[str] = None,
    usage_months: Optional[float] = None,
    brand: str = "",
    model_name: str = "",
    isbn: str = "",
) -> Dict[str, Any]:
    rule_out = rule_based_estimate(
        category=category,
        sub_category=sub_category,
        condition=condition,
        original_price=original_price,
        age=age,
        usage_months=usage_months,
        brand=brand,
        model_name=model_name,
        isbn=isbn,
    )

    resolved_name = f"{brand} {model_name}".strip()
    if resolved_name.lower().startswith("campus edition "):
        resolved_name = model_name.strip() or resolved_name
    if not resolved_name:
        resolved_name = sub_category or category or "Campus Item"

    resolved_cond = (condition or "Gently Used").strip() or "Gently Used"
    fallback_reason = _MODEL_LOAD_ERROR

    if _SKLEARN_MODEL is not None:
        try:
            import numpy as np
            mrp = float(rule_out["original_price"])
            months = float(rule_out["usage_months"])
            X_pred = np.array([[category or "Everyday Essentials", resolved_cond, mrp, months]], dtype=object)
            ml_pred = float(_SKLEARN_MODEL.predict(X_pred)[0])
            blended = int(round(((ml_pred * 0.55) + (rule_out["estimated_price"] * 0.45)) / 10.0) * 10)
            fair_price = max(50, blended)
            return {
                "make_and_model": resolved_name,
                "condition": resolved_cond,
                "estimated_price": fair_price,
                "original_price": rule_out["original_price"],
                "usage_months": rule_out["usage_months"],
                "fair_range": {
                    "min": max(40, int(round(fair_price * 0.88 / 10.0) * 10)),
                    "max": int(round(fair_price * 1.12 / 10.0) * 10),
                },
                "pricing_source": "sklearn_model",
                "confidence": 0.91 if original_price and original_price > 0 else 0.82,
                "pricing_justification": (
                    f"ML valuation based on {category} ({sub_category or 'General'}), "
                    f"{resolved_cond} condition, {months:.0f} mo usage, and ₹{rule_out['original_price']} reference MRP."
                ),
            }
        except Exception as exc:
            fallback_reason = str(exc)
            logger.exception("Scikit-learn prediction failed; using rule-based depreciation: %s", exc)

    fair_price = rule_out["estimated_price"]
    return {
        "make_and_model": resolved_name,
        "condition": resolved_cond,
        "estimated_price": fair_price,
        "original_price": rule_out["original_price"],
        "usage_months": rule_out["usage_months"],
        "fair_range": rule_out["fair_range"],
        "pricing_source": "rule_based_fallback",
        "fallback_reason": fallback_reason or "Scikit-learn model unavailable",
        "confidence": 0.78 if original_price and original_price > 0 else 0.70,
        "pricing_justification": (
            f"Depreciation estimate for {category}, {resolved_cond} condition, "
            f"{rule_out['usage_months']:.0f} mo usage from ₹{rule_out['original_price']} base MRP."
        ),
    }
