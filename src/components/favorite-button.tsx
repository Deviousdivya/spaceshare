"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Heart } from "lucide-react";
import { cn } from "@/lib/utils";

// One shared fetch per page load, so a grid of cards does not issue a request each.
let cache: Promise<Set<string>> | null = null;
const loadSaved = () => (cache ??= fetch("/api/favorites", { cache: "no-store" }).then((r) => r.json()).then((d) => new Set<string>(d.ids ?? [])).catch(() => new Set<string>()));

export function FavoriteButton({ spaceId, className }: { spaceId: string; className?: string }) {
  const router = useRouter();
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    loadSaved().then((s) => live && setSaved(s.has(spaceId)));
    return () => { live = false; };
  }, [spaceId]);

  async function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    const next = !saved;
    setSaved(next);
    const res = await fetch("/api/favorites", { method: next ? "POST" : "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ spaceId }) }).catch(() => null);
    setBusy(false);
    if (!res) { setSaved(!next); return; }
    if (res.status === 401) { setSaved(false); router.push(`/login?next=${encodeURIComponent(location.pathname)}`); return; }
    if (!res.ok) { setSaved(!next); return; }
    const set = await loadSaved();
    if (next) set.add(spaceId);
    else set.delete(spaceId);
  }

  return (
    <button onClick={toggle} aria-pressed={saved} aria-label={saved ? "Remove from saved spaces" : "Save space"} className={cn("grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow backdrop-blur transition hover:scale-110", className)}>
      <Heart size={18} className={saved ? "fill-red-500 text-red-500" : "text-slate-600"} />
    </button>
  );
}
