import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Camera, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GlassCard } from "@/components/ui-extra/GlassCard";
import { api } from "@/lib/api";

export const Route = createFileRoute("/app/profile")({
  head: () => ({ meta: [{ title: "Profile · DemandSense AI" }] }),
  component: Profile,
});

const input = "w-full rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40";

function Profile() {
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: api.getProfile });
  const [form, setForm] = useState({
    name: "", email: "", phone: "", company: "", role: "", password: "",
  });

  const displayName = profile?.user_name ?? form.name;
  const initials = displayName.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  const handleChange = (key: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const mergedForm = {
    name: profile?.user_name ?? form.name,
    email: profile?.email ?? form.email,
    phone: form.phone,
    company: profile?.organization ?? form.company,
    role: profile?.role ?? form.role,
    password: form.password,
  };

  useEffect(() => {
    if (!profile || form.name) return;
    setForm({
      name: profile.user_name ?? "",
      email: profile.email ?? "",
      phone: "",
      company: profile.organization ?? "",
      role: profile.role ?? "",
      password: "",
    });
  }, [profile, form.name]);

  function save(e: React.FormEvent) {
    e.preventDefault();
    toast.success("Profile updated successfully");
  }

  return (
    <div className="space-y-6">
      <header>
        <div className="text-xs uppercase tracking-[0.18em] text-accent">Account</div>
        <h1 className="font-display text-3xl font-bold mt-1">Profile</h1>
        <p className="text-sm text-muted-foreground mt-1">Manage your personal information and credentials.</p>
      </header>

      <form onSubmit={save} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-1" title="Profile Photo">
          <div className="flex flex-col items-center text-center">
            <div className="relative">
              <div className="h-28 w-28 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-3xl font-bold text-primary-foreground shadow-xl shadow-primary/30">
                {initials}
              </div>
              <button type="button" className="absolute -bottom-2 -right-2 h-9 w-9 rounded-xl bg-card border border-white/10 flex items-center justify-center hover:bg-white/10 transition">
                <Camera size={14}/>
              </button>
            </div>
            <div className="mt-4 font-display font-semibold">{displayName}</div>
            <div className="text-xs text-muted-foreground">{mergedForm.role}</div>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2" title="Personal Information">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {([
              ["Name","name"],["Email","email"],["Phone","phone"],["Company","company"],["Role","role"],["New Password","password"],
            ] as const).map(([l, k]) => (
              <label key={k} className="block">
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">{l}</span>
                <input
                  type={k === "password" ? "password" : "text"}
                  value={mergedForm[k]}
                  onChange={(e) => handleChange(k, e.target.value)}
                  className={`${input} mt-1`}
                />
              </label>
            ))}
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <button type="button" className="rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm px-4 py-2 transition">Cancel</button>
            <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-medium px-4 py-2 hover:opacity-90 transition shadow-lg shadow-primary/20">
              <Save size={14}/> Save changes
            </button>
          </div>
        </GlassCard>
      </form>
    </div>
  );
}
