import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { AnimatedCounter } from "@/components/fx/Counter";
import { cn } from "@/lib/utils";

export function StatCard({
  label, value, prefix, suffix, delta, spark, compact, index = 0,
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  delta: number;
  spark: number[];
  compact?: boolean;
  index?: number;
}) {
  const up = delta >= 0;
  const data = spark.map((v, i) => ({ i, v }));
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      whileHover={{ y: -3 }}
      className="ring-grad rounded-2xl p-5 glass-strong relative overflow-hidden group"
    >
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="absolute -inset-20 bg-gradient-to-br from-primary/10 via-accent/10 to-transparent blur-2xl" />
      </div>
      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
            <AnimatedCounter value={value} prefix={prefix} suffix={suffix} compact={compact ?? value > 9999} decimals={suffix === "%" ? 1 : 0} />
          </div>
        </div>
        <span className={cn(
          "inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium",
          up ? "bg-[oklch(0.74_0.18_155/0.15)] text-[oklch(0.86_0.18_155)]" : "bg-[oklch(0.66_0.23_25/0.15)] text-[oklch(0.85_0.18_25)]",
        )}>
          {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
          {Math.abs(delta).toFixed(1)}%
        </span>
      </div>
      <div className="relative mt-4 h-12 -mx-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id={`spark-${label}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--brand-3)" stopOpacity={0.7} />
                <stop offset="100%" stopColor="var(--brand-3)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Area type="monotone" dataKey="v" stroke="var(--brand-3)" strokeWidth={2} fill={`url(#spark-${label})`} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
