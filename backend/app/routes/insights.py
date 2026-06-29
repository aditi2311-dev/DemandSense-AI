from fastapi import APIRouter

router = APIRouter()

@router.get("/insights")
def insights() -> dict[str, object]:
    return {
        "products_to_restock": [
            {"item_id": "FOODS_1_001", "reason": "High forecasted demand"},
            {"item_id": "HOBBIES_1_214", "reason": "Positive momentum from last 2 weeks"},
            {"item_id": "HOUSEHOLD_1_045", "reason": "Low inventory and rising sales"},
        ],
        "dead_inventory": [
            {"item_id": "TOYS_1_099", "reason": "Declining demand for 4 weeks"},
            {"item_id": "FOODS_1_202", "reason": "Low turnover and high holding cost"},
        ],
        "fast_moving_products": [
            {"item_id": "FOODS_1_003", "velocity": 1.32},
            {"item_id": "BEAUTY_1_010", "velocity": 1.18},
        ],
        "revenue_opportunities": [
            {"item_id": "HOUSEHOLD_1_120", "opportunity": "Cross-sell promotion"},
            {"item_id": "BEAUTY_1_025", "opportunity": "Price premium optimization"},
        ],
        "stockout_risks": [
            {"item_id": "HOBBIES_1_078", "risk_score": 0.84},
            {"item_id": "FOODS_1_045", "risk_score": 0.79},
        ],
        "high_demand_products": [
            {"item_id": "FOODS_1_004", "projected_growth": 18.7},
            {"item_id": "BEAUTY_1_020", "projected_growth": 15.4},
        ],
        "slow_demand_products": [
            {"item_id": "HOUSEHOLD_1_032", "projected_decline": 9.6},
            {"item_id": "TOYS_1_055", "projected_decline": 12.2},
        ],
    }
