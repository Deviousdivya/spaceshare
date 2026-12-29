"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { RECENT_KEY, parseRecent, pushRecent, type RecentSpace } from "@/lib/recent";

/** Remembers a viewed listing in this browser only; nothing is sent to the server. */
export function RecordView({ space }: { space: RecentSpace }) {
  useEffect(() => {
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(pushRecent(parseRecent(localStorage.getItem(RECENT_KEY)), space)));
    } catch {
      // Storage can be unavailable (private mode, quota); the feature simply stays empty.
    }
  }, [space]);
  return null;
}

export function RecentlyViewed({ exclude }: { exclude?: string }) {
  const [items, setItems] = useState<RecentSpace[]>([]);

  useEffect(() => {
    try {
      setItems(parseRecent(localStorage.getItem(RECENT_KEY)).filter((s) => s.slug !== exclude));
    } catch {
      setItems([]);
    }
  }, [exclude]);

  function clear() {
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {
      // ignore
    }
    setItems([]);
  }

  if (items.length === 0) return null;
  return (
    <section aria-labelledby="recent" className="mb-8">
      <div className="mb-3 flex items-center justify-between">
        <h2 id="recent" className="text-lg font-semibold">Recently viewed</h2>
        <button type="button" onClick={clear} className="text-sm text-slate-500 hover:text-slate-800">Clear</button>
      </div>
      <ul className="flex gap-3 overflow-x-auto pb-2">
        {items.map((s) => (
          <li key={s.slug} className="w-56 shrink-0">
            <Link href={`/spaces/${s.slug}`} className="card block overflow-hidden transition hover:border-brand-300">
              <div className="relative aspect-[4/3] bg-slate-100"><Image src={s.image} alt="" fill sizes="224px" className="object-cover" /></div>
              <div className="p-3"><p className="truncate text-sm font-semibold text-ink">{s.title}</p><p className="truncate text-xs text-slate-500">{s.city}{s.price ? ` · from ${s.price}` : ""}</p></div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
