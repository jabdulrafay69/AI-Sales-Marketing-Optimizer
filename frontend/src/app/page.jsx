import Link from "next/link";
import { Cpu, Sparkles, BarChart3, ShieldCheck } from "lucide-react";

export default function Landing() {
  const features = [
    { icon: Sparkles, title: "Genetic Algorithm", text: "Selection, blend crossover and mutation search for the best budget split." },
    { icon: BarChart3, title: "Clear analytics", text: "Allocation charts, GA convergence and equal-budget comparison." },
    { icon: ShieldCheck, title: "Constraint safe", text: "Every plan respects your total budget and per-channel limits." },
  ];
  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-16">
      <div className="mb-6 flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-500">
          <Cpu />
        </div>
        <span className="text-lg font-bold text-white">BudgetGA</span>
      </div>
      <h1 className="max-w-3xl text-4xl font-extrabold leading-tight text-white md:text-5xl">
        AI-Based Sales &amp; Marketing <span className="text-brand-400">Budget Optimizer</span>
      </h1>
      <p className="mt-5 max-w-2xl text-slate-400">
        Enter a marketing budget in PKR, configure your advertising channels and let a Genetic Algorithm recommend how to spend it.
        Compare against an equal split, read the AI insights, save campaigns and download reports.
      </p>
      <div className="mt-8 flex gap-3">
        <Link href="/login" className="btn-primary">Get started</Link>
        <Link href="/optimizer" className="btn-ghost">Open optimizer</Link>
      </div>
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="card">
            <Icon className="text-brand-400" />
            <h3 className="mt-3 font-semibold text-white">{title}</h3>
            <p className="mt-1 text-sm text-slate-400">{text}</p>
          </div>
        ))}
      </div>
      <p className="mt-10 text-xs text-slate-500">
        ROI and saturation values are synthetic demonstration parameters. Results are model estimates, not guaranteed sales predictions.
      </p>
    </div>
  );
}
