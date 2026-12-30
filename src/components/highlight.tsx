import { highlightParts } from "@/lib/locations/text";

/** Bolds the part of a suggestion the user has typed. */
export function Highlight({ text, query }: { text: string; query: string }) {
  const [before, hit, after] = highlightParts(text, query);
  return (
    <>
      {before}
      {hit && <mark className="bg-transparent font-bold text-brand-700">{hit}</mark>}
      {after}
    </>
  );
}
