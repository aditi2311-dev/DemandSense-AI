import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  LayoutDashboard, LineChart, BarChart3, Brain, Lightbulb, Boxes,
  FileText, Bell, User, Settings, FlaskConical, Sparkles, ChevronLeft,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/ui-extra/Logo";
import { cn } from "@/lib/utils";

const groups: { label: string; items: { to: string; icon: any; label: string; badge?: string }[] }[] = [
  {
    label: "Intelligence",
    items: [
      { to: "/app", icon: LayoutDashboard, label: "Dashboard" },
      { to: "/app/forecast", icon: LineChart, label: "Forecast" },
      { to: "/app/analytics", icon: BarChart3, label: "Analytics" },
      { to: "/app/simulator", icon: FlaskConical, label: "Scenario Simulator", badge: "AI" },
    ],
  },
  {
    label: "AI Models",
    items: [
      { to: "/app/models", icon: Brain, label: "Model Comparison" },
      { to: "/app/explainable", icon: Lightbulb, label: "Explainable AI" },
    ],
  },
  {
    label: "Operations",
    items: [
      { to: "/app/inventory", icon: Boxes, label: "Inventory" },
      { to: "/app/reports", icon: FileText, label: "Reports" },
      { to: "/app/notifications", icon: Bell, label: "Notifications" },
    ],
  },
  {
    label: "Account",
    items: [
      { to: "/app/profile", icon: User, label: "Profile" },
      { to: "/app/settings", icon: Settings, label: "Settings" },
    ],
  },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside
      className={cn(
        "hidden md:flex shrink-0 flex-col border-r border-white/5 bg-sidebar/60 backdrop-blur-xl transition-[width] duration-300",
        collapsed ? "w-[76px]" : "w-[260px]",
      )}
    >
      <div className="flex items-center justify-between px-4 h-16 border-b border-white/5">
        {collapsed ? <Logo withText={false} /> : <Logo />}
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="rounded-md p-1.5 hover:bg-white/5 text-muted-foreground hover:text-foreground transition"
          aria-label="Collapse sidebar"
        >
          <ChevronLeft size={16} className={cn("transition-transform", collapsed && "rotate-180")} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto scrollbar-none py-4 px-3 space-y-6">
        {groups.map((g) => (
          <div key={g.label}>
            {!collapsed && (
              <div className="px-3 mb-2 text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">{g.label}</div>
            )}
            <ul className="space-y-1">
              {g.items.map((item) => {
                const active = item.to === "/app" ? pathname === "/app" : pathname.startsWith(item.to);
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className={cn(
                        "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors",
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground hover:bg-white/5",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="sidebar-active"
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary/25 via-accent/15 to-transparent border border-white/10"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <Icon size={18} className="relative shrink-0" />
                      {!collapsed && (
                        <>
                          <span className="relative truncate">{item.label}</span>
                          {item.badge && (
                            <span className="relative ml-auto inline-flex items-center rounded-full bg-accent/20 text-accent px-2 py-0.5 text-[10px] font-medium">
                              {item.badge}
                            </span>
                          )}
                        </>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div className="m-3 rounded-2xl ring-grad glass-strong p-4 relative overflow-hidden">
          <div className="absolute -inset-10 bg-gradient-to-br from-primary/20 via-accent/15 to-transparent blur-2xl pointer-events-none" />
          <div className="relative flex items-center gap-2 text-xs font-medium">
            <Sparkles size={14} className="text-accent" /> AI Copilot Pro
          </div>
          <p className="relative mt-1.5 text-xs text-muted-foreground">Streaming insights, scenario simulation, executive reports.</p>
          <button className="relative mt-3 w-full rounded-lg bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-medium py-2 hover:opacity-90 transition">
            Upgrade plan
          </button>
        </div>
      )}
    </aside>
  );
}
