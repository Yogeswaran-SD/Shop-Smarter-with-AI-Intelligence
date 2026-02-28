from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app import models, schemas, auth
from app.database import get_db
from app.llm_assistant import process_chat

router = APIRouter(prefix="/chat", tags=["AI Shopping Assistant"])


@router.post("/", response_model=schemas.ChatResponse)
def chat(
    msg: schemas.ChatMessage,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(auth.get_optional_user)
):
    """Main AI Shopping Assistant endpoint"""
    # Load recent chat history for context
    history_records = (
        db.query(models.ChatHistory)
        .filter(models.ChatHistory.session_id == msg.session_id)
        .order_by(models.ChatHistory.created_at.asc())
        .limit(10)
        .all()
    )
    chat_history = [{"role": r.role, "content": r.content} for r in history_records]

    result = process_chat(
        message=msg.message,
        session_id=msg.session_id,
        db=db,
        user_id=current_user.id if current_user else None,
        chat_history=chat_history
    )

    return schemas.ChatResponse(
        response=result["response"],
        session_id=result["session_id"],
        products=result["products"],
        intent=result["intent"],
        filters_applied=result["filters_applied"]
    )


@router.get("/history/{session_id}")
def get_chat_history(
    session_id: str,
    limit: int = 20,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(auth.get_optional_user)
):
    """Get chat history for a session"""
    records = (
        db.query(models.ChatHistory)
        .filter(models.ChatHistory.session_id == session_id)
        .order_by(models.ChatHistory.created_at.asc())
        .limit(limit)
        .all()
    )
    return [{"role": r.role, "content": r.content, "timestamp": r.created_at} for r in records]


@router.delete("/history/{session_id}")
def clear_chat_history(
    session_id: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    db.query(models.ChatHistory).filter(
        models.ChatHistory.session_id == session_id,
        models.ChatHistory.user_id == current_user.id
    ).delete()
    db.commit()
    return {"message": "Chat history cleared"}
