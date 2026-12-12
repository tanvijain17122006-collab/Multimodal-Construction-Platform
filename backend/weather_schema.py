from typing import Literal
from pydantic import BaseModel, Field


class WeatherAdvisory(BaseModel):
    recommendation: Literal["GO", "NO-GO"]
    recommendation_reason: str
    weather_risks: list[str] = Field(default_factory=list)
    safety_precautions: list[str] = Field(default_factory=list)
    mitigation_steps: list[str] = Field(default_factory=list)
    conditions_to_reassess: list[str] = Field(default_factory=list)
    disclaimer: str = "AI-generated advisory only. Verify actual weather and consult the site safety professional."
