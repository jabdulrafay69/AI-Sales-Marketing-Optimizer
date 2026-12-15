"use client";
import { Wallet, TrendingUp, Percent, Trophy, AlertTriangle, Lightbulb, Info, CheckCircle2, Save, Check, Loader2 } from "lucide-react";
import StatCard from "./StatCard";
import AllocationChart from "./AllocationChart";
import FitnessChart from "./FitnessChart";
import { fmtPKR, fmtPct, fmtRoi } from "@/lib/format";

const INSIGHT_STYLE = {
  success: { icon: CheckCircle2, cls: "border-mint/30 bg-mint/5 text-mint" },
  warning: { icon: AlertTriangle, cls: "border-amber-400/30 bg-amber-400/5 text-amber-300" },
  tip: { icon: Lightbulb, cls: "border-brand-400/40 bg-brand-500/10 text-brand-300" },
  info: { icon: Info, cls: "border-sky-400/30 bg-sky-400/5 text-sky-300" },
};

const STATUS_LABEL = {
  at_max: { text: "At max", cls: "bg-amber-400/15 text-amber-300" },
  at_min: { text: "At min", cls: "bg-sky-400/15 text-sky-300" },
  optimal: { text: "Optimized", cls: "bg-mint/15 text-mint" },
};

export default function ResultsView({ result, budget, onSave, saving, saved, canSave }) {
  if (!result) return null;
  const better = result.improvement.amount >= 0;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Wallet} label="Total budget allocated" value={fmtPKR(budget)} />
        <StatCard icon={TrendingUp} label="Projected sales" value={fmtPKR(result.projected_sales)} accent="text-mint" />
        <StatCard icon={Percent} label="Overall ROI" value={fmtRoi(result.overall_roi)} accent="text-amber-300" />
        <StatCard icon={Trophy} label="Best-performing channel" value={result.best_channel.label} accent="text-purple-300" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-2 font-semibold text-white">Budget distribution</h3>
          <AllocationChart allocation={result.allocation} variant="pie" />
        </div>
        <div className="card">
          <h3 className="mb-2 font-semibold text-white">Channel-wise allocation</h3>
          <AllocationChart allocation={result.allocation} variant="bar" />
        </div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-white">GA fitness convergence</h3>
        <p className="mb-2 text-xs text-slate-400">Projected sales of the best solution and the population average per generation.</p>
        <FitnessChart history={result.fitness_history} />
      </div>

      <div className="card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-white">AI optimized vs equal allocation</h3>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${better ? "bg-mint/15 text-mint" : "bg-amber-400/15 text-amber-300"}`}>
            {better ? "+" : ""}
            {fmtPKR(result.improvement.amount)} ({fmtPct(result.improvement.percent, 2)})
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs text-slate-400">
                <th className="pb-2 font-medium">Channel</th>
                <th className="pb-2 font-medium">ROI</th>
                <th className="pb-2 font-medium">Equal allocation</th>
                <th className="pb-2 font-medium">AI optimized</th>
                <th className="pb-2 font-medium">Share</th>
                <th className="pb-2 font-medium">AI projected sales</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {result.channels.map((c) => {
                const st = STATUS_LABEL[c.status] || STATUS_LABEL.optimal;
                return (
                  <tr key={c.key} className="border-b border-white/5">
                    <td className="py-2.5 font-medium text-white">{c.label}</td>
                    <td className="py-2.5 text-slate-300">{c.roi}</td>
                    <td className="py-2.5 text-slate-300">{fmtPKR(c.equal_spend)}</td>
                    <td className="py-2.5 font-semibold text-white">{fmtPKR(c.spend)}</td>
                    <td className="py-2.5 text-slate-300">{fmtPct(c.share_pct)}</td>
                    <td className="py-2.5 text-slate-300">{fmtPKR(c.sales)}</td>
                    <td className="py-2.5">
                      <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}>{st.text}</span>
                    </td>
                  </tr>
                );
              })}
              <tr className="font-semibold text-white">
                <td className="pt-3">Projected sales</td>
                <td />
                <td className="pt-3">{fmtPKR(result.equal_allocation.projected_sales)}</td>
                <td className="pt-3 text-mint">{fmtPKR(result.projected_sales)}</td>
                <td colSpan={3} />
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Both strategies use the same revenue model and respect the same minimum/maximum limits.
        </p>
      </div>

      <div className="card">
        <h3 className="mb-4 font-semibold text-white">AI insights</h3>
        <div className="grid gap-3 md:grid-cols-2">
          {result.insights.map((ins, i) => {
            const s = INSIGHT_STYLE[ins.type] || INSIGHT_STYLE.info;
            const Icon = s.icon;
            return (
              <div key={i} className={`flex gap-3 rounded-xl border p-4 ${s.cls}`}>
                <Icon size={18} className="mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-white">{ins.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{ins.text}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {canSave && (
        <div className="no-print flex flex-wrap items-center gap-3">
          <button className="btn-primary" onClick={onSave} disabled={saving || saved}>
            {saving ? <Loader2 size={16} className="animate-spin" /> : saved ? <Check size={16} /> : <Save size={16} />}
            {saved ? "Saved to history" : saving ? "Saving..." : "Save campaign"}
          </button>
          {saved && <span className="text-xs text-mint">Open Campaign History or Reports to view and download it.</span>}
        </div>
      )}
    </div>
  );
}
