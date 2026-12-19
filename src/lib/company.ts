/** Operator details shown on legal pages and invoices. Set these env vars before launch. */
export const company = () => ({
  legalName: process.env.COMPANY_LEGAL_NAME ?? "SpaceShare",
  address: process.env.COMPANY_ADDRESS ?? "India",
  gstin: process.env.PLATFORM_GSTIN ?? "",
  supportEmail: process.env.SUPPORT_EMAIL ?? "support@spaceshare.example",
  grievanceOfficer: process.env.GRIEVANCE_OFFICER_NAME ?? "Grievance Officer",
  grievanceEmail: process.env.GRIEVANCE_OFFICER_EMAIL ?? process.env.SUPPORT_EMAIL ?? "grievance@spaceshare.example",
});
