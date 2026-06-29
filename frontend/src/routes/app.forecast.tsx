import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Download, Save, Sparkles, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { GlassCard } from "@/components/ui-extra/GlassCard";
import { api, type ForecastResult } from "@/lib/api";
import { categories, departments, stores } from "@/lib/mock-data";

export const Route = createFileRoute("/app/forecast")({
  head: () => ({ meta: [{ title: "Forecast · DemandSense AI" }] }),
  component: Forecast,
});

const HORIZONS = [7, 14, 28, 30, 90];
const MODEL_OPTIONS = ["LightGBM", "TFT", "Optimized Adaptive Gating"] as const;

type ModelOption = (typeof MODEL_OPTIONS)[number];

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
const selectCls = "w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40";

function Forecast() {
  const [form, setForm] = useState({ store: stores[0], dept: departments[0], category: categories[0], sku: "SKU-10240", horizon: 28 });
  const [model, setModel] = useState<ModelOption>("LightGBM");
  const [result, setResult] = useState<ForecastResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<{ when: string; sku: string; horizon: number; confidence: number; model: string }[]>([]);

  async function run() {
    setBusy(true);
    const r = await api.runForecast(form, model);
    setResult(r);
    setBusy(false);
    toast.success(`Forecast generated via ${model}`);
  }

  return (
    <div className="space-y-6">
      <header>
        <div className="text-xs uppercase tracking-[0.18em] text-accent">Forecast Studio</div>
        <h1 className="font-display text-3xl font-bold mt-1">Predict demand with confidence</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure filters and run an AI forecast across stores, departments and SKUs.</p>
      </header>

      <GlassCard>
        <div className="grid grid-cols-2 md:grid-cols-7 gap-3">
          <Field label="Store"><select value={form.store} onChange={(e) => setForm({...form, store: e.target.value})} className={selectCls}>{stores.map(s=><option key={s}>{s}</option>)}</select></Field>
          <Field label="Department"><select value={form.dept} onChange={(e) => setForm({...form, dept: e.target.value})} className={selectCls}>{departments.map(s=><option key={s}>{s}</option>)}</select></Field>
          <Field label="Category"><select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className={selectCls}>{categories.map(s=><option key={s}>{s}</option>)}</select></Field>
          <Field label="SKU"><input value={form.sku} onChange={(e) => setForm({...form, sku: e.target.value})} className={selectCls}/></Field>
          <Field label="Horizon">
            <select value={form.horizon} onChange={(e) => setForm({...form, horizon: Number(e.target.value)})} className={selectCls}>
              {HORIZONS.map(h=><option key={h} value={h}>{h} days</option>)}
            </select>
          </Field>
          <Field label="Model">
            <select value={model} onChange={(e) => setModel(e.target.value as ModelOption)} className={selectCls}>
              {MODEL_OPTIONS.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </Field>
          <div className="flex items-end">
            <button onClick={run} disabled={busy} className="w-full h-[38px] inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-medium hover:opacity-90 transition disabled:opacity-60 shadow-lg shadow-primary/20">
              <Sparkles size={14}/>{busy ? "Predicting…" : "Predict"}
            </button>
          </div>
        </div>
      </GlassCard>

      {result && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { l: "Predicted Demand", v: result.predicted.toLocaleString("en-IN"), c: "text-foreground" },
              { l: "Confidence", v: result.confidence.toFixed(1) + "%", c: "text-success" },
              { l: "Expected Revenue", v: "₹" + Intl.NumberFormat("en-IN", { notation: "compact" }).format(result.revenue), c: "text-foreground" },
              { l: "Risk Level", v: result.risk, c: result.risk === "Low" ? "text-success" : "text-warning" },
              { l: "Recommended Inventory", v: result.recommended.toLocaleString("en-IN"), c: "text-foreground" },
              { l: "Stockout Risk", v: result.stockout + "%", c: result.stockout > 8 ? "text-warning" : "text-success" },
            ].map((s) => (
              <motion.div key={s.l} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="ring-grad glass-strong rounded-xl p-4">
                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{s.l}</div>
                <div className={`text-xl font-semibold mt-1 ${s.c}`}>{s.v}</div>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <GlassCard className="lg:col-span-2" title="Forecast Graph" subtitle="Predicted demand with 95% confidence interval">
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={result.series}>
                    <defs>
                      <linearGradient id="ci" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--brand-3)" stopOpacity={0.35}/><stop offset="100%" stopColor="var(--brand-3)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="oklch(1 0 0 / 0.05)" />
                    <XAxis dataKey="day" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false}/>
                    <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={40}/>
                    <Tooltip contentStyle={{ background: "oklch(0.22 0.04 262)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 12, fontSize: 12 }}/>
                    <Area dataKey="upper" stroke="none" fill="url(#ci)"/>
                    <Area dataKey="lower" stroke="none" fill="var(--background)" fillOpacity={1}/>
                    <Area dataKey="forecast" stroke="var(--brand-3)" strokeWidth={2.5} fill="none"/>
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 flex gap-2">
                <button onClick={() => { toast.success("Forecast exported as CSV"); }} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition text-sm px-3 py-2"><Download size={14}/> Download</button>
                <button onClick={() => { setHistory(h=>[{ when: new Date().toLocaleTimeString(), sku: form.sku, horizon: form.horizon, confidence: result.confidence, model }, ...h]); toast.success("Forecast saved"); }} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition text-sm px-3 py-2"><Save size={14}/> Save</button>
              </div>
            </GlassCard>

            <GlassCard title="AI Explanation" subtitle="Natural language summary" actions={<Sparkles size={14} className="text-accent" />}>
              <p className="text-sm text-foreground/90 leading-relaxed">{result.explanation}</p>
              <div className="mt-4 space-y-2">
                {["Lag-7 momentum: +12% vs baseline","Upcoming weekend boost detected","Promotion lift of ~6% applied","Weather-neutral period"].map((x) => (
                  <div key={x} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <TrendingUp size={12} className="text-accent"/> {x}
                  </div>
                ))}
              </div>
            </GlassCard>
          </div>
        </>
      )}

      <GlassCard title="Forecast History" subtitle="Recently saved forecasts">
        {history.length === 0 ? (
          <div className="text-sm text-muted-foreground py-6 text-center">No saved forecasts yet — run a prediction and hit save.</div>
        ) : (
          <table className="w-full text-sm">
            <thead><tr className="text-[10px] uppercase tracking-wider text-muted-foreground"><th className="text-left py-2">Time</th><th className="text-left">SKU</th><th className="text-left">Horizon</th><th className="text-left">Model</th><th className="text-left">Confidence</th></tr></thead>
            <tbody>{history.map((h, i) => (<tr key={i} className="border-t border-white/5"><td className="py-2 font-mono text-xs">{h.when}</td><td>{h.sku}</td><td>{h.horizon}d</td><td>{h.model}</td><td className="text-success">{h.confidence.toFixed(1)}%</td></tr>))}</tbody>
          </table>
        )}
      </GlassCard>
    </div>
  );
}
