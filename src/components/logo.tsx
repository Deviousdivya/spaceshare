import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`inline-flex items-center gap-2 font-display text-xl font-extrabold tracking-tight text-ink ${className}`} aria-label="SpaceShare home">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="#0a7e7a" />
        <path d="M9 22V12l7-4 7 4v10" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" fill="none" />
        <rect x="13" y="16" width="6" height="6" rx="1.2" fill="#93ebdd" />
      </svg>
      <span>Space<span className="text-brand-600">Share</span></span>
    </Link>
  );
}
