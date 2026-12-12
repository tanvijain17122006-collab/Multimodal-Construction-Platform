from typing import Literal
from pydantic import BaseModel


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

    probable_causes: list[str]
    potential_risks: list[str]
    recommended_repairs: list[str]
    preventive_measures: list[str]

    analysis_note: str

    disclaimer: str = (
        "Educational demonstration only. "
        "Not a substitute for inspection by a qualified "
        "structural engineer."
    )