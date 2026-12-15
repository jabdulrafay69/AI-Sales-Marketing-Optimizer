"use client";
import { Play, Loader2 } from "lucide-react";

const CHANNELS = [
  { key: "social_media", label: "Social Media" },
  { key: "search_ads", label: "Search Ads" },
  { key: "email_sms", label: "Email/SMS" },
  { key: "influencer", label: "Influencer" },
];

export default function BudgetForm({
  value,
  onChange,
  onSubmit,
  loading,
  presets = {},
  presetKey,
  onPreset,
  submitLabel = "Optimize Budget",
}) {
  const updateField = (field, val) => {
    onChange({ ...value, [field]: val });
  };

  const updateChannel = (field, index, val) => {
    const arr = [...value[field]];
    arr[index] = val === "" ? "" : Number(val);
    onChange({ ...value, [field]: arr });
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="card space-y-6 p-6"
    >
      {/* Top Row: Name, Type, Preset */}
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label className="label">Campaign Name</label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Winter Sale 2026"
            value={value.name}
            onChange={(e) => updateField("name", e.target.value)}
          />
        </div>

        <div>
          <label className="label">Campaign Type</label>
          <select
            className="input"
            value={value.campaign_type}
            onChange={(e) => updateField("campaign_type", e.target.value)}
          >
            <option value="General Monthly Marketing">General Monthly Marketing</option>
            <option value="Winter Collection">Winter Collection</option>
            <option value="Summer Collection">Summer Collection</option>
            <option value="New Product Launch">New Product Launch</option>
          </select>
        </div>

        <div>
          <label className="label">Load Preset</label>
          <select
            className="input"
            value={presetKey}
            onChange={(e) => onPreset(e.target.value)}
          >
            <option value="custom">Custom</option>
            {Object.entries(presets).map(([key, p]) => (
              <option key={key} value={key}>
                {p.label || key}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Total Budget */}
      <div className="max-w-xs">
        <label className="label">Total Budget (PKR)</label>
        <input
          type="number"
          step="100"
          min="100"
          className="input"
          value={value.budget}
          onChange={(e) =>
            updateField("budget", e.target.value === "" ? "" : Number(e.target.value))
          }
          required
        />
      </div>

      {/* Channel Configuration Table */}
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-400">
          Channel Configuration
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-red-900/30 text-xs uppercase text-slate-400">
                <th className="pb-2 pr-4 font-medium">Channel</th>
                <th className="pb-2 px-2 font-medium">ROI</th>
                <th className="pb-2 px-2 font-medium">Min spend</th>
                <th className="pb-2 px-2 font-medium">Max spend</th>
                <th className="pb-2 pl-2 font-medium">Saturation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-red-900/20">
              {CHANNELS.map((ch, i) => (
                <tr key={ch.key}>
                  <td className="py-3 pr-4 font-semibold text-sm text-white">
                    {ch.label}
                  </td>

                  {/* ROI */}
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      className="input"
                      value={value.roi[i]}
                      onChange={(e) => updateChannel("roi", i, e.target.value)}
                      required
                    />
                  </td>

                  {/* Min Spend */}
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      step="100"
                      min="0"
                      className="input"
                      value={value.minimums[i]}
                      onChange={(e) => updateChannel("minimums", i, e.target.value)}
                      required
                    />
                  </td>

                  {/* Max Spend */}
                  <td className="py-2 px-2">
                    <input
                      type="number"
                      step="100"
                      min="0"
                      className="input"
                      value={value.maximums[i]}
                      onChange={(e) => updateChannel("maximums", i, e.target.value)}
                      required
                    />
                  </td>

                  {/* Saturation */}
                  <td className="py-2 pl-2">
                    <input
                      type="number"
                      step="100"
                      min="100"
                      className="input"
                      value={value.saturation[i]}
                      onChange={(e) => updateChannel("saturation", i, e.target.value)}
                      required
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-3 text-xs text-slate-400">
          ROI and saturation are synthetic demonstration parameters. Sales = Spend x ROI / (1 + Spend / Saturation).
        </p>
      </div>

      {/* Genetic Algorithm Settings */}
      <div>
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-red-400">
          Genetic Algorithm Settings
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label">Population Size</label>
            <input
              type="number"
              step="10"
              min="10"
              max="500"
              className="input"
              value={value.population_size}
              onChange={(e) =>
                updateField("population_size", Number(e.target.value))
              }
              required
            />
          </div>

          <div>
            <label className="label">Generations</label>
            <input
              type="number"
              step="10"
              min="10"
              max="1000"
              className="input"
              value={value.generations}
              onChange={(e) => updateField("generations", Number(e.target.value))}
              required
            />
          </div>

          <div>
            <label className="label">Mutation Rate (0.01 - 1)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              max="1"
              className="input"
              value={value.mutation_rate}
              onChange={(e) => updateField("mutation_rate", Number(e.target.value))}
              required
            />
          </div>
        </div>
      </div>

      {/* Submit Button */}
      <div>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Play size={16} />
          )}
          {loading ? "Optimizing..." : submitLabel}
        </button>
      </div>
    </form>
  );
}