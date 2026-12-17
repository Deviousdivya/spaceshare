import Link from "next/link";
import { Logo } from "./logo";
import { UserMenu } from "./user-menu";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav aria-label="Main" className="hidden items-center gap-1 text-sm font-medium md:flex">
            <Link className="rounded-lg px-3 py-2 hover:bg-slate-100" href="/spaces">Explore spaces</Link>
            <Link className="rounded-lg px-3 py-2 hover:bg-slate-100" href="/host">List your space</Link>
            <Link className="rounded-lg px-3 py-2 hover:bg-slate-100" href="/pricing">Pricing</Link>
          </nav>
        </div>
        <UserMenu />
      </div>
    </header>
  );
}
