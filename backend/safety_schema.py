from typing import Literal
from pydantic import BaseModel, Field

class Hazard(BaseModel):
    description: str
    risk_severity: Literal["Low", "Medium", "High"]
    recommended_action: str


class SafetyReport(BaseModel):
    identified_hazards: list[Hazard] = Field(default_factory=list)
    recommended_ppe: list[str] =  Field(default_factory=list)
    safety_guidelines: list[str] = Field(default_factory=list)
    overall_risk_level: Literal["Low", "Medium", "High", "Uncertain"]
    analysis_note: str
    disclaimer: str = (
        "Educational demonstration only. "
        "Not a substitute for professional safety inspection."
    )