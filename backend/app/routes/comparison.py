from fastapi import APIRouter

router = APIRouter()

@router.get("/comparison")
def comparison() -> dict[str, object]:
    return {
        "models": [
            {
                "name": "LightGBM",
                "mae": 1.24,
                "rmse": 2.85,
                "rmsse": 0.98,
                "training_time": "12m 14s",
                "inference_speed": "13ms",
            },
            {
                "name": "TFT",
                "mae": 1.32,
                "rmse": 3.22,
                "rmsse": 1.08,
                "training_time": "28m 42s",
                "inference_speed": "24ms",
            },
            {
                "name": "Optimized Adaptive Gating",
                "mae": 1.15,
                "rmse": 2.70,
                "rmsse": 0.91,
                "training_time": "18m 12s",
                "inference_speed": "15ms",
            },
        ],
        "best_model": "Optimized Adaptive Gating",
        "highlight": "Optimized Adaptive Gating delivers the best balance of accuracy and inference speed for production forecasting.",
    }
