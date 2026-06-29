import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { UserPlus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/signup")({
  component: Signup,
});

function Signup() {
  const nav = useNavigate();
  const [busy, setBusy] = useState(false);
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    toast.success("Workspace created");
    nav({ to: "/app" });
  }
  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Create your workspace</h1>
      <p className="text-sm text-muted-foreground mt-1">14-day trial of DemandSense Enterprise. No card required.</p>
      <form onSubmit={onSubmit} className="space-y-3 mt-6">
        <div className="grid grid-cols-2 gap-2">
          <label className="block"><span className="text-xs text-muted-foreground">First name</span><input required className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" /></label>
          <label className="block"><span className="text-xs text-muted-foreground">Last name</span><input required className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" /></label>
        </div>
        <label className="block"><span className="text-xs text-muted-foreground">Work email</span><input type="email" required className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" /></label>
        <label className="block"><span className="text-xs text-muted-foreground">Company</span><input required className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" /></label>
        <label className="block"><span className="text-xs text-muted-foreground">Password</span><input type="password" required className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" /></label>
        <button disabled={busy} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-medium py-2.5 hover:opacity-90 transition disabled:opacity-50">
          <UserPlus size={14}/> {busy ? "Creating…" : "Create workspace"}
        </button>
      </form>
      <p className="mt-5 text-center text-xs text-muted-foreground">
        Already have an account? <Link to="/auth/login" className="text-accent hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
