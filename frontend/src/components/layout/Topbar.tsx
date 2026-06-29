import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Bell, Command, Search, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui-extra/Logo";
import { api } from "@/lib/api";

export function Topbar({ onOpenAssistant }: { onOpenAssistant: () => void }) {
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: api.getProfile });
  const initials = (profile?.user_name ?? "User").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const displayName = profile?.user_name ?? "User";
  const role = profile?.role ?? "Admin";

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-white/5 bg-background/70 backdrop-blur-xl">
      <div className="h-full flex items-center gap-3 px-4 md:px-6">
        <div className="md:hidden"><Logo withText={false} /></div>

        <div className="hidden md:flex items-center gap-2 flex-1 max-w-xl">
          <div className="relative w-full">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search SKUs, stores, forecasts, reports…"
              className="w-full rounded-xl bg-white/5 border border-white/8 px-9 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-transparent"
            />
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] text-muted-foreground">
              <Command size={10} /> K
            </kbd>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={onOpenAssistant}
            className="hidden sm:inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium bg-gradient-to-r from-primary/80 to-accent/80 text-primary-foreground hover:opacity-90 transition shadow-lg shadow-primary/20"
          >
            <Sparkles size={14} /> AI Copilot
          </button>
          <Link
            to="/app/notifications"
            className="relative rounded-lg p-2 hover:bg-white/5 text-muted-foreground hover:text-foreground transition"
            aria-label="Notifications"
          >
            <Bell size={18} />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-accent animate-pulse-glow" />
          </Link>
          <Link to="/app/profile" className="flex items-center gap-2 rounded-xl pl-1 pr-2.5 py-1 hover:bg-white/5 transition">
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold text-primary-foreground">{initials}</div>
            <div className="hidden sm:block text-left leading-none">
              <div className="text-xs font-medium text-foreground">{displayName}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5">{role}</div>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
}
