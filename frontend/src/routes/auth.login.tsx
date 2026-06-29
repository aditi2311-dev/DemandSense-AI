import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Eye, EyeOff, LogIn } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";

export const Route = createFileRoute("/auth/login")({
  component: Login,
});

function GoogleIcon() { return (<svg width="16" height="16" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.9 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C33.9 6.5 29.2 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C33.9 6.5 29.2 4.5 24 4.5 16.3 4.5 9.7 8.9 6.3 14.7z"/><path fill="#4CAF50" d="M24 43.5c5.2 0 9.8-1.9 13.4-5l-6.2-5.1C29 35.3 26.6 36 24 36c-5.3 0-9.7-3.1-11.3-7.5l-6.5 5C9.5 39 16.2 43.5 24 43.5z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.1-4.1 5.4l6.2 5.1C40.5 36 44 30.5 44 24c0-1.2-.1-2.4-.4-3.5z"/></svg>); }
function MsIcon() { return (<svg width="14" height="14" viewBox="0 0 23 23"><rect width="10" height="10" fill="#F25022"/><rect x="11" width="10" height="10" fill="#7FBA00"/><rect y="11" width="10" height="10" fill="#00A4EF"/><rect x="11" y="11" width="10" height="10" fill="#FFB900"/></svg>); }

function Login() {
  const nav = useNavigate();
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: api.getProfile });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    toast.success(`Welcome back, ${profile?.user_name?.split(" ")[0] ?? "there"}`);
    nav({ to: "/app" });
  }

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Welcome back</h1>
      <p className="text-sm text-muted-foreground mt-1">Sign in to your DemandSense workspace.</p>

      <div className="mt-6 grid grid-cols-2 gap-2">
        <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition py-2.5 text-sm"><GoogleIcon/> Google</button>
        <button className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 transition py-2.5 text-sm"><MsIcon/> Microsoft</button>
      </div>

      <div className="my-5 flex items-center gap-3 text-[10px] text-muted-foreground uppercase tracking-widest">
        <div className="h-px flex-1 bg-white/10" /> or continue with email <div className="h-px flex-1 bg-white/10" />
      </div>

      <form onSubmit={onSubmit} className="space-y-3">
        <label className="block">
          <span className="text-xs text-muted-foreground">Email</span>
          <input type="email" required defaultValue={profile?.email ?? ""} className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
        </label>
        <label className="block">
          <span className="text-xs text-muted-foreground">Password</span>
          <div className="relative mt-1">
            <input type={show ? "text" : "password"} required defaultValue="••••••••" className="w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted-foreground">{show ? <EyeOff size={14}/> : <Eye size={14}/>}</button>
          </div>
        </label>
        <div className="flex items-center justify-between text-xs">
          <label className="inline-flex items-center gap-2 text-muted-foreground"><input type="checkbox" className="accent-primary" /> Remember me</label>
          <Link to="/auth/forgot" className="text-accent hover:underline">Forgot password?</Link>
        </div>
        <button disabled={busy} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-medium py-2.5 hover:opacity-90 transition disabled:opacity-50">
          <LogIn size={14}/> {busy ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-muted-foreground">
        New here? <Link to="/auth/signup" className="text-accent hover:underline">Create an account</Link>
      </p>
    </div>
  );
}
