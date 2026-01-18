import os
from datetime import datetime
from fastapi import FastAPI
from pydantic import BaseModel
from sqlalchemy import create_engine, text

DATABASE_URL = os.environ.get("DATABASE_URL", "")
engine = create_engine(DATABASE_URL, pool_pre_ping=True)

app = FastAPI(title="AI Analytics Agent API")

class AskRequest(BaseModel):
    question: str

@app.get("/health")
def health():
    return {"ok": True, "time": datetime.utcnow().isoformat()}

@app.post("/ask")
def ask(req: AskRequest):
    with engine.begin() as conn:
        result = conn.execute(
            text("INSERT INTO runs (question, status) VALUES (:q, 'created') RETURNING id"),
            {"q": req.question},
        )
        run_id = result.scalar_one()
    return {"run_id": run_id, "status": "created", "question": req.question}

@app.get("/runs/{run_id}")
def get_run(run_id: int):
    with engine.begin() as conn:
        row = conn.execute(
            text("SELECT id, question, status, created_at FROM runs WHERE id = :id"),
            {"id": run_id},
        ).mappings().first()
    if not row:
        return {"error": "not_found"}
    return dict(row)
