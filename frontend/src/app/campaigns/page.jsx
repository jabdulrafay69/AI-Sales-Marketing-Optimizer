"use client";
import AppShell from "@/components/AppShell";
import OptimizerWorkspace from "@/components/OptimizerWorkspace";

export default function CampaignsPage() {
  return (
    <AppShell title="Create Campaign" subtitle="Configure a campaign, run the Genetic Algorithm and save the result automatically">
      <OptimizerWorkspace mode="create" />
    </AppShell>
  );
}
