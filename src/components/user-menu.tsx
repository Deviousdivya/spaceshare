"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, LayoutDashboard, LogOut, Ticket, Building2, Crown } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";

type Me = { id: string; name: string; email: string; plan: "FREE" | "PREMIUM" } | null;

export function UserMenu() {
  const [me, setMe] = useState<Me | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setMe(d.user))
      .catch(() => setMe(null));
  }, []);

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  if (me === undefined) return <div className="h-10 w-36 animate-pulse rounded-xl bg-slate-100" aria-hidden />;

  if (!me) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className="btn-ghost hidden sm:inline-flex">Log in</Link>
        <Link href="/signup" className="btn-primary">Sign up</Link>
      </div>
    );
  }

  const item = "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-slate-100";
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen((o) => !o)} className="btn-secondary !py-2" aria-expanded={open} aria-haspopup="menu">
        <span className="grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">{me.name[0]?.toUpperCase()}</span>
        <span className="hidden max-w-28 truncate sm:inline">{me.name.split(" ")[0]}</span>
        {me.plan === "PREMIUM" && <Crown size={14} className="text-amber-500" aria-label="Premium" />}
        <ChevronDown size={14} />
      </button>
      {open && (
        <div role="menu" className="card absolute right-0 mt-2 w-60 p-1.5 shadow-xl">
          <div className="border-b border-slate-100 px-3 pb-2 pt-1.5">
            <p className="truncate text-sm font-semibold text-ink">{me.name}</p>
            <p className="truncate text-xs text-slate-500">{me.email}</p>
          </div>
          <Link role="menuitem" className={item} href="/dashboard" onClick={() => setOpen(false)}><LayoutDashboard size={16} />Dashboard</Link>
          <Link role="menuitem" className={item} href="/dashboard/trips" onClick={() => setOpen(false)}><Ticket size={16} />My bookings</Link>
          <Link role="menuitem" className={item} href="/dashboard/listings" onClick={() => setOpen(false)}><Building2 size={16} />My listings</Link>
          <Link role="menuitem" className={item} href="/dashboard/subscription" onClick={() => setOpen(false)}><Crown size={16} />Subscription</Link>
          <form action={logoutAction}>
            <button role="menuitem" className={`${item} w-full text-left text-red-700`}><LogOut size={16} />Log out</button>
          </form>
        </div>
      )}
    </div>
  );
}
