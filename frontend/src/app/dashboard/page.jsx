"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Layers, Wallet, TrendingUp, Percent, AlertTriangle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import AppShell from "@/components/AppShell";
import StatCard from "@/components/StatCard";
import { api } from "@/lib/api";
import { fmtPKR, fmtRoi, fmtNum, fmtDate, fmtPct } from "@/lib/format";

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.stats().then(setStats).catch((e) => setError(e.message));
  }, []);

  return (
    <AppShell title="Dashboard" subtitle="Overview of your optimized marketing campaigns">
      {error && (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Layers} label="Total campaigns" value={stats ? stats.total_campaigns : "-"} />
        <StatCard icon={Wallet} label="Total marketing budget" value={stats ? fmtPKR(stats.total_budget) : "-"} accent="text-amber-300" />
        <StatCard icon={TrendingUp} label="Projected sales" value={stats ? fmtPKR(stats.total_projected_sales) : "-"} accent="text-mint" />
        <StatCard icon={Percent} label="Average ROI" value={stats ? fmtRoi(stats.average_roi) : "-"} accent="text-purple-300" />
      </div>

      {stats && stats.total_campaigns === 0 ? (
        <div className="card mt-6 text-center">
          <h3 className="text-lg font-semibold text-white">No campaigns yet</h3>
          <p className="mt-1 text-sm text-slate-400">Create your first campaign and let the Genetic Algorithm allocate the budget.</p>
          <Link href="/campaigns" className="btn-primary mt-4">Create campaign</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 lg:grid-cols-5">
          <div className="card lg:col-span-3">
            <h3 className="mb-2 font-semibold text-white">Budget vs projected sales</h3>
            <div style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats?.series || []} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v) => `${fmtNum(v / 1000)}k`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#10142a", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 12 }}
                    formatter={(v) => fmtPKR(v)}
                    cursor={{ fill: "rgba(255,255,255,0.04)" }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12, color: "#94a3b8" }} />
                  <Bar dataKey="budget" name="Budget" fill="#a78bfa" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="sales" name="Projected sales" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card lg:col-span-2">
            <h3 className="mb-3 font-semibold text-white">Recent optimization activity</h3>
            <ul className="space-y-3">
              {(stats?.recent || []).map((c) => (
                <li key={c.id} className="flex items-center justify-between rounded-xl bg-ink-700/60 p-3">
                  <div>
                    <p className="text-sm font-semibold text-white">{c.name}</p>
                    <p className="text-xs text-slate-400">
                      {c.campaign_type} - {fmtDate(c.created_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-mint">{fmtPKR(c.projected_sales)}</p>
                    <p className="text-xs text-slate-400">AI +{fmtPct(c.improvement_percent)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </AppShell>
  );
}
