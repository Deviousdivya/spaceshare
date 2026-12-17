import { cn } from "@/lib/utils";

const styles: Record<string, string> = {
  CONFIRMED: "bg-emerald-50 text-emerald-800",
  COMPLETED: "bg-slate-100 text-slate-700",
  PENDING_PAYMENT: "bg-amber-50 text-amber-800",
  CANCELLED: "bg-red-50 text-red-700",
  EXPIRED: "bg-slate-100 text-slate-500",
  PUBLISHED: "bg-emerald-50 text-emerald-800",
  DRAFT: "bg-slate-100 text-slate-600",
  PAUSED: "bg-amber-50 text-amber-800",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", styles[status] ?? "bg-slate-100")}>{status.replace("_", " ").toLowerCase().replace(/^./, (c) => c.toUpperCase())}</span>;
}
