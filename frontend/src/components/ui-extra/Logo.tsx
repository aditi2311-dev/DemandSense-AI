import { cn } from "@/lib/utils";

export function Logo({ className, withText = true, size = 28 }: { className?: string; withText?: boolean; size?: number }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <div className="absolute inset-0 rounded-xl bg-gradient-to-br from-[oklch(0.68_0.18_265)] via-[oklch(0.72_0.17_230)] to-[oklch(0.78_0.16_200)] animate-pulse-glow" />
        <div className="absolute inset-[2px] rounded-[10px] bg-[oklch(0.16_0.03_260)] flex items-center justify-center">
          <svg viewBox="0 0 24 24" fill="none" width={size * 0.55} height={size * 0.55}>
            <path d="M3 17l4-6 4 3 5-9 5 12" stroke="url(#g)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <defs>
              <linearGradient id="g" x1="0" y1="0" x2="24" y2="24">
                <stop offset="0%" stopColor="oklch(0.85 0.16 200)" />
                <stop offset="100%" stopColor="oklch(0.85 0.18 305)" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      {withText && (
        <div className="leading-none">
          <div className="font-display font-bold tracking-tight text-foreground">
            Demand<span className="text-gradient">Sense</span>
          </div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground mt-0.5">AI · Retail Intelligence</div>
        </div>
      )}
    </div>
  );
}
