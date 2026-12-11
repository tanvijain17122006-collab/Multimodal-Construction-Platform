from typing import Literal
from pydantic import BaseModel


class Hazard(BaseModel):
    description: str
    risk_severity: Literal["Low", "Medium", "High"]
    recommended_action: str


class SafetyReport(BaseModel):
    identified_hazards: list[Hazard]
    recommended_ppe: list[str]
    safety_guidelines: list[str]
    overall_risk_level: Literal["Low", "Medium", "High", "Uncertain"]
    analysis_note: str
    disclaimer: str = (
        "Educational demonstration only. "
        "Not a substitute for professional safety inspection."
    )