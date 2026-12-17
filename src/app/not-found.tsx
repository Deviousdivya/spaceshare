import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page grid place-items-center py-28 text-center">
      <p className="text-6xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-4 text-2xl font-bold">We couldn&apos;t find that page</h1>
      <p className="mt-2 text-slate-600">The space may have been unlisted or the link is out of date.</p>
      <Link href="/spaces" className="btn-primary mt-6">Browse spaces</Link>
    </div>
  );
}
