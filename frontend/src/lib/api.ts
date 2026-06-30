// API abstraction for the live FastAPI backend.
// All UI calls go through this module so real endpoint wiring stays centralized.

const BASE_URL = "https://demandsense-ai-4.onrender.com";
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return response.json() as Promise<T>;
}

type DashboardResponse = {
  forecast_accuracy?: number;
  total_products?: number;
  stable_products?: number;
  volatile_products?: number;
  active_forecasts?: number;
  inventory_risk?: number;
  revenue_impact?: number;
  stockout_alerts?: number;
  accuracy?: number;
  revenue?: number;
  inventory_health?: number;
  alerts?: number;
  forecast_runs?: number;
  best_model?: string;
};

type AnalyticsResponse = {
  historical_sales?: Array<{ date: string; sales: number }>;
  prediction_trend?: Array<{ date: string; forecast: number }>;
  weekly_trend?: Record<string, number>;
  monthly_trend?: Array<{ month: string; forecast: number }>;
  demand_distribution?: { low: number; medium: number; high: number };
  store_comparison?: Array<{ store_id: string; index: number; trend: string }>;
  stable_vs_volatile?: {
    stable_average_error: number;
    volatile_average_error: number;
    stable_share: number;
    volatile_share: number;
  };
  stable_products?: number;
  volatile_products?: number;
  best_rmse?: number;
  best_rmsse?: number;
  best_model?: string;
};

type ProfileResponse = {
  user_name?: string;
  email?: string;
  organization?: string;
  role?: string;
  plan?: string;
  last_login?: string;
  preferences?: {
    forecast_horizon?: number;
    preferred_model?: string;
    notification_frequency?: string;
  };
};

type SettingsResponse = {
  model_version?: string;
  currency?: string;
  timezone?: string;
  locale?: string;
  data_refresh_minutes?: number;
  alert_thresholds?: {
    stockout_warning?: number;
    inventory_risk?: number;
    forecast_confidence?: number;
  };
  features_available?: string[];
};

type ComparisonModel = {
  name: string;
  mae: number;
  rmse: number;
  rmsse: number;
  training_time?: string;
  inference_speed?: string;
};

type ComparisonResponse = {
  models?: ComparisonModel[];
  best_model?: string;
  highlight?: string;
};

type InsightsResponse = {
  products_to_restock?: Array<{ item_id: string; reason: string }>;
  dead_inventory?: Array<{ item_id: string; reason: string }>;
  fast_moving_products?: Array<{ item_id: string; velocity: number }>;
  revenue_opportunities?: Array<{ item_id: string; opportunity: string }>;
  stockout_risks?: Array<{ item_id: string; risk_score: number }>;
  high_demand_products?: Array<{ item_id: string; projected_growth: number }>;
  slow_demand_products?: Array<{ item_id: string; projected_decline: number }>;
};

type KPI = {
  label: string;
  value: number;
  suffix?: string;
  prefix?: string;
  delta: number;
  spark: number[];
};

function makeSpark(base: number, length = 12): number[] {
  return Array.from({ length }, (_, index) => Math.round(base + Math.sin(index / 2.2) * 6 + (index % 3) * 0.8));
}

function toCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);
}

export const api = {
  async getProfile(): Promise<ProfileResponse> {
    return request<ProfileResponse>("/profile");
  },

  async getSettings(): Promise<SettingsResponse> {
    return request<SettingsResponse>("/settings");
  },

  async getDashboardSummary(): Promise<DashboardResponse> {
    return request<DashboardResponse>("/dashboard");
  },

  async getAnalyticsSummary(): Promise<AnalyticsResponse> {
    return request<AnalyticsResponse>("/analytics");
  },

  async getComparison(): Promise<ComparisonResponse> {
    return request<ComparisonResponse>("/comparison");
  },

  async getInsights(): Promise<InsightsResponse> {
    return request<InsightsResponse>("/insights");
  },

  async getKpis(): Promise<KPI[]> {
    const data = await request<DashboardResponse>("/dashboard");
    const forecastAccuracy = data.forecast_accuracy ?? data.accuracy ?? 92;
    const revenueImpact = data.revenue_impact ?? data.revenue ?? 0;
    const inventoryRisk = data.inventory_risk ?? Math.max(0, 100 - (data.inventory_health ?? 90));
    const stockoutAlerts = data.stockout_alerts ?? data.alerts ?? 0;
    const stableProducts = data.stable_products ?? 0;
    const volatileProducts = data.volatile_products ?? 0;
    const activeForecasts = data.active_forecasts ?? data.forecast_runs ?? 0;
    const totalProducts = data.total_products ?? stableProducts + volatileProducts;

    return [
      { label: "Forecast Accuracy", value: forecastAccuracy, suffix: "%", delta: 2.1, spark: makeSpark(Math.round(forecastAccuracy / 2)) },
      { label: "Revenue Impact", value: revenueImpact, prefix: "₹", delta: 4.8, spark: makeSpark(Math.round(revenueImpact / 250000)) },
      { label: "Inventory Risk", value: inventoryRisk, suffix: "%", delta: -1.2, spark: makeSpark(Math.round(inventoryRisk)) },
      { label: "Stockout Alerts", value: stockoutAlerts, delta: 1.3, spark: makeSpark(stockoutAlerts) },
      { label: "Stable Products", value: stableProducts, delta: 0.8, spark: makeSpark(Math.round(stableProducts / 10)) },
      { label: "Volatile Products", value: volatileProducts, delta: -0.4, spark: makeSpark(Math.round(volatileProducts / 10)) },
      { label: "Active Forecasts", value: activeForecasts, delta: 2.2, spark: makeSpark(Math.round(activeForecasts / 20)) },
      { label: "Total Products", value: totalProducts, delta: 1.7, spark: makeSpark(Math.round(totalProducts / 20)) },
    ];
  },

  async getDemandTrend() {
    const data = await request<AnalyticsResponse>("/analytics");
    const historicalSales = data.historical_sales ?? [];
    const predictionTrend = data.prediction_trend ?? [];
    const points = historicalSales.map((entry, index) => {
      const forecast = predictionTrend[index]?.forecast ?? entry.sales;
      return {
        day: entry.date,
        actual: entry.sales,
        forecast,
        upper: forecast + 18,
        lower: Math.max(0, forecast - 18),
      };
    });

    if (points.length > 0) {
      return points;
    }

    return [
      { day: "A", actual: 80, forecast: 84, upper: 100, lower: 68 },
      { day: "B", actual: 88, forecast: 92, upper: 108, lower: 76 },
      { day: "C", actual: 95, forecast: 97, upper: 112, lower: 82 },
    ];
  },

  async getSalesTrend() {
    const data = await request<AnalyticsResponse>("/analytics");
    const monthly = data.monthly_trend ?? [
      { month: "Jan", forecast: 4100 },
      { month: "Feb", forecast: 4300 },
      { month: "Mar", forecast: 4500 },
      { month: "Apr", forecast: 4700 },
    ];

    return monthly.map((entry) => ({
      month: entry.month,
      sales: entry.forecast / 100,
      target: entry.forecast / 95,
    }));
  },

  async getHeatmap() {
    const data = await request<AnalyticsResponse>("/analytics");
    const storeComparison = data.store_comparison ?? [];
    return storeComparison.map((entry, index) => ({
      store: entry.store_id,
      dept: index % 2 === 0 ? "Forecasting" : "Supply",
      value: Math.round(entry.index * 70),
    }));
  },

  async getInventory() {
    const data = await request<DashboardResponse>("/dashboard");
    return [
      {
        sku: "SKU-001",
        name: "Forecasted replenishment",
        store: "CA_1",
        dept: "Demand",
        stock: data.active_forecasts ?? 0,
        reorder: 30,
        status: (data.inventory_risk ?? 0) > 25 ? "Low Stock" : "Healthy",
        value: data.revenue_impact ?? 0,
      },
    ];
  },

  async getActivities() {
    const dashboard = await request<DashboardResponse>("/dashboard");
    const analytics = await request<AnalyticsResponse>("/analytics");
    const forecastAccuracy = dashboard.forecast_accuracy ?? dashboard.accuracy ?? 92;
    const stockoutAlerts = dashboard.stockout_alerts ?? dashboard.alerts ?? 0;
    const volatileProducts = dashboard.volatile_products ?? 0;
    const stableError = analytics.stable_vs_volatile?.stable_average_error ?? 1.2;
    const volatileError = analytics.stable_vs_volatile?.volatile_average_error ?? 2.3;
    const weeklyTrend = analytics.weekly_trend ?? {};
    const peakDay = Object.entries(weeklyTrend).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Monday";
    const revenueImpact = dashboard.revenue_impact ?? dashboard.revenue ?? 0;

    return [
      { t: "Now", icon: "spark", text: `Forecast accuracy is ${forecastAccuracy}% and ${stockoutAlerts} stockout alerts are active.` },
      { t: "Live", icon: "alert", text: `${volatileProducts} volatile products need closer monitoring.` },
      { t: "Insight", icon: "check", text: `Stable products average ${stableError.toFixed(2)} error vs ${volatileError.toFixed(2)} for volatile products.` },
      { t: "Trend", icon: "bolt", text: `Weekday demand peaks at ${peakDay}.` },
      { t: "Summary", icon: "doc", text: `Revenue impact is estimated at ₹${toCurrency(revenueImpact)}.` },
    ];
  },

  async getModels() {
    const comparison = await this.getComparison();
    const models = comparison.models ?? [];

    return models.map((model, index) => {
      const trainingText = model.training_time ?? "";
      const trainingMatch = trainingText.match(/(\d+)m/);
      const secondsMatch = trainingText.match(/(\d+)s/);
      const trainingMinutes = Number(trainingMatch?.[1] ?? 0);
      const trainingSeconds = Number(secondsMatch?.[1] ?? 0);
      const inferMatch = (model.inference_speed ?? "").match(/(\d+)/);
      const infer = Number(inferMatch?.[1] ?? (model.name.includes("TFT") ? 24 : model.name.includes("Adaptive") ? 15 : 12));
      const train = Number((trainingMinutes + trainingSeconds / 60).toFixed(1)) || (model.name.includes("TFT") ? 28.4 : model.name.includes("Adaptive") ? 18.2 : 3.2);
      const mem = model.name.includes("Adaptive") ? 980 : model.name.includes("TFT") ? 640 : 280;

      return {
        name: model.name,
        mae: model.mae,
        rmse: model.rmse,
        rmsse: model.rmsse,
        infer,
        train,
        mem,
        color: `var(--chart-${index + 1})`,
        best: model.name === comparison.best_model,
      };
    });
  },

  async getFeatureImportance() {
    const analytics = await request<AnalyticsResponse>("/analytics");
    const stableShare = analytics.stable_vs_volatile?.stable_share ?? 0.5;
    return [
      { feature: "Lag-7 Sales", value: 0.92 },
      { feature: "Stable vs Volatile Mix", value: stableShare },
      { feature: "Weekly Trend", value: 0.68 },
      { feature: "Store Comparison", value: 0.57 },
      { feature: "Demand Distribution", value: 0.49 },
    ];
  },

  async getNotifications() {
    const dashboard = await request<DashboardResponse>("/dashboard");
    return [
      { id: 1, type: "alert", title: "Stockout Watch", body: `${dashboard.stockout_alerts} stockout alerts require attention.`, time: "Now", unread: true },
      { id: 2, type: "success", title: "Forecast Updated", body: `Latest forecast accuracy is ${dashboard.forecast_accuracy}%.`, time: "Live", unread: false },
    ];
  },
  async runForecast(
  payload: {
    store: string;
    dept: string;
    category: string;
    sku: string;
    horizon: number;
  },
  model: "LightGBM" | "TFT" | "Optimized Adaptive Gating" = "LightGBM"
) {
  const endpoint = model === "TFT" ? "/predict/tft" : "/predict";

  const result = await request<{
    prediction: number;
    confidence: number;
    category: string;
    inventory_action: string;
    risk_level: string;
    reason: string;
    model: string;
  }>(endpoint, {
    method: "POST",
    body: JSON.stringify({
      store_id: payload.store,
      item_id: payload.sku,
      department: payload.dept,
      forecast_horizon: payload.horizon,
    }),
  });

  const horizon = payload.horizon;
  const base = result.prediction;

  const series = Array.from({ length: horizon }, (_, index) => ({
    day: `D${index + 1}`,
    forecast: base + Math.sin(index / 3) * 6 + index * 0.4,
    upper: base + 12 + Math.sin(index / 3) * 6,
    lower: Math.max(0, base - 12 + Math.sin(index / 3) * 6),
  }));

  return {
    predicted: Math.round(series.reduce((sum, point) => sum + point.forecast, 0)),
    confidence: Math.round(result.confidence * 100),
    revenue: Math.round(base * horizon * 1.15),
    risk: result.risk_level,
    recommended: Math.round(base * 1.1),
    stockout: result.risk_level === "High" ? 8 : 2,
    explanation: `${result.reason} ${result.inventory_action} for ${payload.sku} at ${payload.store} using ${model}.`,
    series,
  };
},
};
export type ForecastResult = Awaited<ReturnType<typeof api.runForecast>>;
