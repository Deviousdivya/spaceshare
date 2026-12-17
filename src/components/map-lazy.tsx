"use client";

import dynamic from "next/dynamic";

export const SpacesMap = dynamic(() => import("./spaces-map"), {
  ssr: false,
  loading: () => <div className="grid h-full min-h-64 w-full place-items-center rounded-2xl bg-slate-100 text-sm text-slate-500">Loading map…</div>,
});
