"use client";

import { useActionState } from "react";
import { changePasswordAction, deleteAccountAction, updateProfileAction } from "@/app/actions/account";

const Err = ({ m }: { m?: string }) => (m ? <p className="mt-1 text-xs text-red-600">{m}</p> : null);

export function ProfileForm({ user }: { user: { name: string; email: string; phone: string | null; gstin: string | null; bio: string | null } }) {
  const [s, action, pending] = useActionState(updateProfileAction, undefined);
  return (
    <form action={action} className="card space-y-4 p-6">
      <h2 className="text-lg font-semibold">Profile</h2>
      <div><label className="label" htmlFor="name">Full name</label><input id="name" name="name" className="input" defaultValue={user.name} required /><Err m={s?.fieldErrors?.name?.[0]} /></div>
      <div><label className="label" htmlFor="email">Email</label><input id="email" className="input bg-slate-50" value={user.email} disabled /></div>
      <div><label className="label" htmlFor="phone">Mobile number</label><input id="phone" name="phone" inputMode="tel" placeholder="+91 98765 43210" className="input" defaultValue={user.phone ?? ""} /><Err m={s?.fieldErrors?.phone?.[0]} /></div>
      <div><label className="label" htmlFor="gstin">GSTIN <span className="font-normal text-slate-400">(optional, for hosts registered under GST)</span></label><input id="gstin" name="gstin" maxLength={15} className="input uppercase" defaultValue={user.gstin ?? ""} /><Err m={s?.fieldErrors?.gstin?.[0]} /></div>
      <div><label className="label" htmlFor="bio">About you (shown to renters on your listings)</label><textarea id="bio" name="bio" rows={3} className="input" defaultValue={user.bio ?? ""} /></div>
      {s?.ok && <p role="status" className="text-sm text-emerald-700">Profile saved.</p>}
      <button className="btn-primary" disabled={pending}>{pending ? "Saving…" : "Save profile"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [s, action, pending] = useActionState(changePasswordAction, undefined);
  return (
    <form action={action} className="card space-y-4 p-6">
      <h2 className="text-lg font-semibold">Change password</h2>
      <div><label className="label" htmlFor="current">Current password</label><input id="current" name="current" type="password" autoComplete="current-password" className="input" required /><Err m={s?.fieldErrors?.current?.[0]} /></div>
      <div><label className="label" htmlFor="next">New password</label><input id="next" name="next" type="password" autoComplete="new-password" minLength={8} className="input" required /><Err m={s?.fieldErrors?.next?.[0]} /></div>
      {s?.ok && <p role="status" className="text-sm text-emerald-700">Password updated.</p>}
      <button className="btn-primary" disabled={pending}>{pending ? "Updating…" : "Update password"}</button>
    </form>
  );
}

export function DeleteAccountForm() {
  const [s, action, pending] = useActionState(deleteAccountAction, undefined);
  return (
    <form action={action} onSubmit={(e) => { if (!confirm("Permanently delete your account and listings?")) e.preventDefault(); }} className="card space-y-4 border-red-200 p-6">
      <h2 className="text-lg font-semibold text-red-700">Delete account</h2>
      <p className="text-sm text-slate-600">This permanently removes your profile, listings, and booking history. It cannot be undone.</p>
      <div><label className="label" htmlFor="del-pw">Confirm your password</label><input id="del-pw" name="password" type="password" className="input" required /></div>
      {s?.error && <p role="alert" className="text-sm text-red-600">{s.error}</p>}
      <button className="btn-danger" disabled={pending}>Delete my account</button>
    </form>
  );
}
