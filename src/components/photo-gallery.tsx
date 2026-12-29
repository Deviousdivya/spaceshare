"use client";

import Image from "next/image";
import { useRef } from "react";
import { Images, X } from "lucide-react";

/** Hero grid of the first three photos, with a dialog that lists every photo of the space. */
export function PhotoGallery({ images, title }: { images: string[]; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => dialog.current?.showModal();

  return (
    <>
      <div className="relative mt-6 grid gap-2 overflow-hidden rounded-2xl sm:h-[26rem] sm:grid-cols-4 sm:grid-rows-2">
        {images.slice(0, 3).map((src, i) => (
          <button key={src} type="button" onClick={open} aria-label={`Open photo gallery, photo ${i + 1} of ${images.length}`} className={`relative min-h-56 bg-slate-100 ${i === 0 ? "sm:col-span-2 sm:row-span-2" : "sm:col-span-2"}`}>
            <Image src={src} alt={`${title} photo ${i + 1}`} fill priority={i === 0} sizes="(min-width: 640px) 50vw, 100vw" className="object-cover" />
          </button>
        ))}
        {images.length > 3 && (
          <button type="button" onClick={open} className="btn-secondary absolute bottom-3 right-3 shadow-md">
            <Images size={16} aria-hidden />Show all {images.length} photos
          </button>
        )}
      </div>
      <dialog ref={dialog} aria-label={`${title} photos`} className="m-auto h-[90vh] w-[min(64rem,95vw)] overflow-y-auto rounded-2xl bg-white p-4 backdrop:bg-black/70" onClick={(e) => e.target === dialog.current && dialog.current?.close()}>
        <div className="sticky top-0 z-10 mb-3 flex justify-end">
          <button type="button" className="btn-secondary !py-2" onClick={() => dialog.current?.close()}><X size={16} aria-hidden />Close</button>
        </div>
        <ul className="grid gap-3">
          {images.map((src, i) => (
            <li key={src} className="relative aspect-[3/2] overflow-hidden rounded-xl bg-slate-100">
              <Image src={src} alt={`${title} photo ${i + 1} of ${images.length}`} fill sizes="(min-width: 1024px) 60rem, 95vw" className="object-cover" loading="lazy" />
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
