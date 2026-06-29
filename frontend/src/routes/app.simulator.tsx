import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { FlaskConical, Sparkles } from "lucide-react";
import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { GlassCard } from "@/components/ui-extra/GlassCard";

export const Route = createFileRoute("/app/simulator")({
  head: () => ({ meta: [{ title: "Scenario Simulator · DemandSense AI" }] }),
  component: Simulator,
});

function Slider({ label, value, onChange, min, max, step, suffix = "" }: { label: string; value: number; onChange: (v: number) => void; min: number; max: number; step: number; suffix?: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-2">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-mono text-accent">{value}{suffix}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[oklch(0.78_0.16_200)]"/>
    </div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center justify-between text-sm py-2.5">
      <span className="text-muted-foreground">{label}</span>
      <button type="button" onClick={() => onChange(!value)} className={`h-6 w-11 rounded-full p-0.5 transition ${value ? "bg-gradient-to-r from-primary to-accent" : "bg-white/10"}`}>
        <span className={`block h-5 w-5 rounded-full bg-white shadow transition ${value ? "translate-x-5" : "translate-x-0"}`}/>
      </button>
    </label>
  );
}

function Simulator() {
  const [s, setS] = useState({ price: 100, promo: 0, weather: 50, holiday: false, weekend: false, inventory: 200 });

  const series = useMemo(() => {
    const priceElast = (100 - s.price) * 0.6;
    const promoLift = s.promo * 2.2;
    const weather = (s.weather - 50) * 0.4;
    const hol = s.holiday ? 60 : 0;
    const wknd = s.weekend ? 30 : 0;
    const base = 400 + priceElast + promoLift + weather + hol + wknd;
    return Array.from({ length: 28 }, (_, i) => ({
      day: `D${i+1}`,
      demand: base + Math.sin(i / 3) * 60 + Math.random() * 20,
      stock: Math.max(0, s.inventory * 5 - base * (i + 1) / 28),
    }));
  }, [s]);

  const totalDemand = Math.round(series.reduce((a, b) => a + b.demand, 0));
  const stockoutDay = series.findIndex((p) => p.stock <= 0);
  const reco = stockoutDay > 0 && stockoutDay < 21
    ? `Increase inventory by ~${Math.round(totalDemand * 0.15)} units to avoid stockout around day ${stockoutDay + 1}.`
    : `Inventory looks balanced for this scenario. Consider redirecting ~${Math.max(0, Math.round((s.inventory * 5 - totalDemand) / 5))} units to higher-velocity SKUs.`;

  return (
    <div className="space-y-6">
      <header>
        <div className="text-xs uppercase tracking-[0.18em] text-accent">Scenario Simulator</div>
        <h1 className="font-display text-3xl font-bold mt-1 flex items-center gap-2"><FlaskConical size={26} className="text-accent"/> What-If Lab</h1>
        <p className="text-sm text-muted-foreground mt-1">Drag the controls — demand and recommendations update in real time.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard title="Controls" subtitle="Adjust scenario inputs">
          <div className="space-y-5">
            <Slider label="Price (₹)" value={s.price} onChange={(v) => setS({...s, price: v})} min={40} max={200} step={5} />
            <Slider label="Promotion intensity" value={s.promo} onChange={(v) => setS({...s, promo: v})} min={0} max={50} step={1} suffix="%"/>
            <Slider label="Weather index" value={s.weather} onChange={(v) => setS({...s, weather: v})} min={0} max={100} step={1}/>
            <Slider label="Inventory (units)" value={s.inventory} onChange={(v) => setS({...s, inventory: v})} min={50} max={500} step={10}/>
            <div className="border-t border-white/5 pt-2">
              <Toggle label="Holiday week" value={s.holiday} onChange={(v) => setS({...s, holiday: v})}/>
              <Toggle label="Weekend boost" value={s.weekend} onChange={(v) => setS({...s, weekend: v})}/>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2" title="Live Demand Response" subtitle="28-day projection with current inventory">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series}>
                <defs>
                  <linearGradient id="sd" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand-3)" stopOpacity={0.45}/><stop offset="100%" stopColor="var(--brand-3)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="st" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.35}/><stop offset="100%" stopColor="var(--brand)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)"/>
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={36}/>
                <Tooltip contentStyle={{ background: "oklch(0.22 0.04 262)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 12, fontSize: 12 }}/>
                <Area dataKey="demand" stroke="var(--brand-3)" strokeWidth={2} fill="url(#sd)"/>
                <Area dataKey="stock" stroke="var(--brand)" strokeWidth={2} strokeDasharray="4 3" fill="url(#st)"/>
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <motion.div
            key={JSON.stringify(s)}
            initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-xl border border-white/10 bg-gradient-to-br from-primary/10 to-accent/10 p-4 flex items-start gap-3"
          >
            <Sparkles size={16} className="text-accent mt-0.5"/>
            <div>
              <div className="text-xs uppercase tracking-wider text-accent">AI Recommendation</div>
              <p className="text-sm mt-1 text-foreground/90">{reco}</p>
              <div className="mt-2 text-xs text-muted-foreground">Projected demand: <span className="text-foreground font-mono">{totalDemand.toLocaleString("en-IN")}</span> units over 28 days.</div>
            </div>
          </motion.div>
        </GlassCard>
      </div>
    </div>
  );
}
