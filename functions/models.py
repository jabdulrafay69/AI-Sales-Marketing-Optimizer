from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field, model_validator

N_CHANNELS = 4


class OptimizeRequest(BaseModel):
    budget: float = Field(gt=0, description="Total marketing budget in PKR")
    roi: List[float]
    minimums: List[float]
    maximums: List[float]
    saturation: Optional[List[float]] = None
    population_size: int = Field(50, ge=10, le=500)
    generations: int = Field(100, ge=10, le=1000)
    mutation_rate: float = Field(0.2, ge=0.01, le=1.0)
    seed: Optional[int] = None

    @model_validator(mode="after")
    def validate_limits(self):
        for name in ("roi", "minimums", "maximums"):
            if len(getattr(self, name)) != N_CHANNELS:
                raise ValueError(f"{name} must contain exactly {N_CHANNELS} values (one per channel)")
        if self.saturation is None:
            self.saturation = [300000.0, 250000.0, 120000.0, 200000.0]
        if len(self.saturation) != N_CHANNELS:
            raise ValueError(f"saturation must contain exactly {N_CHANNELS} values")
        if any(r <= 0 for r in self.roi):
            raise ValueError("ROI values must be greater than 0")
        if any(s <= 0 for s in self.saturation):
            raise ValueError("Saturation values must be greater than 0")
        if any(m < 0 for m in self.minimums):
            raise ValueError("Minimum spend cannot be negative")
        if any(mx < mn for mn, mx in zip(self.minimums, self.maximums)):
            raise ValueError("Each channel maximum must be greater than or equal to its minimum")
        if sum(self.minimums) > self.budget:
            raise ValueError("Total minimum spend exceeds the budget")
        if sum(self.maximums) < self.budget:
            raise ValueError("Maximum spending caps are below the total budget")
        return self


class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(min_length=5, max_length=120)
    password: str = Field(min_length=6, max_length=128)

    @model_validator(mode="after")
    def check_email(self):
        if "@" not in self.email or "." not in self.email.split("@")[-1]:
            raise ValueError("Enter a valid email address")
        self.email = self.email.strip().lower()
        return self


class LoginRequest(BaseModel):
    email: str
    password: str


class SaveCampaignRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    campaign_type: str = "General Monthly Marketing"
    config: OptimizeRequest
    result: Dict[str, Any]

    @model_validator(mode="after")
    def check_result(self):
        for key in ("allocation", "projected_sales", "overall_roi", "fitness_history"):
            if key not in self.result:
                raise ValueError(f"result is missing '{key}'")
        return self