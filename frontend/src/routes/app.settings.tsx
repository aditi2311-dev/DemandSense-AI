import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Monitor, Moon, RotateCcw, Save, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GlassCard } from "@/components/ui-extra/GlassCard";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/settings")({
  head: () => ({ meta: [{ title: "Settings · DemandSense AI" }] }),
  component: Settings,
});

const DEFAULTS = {
  theme: "Dark" as "Light" | "Dark" | "System",
  language: "English",
  timezone: "America/Los_Angeles",
  currency: "USD",
  horizon: 28 as 7 | 14 | 28 | 30 | 90,
  notifications: { stock: true, forecast: true, inventory: true, ai: false },
};

function Settings() {
  const { data: settings } = useQuery({ queryKey: ["settings"], queryFn: api.getSettings });
  const [s, setS] = useState(DEFAULTS);

  useEffect(() => {
    if (!settings) return;
    setS((current) => ({
      ...current,
      timezone: settings.timezone ?? current.timezone,
      currency: settings.currency ?? current.currency,
      language: settings.locale?.startsWith("en") ? "English" : current.language,
    }));
  }, [settings]);

  return (
    <div className="space-y-6">
      <header>
        <div className="text-xs uppercase tracking-[0.18em] text-accent">Workspace</div>
        <h1 className="font-display text-3xl font-bold mt-1">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Personalize DemandSense to match your workflow.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <GlassCard title="Appearance" subtitle="Theme preference">
          <div className="grid grid-cols-3 gap-2">
            {([
              { v: "Light", i: Sun },
              { v: "Dark", i: Moon },
              { v: "System", i: Monitor },
            ] as const).map(({ v, i: Icon }) => (
              <button key={v} onClick={() => setS({ ...s, theme: v })}
                className={`rounded-xl border px-3 py-3 text-sm inline-flex flex-col items-center gap-1.5 transition ${s.theme === v ? "border-accent bg-accent/10 text-foreground" : "border-white/10 bg-white/5 text-muted-foreground hover:text-foreground"}`}>
                <Icon size={16}/>{v}
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard title="Localization" subtitle="Language, timezone, currency">
          <div className="grid grid-cols-2 gap-3">
            <label className="block col-span-2"><span className="text-[10px] uppercase tracking-wider text-muted-foreground">Language</span>
              <select value={s.language} onChange={(e) => setS({...s, language: e.target.value})} className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm">
                <option>English</option><option>हिन्दी (Hindi)</option>
              </select>
            </label>
            <label className="block"><span className="text-[10px] uppercase tracking-wider text-muted-foreground">Timezone</span>
              <select value={s.timezone} onChange={(e) => setS({...s, timezone: e.target.value})} className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm">
                <option>America/Los_Angeles</option><option>UTC</option><option>Asia/Kolkata (IST)</option>
              </select>
            </label>
            <label className="block"><span className="text-[10px] uppercase tracking-wider text-muted-foreground">Currency</span>
              <select value={s.currency} onChange={(e) => setS({...s, currency: e.target.value})} className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm">
                <option>USD</option><option>INR</option><option>EUR</option>
              </select>
            </label>
          </div>
        </GlassCard>

        <GlassCard title="Forecast Horizon" subtitle="Default prediction horizon">
          <div className="grid grid-cols-5 gap-2">
            {[7, 14, 28, 30, 90].map((h) => (
              <button key={h} onClick={() => setS({ ...s, horizon: h as any })}
                className={`rounded-xl border px-3 py-3 text-sm font-medium transition ${s.horizon === h ? "border-accent bg-gradient-to-br from-primary/20 to-accent/20 text-foreground" : "border-white/10 bg-white/5 text-muted-foreground hover:text-foreground"}`}>
                {h}d
              </button>
            ))}
          </div>
        </GlassCard>

        <GlassCard title="Notifications" subtitle="What to be alerted about">
          {Object.entries({ stock: "Stock Alerts", forecast: "Forecast Completed", inventory: "Inventory Warning", ai: "AI Recommendation" }).map(([k, l]) => (
            <label key={k} className="flex items-center justify-between py-2.5 text-sm">
              <span>{l}</span>
              <input type="checkbox" checked={(s.notifications as any)[k]} onChange={(e) => setS({...s, notifications: { ...s.notifications, [k]: e.target.checked }})} className="accent-primary scale-125"/>
            </label>
          ))}
        </GlassCard>
      </div>

      <div className="flex justify-end gap-2">
        <button onClick={() => { setS(DEFAULTS); toast("Reset to defaults"); }} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm px-4 py-2 transition"><RotateCcw size={14}/> Reset</button>
        <button onClick={() => toast.success("Settings saved")} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-medium px-4 py-2 hover:opacity-90 transition shadow-lg shadow-primary/20"><Save size={14}/> Save</button>
      </div>
    </div>
  );
}
