import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/auth/forgot")({
  component: Forgot,
});

function Forgot() {
  const [sent, setSent] = useState(false);
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    await new Promise((r) => setTimeout(r, 500));
    setSent(true);
    toast.success("Reset link sent");
  }
  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Reset your password</h1>
      <p className="text-sm text-muted-foreground mt-1">We'll email you a secure link.</p>
      {sent ? (
        <div className="mt-6 rounded-xl border border-success/20 bg-success/10 p-4 text-sm text-success">
          Check your inbox for the reset link.
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-6 space-y-3">
          <label className="block">
            <span className="text-xs text-muted-foreground">Email</span>
            <input type="email" required className="mt-1 w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40" />
          </label>
          <button className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-medium py-2.5 hover:opacity-90 transition">
            <Mail size={14}/> Send reset link
          </button>
        </form>
      )}
      <p className="mt-5 text-center text-xs text-muted-foreground">
        <Link to="/auth/login" className="text-accent hover:underline">Back to sign in</Link>
      </p>
    </div>
  );
}
