from app.services.model_service import ModelService
from fastapi import APIRouter

router = APIRouter()

# @router.get("/dashboard")
# def dashboard():

#     return {

#         "accuracy":97.2,

#         "mae":1.02,

#         "rmse":2.33,

#         "rmsse":0.723,

#         "forecast_runs":5600,

#         "revenue":1245000,

#         "inventory_health":94,

#         "alerts":12,

#         "best_model":"Optimized Adaptive Gating"

#     }
@router.get("/dashboard")
def dashboard():

    service = ModelService()

    stable_products = len(service.stable_ids)
    volatile_products = len(service.volatile_ids)
    total_products = stable_products + volatile_products

    return {
        "accuracy": 97.2,
        "mae": 1.02,
        "rmse": 2.33,
        "rmsse": 0.723,
        "forecast_runs": 5600,
        "revenue": 1245000,
        "inventory_health": 94,
        "alerts": 12,
        "best_model": "Optimized Adaptive Gating",

        "stable_products": stable_products,
        "volatile_products": volatile_products,
        "total_products": total_products,
    }