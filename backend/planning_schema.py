
from pydantic import BaseModel, Field


class MaterialEstimate(BaseModel):
    material: str
    estimated_quantity: float
    unit: str
    notes: str


class CostItem(BaseModel):
    category: str
    estimated_cost_inr: float
    notes: str


class SchedulePhase(BaseModel):
    phase: str
    duration_weeks: int
    tasks: list[str] =  Field(default_factory=list)


class PlanningReport(BaseModel):
    location: str
    construction_type: str
    plot_area_sqft: float
    estimated_built_up_area_sqft: float

    materials: list[MaterialEstimate] = Field(default_factory=list)
    cost_breakdown: list[CostItem]  = Field(default_factory=list)

    total_estimated_cost_inr: float
    estimated_duration_weeks: int

    construction_schedule: list[SchedulePhase] = Field(default_factory=list)

    assumptions: list[str]= Field(default_factory=list)
    visualization_prompt: str

    disclaimer: str = (
        "Educational planning estimate only. "
        "Actual quantities, costs, structural design, "
        "and construction timelines must be verified "
        "by qualified professionals."
    )
