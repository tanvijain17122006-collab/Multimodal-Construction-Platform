from typing import Literal
from pydantic import BaseModel, Field

class CrackReport(BaseModel):
    crack_type: Literal[
        "Hairline",
        "Vertical",
        "Diagonal",
        "Structural",
        "Other",
        "Unclear"
    ]

    severity: Literal[
        "Minor",
        "Moderate",
        "Severe",
        "Uncertain"
    ]

    probable_causes: list[str] =  Field(default_factory=list)
    potential_risks: list[str] =  Field(default_factory=list)
    recommended_repairs: list[str] = Field(default_factory=list)
    preventive_measures: list[str]  = Field(default_factory=list)

    analysis_note: str

    disclaimer: str = (
        "Educational demonstration only. "
        "Not a substitute for inspection by a qualified "
        "structural engineer."
    )