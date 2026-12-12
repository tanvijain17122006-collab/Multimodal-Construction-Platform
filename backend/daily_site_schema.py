from pydantic import BaseModel, Field


class DailySiteReport(BaseModel):
    daily_task_breakdown: list[str] = Field(default_factory=list)
    required_materials: list[str] = Field(default_factory=list)
    required_equipment: list[str] = Field(default_factory=list)
    safety_precautions: list[str] = Field(default_factory=list)
    safety_checks: list[str] = Field(default_factory=list)
    potential_risk_alerts: list[str] = Field(default_factory=list)
    coordination_notes: list[str] = Field(default_factory=list)
    disclaimer: str = "AI-generated guidance only. Follow qualified site professionals."
