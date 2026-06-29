from fastapi import APIRouter
from app.schemas.predict import PredictRequest
from app.services.tft_service import TFTService

router = APIRouter()

@router.post("/predict/tft")
def predict_tft(request: PredictRequest):
    service = TFTService()

    return service.predict(request)