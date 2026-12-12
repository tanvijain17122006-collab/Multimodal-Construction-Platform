from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: str
    content: str


class ChatbotRequest(BaseModel):
    question: str
    conversation_history: list[ChatMessage] = Field(default_factory=list)


class ChatbotResponse(BaseModel):
    answer: str
    key_points: list[str] = Field(default_factory=list)
    safety_note: str = ""
