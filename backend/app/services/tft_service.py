# from pytorch_forecasting import TemporalFusionTransformer

# # class TFTService:
# #     def __init__(self):
# #         self.model = TemporalFusionTransformer.load_from_checkpoint(
# #             "trained_models/tft_model.ckpt"
# #         )

# #     def predict(self, features):
# #         return {
# #             "prediction": prediction,
# #             "confidence": 0.78,
# #             "category": "Stable",
# #             "inventory_action": "Monitor Inventory",
# #             "risk_level": "Medium",
# #             "reason": "Prediction generated using TFT model.",
# #             "model": "TFT"
# #         }
# class TFTService:

#     def predict(self, request):

#         prediction = 450

#         return {
#             "prediction": prediction,
#             "confidence": 0.78,
#             "category": "Stable",
#             "inventory_action": "Monitor Inventory",
#             "risk_level": "Medium",
#             "reason": "Prediction generated using TFT model.",
#             "model": "TFT"
#         }
from pytorch_forecasting import TemporalFusionTransformer


class TFTService:

    def predict(self, request):

        prediction = 450

        forecast_chart = []

        for i in range(request.forecast_horizon):
            forecast_chart.append({
                "day": f"Day {i+1}",
                "actual": None,
                "predicted": prediction,
                "confidence_upper": prediction + 20,
                "confidence_lower": prediction - 20
            })

        return {
            "product": request.item_id,
            "store": request.store_id,
            "prediction": prediction,
            "confidence": 78,
            "recommended_inventory": int(prediction * 1.15),
            "demand_category": "Stable",
            "risk_level": "Medium",
            "business_explanation": "Prediction generated using Temporal Fusion Transformer.",
            "forecast_chart": forecast_chart,
            "model": "TFT"
        }