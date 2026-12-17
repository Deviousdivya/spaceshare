import { requireUser } from "@/lib/auth";
import { createSpaceAction } from "@/app/actions/spaces";
import { SpaceForm } from "@/components/space-form";

export default async function NewListingPage() {
  await requireUser("/dashboard/listings/new");
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">List a space</h1>
      <p className="mb-6 text-sm text-slate-600">Tell renters about your space. You can set opening hours and publish on the next step.</p>
      <SpaceForm action={createSpaceAction} submitLabel="Save & continue" />
    </div>
  );
}
