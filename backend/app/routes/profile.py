from fastapi import APIRouter

router = APIRouter()

@router.get("/profile")
def profile():
    return {
        "user_name": "Aditi Agrawal",
        "email": "aditi@demandsense.ai",
        "organization": "DemandSense AI",
        "role": "Founder",
        "plan": "Premium",
        "last_login": "2026-06-28T10:00:00Z",
        "preferences": {
            "forecast_horizon": 28,
            "preferred_model": "LightGBM",
            "notification_frequency": "daily"
        }
    }
