import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Bell, CheckCircle2, Info, Sparkles } from "lucide-react";
import { useState } from "react";
import { GlassCard } from "@/components/ui-extra/GlassCard";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/notifications")({
  head: () => ({ meta: [{ title: "Notifications · DemandSense AI" }] }),
  component: Notifications,
});

const iconMap = { alert: AlertTriangle, success: CheckCircle2, warning: AlertTriangle, info: Info };
const colorMap = { alert: "text-destructive", success: "text-success", warning: "text-warning", info: "text-accent" };

function Notifications() {
  const { data: list = [] } = useQuery({ queryKey: ["notif"], queryFn: api.getNotifications });
  const [reads, setReads] = useState<Set<number>>(new Set());
  const unread = list.filter((n) => n.unread && !reads.has(n.id)).length;

  return (
    <div className="space-y-6">
      <header className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="text-xs uppercase tracking-[0.18em] text-accent">Notification Center</div>
          <h1 className="font-display text-3xl font-bold mt-1 flex items-center gap-3">
            Notifications
            {unread > 0 && <span className="text-xs rounded-full bg-gradient-to-r from-primary to-accent text-primary-foreground px-2.5 py-1">{unread} unread</span>}
          </h1>
        </div>
        <button onClick={() => setReads(new Set(list.map((n) => n.id)))} className="text-xs rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 px-3 py-2 transition">Mark all as read</button>
      </header>

      <GlassCard padded={false}>
        <ul className="divide-y divide-white/5">
          {list.map((n) => {
            const Icon = iconMap[n.type as keyof typeof iconMap] || Bell;
            const color = colorMap[n.type as keyof typeof colorMap];
            const isUnread = n.unread && !reads.has(n.id);
            return (
              <li key={n.id} className={`flex items-start gap-3 p-4 hover:bg-white/[0.02] transition ${isUnread ? "bg-white/[0.02]" : ""}`}>
                <div className="h-9 w-9 rounded-xl bg-white/5 border border-white/8 flex items-center justify-center shrink-0">
                  <Icon size={16} className={color}/>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{n.title}</span>
                    {isUnread && <span className="h-1.5 w-1.5 rounded-full bg-accent"/>}
                    <span className="ml-auto text-[11px] text-muted-foreground">{n.time}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-0.5">{n.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </GlassCard>

      <GlassCard title={<span className="inline-flex items-center gap-2"><Sparkles size={14} className="text-accent"/>Notification Settings</span>} subtitle="Choose which alerts you want to receive">
        <div className="space-y-3 text-sm">
          {["Stock Alerts","Forecast Completed","Inventory Warning","AI Recommendation","Model Performance"].map((s, i) => (
            <label key={s} className="flex items-center justify-between gap-3">
              <span>{s}</span>
              <input type="checkbox" defaultChecked={i < 4} className="accent-primary scale-125"/>
            </label>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
