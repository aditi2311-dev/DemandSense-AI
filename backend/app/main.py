from __future__ import annotations

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import API_VERSION
from app.routes.analytics import router as analytics_router
from app.routes.comparison import router as comparison_router
from app.routes.dashboard import router as dashboard_router
from app.routes.forecast import router as forecast_router
from app.routes.insights import router as insights_router
from app.routes.profile import router as profile_router
from app.routes.settings import router as settings_router
from app.services.model_service import ModelService

logger = logging.getLogger("demand_sense_backend")
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s - %(message)s",
)

app = FastAPI(
    title="DemandSense AI Backend",
    version=API_VERSION,
    description="Backend API for DemandSense AI",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event() -> None:
    ModelService()
    logger.info("ModelService initialized and LightGBM model loaded")

@app.get("/", tags=["health"])
def home() -> dict[str, str]:
    return {"message": "DemandSense AI Backend is Running 🚀"}

@app.get("/health", tags=["health"])
def health() -> dict[str, object]:
    return {"status": "healthy", "model_loaded": True, "version": API_VERSION}

app.include_router(dashboard_router)
app.include_router(analytics_router)
app.include_router(comparison_router)
app.include_router(forecast_router)
app.include_router(insights_router)
app.include_router(profile_router)
app.include_router(settings_router)
from app.routes import tft

app.include_router(tft.router)
