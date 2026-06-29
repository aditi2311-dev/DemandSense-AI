import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Activity, AlertTriangle, Bot, CheckCircle2, FileText, Sparkles, Zap } from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { StatCard } from "@/components/ui-extra/StatCard";
import { GlassCard } from "@/components/ui-extra/GlassCard";
import { api } from "@/lib/api";
import { heatmap, stores, departments } from "@/lib/mock-data";

export const Route = createFileRoute("/app/")({
  head: () => ({ meta: [{ title: "Dashboard · DemandSense AI" }] }),
  component: Dashboard,
});

const tooltipStyle = {
  contentStyle: { background: "oklch(0.22 0.04 262)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 12, fontSize: 12 },
  labelStyle: { color: "oklch(0.7 0.025 255)" },
};

function Dashboard() {
  const { data: kpis = [] } = useQuery({ queryKey: ["kpis"], queryFn: api.getKpis });
  const { data: demand = [] } = useQuery({ queryKey: ["demand"], queryFn: api.getDemandTrend });
  const { data: sales = [] } = useQuery({ queryKey: ["sales"], queryFn: api.getSalesTrend });
  const { data: acts = [] } = useQuery({ queryKey: ["acts"], queryFn: api.getActivities });
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: api.getProfile });
  const { data: dashboard } = useQuery({ queryKey: ["dashboard-summary"], queryFn: api.getDashboardSummary });

  const iconMap: Record<string, any> = { spark: Sparkles, alert: AlertTriangle, check: CheckCircle2, bolt: Zap, doc: FileText };
  const greetingName = profile?.user_name?.split(" ")[0] ?? "there";
  const summaryAccuracy = dashboard?.forecast_accuracy ?? dashboard?.accuracy ?? 97.2;
  const summaryInventoryHealth = dashboard?.inventory_health ?? 94;
  const summaryAlerts = dashboard?.alerts ?? dashboard?.stockout_alerts ?? 12;
  const bestModel = dashboard?.best_model ?? "Optimized Adaptive Gating";

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-accent">Command Center</div>
          <h1 className="font-display text-3xl font-bold mt-1">Good morning, {greetingName} 👋</h1>
          <p className="text-sm text-muted-foreground mt-1">Here's what your retail AI saw overnight.</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-medium px-4 py-2 hover:opacity-90 transition shadow-lg shadow-primary/20">
          <Bot size={14}/> Ask Copilot
        </button>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {kpis.map((k, i) => <StatCard key={k.label} {...k} index={i} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2" title="Demand & Forecast Trend" subtitle="Actual vs predicted demand with confidence interval">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={demand}>
                <defs>
                  <linearGradient id="g-up" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.35}/><stop offset="100%" stopColor="var(--brand)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="g-fc" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--brand-3)" stopOpacity={0.55}/><stop offset="100%" stopColor="var(--brand-3)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)" />
                <XAxis dataKey="day" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={36}/>
                <Tooltip {...tooltipStyle} />
                <Area type="monotone" dataKey="upper" stroke="none" fill="url(#g-up)" />
                <Area type="monotone" dataKey="actual" stroke="var(--brand-2)" strokeWidth={2} fill="none" />
                <Area type="monotone" dataKey="forecast" stroke="var(--brand-3)" strokeWidth={2} fill="url(#g-fc)" strokeDasharray="4 3" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard title="AI Executive Summary" subtitle="Today's business insights" actions={<span className="inline-flex items-center gap-1 text-[10px] rounded-full bg-accent/15 text-accent px-2 py-1"><Sparkles size={10}/>AI</span>}>
          <div className="space-y-3 text-sm">
            <p className="text-foreground/90 leading-relaxed">
              Forecast accuracy is <span className="text-success font-medium">{summaryAccuracy.toFixed(1)}%</span>, inventory health is <span className="text-success font-medium">{summaryInventoryHealth}%</span>, and <span className="text-success font-medium">{bestModel}</span> is currently leading the production stack.
            </p>
            <div className="space-y-2">
              {[
                { icon: CheckCircle2, color: "text-success", text: `${bestModel} remains the current production leader` },
                { icon: AlertTriangle, color: "text-warning", text: `${summaryAlerts} active alerts need attention` },
                { icon: Sparkles, color: "text-accent", text: "Q2 demand signals are tracking above the latest baseline" },
              ].map((it) => (
                <div key={it.text} className="flex items-start gap-2 text-xs">
                  <it.icon size={14} className={`${it.color} mt-0.5 shrink-0`} />
                  <span className="text-foreground/80">{it.text}</span>
                </div>
              ))}
            </div>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard title="Monthly Sales" subtitle="Sales vs target (₹ Cr)">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sales}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)" vertical={false}/>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={30}/>
                <Tooltip {...tooltipStyle} />
                <Bar dataKey="sales" fill="var(--brand)" radius={[6,6,0,0]} />
                <Bar dataKey="target" fill="oklch(1 0 0 / 0.08)" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard title="Prediction Trend" subtitle="Rolling forecast accuracy">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={demand.slice(0, 30).map((d, i) => ({ x: i, acc: 88 + Math.sin(i / 3) * 4 + (i % 3) * 0.6 }))}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)" vertical={false}/>
                <XAxis dataKey="x" tick={false} axisLine={false}/>
                <YAxis domain={[80, 100]} tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={28}/>
                <Tooltip {...tooltipStyle} />
                <Line dataKey="acc" stroke="var(--brand-3)" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard title="Forecast Timeline" subtitle="Upcoming model runs">
          <ul className="space-y-3 text-sm">
            {[
              { t: "10:00", l: "Hourly · All SKUs", s: "Queued" },
              { t: "12:30", l: "Daily · Apparel Dept", s: "Running" },
              { t: "18:00", l: "Weekly · Executive Report", s: "Scheduled" },
              { t: "23:00", l: "Nightly · Model retrain", s: "Scheduled" },
            ].map((r) => (
              <li key={r.t} className="flex items-center gap-3">
                <div className="font-mono text-xs text-muted-foreground w-12">{r.t}</div>
                <div className="flex-1 truncate">{r.l}</div>
                <span className={`text-[10px] rounded-full px-2 py-0.5 ${r.s === "Running" ? "bg-accent/15 text-accent" : "bg-white/5 text-muted-foreground"}`}>{r.s}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2" title="Inventory Heatmap" subtitle="Demand intensity · stores × departments">
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              <div className="grid" style={{ gridTemplateColumns: `140px repeat(${departments.length}, minmax(70px, 1fr))` }}>
                <div />
                {departments.map((d) => <div key={d} className="text-[10px] uppercase tracking-wider text-muted-foreground px-2 pb-2 text-center">{d}</div>)}
                {stores.map((s) => (
                  <>
                    <div key={s} className="text-xs text-muted-foreground py-2 pr-3 truncate">{s}</div>
                    {departments.map((d) => {
                      const cell = heatmap.find((h) => h.store === s && h.dept === d)!;
                      const a = cell.value / 100;
                      return (
                        <motion.div
                          key={s+d}
                          whileHover={{ scale: 1.06 }}
                          className="m-1 rounded-lg flex items-center justify-center text-[10px] font-medium text-foreground/90"
                          style={{ height: 36, background: `linear-gradient(135deg, oklch(0.68 0.18 265 / ${0.15 + a*0.5}), oklch(0.78 0.16 200 / ${0.15 + a*0.5}))` }}
                          title={`${s} · ${d}: ${cell.value}`}
                        >
                          {cell.value}
                        </motion.div>
                      );
                    })}
                  </>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>

        <GlassCard title="Recent Activities" subtitle="Live across your workspace">
          <ul className="space-y-3">
            {acts.map((a, i) => {
              const Icon = iconMap[a.icon] || Activity;
              return (
                <motion.li
                  key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className="flex items-start gap-3 text-sm"
                >
                  <div className="mt-0.5 h-7 w-7 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center shrink-0">
                    <Icon size={13} className="text-accent" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-foreground/90 leading-snug">{a.text}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{a.t}</p>
                  </div>
                </motion.li>
              );
            })}
          </ul>
        </GlassCard>
      </div>
    </div>
  );
}
