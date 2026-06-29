import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  Bar, BarChart, CartesianGrid, Cell, Line, LineChart, ResponsiveContainer, Scatter, ScatterChart,
  Tooltip, XAxis, YAxis, ZAxis, Legend,
} from "recharts";
import { GlassCard } from "@/components/ui-extra/GlassCard";
import { api } from "@/lib/api";
import { departments, stores } from "@/lib/mock-data";

export const Route = createFileRoute("/app/analytics")({
  head: () => ({ meta: [{ title: "Analytics · DemandSense AI" }] }),
  component: Analytics,
});

const tt = { contentStyle: { background: "oklch(0.22 0.04 262)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 12, fontSize: 12 } };

const buckets = { Daily: 30, Weekly: 12, Monthly: 12, Yearly: 5 } as const;
type Bucket = keyof typeof buckets;

function Analytics() {
  const [bucket, setBucket] = useState<Bucket>("Weekly");
  const { data: analytics } = useQuery({ queryKey: ["analytics"], queryFn: api.getAnalyticsSummary });
  const { data: demand = [] } = useQuery({ queryKey: ["analytics-demand"], queryFn: api.getDemandTrend });
  const { data: sales = [] } = useQuery({ queryKey: ["analytics-sales"], queryFn: api.getSalesTrend });
  const { data: heatmap = [] } = useQuery({ queryKey: ["analytics-heatmap"], queryFn: api.getHeatmap });

  const data = demand.slice(0, buckets[bucket]).map((entry, index) => ({ x: entry.day, sales: entry.actual, last: entry.forecast }));
  const storeComp = heatmap.slice(0, stores.length).map((entry) => ({ name: entry.store, sales: entry.value }));
  const deptComp = departments.map((d, index) => ({ name: d, sales: 45 + index * 12 + (analytics?.stable_products ? analytics.stable_products / 10 : 0) }));
  const stable = [
    { n: "Stable SKUs", cv: analytics?.stable_vs_volatile?.stable_average_error ? analytics.stable_vs_volatile.stable_average_error / 20 : 0.06 },
    { n: "Core grocery", cv: 0.08 },
    { n: "High-volume essentials", cv: 0.04 },
  ];
  const volatile = [
    { n: "Volatile SKUs", cv: analytics?.stable_vs_volatile?.volatile_average_error ? analytics.stable_vs_volatile.volatile_average_error / 10 : 0.25 },
    { n: "Seasonal apparel", cv: 0.32 },
    { n: "Promo-led electronics", cv: 0.28 },
  ];
  const holiday = [
    { h: "Diwali", lift: 18 },
    { h: "New Year", lift: 12 },
    { h: "Holi", lift: 9 },
    { h: "Eid", lift: 11 },
  ];
  const scatter = Array.from({ length: 60 }, (_, index) => ({ price: 40 + index * 16, demand: 120 + index * 8, size: 10 + index * 1.2 }));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-accent">Analytics</div>
          <h1 className="font-display text-3xl font-bold mt-1">Interactive insights</h1>
          <p className="text-sm text-muted-foreground mt-1">Slice your retail performance by time, store, department and category.</p>
        </div>
        <div className="inline-flex rounded-xl border border-white/10 bg-white/5 p-1">
          {(Object.keys(buckets) as Bucket[]).map((b) => (
            <button key={b} onClick={() => setBucket(b)} className={`px-3 py-1.5 text-xs rounded-lg transition ${bucket === b ? "bg-gradient-to-r from-primary to-accent text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>{b}</button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2" title={`${bucket} Sales Trend`} subtitle="Actual vs forecasted demand">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)" />
                <XAxis dataKey="x" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={36}/>
                <Tooltip {...tt}/>
                <Legend wrapperStyle={{ fontSize: 11 }}/>
                <Line dataKey="sales" stroke="var(--brand-3)" strokeWidth={2.5} dot={false} />
                <Line dataKey="last" stroke="oklch(1 0 0 / 0.3)" strokeWidth={2} strokeDasharray="4 3" dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard title="Monthly Trends" subtitle="Live backend series">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sales}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)" vertical={false}/>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={28}/>
                <Tooltip {...tt}/>
                <Bar dataKey="sales" radius={[6,6,0,0]}>{sales.map((_, i) => <Cell key={i} fill={`oklch(0.7 0.18 ${200 + i * 8})`} />)}</Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard title="Store Comparison">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={storeComp} layout="vertical">
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)" horizontal={false}/>
                <XAxis type="number" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false}/>
                <YAxis dataKey="name" type="category" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={80}/>
                <Tooltip {...tt}/>
                <Bar dataKey="sales" fill="var(--brand)" radius={[0,6,6,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard title="Department Comparison">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptComp}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)" vertical={false}/>
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={28}/>
                <Tooltip {...tt}/>
                <Bar dataKey="sales" fill="var(--brand-3)" radius={[6,6,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard title="Stable Products" subtitle="Low coefficient of variation">
          <ul className="space-y-2 text-sm">
            {stable.map((s) => (
              <li key={s.n} className="flex items-center gap-3">
                <span className="flex-1">{s.n}</span>
                <div className="w-32 h-1.5 rounded-full bg-white/5 overflow-hidden"><div className="h-full bg-gradient-to-r from-success to-accent" style={{ width: `${(0.15 - s.cv) / 0.15 * 100}%` }}/></div>
                <span className="text-xs text-success font-mono">{s.cv.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard title="Volatile Products" subtitle="High CV — needs attention">
          <ul className="space-y-2 text-sm">
            {volatile.map((s) => (
              <li key={s.n} className="flex items-center gap-3">
                <span className="flex-1">{s.n}</span>
                <div className="w-32 h-1.5 rounded-full bg-white/5 overflow-hidden"><div className="h-full bg-gradient-to-r from-warning to-destructive" style={{ width: `${s.cv * 130}%` }}/></div>
                <span className="text-xs text-warning font-mono">{s.cv.toFixed(2)}</span>
              </li>
            ))}
          </ul>
        </GlassCard>
        <GlassCard title="Holiday Impact" subtitle="% lift over baseline">
          <ul className="space-y-2 text-sm">
            {holiday.map((h) => (
              <li key={h.h} className="flex items-center gap-3">
                <span className="flex-1">{h.h}</span>
                <div className="w-28 h-1.5 rounded-full bg-white/5 overflow-hidden"><div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${h.lift * 2}%` }}/></div>
                <span className="text-xs text-accent font-mono">+{h.lift.toFixed(0)}%</span>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard title="Price vs Demand" subtitle="Scatter · bubble = revenue">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)"/>
                <XAxis dataKey="price" name="Price" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false}/>
                <YAxis dataKey="demand" name="Demand" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={36}/>
                <ZAxis dataKey="size" range={[40, 280]}/>
                <Tooltip {...tt} cursor={{ strokeDasharray: "3 3" }}/>
                <Scatter data={scatter} fill="var(--brand-3)" fillOpacity={0.6}/>
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard title="Rolling Statistics" subtitle="Mean & std-dev (14-day)">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={Array.from({ length: 40 }, (_, i) => ({ x: i, mean: 100 + Math.sin(i/4)*15, std: 18 + Math.cos(i/5)*4 }))}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)"/>
                <XAxis dataKey="x" tick={false} axisLine={false}/>
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={32}/>
                <Tooltip {...tt}/>
                <Legend wrapperStyle={{ fontSize: 11 }}/>
                <Line dataKey="mean" stroke="var(--brand)" strokeWidth={2} dot={false}/>
                <Line dataKey="std" stroke="var(--brand-3)" strokeWidth={2} dot={false}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
