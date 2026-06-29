import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { GlassCard } from "@/components/ui-extra/GlassCard";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/inventory")({
  head: () => ({ meta: [{ title: "Inventory · DemandSense AI" }] }),
  component: Inventory,
});

const statusCls: Record<string, string> = {
  "Healthy":   "bg-success/15 text-success",
  "Low Stock": "bg-warning/15 text-warning",
  "Overstock": "bg-accent/15 text-accent",
  "Critical":  "bg-destructive/20 text-[oklch(0.85_0.18_25)]",
};

function Gauge({ value, label }: { value: number; label: string }) {
  const a = Math.min(100, Math.max(0, value));
  return (
    <div className="text-center">
      <div className="relative h-28 w-28 mx-auto">
        <svg viewBox="0 0 100 100" className="-rotate-90">
          <circle cx="50" cy="50" r="42" stroke="oklch(1 0 0 / 0.08)" strokeWidth="10" fill="none"/>
          <circle cx="50" cy="50" r="42" stroke="url(#gauge)" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray={`${a * 2.64} 999`} />
          <defs><linearGradient id="gauge" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="oklch(0.78 0.16 200)"/><stop offset="100%" stopColor="oklch(0.74 0.18 155)"/></linearGradient></defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="font-display text-2xl font-bold">{a.toFixed(0)}%</div>
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</div>
        </div>
      </div>
    </div>
  );
}

function Inventory() {
  const { data: rows = [] } = useQuery({ queryKey: ["inv"], queryFn: api.getInventory });
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState<{ key: "stock" | "value"; dir: 1 | -1 }>({ key: "stock", dir: -1 });

  const filtered = useMemo(() => {
    let r = rows.filter((x) => (status === "All" || x.status === status) && (x.name.toLowerCase().includes(q.toLowerCase()) || x.sku.toLowerCase().includes(q.toLowerCase())));
    r = [...r].sort((a, b) => (a[sort.key] - b[sort.key]) * sort.dir);
    return r;
  }, [rows, q, status, sort]);

  const counts = {
    Healthy: rows.filter((r) => r.status === "Healthy").length,
    "Low Stock": rows.filter((r) => r.status === "Low Stock").length,
    Overstock: rows.filter((r) => r.status === "Overstock").length,
    Critical: rows.filter((r) => r.status === "Critical").length,
  };
  const health = (counts.Healthy / (rows.length || 1)) * 100;

  return (
    <div className="space-y-6">
      <header>
        <div className="text-xs uppercase tracking-[0.18em] text-accent">Inventory Intelligence</div>
        <h1 className="font-display text-3xl font-bold mt-1">Inventory</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time stock health across stores and departments.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <GlassCard><Gauge value={health} label="Inventory Health"/></GlassCard>
        <GlassCard title="Status Distribution">
          <div className="space-y-2">
            {Object.entries(counts).map(([k, v]) => (
              <div key={k} className="flex items-center gap-3">
                <span className={`text-[10px] rounded-full px-2 py-0.5 ${statusCls[k]}`}>{k}</span>
                <div className="flex-1 h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${(v / rows.length) * 100}%` }}/>
                </div>
                <span className="text-xs font-mono w-8 text-right">{v}</span>
              </div>
            ))}
          </div>
        </GlassCard>
        <GlassCard title="Restock Suggestions" subtitle="AI-prioritized">
          <ul className="space-y-2 text-sm">
            {rows.filter((r) => r.status === "Critical" || r.status === "Low Stock").slice(0, 4).map((r) => (
              <li key={r.sku} className="flex items-center justify-between gap-2">
                <span className="truncate">{r.name}</span>
                <button className="text-[11px] rounded-md bg-gradient-to-r from-primary to-accent text-primary-foreground px-2 py-1 hover:opacity-90 transition">Reorder</button>
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>

      <GlassCard>
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search SKU or product…" className="w-full rounded-xl bg-white/5 border border-white/10 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40"/>
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm focus:outline-none">
            {["All","Healthy","Low Stock","Overstock","Critical"].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-wider text-muted-foreground">
                <th className="text-left py-2">SKU</th><th className="text-left">Product</th><th className="text-left">Store</th><th className="text-left">Dept</th>
                <th className="text-right cursor-pointer" onClick={() => setSort({ key: "stock", dir: sort.dir * -1 as 1 | -1 })}>
                  <span className="inline-flex items-center gap-1">Stock {sort.key === "stock" && (sort.dir === 1 ? <ArrowUp size={10}/> : <ArrowDown size={10}/>)}</span>
                </th>
                <th className="text-right cursor-pointer" onClick={() => setSort({ key: "value", dir: sort.dir * -1 as 1 | -1 })}>
                  <span className="inline-flex items-center gap-1">Value {sort.key === "value" && (sort.dir === 1 ? <ArrowUp size={10}/> : <ArrowDown size={10}/>)}</span>
                </th>
                <th className="text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.sku} className="border-t border-white/5 hover:bg-white/[0.03] transition">
                  <td className="py-3 font-mono text-xs">{r.sku}</td>
                  <td className="font-medium">{r.name}</td>
                  <td className="text-muted-foreground">{r.store}</td>
                  <td className="text-muted-foreground">{r.dept}</td>
                  <td className="text-right font-mono">{r.stock}</td>
                  <td className="text-right font-mono">₹{Intl.NumberFormat("en-IN", { notation: "compact" }).format(r.value)}</td>
                  <td className="text-right"><span className={`text-[10px] rounded-full px-2 py-1 ${statusCls[r.status]}`}>{r.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  );
}
