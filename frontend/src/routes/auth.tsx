import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Logo } from "@/components/ui-extra/Logo";
import { AuroraBackground, Particles } from "@/components/fx/Background";

export const Route = createFileRoute("/auth")({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-10 overflow-hidden">
      <AuroraBackground />
      <Particles count={40} />
      <Link to="/" className="absolute top-6 left-6 z-10"><Logo /></Link>
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
        className="relative w-full max-w-md"
      >
        <div className="ring-grad glass-strong rounded-3xl p-8 glow">
          <Outlet />
        </div>
      </motion.div>
    </div>
  );
}
