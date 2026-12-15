"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, PlusCircle, Sparkles, History, FileText, LogOut, Cpu } from "lucide-react";
import { clearSession } from "@/lib/api";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/campaigns", label: "Create Campaign", icon: PlusCircle },
  { href: "/optimizer", label: "AI Optimizer", icon: Sparkles },
  { href: "/history", label: "Campaign History", icon: History },
  { href: "/reports", label: "Reports", icon: FileText },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const logout = () => {
    clearSession();
    router.replace("/login");
  };

  return (
    <aside className="no-print hidden w-64 shrink-0 flex-col rounded-2xl border border-white/5 bg-ink-900 p-4 lg:flex">
      <div className="mb-8 flex items-center gap-2 px-2 pt-1">
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-brand-500">
          <Cpu size={18} />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-bold text-white">BudgetGA</p>
          <p className="text-[11px] text-slate-400">AI Marketing Optimizer</p>
        </div>
      </div>

      <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Main menu</p>
      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-brand-500/20 text-white ring-1 ring-brand-500/40" : "text-slate-400 hover:bg-ink-700 hover:text-white"
              }`}
            >
              <Icon size={17} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-4 rounded-xl bg-gradient-to-br from-brand-600/40 to-purple-500/20 p-4">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-300">Powered by</p>
        <p className="mt-1 text-sm font-semibold text-white">Genetic Algorithm</p>
        <p className="mt-1 text-xs text-slate-300">Selection, crossover and mutation find the best budget split.</p>
      </div>

      <button onClick={logout} className="btn-ghost mt-3 w-full">
        <LogOut size={16} /> Logout
      </button>
    </aside>
  );
}
