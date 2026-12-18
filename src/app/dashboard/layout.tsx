import type { Metadata } from "next";
import Link from "next/link";
import { Building2, CalendarClock, Crown, Heart, LayoutDashboard, Settings, Ticket } from "lucide-react";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/trips", label: "My bookings", icon: Ticket },
  { href: "/dashboard/saved", label: "Saved spaces", icon: Heart },
  { href: "/dashboard/listings", label: "My listings", icon: Building2 },
  { href: "/dashboard/bookings", label: "Hosting requests", icon: CalendarClock },
  { href: "/dashboard/subscription", label: "Subscription", icon: Crown },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireUser("/dashboard");
  return (
    <div className="container-page grid gap-8 py-8 md:grid-cols-[220px_1fr]">
      <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto md:flex-col md:self-start md:sticky md:top-24">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
            <l.icon size={18} className="text-brand-600" />{l.label}
          </Link>
        ))}
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
