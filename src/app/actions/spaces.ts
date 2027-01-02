"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { planOf, requireUser } from "@/lib/auth";
import { availabilitySchema, spaceSchema } from "@/lib/validation";
import { FREE_PLAN_MAX_LISTINGS } from "@/lib/constants";
import { slugify } from "@/lib/utils";
import { isDateKey } from "@/lib/date-keys";
import { canonicalCity } from "@/lib/locations/aliases";
import type { FormState } from "./auth";

function readSpaceForm(fd: FormData) {
  const raw: Record<string, unknown> = Object.fromEntries(fd);
  raw.amenities = fd.getAll("amenities");
  raw.images = String(fd.get("images") ?? "").split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  // Store one spelling per city ("Bangalore" is saved as "Bengaluru").
  if (typeof raw.city === "string") raw.city = canonicalCity(raw.city);
  return spaceSchema.safeParse(raw);
}

async function uniqueSlug(title: string, city: string) {
  const base = slugify(`${title}-${city}`) || "space";
  for (let i = 0; i < 20; i++) {
    const slug = i === 0 ? base : `${base}-${Math.random().toString(36).slice(2, 6)}`;
    if (!(await db.space.findUnique({ where: { slug }, select: { id: true } }))) return slug;
  }
  throw new Error("Could not generate a unique URL");
}

const DEFAULT_HOURS = [1, 2, 3, 4, 5].map((weekday) => ({ weekday, openMinute: 9 * 60, closeMinute: 17 * 60 }));

export async function createSpaceAction(_: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/dashboard/listings/new");
  const parsed = readSpaceForm(fd);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, error: "Please fix the highlighted fields" };

  if (planOf(user) === "FREE") {
    const count = await db.space.count({ where: { ownerId: user.id } });
    if (count >= FREE_PLAN_MAX_LISTINGS) return { error: `The free plan allows ${FREE_PLAN_MAX_LISTINGS} listings. Upgrade to Premium for unlimited listings.` };
  }

  const space = await db.space.create({
    data: {
      ...parsed.data,
      slug: await uniqueSlug(parsed.data.title, parsed.data.city),
      ownerId: user.id,
      status: "DRAFT",
      availability: { create: DEFAULT_HOURS },
    },
  });
  redirect(`/dashboard/listings/${space.id}?created=1`);
}

export async function updateSpaceAction(id: string, _: FormState, fd: FormData): Promise<FormState> {
  const user = await requireUser("/dashboard/listings");
  const existing = await db.space.findFirst({ where: { id, ownerId: user.id }, select: { slug: true } });
  if (!existing) return { error: "Listing not found" };
  const parsed = readSpaceForm(fd);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors, error: "Please fix the highlighted fields" };

  await db.space.update({ where: { id }, data: parsed.data });
  revalidatePath(`/spaces/${existing.slug}`);
  redirect(`/dashboard/listings/${id}?saved=1`);
}

async function ownedSpace(id: string) {
  const user = await requireUser("/dashboard/listings");
  const space = await db.space.findFirst({ where: { id, ownerId: user.id } });
  if (!space) throw new Error("Listing not found");
  return { user, space };
}

export async function setSpaceStatusAction(id: string, status: "PUBLISHED" | "PAUSED" | "DRAFT") {
  const { space } = await ownedSpace(id);
  if (status === "PUBLISHED") {
    const rules = await db.availabilityRule.count({ where: { spaceId: id } });
    if (rules === 0) throw new Error("Add opening hours before publishing");
  }
  await db.space.update({ where: { id }, data: { status } });
  revalidatePath(`/spaces/${space.slug}`);
  revalidatePath("/dashboard/listings");
  revalidatePath("/");
}

export async function deleteSpaceAction(id: string) {
  const { space } = await ownedSpace(id);
  const active = await db.booking.count({ where: { spaceId: id, status: { in: ["CONFIRMED", "PENDING_PAYMENT"] }, endAt: { gt: new Date() } } });
  if (active > 0) throw new Error("Cancel upcoming bookings before deleting this listing");
  await db.space.delete({ where: { id } });
  revalidatePath(`/spaces/${space.slug}`);
  redirect("/dashboard/listings");
}

export async function saveAvailabilityAction(id: string, rules: unknown) {
  const { space } = await ownedSpace(id);
  const parsed = availabilitySchema.safeParse(rules);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  await db.$transaction([
    db.availabilityRule.deleteMany({ where: { spaceId: id } }),
    db.availabilityRule.createMany({ data: parsed.data.map((r) => ({ ...r, spaceId: id })) }),
  ]);
  revalidatePath(`/spaces/${space.slug}`);
}

export async function blockDateAction(id: string, dateKey: string, reason?: string) {
  const { space } = await ownedSpace(id);
  if (!isDateKey(dateKey)) throw new Error("Invalid date");
  const date = new Date(`${dateKey}T00:00:00.000Z`);
  await db.blockedDate.upsert({
    where: { spaceId_date: { spaceId: id, date } },
    create: { spaceId: id, date, reason: reason?.slice(0, 120) },
    update: { reason: reason?.slice(0, 120) },
  });
  revalidatePath(`/spaces/${space.slug}`);
  revalidatePath(`/dashboard/listings/${id}`);
}

export async function unblockDateAction(id: string, blockedId: string) {
  const { space } = await ownedSpace(id);
  await db.blockedDate.deleteMany({ where: { id: blockedId, spaceId: id } });
  revalidatePath(`/spaces/${space.slug}`);
  revalidatePath(`/dashboard/listings/${id}`);
}
