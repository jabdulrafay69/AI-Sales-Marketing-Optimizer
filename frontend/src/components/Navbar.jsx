"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { NAV_ITEMS } from "./Sidebar";
import { clearSession } from "@/lib/api";

export default function Navbar({ title, subtitle, user }) {
  const pathname = usePathname();
  const router = useRouter();
  const initials = (user?.name || "U")
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="no-print mb-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-slate-400">{subtitle}</p>}
        </div>
        <div className="flex items-center gap-3">
          <span className="hidden rounded-full border border-amber-400/30 bg-amber-400/10 px-3 py-1 text-[11px] font-medium text-amber-300 md:inline">
            Synthetic demo parameters
          </span>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-ink-800 py-1 pl-1 pr-3">
            <div className="grid h-8 w-8 place-items-center rounded-full bg-brand-500 text-xs font-bold">{initials}</div>
            <div className="hidden leading-tight sm:block">
              <p className="text-xs font-semibold text-white">{user?.name}</p>
              <p className="text-[10px] text-slate-400">{user?.email}</p>
            </div>
          </div>
          <button
            className="btn-ghost lg:hidden"
            onClick={() => {
              clearSession();
              router.replace("/login");
            }}
            aria-label="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
      <nav className="mt-4 flex gap-2 overflow-x-auto lg:hidden">
        {NAV_ITEMS.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
              pathname === href ? "bg-brand-500 text-white" : "bg-ink-700 text-slate-300"
            }`}
          >
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
