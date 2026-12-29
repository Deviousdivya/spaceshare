"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/** Uses the native share sheet where available and falls back to copying the link. */
export function ShareButton({ title, path, className = "btn-secondary" }: { title: string; path: string; className?: string }) {
  const [status, setStatus] = useState<"idle" | "copied">("idle");

  async function share() {
    const url = new URL(path, window.location.origin).toString();
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus("copied");
      setTimeout(() => setStatus("idle"), 2000);
    } catch (error) {
      // A dismissed share sheet rejects with AbortError; that is not a failure.
      if ((error as Error).name !== "AbortError") window.prompt("Copy this link", url);
    }
  }

  return (
    <button type="button" onClick={share} className={className} aria-label={`Share ${title}`}>
      {status === "copied" ? <Check size={16} aria-hidden /> : <Share2 size={16} aria-hidden />}
      <span aria-live="polite">{status === "copied" ? "Link copied" : "Share"}</span>
    </button>
  );
}
