import os
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from mistralai.client import Mistral
from dotenv import load_dotenv

from app.database import get_db
from app import models, schemas
from app.dependencies import get_current_user

load_dotenv()

router = APIRouter(prefix="/api/chat", tags=["chat"])

MISTRAL_API_KEY = os.getenv("MISTRAL_API_KEY")
client = Mistral(api_key=MISTRAL_API_KEY)

SYSTEM_PROMPT = (
    "Sen foydalanuvchiga yordam beruvchi aqlli AI agentsan. "
    "Aniq, qisqa va foydali javob ber."
)


@router.post("/send", response_model=schemas.ChatMessageOut)
def send_message(
    message: schemas.ChatMessageCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    # Foydalanuvchi xabarini saqlaymiz
    user_msg = models.ChatMessage(
        user_id=current_user.id, role="user", content=message.content
    )
    db.add(user_msg)
    db.commit()

    # Oldingi suhbat tarixini olamiz (oxirgi 10 ta xabar)
    history = (
        db.query(models.ChatMessage)
        .filter(models.ChatMessage.user_id == current_user.id)
        .order_by(models.ChatMessage.id.desc())
        .limit(10)
        .all()
    )
    history.reverse()

    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for m in history:
        messages.append({"role": m.role, "content": m.content})

    # Mistral AI'ga so'rov yuboramiz
    response = client.chat.complete(
        model="mistral-large-latest",
        messages=messages,
    )
    ai_text = response.choices[0].message.content

    # AI javobini saqlaymiz
    ai_msg = models.ChatMessage(
        user_id=current_user.id, role="assistant", content=ai_text
    )
    db.add(ai_msg)
    db.commit()
    db.refresh(ai_msg)

    return ai_msg


@router.get("/history", response_model=list[schemas.ChatMessageOut])
def get_history(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return (
        db.query(models.ChatMessage)
        .filter(models.ChatMessage.user_id == current_user.id)
        .order_by(models.ChatMessage.id.asc())
        .all()
    )