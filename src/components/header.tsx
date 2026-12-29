import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";
import { UserMenu } from "./user-menu";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur print:hidden">
      <div className="container-page flex h-16 items-center justify-between gap-6">
        <div className="flex items-center gap-3 md:gap-8">
          <MobileNav />
          <Logo />
          <NavLinks />
        </div>
        <UserMenu />
      </div>
    </header>
  );
}
