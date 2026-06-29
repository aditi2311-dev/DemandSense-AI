import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { AIAssistant, AIFloatingButton } from "@/components/ai/AIAssistant";
import { AuroraBackground } from "@/components/fx/Background";

export const Route = createFileRoute("/app")({
  component: AppShell,
});

function AppShell() {
  const [ai, setAi] = useState(false);
  return (
    <div className="min-h-screen flex w-full text-foreground">
      <AuroraBackground />
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar onOpenAssistant={() => setAi(true)} />
        <main className="flex-1 p-4 md:p-6 lg:p-8 min-w-0">
          <Outlet />
        </main>
      </div>
      <AIFloatingButton onClick={() => setAi(true)} />
      <AIAssistant open={ai} onClose={() => setAi(false)} />
    </div>
  );
}
