import { createFileRoute } from "@tanstack/react-router";
import { Download, FileText, Printer } from "lucide-react";
import { toast } from "sonner";
import { GlassCard } from "@/components/ui-extra/GlassCard";

export const Route = createFileRoute("/app/reports")({
  head: () => ({ meta: [{ title: "Reports · DemandSense AI" }] }),
  component: Reports,
});

const reports = [
  { id: "forecast", title: "Forecast Report", desc: "SKU-level forecasts with confidence intervals and key drivers." },
  { id: "inventory", title: "Inventory Report", desc: "Stock health, restock priorities, overstock analysis." },
  { id: "business", title: "Business Report", desc: "Revenue, margins, category performance and growth." },
  { id: "executive", title: "Executive Report", desc: "One-page AI-generated weekly summary for leadership." },
];

function Reports() {
  return (
    <div className="space-y-6">
      <header>
        <div className="text-xs uppercase tracking-[0.18em] text-accent">Reports</div>
        <h1 className="font-display text-3xl font-bold mt-1">Generate Reports</h1>
        <p className="text-sm text-muted-foreground mt-1">Branded, ready-to-share reports drafted by the AI Copilot.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reports.map((r) => (
          <GlassCard key={r.id}
            title={<span className="inline-flex items-center gap-2"><FileText size={16} className="text-accent"/>{r.title}</span>}
            subtitle={r.desc}
          >
            <div className="mt-2 flex flex-wrap gap-2">
              <button onClick={() => toast.success(`${r.title} generated`)} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-medium px-3.5 py-2 hover:opacity-90 transition">
                Generate
              </button>
              <button onClick={() => toast.success("Exported as CSV")} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm px-3 py-2 transition"><Download size={14}/> CSV</button>
              <button onClick={() => toast.success("Exported as PDF")} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm px-3 py-2 transition"><Download size={14}/> PDF</button>
              <button onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-sm px-3 py-2 transition"><Printer size={14}/> Print</button>
            </div>
          </GlassCard>
        ))}
      </div>

      <GlassCard title="Sample · Executive Weekly" subtitle="AI-drafted">
        <div className="prose prose-invert max-w-none text-sm">
          <p className="text-foreground/90 leading-relaxed">
            <strong>Week 26 summary.</strong> Aggregate revenue reached <strong className="text-success">₹1.24 Cr (+12.4%)</strong> with forecast accuracy
            sustained at <strong>94.7%</strong>. Inventory health holds at <strong>86.2%</strong>, with 3 SKUs flagged for stockout
            risk in the next 48 hours. Adaptive Gating remains in production, with MAE improvements of 4.2% over the
            prior week. Recommend pre-loading snack and beverage SKUs ahead of Diwali (+28%).
          </p>
        </div>
      </GlassCard>
    </div>
  );
}
