import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "vtu_ecoswap.db"

MIGRATIONS = {
    "users": [
        ("is_active", "INTEGER DEFAULT 1"),
        ("rating", "REAL DEFAULT 5.0"),
    ],
    "items": [
        ("owner_id", "INTEGER"),
        ("location", "TEXT DEFAULT 'On-Campus'"),
        ("age", "TEXT DEFAULT 'N/A'"),
        ("condition", "TEXT DEFAULT 'Gently Used'"),
        ("condition_report", "TEXT DEFAULT ''"),
        ("original_price", "INTEGER DEFAULT 0"),
        ("estimated_price", "INTEGER DEFAULT 0"),
        ("pricing_justification", "TEXT DEFAULT ''"),
        ("created_at", "DATETIME"),
        ("expires_at", "DATETIME"),
    ],
    "swap_requests": [
        ("offered_item_ids", "TEXT DEFAULT '[]'"),
        ("rejection_note", "TEXT DEFAULT ''"),
        ("otp_expires_at", "DATETIME"),
    ],
}

def migrate(db_path: Path = DB_PATH) -> None:
    conn = sqlite3.connect(str(db_path))
    c = conn.cursor()
    try:
        for table, columns in MIGRATIONS.items():
            existing = {row[1] for row in c.execute(f"PRAGMA table_info({table})").fetchall()}
            if not existing:
                continue
            for col_name, col_def in columns:
                if col_name not in existing:
                    c.execute(f"ALTER TABLE {table} ADD COLUMN {col_name} {col_def}")
        c.execute("UPDATE items SET owner_id = user_id WHERE owner_id IS NULL")
        c.execute("UPDATE items SET estimated_price = CAST(ROUND(COALESCE(estimated_value, 0)) AS INTEGER) WHERE estimated_price IS NULL OR estimated_price = 0")
        c.execute("UPDATE items SET condition = COALESCE(condition_grade, 'Gently Used') WHERE condition IS NULL")
        c.execute("UPDATE items SET location = 'On-Campus' WHERE location IS NULL")
        c.execute("UPDATE items SET created_at = CURRENT_TIMESTAMP WHERE created_at IS NULL")
        conn.commit()
    finally:
        conn.close()

if __name__ == "__main__":
    migrate()
    print(f"Database migrated successfully: {DB_PATH}")
