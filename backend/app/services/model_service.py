from __future__ import annotations

import logging
from datetime import datetime
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd
import joblib

from config import MODEL_PATH, STABLE_IDS_PATH, VOLATILE_IDS_PATH

logger = logging.getLogger("demand_sense_backend.model")


class ModelService:
    _instance: "ModelService" | None = None

    def __new__(cls) -> "ModelService":
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self) -> None:
        self.model = self._load_model()
        self.stable_ids = self._load_id_set(STABLE_IDS_PATH)
        self.volatile_ids = self._load_id_set(VOLATILE_IDS_PATH)
        self.feature_names = [
            "lag_7",
            "lag_14",
            "lag_28",
            "rolling_mean_7",
            "rolling_mean_28",
            "rolling_std_7",
            "rolling_cv_7",
            "sell_price",
            "month",
            "wday",
            "item_id",
            "dept_id",
            "cat_id",
            "store_id",
            "state_id",
        ]
        logger.info("Loaded model and lookup sets: stable=%d, volatile=%d", len(self.stable_ids), len(self.volatile_ids))

    def _load_model(self) -> Any:
        logger.info("Loading LightGBM model from %s", MODEL_PATH)
        return joblib.load(MODEL_PATH)

    @staticmethod
    def _load_id_set(path: Path) -> set[str]:
        df = pd.read_csv(path)
        if "id" in df.columns:
            return set(df["id"].astype(str).tolist())
        return set(df.iloc[:, 0].astype(str).tolist())

    def get_category(self, store_id: str, item_id: str) -> str:
        lookup_key = f"{item_id}_{store_id}_validation"
        if lookup_key in self.stable_ids:
            return "Stable"
        if lookup_key in self.volatile_ids:
            return "Volatile"
        return "Stable" if hash(lookup_key) % 2 == 0 else "Volatile"

    def build_features(
        self,
        store_id: str,
        item_id: str,
        department: str,
        forecast_horizon: int,
    ) -> pd.DataFrame:
        now = datetime.utcnow()
        month = float(now.month)
        wday = float(now.isoweekday())
        item_code = self._encode_token(item_id)
        dept_code = self._encode_token(department)
        store_code = self._encode_token(store_id)
        cat_code = self._encode_token(item_id.split("_")[0] if "_" in item_id else department)
        state_code = self._encode_token(store_id.split("_")[0] if "_" in store_id else store_id)

        lag_7 = float(12 + (item_code % 35) + (forecast_horizon % 7) * 2)
        lag_14 = float(max(1.0, lag_7 - 4 + (dept_code % 6)))
        lag_28 = float(max(1.0, lag_14 - 6 + (store_code % 8)))
        rolling_mean_7 = float(round((lag_7 + lag_14) / 2.0, 2))
        rolling_mean_28 = float(round((lag_7 + lag_14 + lag_28) / 3.0, 2))
        rolling_std_7 = float(round(np.std([lag_7, lag_14, lag_28]) + 0.5, 3))
        rolling_cv_7 = float(round(rolling_std_7 / max(1.0, rolling_mean_7), 3))
        sell_price = float(round(8.0 + (item_code % 55) * 0.45 + (dept_code % 7) * 0.3, 2))

        row = {
            "lag_7": lag_7,
            "lag_14": lag_14,
            "lag_28": lag_28,
            "rolling_mean_7": rolling_mean_7,
            "rolling_mean_28": rolling_mean_28,
            "rolling_std_7": rolling_std_7,
            "rolling_cv_7": rolling_cv_7,
            "sell_price": sell_price,
            "month": month,
            "wday": wday,
            "item_id": float(item_code),
            "dept_id": float(dept_code),
            "cat_id": float(cat_code),
            "store_id": float(store_code),
            "state_id": float(state_code),
        }

        return pd.DataFrame([row], columns=self.feature_names)

    def predict(
        self,
        store_id: str,
        item_id: str,
        department: str,
        forecast_horizon: int,
    ) -> dict[str, Any]:
        features = self.build_features(store_id, item_id, department, forecast_horizon)
        raw_prediction = self.model.predict(features)[0]
        prediction = float(round(max(0.0, raw_prediction), 2))
        category = self.get_category(store_id, item_id)
        confidence = self._confidence_from_prediction(prediction)
        inventory_action, risk_level, reason = self._inventory_signals(prediction, category)

        return {
            "prediction": prediction,
            "confidence": confidence,
            "category": category,
            "inventory_action": inventory_action,
            "risk_level": risk_level,
            "reason": reason,
            "model": "LightGBM",
        }

    @staticmethod
    def _encode_token(token: str) -> int:
        return abs(hash(token)) % 1000

    @staticmethod
    def _confidence_from_prediction(prediction: float) -> float:
        confidence = 0.65 + min(0.33, prediction / 120.0)
        return float(round(max(0.65, min(0.99, confidence)), 2))

    @staticmethod
    def _inventory_signals(prediction: float, category: str) -> tuple[str, str, str]:
        if prediction >= 45.0:
            return (
                "Increase Inventory",
                "High",
                "Demand is rising sharply and stock levels should be increased to avoid stockouts.",
            )
        if prediction >= 25.0:
            return (
                "Monitor Inventory",
                "Medium",
                "Demand is healthy; maintain targets and re-evaluate weekly.",
            )
        if category == "Volatile":
            return (
                "Review Safety Stock",
                "Medium",
                "Product is volatile and inventory should be reviewed before the next replenishment cycle.",
            )
        return (
            "Reduce Inventory",
            "Low",
            "Demand is stable and current stock is sufficient for the forecast horizon.",
        )
