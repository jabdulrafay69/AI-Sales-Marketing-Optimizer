"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle, Download, Printer } from "lucide-react";
import AppShell from "@/components/AppShell";
import ResultsView from "@/components/ResultsView";
import { api } from "@/lib/api";
import { fmtDate, fmtPKR } from "@/lib/format";

export default function ReportsPage() {
  const [list, setList] = useState(null);
  const [activeId, setActiveId] = useState("");
  const [detail, setDetail] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const qid = new URLSearchParams(window.location.search).get("id") || "";
    api
      .listCampaigns()
      .then((rows) => {
        setList(rows);
        const first = qid || rows[0]?.id || "";
        setActiveId(first);
      })
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (!activeId) {
      setDetail(null);
      return;
    }
    setDetail(null);
    api
      .getCampaign(activeId)
      .then(setDetail)
      .catch((e) => setError(e.message));
  }, [activeId]);

  const download = async () => {
    try {
      await api.downloadReport(detail.campaign.id, detail.campaign.name);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <AppShell title="Reports" subtitle="Review a saved campaign and download its report (CSV) or print it as PDF">
      {error && (
        <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {list && list.length === 0 && (
        <div className="card text-center">
          <h3 className="text-lg font-semibold text-white">No reports available</h3>
          <p className="mt-1 text-sm text-slate-400">Save an optimized campaign first.</p>
          <Link href="/campaigns" className="btn-primary mt-4">Create campaign</Link>
        </div>
      )}

      {list && list.length > 0 && (
        <>
          <div className="no-print mb-6 flex flex-wrap items-end gap-3">
            <div className="min-w-[260px]">
              <label className="label">Campaign</label>
              <select className="input" value={activeId} onChange={(e) => setActiveId(e.target.value)}>
                {list.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} - {fmtDate(c.created_at)}
                  </option>
                ))}
              </select>
            </div>
            <button className="btn-primary" onClick={download} disabled={!detail}>
              <Download size={16} /> Download CSV
            </button>
            <button className="btn-ghost" onClick={() => window.print()} disabled={!detail}>
              <Printer size={16} /> Print / Save as PDF
            </button>
          </div>

          {detail && (
            <div>
              <div className="card mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Info label="Campaign" value={detail.campaign.name} />
                <Info label="Type" value={detail.campaign.campaign_type} />
                <Info label="Created" value={fmtDate(detail.campaign.created_at)} />
                <Info label="Budget" value={fmtPKR(detail.campaign.budget)} />
              </div>
              <ResultsView result={detail.result} budget={detail.campaign.budget} canSave={false} />
              <p className="mt-6 text-xs text-slate-500">{detail.result.disclaimer}</p>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-1 text-sm font-semibold text-white">{value}</p>
    </div>
  );
}
