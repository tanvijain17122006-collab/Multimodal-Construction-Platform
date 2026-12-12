
from pydantic import BaseModel, Field


class ValuationReport(BaseModel):
    location: str
    property_type: str

    estimated_property_value_min_inr: float
    estimated_property_value_max_inr: float

    estimated_price_per_sqft_inr: float

    estimated_monthly_rent_inr: float
    estimated_annual_rent_inr: float

    estimated_annual_roi_percent: float
    expected_appreciation_percent: float

    valuation_factors: list[str] = Field(default_factory=list)
    assumptions: list[str] = Field(default_factory=list)

    confidence_level: str

    disclaimer: str = (
        "Indicative AI-generated estimate only. "
        "Not a certified property valuation or "
        "investment recommendation. Verify using "
        "local market transactions and a qualified valuer."
    )
