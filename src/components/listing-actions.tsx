"use client";

import { useState, useTransition } from "react";
import { deleteSpaceAction, setSpaceStatusAction } from "@/app/actions/spaces";

export function ListingActions({ id, status }: { id: string; status: "DRAFT" | "PUBLISHED" | "PAUSED" }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState<string>();
  const run = (fn: () => Promise<void>) => start(async () => { setError(undefined); try { await fn(); } catch (e) { setError((e as Error).message); } });
  return (
    <div className="flex flex-wrap items-center gap-2">
      {status !== "PUBLISHED" ? (
        <button disabled={pending} className="btn-primary" onClick={() => run(() => setSpaceStatusAction(id, "PUBLISHED"))}>Publish</button>
      ) : (
        <button disabled={pending} className="btn-secondary" onClick={() => run(() => setSpaceStatusAction(id, "PAUSED"))}>Pause</button>
      )}
      <button disabled={pending} className="btn-danger" onClick={() => confirm("Delete this listing permanently?") && run(() => deleteSpaceAction(id))}>Delete</button>
      {error && <p role="alert" className="w-full text-sm text-red-600">{error}</p>}
    </div>
  );
}
