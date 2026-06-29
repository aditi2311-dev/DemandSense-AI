import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowUp, Bot, Loader2, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";

const SUGGESTED = [
  "Which products should I restock?",
  "Explain today's forecast.",
  "Compare LightGBM vs Adaptive Gating.",
  "Generate executive report.",
  "Show inventory risks.",
];

type Msg = { role: "user" | "assistant"; text: string; streaming?: boolean };

function fakeResponse(q: string): string {
  const lower = q.toLowerCase();
  if (lower.includes("restock")) return "Top restock priorities right now:\n\n• Tata Salt 1kg — Mumbai Central (stock 32, reorder 80)\n• Maggi 70g — Delhi North (stock 41)\n• Aashirvaad Atta 5kg — Pune (stock 58)\n\nRecommended buffer: +18% above the 14-day forecast upper interval.";
  if (lower.includes("forecast")) return "Today's forecast leans bullish: aggregate demand is projected +7.4% vs last week, driven primarily by lag-7 momentum and a favorable promotion calendar. Confidence sits at 94.7% with a tight prediction interval, so you can act on it.";
  if (lower.includes("lightgbm") || lower.includes("adaptive")) return "Optimized Adaptive Gating wins on accuracy: MAE 11.6 vs LightGBM 18.4 (-37%). LightGBM still wins on training time (3.2s vs 26s) and memory (280MB vs 980MB). For mission-critical SKUs, ship Adaptive Gating; for long-tail SKUs, keep LightGBM.";
  if (lower.includes("executive")) return "Drafting executive report…\n\n• Revenue 30d: ₹1.24 Cr (+12.4%)\n• Forecast accuracy: 94.7%\n• Stock risk: 7.4% — down 3.5 pts\n• AI recommendation: prepare Diwali snack stock (+28%)\n\nReady to export in Reports → Executive.";
  if (lower.includes("risk")) return "3 inventory risks flagged: 1 critical (Tata Salt — Mumbai), 1 overstock (Apparel — Delhi North), 1 watchlist (Mobiles — Bengaluru). I've queued mitigation actions in the Inventory page.";
  return "Looking at your data across 4,823 SKUs and 8 stores — I can forecast demand, simulate scenarios, explain model decisions, and draft reports. Try one of the suggestions below or ask anything.";
}

export function AIAssistant({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data: profile } = useQuery({ queryKey: ["profile"], queryFn: api.getProfile });
  const [messages, setMessages] = useState<Msg[]>([]);
  useEffect(() => {
    setMessages([{ role: "assistant", text: `Hi ${profile?.user_name?.split(" ")[0] ?? "there"} — I'm DemandSense Copilot. Ask about forecasts, inventory risks, or model performance.` }]);
  }, [profile?.user_name]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  async function send(text: string) {
    if (!text.trim() || busy) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text }]);
    setBusy(true);
    const full = fakeResponse(text);
    setMessages((m) => [...m, { role: "assistant", text: "", streaming: true }]);
    let i = 0;
    await new Promise((res) => setTimeout(res, 400));
    const id = setInterval(() => {
      i += Math.max(1, Math.round(full.length / 80));
      setMessages((m) => {
        const copy = [...m];
        copy[copy.length - 1] = { role: "assistant", text: full.slice(0, i), streaming: i < full.length };
        return copy;
      });
      if (i >= full.length) {
        clearInterval(id);
        setBusy(false);
      }
    }, 28);
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }}
            transition={{ type: "spring", damping: 28, stiffness: 240 }}
            className="fixed right-4 bottom-4 top-4 z-50 w-[min(440px,calc(100vw-2rem))] rounded-3xl ring-grad glass-strong overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Bot size={18} className="text-primary-foreground" />
                </div>
                <div className="leading-tight">
                  <div className="font-display font-semibold text-sm">DemandSense Copilot</div>
                  <div className="text-[10px] text-muted-foreground flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[oklch(0.74_0.18_155)] animate-pulse-glow" /> Online · streaming
                  </div>
                </div>
              </div>
              <button onClick={onClose} className="rounded-lg p-1.5 hover:bg-white/5 text-muted-foreground"><X size={16} /></button>
            </div>

            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={m.role === "user" ? "flex justify-end" : "flex gap-2"}>
                  {m.role === "assistant" && (
                    <div className="h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                      <Sparkles size={12} className="text-primary-foreground" />
                    </div>
                  )}
                  <div className={
                    m.role === "user"
                      ? "max-w-[80%] rounded-2xl rounded-br-md bg-primary text-primary-foreground px-3.5 py-2.5 text-sm"
                      : "max-w-[85%] rounded-2xl rounded-tl-md bg-white/5 border border-white/8 px-3.5 py-2.5 text-sm whitespace-pre-wrap"
                  }>
                    {m.text}
                    {m.streaming && <span className="inline-block w-1.5 h-3.5 bg-foreground/80 ml-0.5 animate-pulse align-middle" />}
                  </div>
                </div>
              ))}
              {busy && messages[messages.length - 1]?.role !== "assistant" && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 size={12} className="animate-spin" /> Thinking…</div>
              )}
            </div>

            <div className="px-4 pb-2 flex flex-wrap gap-1.5">
              {SUGGESTED.map((s) => (
                <button key={s} onClick={() => send(s)} disabled={busy} className="text-[11px] rounded-full px-2.5 py-1 bg-white/5 border border-white/8 text-muted-foreground hover:text-foreground hover:bg-white/10 transition disabled:opacity-50">
                  {s}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => { e.preventDefault(); send(input); }}
              className="m-3 mt-2 flex items-end gap-2 rounded-2xl border border-white/10 bg-background/60 p-2"
            >
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
                placeholder="Ask DemandSense anything…"
                className="flex-1 resize-none bg-transparent text-sm px-2 py-2 focus:outline-none placeholder:text-muted-foreground max-h-32"
              />
              <button
                type="submit"
                disabled={!input.trim() || busy}
                className="h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br from-primary to-accent text-primary-foreground flex items-center justify-center disabled:opacity-40 hover:opacity-90 transition"
                aria-label="Send"
              >
                <ArrowUp size={16} />
              </button>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function AIFloatingButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="fixed bottom-5 right-5 z-30 h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-accent shadow-xl shadow-primary/40 flex items-center justify-center glow"
      aria-label="Open AI Copilot"
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary to-accent animate-pulse-glow opacity-50" />
      <Sparkles size={22} className="relative text-primary-foreground" />
    </motion.button>
  );
}
