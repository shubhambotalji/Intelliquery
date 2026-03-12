from sqlalchemy import create_engine, text
from dotenv import load_dotenv
import os

load_dotenv()

DB_URL = (
    f"mysql+pymysql://{os.getenv('DB_USER')}:{os.getenv('DB_PASSWORD')}"
    f"@{os.getenv('DB_HOST')}:{os.getenv('DB_PORT')}/{os.getenv('DB_NAME')}"
    f"?ssl_disabled=true"
)

engine = create_engine(
    DB_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20
)


def test_connection():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return {"status": "success", "message": "✅ Connected to MySQL successfully"}
    except Exception as e:
        return {"status": "error", "message": f"❌ Connection failed: {str(e)}"}


def get_schema():
    with engine.connect() as conn:
        result = conn.execute(text("""
            SELECT 
                TABLE_NAME,
                COLUMN_NAME,
                DATA_TYPE,
                IS_NULLABLE,
                COLUMN_KEY
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = :db_name
            ORDER BY TABLE_NAME, ORDINAL_POSITION
        """), {"db_name": os.getenv("DB_NAME")})
        return result.fetchall()


def get_tables():
    with engine.connect() as conn:
        result = conn.execute(text("""
            SELECT TABLE_NAME, TABLE_ROWS, TABLE_COMMENT
            FROM INFORMATION_SCHEMA.TABLES
            WHERE TABLE_SCHEMA = :db_name
            ORDER BY TABLE_NAME
        """), {"db_name": os.getenv("DB_NAME")})
        return result.fetchall()


def run_query(sql: str):
    clean_sql = sql.strip().upper()
    allowed = ("SELECT", "SHOW", "DESCRIBE", "DESC", "EXPLAIN")
    if not any(clean_sql.startswith(kw) for kw in allowed):
        raise ValueError("Only SELECT, SHOW, DESCRIBE, and EXPLAIN queries are allowed.")

    with engine.connect() as conn:
        result = conn.execute(text(sql))
        columns = list(result.keys())
        rows = result.fetchall()
        return {
            "columns": columns,
            "rows": [list(r) for r in rows],
            "row_count": len(rows)
        }
