# from pydantic import BaseModel, Field


# # class PredictRequest(BaseModel):
# #     store_id: str = Field(..., min_length=1)
# #     item_id: str = Field(..., min_length=1)
# #     department: str = Field(..., min_length=1)
# #     forecast_horizon: int = Field(..., ge=1, le=365)
# class ForecastDataPoint(BaseModel):
#     day: str
#     actual: float | None = None
#     predicted: float
#     confidence_upper: float
#     confidence_lower: float


# class PredictResponse(BaseModel):
#     product: str
#     store: str
#     prediction: float
#     confidence: float
#     recommended_inventory: int
#     demand_category: str
#     risk_level: str
#     business_explanation: str
#     forecast_chart: list[ForecastDataPoint]
#     model: str


# class PredictResponse(BaseModel):
#     prediction: float
#     confidence: float
#     category: str
#     inventory_action: str
#     risk_level: str
#     reason: str
#     model: str
from pydantic import BaseModel, Field


class PredictRequest(BaseModel):
    store_id: str = Field(..., min_length=1)
    item_id: str = Field(..., min_length=1)
    department: str = Field(..., min_length=1)
    forecast_horizon: int = Field(..., ge=1, le=365)


class PredictResponse(BaseModel):
    prediction: float
    confidence: float
    category: str
    inventory_action: str
    risk_level: str
    reason: str
    model: str