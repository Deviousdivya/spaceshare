"use client";

import { useState, useTransition } from "react";
import { Star } from "lucide-react";
import { cancelBookingAction, signAgreementAction, submitReviewAction, type ActionResult } from "@/app/actions/bookings";

function Msg({ r }: { r?: ActionResult }) {
  if (!r) return null;
  return <p role="status" className={`mt-2 text-sm ${r.ok ? "text-emerald-700" : "text-red-600"}`}>{r.message}</p>;
}

export function CancelButton({ code, label = "Cancel booking" }: { code: string; label?: string }) {
  const [pending, start] = useTransition();
  const [r, setR] = useState<ActionResult>();
  return (
    <div>
      <button className="btn-danger" disabled={pending} onClick={() => confirm("Cancel this booking?") && start(async () => setR(await cancelBookingAction(code)))}>{pending ? "Cancelling…" : label}</button>
      <Msg r={r} />
    </div>
  );
}

export function SignForm({ code, expected }: { code: string; expected: string }) {
  const [name, setName] = useState("");
  const [pending, start] = useTransition();
  const [r, setR] = useState<ActionResult>();
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); start(async () => setR(await signAgreementAction(code, name))); }}>
      <label className="label" htmlFor="sig">Type your full name to sign electronically</label>
      <input id="sig" className="input font-serif italic" value={name} onChange={(e) => setName(e.target.value)} placeholder={expected} required />
      <p className="text-xs text-slate-500">By signing you agree to the terms above. Your name, time and a hashed IP address are recorded.</p>
      <button className="btn-primary" disabled={pending || name.trim().length < 2}>{pending ? "Signing…" : "Sign agreement"}</button>
      <Msg r={r} />
    </form>
  );
}

export function ReviewForm({ code }: { code: string }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [pending, start] = useTransition();
  const [r, setR] = useState<ActionResult>();
  return (
    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); start(async () => setR(await submitReviewAction(code, { rating, comment }))); }}>
      <div role="radiogroup" aria-label="Rating" className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => setRating(n)}>
            <Star size={26} className={n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
          </button>
        ))}
      </div>
      <textarea className="input" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="How was the space and your host?" required minLength={10} maxLength={1200} aria-describedby="review-count" />
      <p id="review-count" className="text-right text-xs text-slate-500">{comment.length < 10 ? `${10 - comment.length} more characters needed` : `${comment.length} / 1200`}</p>
      <button className="btn-primary" disabled={pending}>Submit review</button>
      <Msg r={r} />
    </form>
  );
}
