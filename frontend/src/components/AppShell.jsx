"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import { getToken, getUser } from "@/lib/api";

export default function AppShell({ title, subtitle, children }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    setUser(getUser());
    setReady(true);
  }, [router]);

  if (!ready) {
    return <div className="grid min-h-screen place-items-center text-slate-400">Loading...</div>;
  }

  return (
    <div className="flex min-h-screen gap-4 p-3 md:p-5">
      <Sidebar />
      <main className="min-w-0 flex-1 rounded-2xl border border-white/5 bg-ink-900/70 p-4 md:p-6">
        <Navbar title={title} subtitle={subtitle} user={user} />
        {children}
      </main>
    </div>
  );
}
