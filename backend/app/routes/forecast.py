from fastapi import APIRouter, HTTPException

from app.schemas.predict import PredictRequest, PredictResponse
from app.services.model_service import ModelService

router = APIRouter()

@router.post("/predict", response_model=PredictResponse)
def predict(request: PredictRequest) -> PredictResponse:
    try:
        service = ModelService()
        result = service.predict(
            store_id=request.store_id,
            item_id=request.item_id,
            department=request.department,
            forecast_horizon=request.forecast_horizon,
        )
        return PredictResponse(**result)
    except Exception as error:
        raise HTTPException(status_code=500, detail="Prediction failed") from error
