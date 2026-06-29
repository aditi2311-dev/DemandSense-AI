from fastapi import APIRouter

from config import API_VERSION

router = APIRouter()

@router.get("/settings")
def settings() -> dict[str, object]:
    return {
        "model_version": API_VERSION,
        "currency": "USD",
        "timezone": "America/Los_Angeles",
        "locale": "en-US",
        "data_refresh_minutes": 60,
        "alert_thresholds": {
            "stockout_warning": 0.75,
            "inventory_risk": 0.45,
            "forecast_confidence": 0.80,
        },
        "features_available": [
            "Demand Forecast",
            "Inventory Health",
            "Store Comparison",
            "Revenue Impact",
            "AI Insights",
        ],
    }
