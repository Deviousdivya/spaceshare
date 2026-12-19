import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { DeleteAccountForm, PasswordForm, ProfileForm } from "@/components/settings-forms";

export default async function SettingsPage() {
  const u = await requireUser("/dashboard/settings");
  const user = await db.user.findUniqueOrThrow({ where: { id: u.id }, select: { name: true, email: true, phone: true, gstin: true, bio: true } });
  return (
    <div className="max-w-2xl space-y-6">
      <h1 className="text-2xl font-bold">Account settings</h1>
      <ProfileForm user={user} />
      <PasswordForm />
      <DeleteAccountForm />
    </div>
  );
}
