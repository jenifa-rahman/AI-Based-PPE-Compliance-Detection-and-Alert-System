from sqlalchemy import text
from app.db.database import engine

print("🔍 Testing MySQL connection...")

try:
    with engine.connect() as conn:
        result = conn.execute(text("SELECT 1"))
        print("✅ MySQL connection OK:", result.fetchall())
except Exception as e:
    print("❌ DB ERROR:", e)
