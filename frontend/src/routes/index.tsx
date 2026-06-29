import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight, Brain, ChartArea, ShieldCheck, Sparkles, Zap, Database, Workflow,
  Star, Github, Twitter, Linkedin, PlayCircle, CheckCircle2,
} from "lucide-react";
import { Area, AreaChart, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Logo } from "@/components/ui-extra/Logo";
import { AuroraBackground, Particles } from "@/components/fx/Background";
import { demandTrend, salesTrend } from "@/lib/mock-data";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "DemandSense AI — Retail Intelligence for the Future" },
      { name: "description", content: "AI-powered retail demand forecasting platform. Predict demand, optimize inventory, and unlock executive insights — built on adaptive gating models." },
      { property: "og:title", content: "DemandSense AI — Retail Intelligence for the Future" },
      { property: "og:description", content: "Enterprise-grade AI for retail demand forecasting and inventory intelligence." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="relative min-h-screen text-foreground">
      <AuroraBackground />

      {/* Nav */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-background/60 border-b border-white/5">
        <div className="mx-auto max-w-7xl flex items-center justify-between px-4 md:px-6 h-16">
          <Logo />
          <nav className="hidden md:flex items-center gap-7 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition">Features</a>
            <a href="#stats" className="hover:text-foreground transition">Platform</a>
            <a href="#testimonials" className="hover:text-foreground transition">Customers</a>
            <a href="#faq" className="hover:text-foreground transition">FAQ</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/auth/login" className="text-sm text-muted-foreground hover:text-foreground px-3 py-2">Sign in</Link>
            <Link to="/app" className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-medium px-3.5 py-2 hover:opacity-90 transition shadow-lg shadow-primary/20">
              Launch app <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <Particles />
        <div className="mx-auto max-w-7xl px-4 md:px-6 pt-16 md:pt-24 pb-20">
          <motion.div
            initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="flex flex-col items-center text-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground">
              <Sparkles size={12} className="text-accent" /> New · Adaptive Gating v2 — 37% lower MAE
            </div>
            <h1 className="mt-6 font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight leading-[1.05] max-w-5xl">
              <span className="text-gradient">AI Retail Intelligence</span>
              <br /> for the Future
            </h1>
            <p className="mt-6 max-w-2xl text-base md:text-lg text-muted-foreground">
              DemandSense forecasts demand, balances inventory, and explains every decision in plain
              English — across thousands of SKUs, hundreds of stores, in real time.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link to="/app" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-semibold px-5 py-3 hover:opacity-90 transition shadow-xl shadow-primary/30">
                Get started <ArrowRight size={16} />
              </Link>
              <a href="#demo" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 text-foreground text-sm font-medium px-5 py-3 hover:bg-white/10 transition">
                <PlayCircle size={16} /> Live demo
              </a>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs text-muted-foreground">
              {["SOC 2 ready","99.99% uptime SLA","Made in India","On-prem deployable"].map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5"><CheckCircle2 size={12} className="text-success" />{t}</span>
              ))}
            </div>
          </motion.div>

          {/* Dashboard preview */}
          <motion.div
            id="demo"
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
            className="relative mt-16 rounded-3xl ring-grad glass-strong p-3 glow"
          >
            <div className="rounded-2xl border border-white/8 overflow-hidden bg-background/60">
              <div className="flex items-center gap-1.5 px-4 py-2.5 border-b border-white/5">
                <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.7_0.18_25)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.82_0.17_80)]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[oklch(0.74_0.18_155)]" />
                <span className="ml-3 text-[11px] text-muted-foreground">demandsense.ai / dashboard</span>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 p-4">
                <div className="lg:col-span-2 rounded-xl bg-white/[0.03] border border-white/5 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <div className="text-[11px] text-muted-foreground uppercase tracking-wider">Demand Forecast — Mumbai Central</div>
                      <div className="text-lg font-semibold mt-0.5">Next 60 days · 94.7% confidence</div>
                    </div>
                    <span className="text-[11px] rounded-full bg-success/15 text-success px-2 py-1">+12.4%</span>
                  </div>
                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={demandTrend}>
                        <defs>
                          <linearGradient id="hf" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--brand)" stopOpacity={0.6} />
                            <stop offset="100%" stopColor="var(--brand)" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="ha" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="var(--brand-3)" stopOpacity={0.5} />
                            <stop offset="100%" stopColor="var(--brand-3)" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <Area dataKey="upper" stroke="none" fill="url(#hf)" />
                        <Area dataKey="forecast" stroke="var(--brand-3)" strokeWidth={2} fill="url(#ha)" />
                        <XAxis dataKey="day" hide /><YAxis hide />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="space-y-3">
                  {[
                    { l: "Accuracy", v: "94.7%", c: "text-success" },
                    { l: "Stock Risk", v: "7.4%", c: "text-warning" },
                    { l: "Revenue (30d)", v: "₹1.24 Cr", c: "text-foreground" },
                  ].map((s) => (
                    <div key={s.l} className="rounded-xl bg-white/[0.03] border border-white/5 p-3">
                      <div className="text-[10px] text-muted-foreground uppercase tracking-wider">{s.l}</div>
                      <div className={`text-xl font-semibold mt-1 ${s.c}`}>{s.v}</div>
                    </div>
                  ))}
                  <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 h-28">
                    <div className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Monthly Sales</div>
                    <ResponsiveContainer width="100%" height="80%">
                      <BarChart data={salesTrend}>
                        <Bar dataKey="sales" fill="var(--brand)" radius={[4,4,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section id="stats" className="border-t border-white/5 py-16">
        <div className="mx-auto max-w-7xl px-4 md:px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { v: "94.7%", l: "Mean Forecast Accuracy" },
            { v: "37%", l: "Lower MAE vs LightGBM" },
            { v: "4,800+", l: "SKUs Forecast Daily" },
            { v: "₹120 Cr+", l: "Inventory Optimized" },
          ].map((s, i) => (
            <motion.div key={s.l}
              initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
              className="text-center"
            >
              <div className="font-display text-3xl md:text-4xl font-bold text-gradient">{s.v}</div>
              <div className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="text-center mb-14">
            <div className="text-xs uppercase tracking-[0.2em] text-accent">Platform</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold">Everything a retail AI team needs</h2>
            <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">From raw POS data to executive insight — DemandSense is your end-to-end demand intelligence stack.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { i: Brain, t: "Adaptive Gating Models", d: "Ensemble of LightGBM + Temporal Fusion Transformer, dynamically weighted per-SKU." },
              { i: ChartArea, t: "Real-time Forecasts", d: "Sub-second inference over millions of SKU-store-day combinations." },
              { i: ShieldCheck, t: "Explainable AI", d: "SHAP-grade explanations, in plain business language. Every prediction, audited." },
              { i: Zap, t: "Scenario Simulator", d: "What-if pricing, promos, holidays, weather — see demand respond live." },
              { i: Database, t: "Connector Hub", d: "Native connectors for SAP, Oracle Retail, Shopify, BigQuery, Snowflake." },
              { i: Workflow, t: "Auto Reports", d: "AI Copilot drafts executive, inventory, and forecast reports on schedule." },
            ].map((f, i) => (
              <motion.div key={f.t}
                initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className="ring-grad glass-strong rounded-2xl p-6 hover:-translate-y-1 transition group"
              >
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-primary/30 to-accent/30 border border-white/10 flex items-center justify-center group-hover:scale-110 transition">
                  <f.i size={20} className="text-foreground" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">{f.t}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{f.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-24 border-t border-white/5">
        <div className="mx-auto max-w-7xl px-4 md:px-6">
          <div className="text-center mb-12">
            <div className="text-xs uppercase tracking-[0.2em] text-accent">Loved by retail teams</div>
            <h2 className="mt-3 font-display text-3xl md:text-5xl font-bold">From kirana chains to enterprise retail</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {[
              { q: "We replaced three legacy forecasting tools with DemandSense and cut stockouts by 41% in one quarter.", n: "Priya Menon", r: "VP Supply Chain, MetroMart" },
              { q: "Adaptive Gating finally gave us a model we trust for high-velocity SKUs. Explainability sealed the deal.", n: "Rohan Sethi", r: "Head of Data, BlueLeaf Retail" },
              { q: "The AI Copilot writes our weekly exec report better than our analysts. We just review and ship.", n: "Anita George", r: "COO, Spice & Co." },
            ].map((t, i) => (
              <motion.div key={t.n}
                initial={{ opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                className="ring-grad glass-strong rounded-2xl p-6"
              >
                <div className="flex gap-0.5 text-warning">
                  {Array.from({ length: 5 }).map((_, j) => <Star key={j} size={14} fill="currentColor" />)}
                </div>
                <p className="mt-3 text-sm text-foreground/90 leading-relaxed">"{t.q}"</p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center text-xs font-bold text-primary-foreground">{t.n[0]}</div>
                  <div>
                    <div className="text-sm font-medium">{t.n}</div>
                    <div className="text-xs text-muted-foreground">{t.r}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-24 border-t border-white/5">
        <div className="mx-auto max-w-3xl px-4 md:px-6">
          <div className="text-center mb-10">
            <div className="text-xs uppercase tracking-[0.2em] text-accent">FAQ</div>
            <h2 className="mt-3 font-display text-3xl md:text-4xl font-bold">Frequently asked</h2>
          </div>
          <div className="space-y-3">
            {[
              { q: "How accurate is DemandSense?", a: "On benchmark retail data we achieve ~94.7% mean forecast accuracy using our Optimized Adaptive Gating ensemble." },
              { q: "Can I deploy on-prem?", a: "Yes — fully containerized, runs on Kubernetes, your VPC or air-gapped data center." },
              { q: "Which data sources are supported?", a: "POS exports, SAP, Oracle Retail, Shopify, BigQuery, Snowflake, Postgres, and plain CSV." },
              { q: "Is the AI explainable?", a: "Every prediction ships with feature attributions and a natural-language summary." },
            ].map((f) => (
              <details key={f.q} className="group ring-grad glass rounded-2xl p-4 open:bg-white/[0.04]">
                <summary className="flex items-center justify-between cursor-pointer text-sm font-medium list-none">
                  {f.q}
                  <ArrowRight size={14} className="text-muted-foreground group-open:rotate-90 transition" />
                </summary>
                <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-5xl px-4 md:px-6">
          <div className="relative overflow-hidden rounded-3xl ring-grad glass-strong p-10 md:p-14 text-center glow">
            <div className="absolute -inset-20 bg-gradient-to-br from-primary/20 via-accent/20 to-transparent blur-3xl" />
            <h3 className="relative font-display text-3xl md:text-5xl font-bold">Ship smarter forecasts this week.</h3>
            <p className="relative mt-3 text-muted-foreground max-w-xl mx-auto">No credit card needed. Spin up a workspace with sample retail data and see DemandSense in action.</p>
            <div className="relative mt-6 flex justify-center gap-3">
              <Link to="/app" className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-primary to-accent text-primary-foreground text-sm font-semibold px-5 py-3 hover:opacity-90 transition shadow-xl shadow-primary/30">
                Launch the app <ArrowRight size={16} />
              </Link>
              <Link to="/auth/signup" className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 text-foreground text-sm font-medium px-5 py-3 hover:bg-white/10 transition">
                Create account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10">
        <div className="mx-auto max-w-7xl px-4 md:px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <Logo />
          <div className="text-xs text-muted-foreground">© {new Date().getFullYear()} DemandSense AI · Retail intelligence, reimagined.</div>
          <div className="flex items-center gap-3 text-muted-foreground">
            <a href="#" className="hover:text-foreground transition"><Github size={16} /></a>
            <a href="#" className="hover:text-foreground transition"><Twitter size={16} /></a>
            <a href="#" className="hover:text-foreground transition"><Linkedin size={16} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}
