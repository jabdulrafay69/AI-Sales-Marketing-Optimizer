"use client";
import AppShell from "@/components/AppShell";
import OptimizerWorkspace from "@/components/OptimizerWorkspace";

export default function OptimizerPage() {
  return (
    <AppShell title="AI Budget Optimizer" subtitle="Quick-run the Genetic Algorithm; save the result only if you want to keep it">
      <OptimizerWorkspace mode="quick" />
    </AppShell>
  );
}
