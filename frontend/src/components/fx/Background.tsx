export function AuroraBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -top-40 -left-40 h-[520px] w-[520px] rounded-full bg-[oklch(0.68_0.18_265/0.35)] blur-3xl animate-float-slow" />
      <div className="absolute top-1/3 -right-40 h-[560px] w-[560px] rounded-full bg-[oklch(0.78_0.16_200/0.30)] blur-3xl animate-float-slow" style={{ animationDelay: "-4s" }} />
      <div className="absolute bottom-[-200px] left-1/3 h-[500px] w-[500px] rounded-full bg-[oklch(0.72_0.2_305/0.25)] blur-3xl animate-float-slow" style={{ animationDelay: "-8s" }} />
      <div className="absolute inset-0 bg-grid opacity-[0.35]" />
      <div className="absolute inset-0 bg-noise opacity-[0.04] mix-blend-overlay" />
    </div>
  );
}

export function Particles({ count = 28 }: { count?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: count }).map((_, i) => {
        const left = (i * 37) % 100;
        const top = (i * 53) % 100;
        const size = 2 + (i % 4);
        const delay = (i % 8) * -1.3;
        return (
          <span
            key={i}
            className="absolute rounded-full bg-white/40 animate-float-slow"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              animationDelay: `${delay}s`,
              opacity: 0.25 + (i % 5) * 0.1,
              boxShadow: "0 0 12px oklch(0.78 0.16 200 / 0.7)",
            }}
          />
        );
      })}
    </div>
  );
}
