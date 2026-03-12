from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from dotenv import load_dotenv
from typing import List, Optional
import os

load_dotenv()

from db.connector import test_connection, get_tables, get_schema
from agent.query_agent import chat

app = FastAPI(
    title="IntelliQuery API",
    description="AI-powered MySQL database support agent",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Message(BaseModel):
    role: str
    content: str


class ChatRequest(BaseModel):
    message: str
    history: List[Message] = []


# ── Routes ──────────────────────────────────────────────

@app.get("/")
def root():
    return {"message": "IntelliQuery API is running 🚀", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/test-connection")
def test_db_connection():
    return test_connection()


@app.get("/tables")
def list_tables():
    try:
        tables = get_tables()
        return {
            "tables": [
                {"name": t[0], "rows": t[1] or 0, "comment": t[2] or ""}
                for t in tables
            ]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/schema")
def get_full_schema():
    try:
        schema = get_schema()
        result = {}
        for row in schema:
            table, col, dtype, nullable, key = row
            if table not in result:
                result[table] = []
            result[table].append({
                "column": col,
                "type": dtype,
                "nullable": nullable,
                "key": key
            })
        return {"schema": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat")
def chat_endpoint(req: ChatRequest):
    try:
        history = [{"role": m.role, "content": m.content} for m in req.history]
        result = chat(req.message, history)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
