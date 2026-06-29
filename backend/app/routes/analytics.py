from fastapi import APIRouter

router = APIRouter()

@router.get("/analytics")
def analytics():

    return {

        "stable_products":100,

        "volatile_products":100,

        "best_rmse":2.333,

        "best_rmsse":0.723,

        "best_model":"Optimized Adaptive Gating"

    }