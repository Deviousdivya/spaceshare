import Image from "next/image";
import Link from "next/link";
import { Crown, MapPin, Star, Users } from "lucide-react";
import type { SpaceCard as Card } from "@/lib/spaces";
import { CATEGORIES } from "@/lib/constants";
import { formatMoney } from "@/lib/utils";
import { FavoriteButton } from "./favorite-button";

export function lowestPrice(s: Pick<Card, "hourlyRateCents" | "dailyRateCents" | "monthlyRateCents" | "currency">) {
  if (s.hourlyRateCents) return { amount: formatMoney(s.hourlyRateCents, s.currency), per: "hour" };
  if (s.dailyRateCents) return { amount: formatMoney(s.dailyRateCents, s.currency), per: "day" };
  if (s.monthlyRateCents) return { amount: formatMoney(s.monthlyRateCents, s.currency), per: "month" };
  return null;
}

export function SpaceCardView({ space, priority = false }: { space: Card; priority?: boolean }) {
  const price = lowestPrice(space);
  return (
    <article className="group card relative overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lg">
      <FavoriteButton spaceId={space.id} className="absolute right-3 top-3 z-10" />
      <Link href={`/spaces/${space.slug}`} className="block" aria-label={space.title}>
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          <Image
            src={space.images[0]}
            alt={`${space.title} — ${CATEGORIES[space.category].label.toLowerCase()} in ${space.city}`}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
            className="object-cover transition duration-500 group-hover:scale-105"
            priority={priority}
          />
          <span className="chip absolute left-3 top-3 bg-white/90 backdrop-blur">{CATEGORIES[space.category].label}</span>
          {space.featured && (
            <span className="absolute right-14 top-3 inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-amber-950">
              <Crown size={12} /> Featured
            </span>
          )}
        </div>
        <div className="space-y-2 p-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="line-clamp-1 text-base font-semibold">{space.title}</h3>
            {space.ratingCount > 0 && (
              <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-ink">
                <Star size={14} className="fill-amber-400 text-amber-400" />
                {space.ratingAvg.toFixed(1)}
                <span className="font-normal text-slate-500">({space.ratingCount})</span>
              </span>
            )}
          </div>
          <p className="flex items-center gap-3 text-sm text-slate-500">
            <span className="inline-flex items-center gap-1"><MapPin size={14} />{space.city}, {space.region}</span>
            <span className="inline-flex items-center gap-1"><Users size={14} />up to {space.capacity}</span>
            {space.distanceKm !== undefined && <span>· {space.distanceKm.toFixed(1)} km</span>}
          </p>
          {price && (
            <p className="pt-1 text-sm text-slate-600">
              <span className="text-lg font-bold text-ink">{price.amount}</span> / {price.per}
              {space.dailyRateCents && space.hourlyRateCents ? <span className="text-slate-400"> · {formatMoney(space.dailyRateCents, space.currency)}/day</span> : null}
            </p>
          )}
        </div>
      </Link>
    </article>
  );
}
