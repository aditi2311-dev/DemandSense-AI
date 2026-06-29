import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { forwardRef } from "react";

type GlassCardProps = Omit<HTMLMotionProps<"div">, "title" | "children"> & { title?: React.ReactNode; subtitle?: React.ReactNode; actions?: React.ReactNode; padded?: boolean; children?: React.ReactNode };

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(function GlassCard(
  { className, title, subtitle, actions, padded = true, children, ...props }, ref,
) {
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={cn("ring-grad rounded-2xl glass-strong relative overflow-hidden", padded && "p-5", className)}
      {...props}
    >
      {(title || actions) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {title && <h3 className="font-display text-base font-semibold text-foreground">{title}</h3>}
            {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="shrink-0">{actions}</div>}
        </div>
      )}
      {children}
    </motion.div>
  );
});
