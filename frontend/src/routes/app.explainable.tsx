import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Info, Lightbulb } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { GlassCard } from "@/components/ui-extra/GlassCard";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/explainable")({
  head: () => ({ meta: [{ title: "Explainable AI · DemandSense AI" }] }),
  component: Explainable,
});

const stories: Record<string, string> = {
  "Lag-7 Sales": "Sales from exactly 7 days ago carry the strongest signal — weekly patterns dominate retail demand.",
  "Rolling Mean (14d)": "The 14-day rolling average smooths noise and anchors the model to recent trend.",
  "Price": "Price elasticity captured non-linearly — small price moves cause outsized demand shifts in volatile SKUs.",
  "Promotion Flag": "Active promotions lift forecast — magnitude learned per category, not assumed.",
  "Holiday": "National & regional holidays contribute large positive shocks (Diwali, Eid, Onam).",
  "Calendar (DOW)": "Day-of-week seasonality, especially weekend lifts in grocery and apparel.",
  "Seasonality Index": "Annual seasonality decomposition — winter wear, summer beverages.",
  "Trend": "Long-term trend component — captures store maturity and category growth.",
  "Store Cluster": "Stores are clustered by demand profile and embedded as a learned vector.",
  "Weather Index": "Temperature, rainfall and humidity affect snack and beverage demand.",
};

function Explainable() {
  const { data: feats = [] } = useQuery({ queryKey: ["fi"], queryFn: api.getFeatureImportance });

  return (
    <div className="space-y-6">
      <header>
        <div className="text-xs uppercase tracking-[0.18em] text-accent">Explainable AI</div>
        <h1 className="font-display text-3xl font-bold mt-1">Every prediction, audited.</h1>
        <p className="text-sm text-muted-foreground mt-1">Plain-English explanations of how DemandSense reaches its forecasts.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2" title="Global Feature Importance" subtitle="Average attribution across the last 30 days">
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={feats} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)" horizontal={false}/>
                <XAxis type="number" domain={[0, 1]} tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false}/>
                <YAxis dataKey="feature" type="category" tick={{ fontSize: 11, fill: "oklch(0.9 0.01 250)" }} axisLine={false} tickLine={false} width={140}/>
                <Tooltip contentStyle={{ background: "oklch(0.22 0.04 262)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 12, fontSize: 12 }}/>
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {feats.map((_, i) => (
                    <Cell key={i} fill={`oklch(0.75 0.17 ${200 + i * 14})`}/>
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard title="How to read this" subtitle="A quick primer">
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-2"><Lightbulb size={14} className="text-accent mt-0.5"/><p className="text-foreground/90">Longer bars contributed more to the forecast on average.</p></div>
            <div className="flex items-start gap-2"><Info size={14} className="text-accent mt-0.5"/><p className="text-foreground/80">Importance is computed across all SKUs — for a single SKU, drill into the Forecast page.</p></div>
            <div className="flex items-start gap-2"><Info size={14} className="text-accent mt-0.5"/><p className="text-foreground/80">Values are SHAP-equivalent and normalized to [0,1].</p></div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {feats.map((f, i) => (
          <motion.div
            key={f.feature} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
            whileHover={{ y: -2 }}
            className="ring-grad glass-strong rounded-2xl p-5 relative overflow-hidden"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold">{f.feature}</h3>
              <span className="text-xs font-mono text-accent">{(f.value * 100).toFixed(0)}%</span>
            </div>
            <div className="mt-2 h-1.5 rounded-full bg-white/5 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${f.value * 100}%` }}/>
            </div>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{stories[f.feature]}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
