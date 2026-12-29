"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/spaces", label: "Explore spaces" },
  { href: "/host", label: "List your space" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
] as const;

/** Desktop navigation; marks the current section with aria-current for assistive tech and styling. */
export function NavLinks() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden items-center gap-1 text-sm font-medium md:flex">
      {NAV_ITEMS.map((item) => {
        const current = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link key={item.href} href={item.href} aria-current={current ? "page" : undefined} className={cn("rounded-lg px-3 py-2 hover:bg-slate-100", current && "bg-brand-50 text-brand-800")}>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
