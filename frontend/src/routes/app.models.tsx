import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Award } from "lucide-react";
import {
  Bar, BarChart, CartesianGrid, PolarAngleAxis, PolarGrid, Radar, RadarChart, PolarRadiusAxis,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { GlassCard } from "@/components/ui-extra/GlassCard";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/models")({
  head: () => ({ meta: [{ title: "Model Comparison · DemandSense AI" }] }),
  component: Models,
});

const tt = { contentStyle: { background: "oklch(0.22 0.04 262)", border: "1px solid oklch(1 0 0 / 0.1)", borderRadius: 12, fontSize: 12 } };

function Models() {
  const { data: models = [] } = useQuery({ queryKey: ["models"], queryFn: api.getModels });
  const { data: comparison } = useQuery({ queryKey: ["comparison"], queryFn: api.getComparison });
  const bestModel = comparison?.best_model ?? models.find((m) => m.best)?.name ?? "Optimized Adaptive Gating";
  const bestSummary = comparison?.highlight ?? `${bestModel} is currently the best-performing production model.`;
  const radar = ["MAE", "RMSE", "RMSSE", "Inference", "Memory"].map((k) => {
    const obj: any = { metric: k };
    models.forEach((m) => {
      const map: Record<string, number> = { MAE: m.mae, RMSE: m.rmse, RMSSE: m.rmsse * 30, Inference: 50 - m.infer, Memory: (2000 - m.mem) / 20 };
      obj[m.name] = map[k];
    });
    return obj;
  });

  return (
    <div className="space-y-6">
      <header>
        <div className="text-xs uppercase tracking-[0.18em] text-accent">Model Lab</div>
        <h1 className="font-display text-3xl font-bold mt-1">Model Comparison</h1>
        <p className="text-sm text-muted-foreground mt-1">Benchmark our production models side-by-side.</p>
      </header>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="ring-grad glass-strong rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute -inset-20 bg-gradient-to-br from-primary/15 via-accent/15 to-success/10 blur-3xl"/>
        <div className="relative flex flex-wrap items-center gap-4 justify-between">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-xl shadow-primary/30">
              <Award size={26} className="text-primary-foreground"/>
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-widest text-accent">Best Performing</div>
              <h2 className="font-display text-2xl font-bold">{bestModel}</h2>
              <p className="text-sm text-muted-foreground">{bestSummary}</p>
            </div>
          </div>
          <div className="flex gap-2 text-xs">
            <span className="rounded-full px-2.5 py-1 bg-success/15 text-success">Production</span>
            <span className="rounded-full px-2.5 py-1 bg-accent/15 text-accent">Live</span>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard title="Accuracy Comparison" subtitle="Lower is better">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={models}>
                <CartesianGrid stroke="oklch(1 0 0 / 0.05)" vertical={false}/>
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} interval={0} angle={-12} textAnchor="end" height={60}/>
                <YAxis tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }} axisLine={false} tickLine={false} width={32}/>
                <Tooltip {...tt}/>
                <Bar dataKey="mae" fill="var(--brand)" radius={[6,6,0,0]}/>
                <Bar dataKey="rmse" fill="var(--brand-3)" radius={[6,6,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <GlassCard title="Multi-metric Radar" subtitle="Higher area = better overall">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radar}>
                <PolarGrid stroke="oklch(1 0 0 / 0.1)"/>
                <PolarAngleAxis dataKey="metric" tick={{ fontSize: 10, fill: "oklch(0.7 0.025 255)" }}/>
                <PolarRadiusAxis tick={false} axisLine={false}/>
                {models.map((m, i) => (
                  <Radar key={m.name} dataKey={m.name} stroke={`var(--chart-${i+1})`} fill={`var(--chart-${i+1})`} fillOpacity={0.18}/>
                ))}
                <Tooltip {...tt}/>
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      </div>

      <GlassCard title="Detailed Benchmark" subtitle="MAE · RMSE · RMSSE · Inference · Training · Memory">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left py-3">Model</th>
                <th className="text-right">MAE</th><th className="text-right">RMSE</th><th className="text-right">RMSSE</th>
                <th className="text-right">Inference (ms)</th><th className="text-right">Training (s)</th><th className="text-right">Memory (MB)</th>
                <th className="text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {models.map((m) => (
                <tr key={m.name} className={`border-t border-white/5 ${m.best ? "bg-gradient-to-r from-primary/10 to-transparent" : ""}`}>
                  <td className="py-3 font-medium">{m.name} {m.best && <span className="ml-2 text-[10px] rounded-full bg-success/15 text-success px-2 py-0.5">BEST</span>}</td>
                  <td className="text-right font-mono">{m.mae.toFixed(1)}</td>
                  <td className="text-right font-mono">{m.rmse.toFixed(1)}</td>
                  <td className="text-right font-mono">{m.rmsse.toFixed(2)}</td>
                  <td className="text-right font-mono">{m.infer}</td>
                  <td className="text-right font-mono">{m.train}</td>
                  <td className="text-right font-mono">{m.mem}</td>
                  <td className="text-right"><span className="text-[10px] rounded-full bg-white/5 px-2 py-1 text-muted-foreground">{m.best ? "Best" : "Production"}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
