"use client";
import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import BudgetForm from "./BudgetForm";
import ResultsView from "./ResultsView";
import { api } from "@/lib/api";

const DEFAULT_FORM = {
  name: "",
  campaign_type: "General Monthly Marketing",
  budget: 500000,
  roi: [4.0, 3.1, 4.3, 2.4],
  minimums: [25000, 25000, 25000, 25000],
  maximums: [500000, 500000, 75000, 500000],
  saturation: [300000, 250000, 120000, 200000],
  population_size: 50,
  generations: 100,
  mutation_rate: 0.2,
};

// mode "create": name required, result is saved automatically.
// mode "quick": run without saving; user may press "Save campaign" afterwards.
export default function OptimizerWorkspace({ mode = "quick" }) {
  const [form, setForm] = useState(DEFAULT_FORM);
  const [presets, setPresets] = useState({});
  const [presetKey, setPresetKey] = useState("general");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [result, setResult] = useState(null);
  const [usedConfig, setUsedConfig] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const resultRef = useRef(null);

  useEffect(() => {
    api
      .presets()
      .then((d) => setPresets(d.presets || {}))
      .catch((e) => setError(e.message));
  }, []);

  const applyPreset = (key) => {
    setPresetKey(key);
    const p = presets[key];
    if (!p) return;
    setForm((f) => ({
      ...f,
      campaign_type: p.campaign_type || f.campaign_type,
      budget: p.budget,
      roi: [...p.roi],
      minimums: [...p.minimums],
      maximums: [...p.maximums],
      saturation: [...p.saturation],
    }));
  };

  const configFromForm = () => ({
    budget: form.budget,
    roi: form.roi,
    minimums: form.minimums,
    maximums: form.maximums,
    saturation: form.saturation,
    population_size: form.population_size,
    generations: form.generations,
    mutation_rate: form.mutation_rate,
  });

  const persist = async (config, res) => {
    setSaving(true);
    try {
      await api.saveCampaign({
        name: form.name.trim(),
        campaign_type: form.campaign_type,
        config,
        result: res,
      });
      setSaved(true);
      setNotice(`Campaign "${form.name.trim()}" saved to history.`);
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const run = async () => {
    setError("");
    setNotice("");
    setSaved(false);
    if (mode === "create" && form.name.trim().length < 2) {
      setError("Please enter a campaign name (at least 2 characters).");
      return;
    }
    setLoading(true);
    setResult(null);
    const config = configFromForm();
    try {
      const res = await api.optimize(config);
      setResult(res);
      setUsedConfig(config);
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
      if (mode === "create") await persist(config, res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const manualSave = () => {
    if (form.name.trim().length < 2) {
      setError("Enter a campaign name in the form above before saving.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setError("");
    persist(usedConfig, result);
  };

  return (
    <div className="space-y-6">
      <BudgetForm
        value={form}
        onChange={setForm}
        onSubmit={run}
        loading={loading}
        presets={presets}
        presetKey={presetKey}
        onPreset={applyPreset}
        submitLabel={mode === "create" ? "Create & Optimize Campaign" : "Optimize Budget"}
      />

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-200">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {notice && (
        <div className="flex items-start gap-3 rounded-xl border border-mint/30 bg-mint/10 p-4 text-sm text-mint">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div ref={resultRef}>
        <ResultsView
          result={result}
          budget={usedConfig?.budget}
          onSave={manualSave}
          saving={saving}
          saved={saved}
          canSave={mode === "quick"}
        />
      </div>
    </div>
  );
}
