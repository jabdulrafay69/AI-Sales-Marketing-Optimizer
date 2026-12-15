"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Download, Trash2, FileText } from "lucide-react";
import AppShell from "@/components/AppShell";
import { api } from "@/lib/api";
import { CHANNELS, fmtPKR, fmtRoi, fmtDate, fmtPct } from "@/lib/format";

export default function HistoryPage() {
  const [rows, setRows] = useState(null);
  const [selected, setSelected] = useState([]);
  const [error, setError] = useState("");

  const load = () =>
    api
      .listCampaigns()
      .then(setRows)
      .catch((e) => setError(e.message));

  useEffect(() => {
    load();
  }, []);

  const toggle = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= 4 ? s : [...s, id]));

  const remove = async (c) => {
    if (!window.confirm(`Delete campaign "${c.name}"?`)) return;
    try {
      await api.deleteCampaign(c.id);
      setSelected((s) => s.filter((x) => x !== c.id));
      load();
    } catch (e) {
      setError(e.message);
    }
  };

  const download = async (c) => {
    try {
      await api.downloadReport(c.id, c.name);
    } catch (e) {
      setError(e.message);
    }
  };

  const compared = (rows || []).filter((r) => selected.includes(r.id));

  return (
    <AppShell title="Campaign History" subtitle="Previous optimizations - select up to 4 campaigns to compare">
      {error && (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {rows && rows.length === 0 && (
        <div className="card text-center">
          <h3 className="text-lg font-semibold text-white">No saved campaigns</h3>
          <p className="mt-1 text-sm text-slate-400">Optimized campaigns you save will appear here.</p>
          <Link href="/campaigns" className="btn-primary mt-4">Create campaign</Link>
        </div>
      )}

      {rows && rows.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs text-slate-400">
                <th className="pb-2 pr-2 font-medium">Compare</th>
                <th className="pb-2 font-medium">Campaign</th>
                <th className="pb-2 font-medium">Created</th>
                <th className="pb-2 font-medium">Budget</th>
                <th className="pb-2 font-medium">Projected sales</th>
                <th className="pb-2 font-medium">ROI</th>
                <th className="pb-2 font-medium">AI gain</th>
                <th className="pb-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-b border-white/5">
                  <td className="py-3 pr-2">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-indigo-500"
                      checked={selected.includes(c.id)}
                      onChange={() => toggle(c.id)}
                    />
                  </td>
                  <td className="py-3">
                    <p className="font-semibold text-white">{c.name}</p>
                    <p className="text-xs text-slate-400">{c.campaign_type}</p>
                  </td>
                  <td className="py-3 text-slate-300">{fmtDate(c.created_at)}</td>
                  <td className="py-3 text-slate-300">{fmtPKR(c.budget)}</td>
                  <td className="py-3 font-semibold text-mint">{fmtPKR(c.projected_sales)}</td>
                  <td className="py-3 text-slate-300">{fmtRoi(c.overall_roi)}</td>
                  <td className="py-3 text-slate-300">{fmtPct(c.improvement_percent, 2)}</td>
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/reports?id=${c.id}`} className="btn-ghost px-2" title="View report">
                        <FileText size={15} />
                      </Link>
                      <button className="btn-ghost px-2" title="Download CSV" onClick={() => download(c)}>
                        <Download size={15} />
                      </button>
                      <button className="btn-ghost px-2 text-red-300" title="Delete" onClick={() => remove(c)}>
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {compared.length >= 2 && (
        <div className="card mt-6 overflow-x-auto">
          <h3 className="mb-4 font-semibold text-white">Campaign comparison</h3>
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-xs text-slate-400">
                <th className="pb-2 font-medium">Metric</th>
                {compared.map((c) => (
                  <th key={c.id} className="pb-2 font-medium text-white">{c.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <Row label="Budget" cells={compared.map((c) => fmtPKR(c.budget))} />
              {CHANNELS.map((ch) => (
                <Row key={ch.key} label={ch.label} cells={compared.map((c) => fmtPKR(c.allocation?.[ch.key]))} />
              ))}
              <Row label="Projected sales" cells={compared.map((c) => fmtPKR(c.projected_sales))} strong />
              <Row label="Overall ROI" cells={compared.map((c) => fmtRoi(c.overall_roi))} strong />
              <Row label="Best channel" cells={compared.map((c) => c.best_channel)} />
              <Row label="AI gain vs equal" cells={compared.map((c) => fmtPct(c.improvement_percent, 2))} />
            </tbody>
          </table>
        </div>
      )}
      {compared.length === 1 && <p className="mt-4 text-xs text-slate-500">Select at least one more campaign to compare.</p>}
    </AppShell>
  );
}

function Row({ label, cells, strong }) {
  return (
    <tr className="border-b border-white/5">
      <td className="py-2.5 text-slate-400">{label}</td>
      {cells.map((v, i) => (
        <td key={i} className={`py-2.5 ${strong ? "font-semibold text-white" : "text-slate-300"}`}>{v}</td>
      ))}
    </tr>
  );
}
