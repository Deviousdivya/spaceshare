import Link from "next/link";
import { SearchBar } from "@/components/search-bar";
import { CATEGORIES } from "@/lib/constants";

export default function NotFound() {
  return (
    <div className="container-page py-24 text-center">
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-slate-600">The space may have been unlisted or the link is out of date. Try a search instead.</p>
      <div className="mx-auto mt-8 max-w-2xl"><SearchBar compact /></div>
      <ul className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
        {Object.values(CATEGORIES).map((c) => (
          <li key={c.slug}><Link href={`/category/${c.slug}`} className="rounded-full border border-slate-200 bg-white px-3 py-1 hover:border-brand-300 hover:text-brand-800">{c.label}</Link></li>
        ))}
      </ul>
      <Link href="/" className="btn-secondary mt-8">Back to home</Link>
    </div>
  );
}
