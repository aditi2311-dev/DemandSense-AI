from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "trained_models" / "lightgbm_m5.pkl"
STABLE_IDS_PATH = BASE_DIR / "data" / "stable_ids.csv"
VOLATILE_IDS_PATH = BASE_DIR / "data" / "volatile_ids.csv"
API_VERSION = "1.0"
LOG_LEVEL = "INFO"
