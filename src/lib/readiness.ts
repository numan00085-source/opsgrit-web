export interface ReadinessDate {
  date: string;
  iso: string;
  what: string;
  detail: string;
  href: string;
  who: string;
  home?: boolean;
}

const B = "/blog/";

/** Dates checked against the sources listed in each linked guide on December 23, 2026. */
export const READINESS_DATES: ReadinessDate[] = [
  { iso: "2026-12-21", date: "Dec 21", what: "UPS 2027 rates and surcharges are in effect", detail: "Announced average of 5.9%. Residential and delivery-area charges rise faster.", who: "Shipping", href: B + "2027-shipping-rate-increases-ups-fedex-usps-small-business-plan" },
  { iso: "2027-01-01", date: "Jan 1", what: "AI decision rules begin in Colorado and California", detail: "Notices, explanations and review requests for tools that influence hiring, credit, housing and similar decisions.", who: "Compliance", href: B + "ai-compliance-checklist-january-2027-operations-teams", home: true },
  { iso: "2027-01-01", date: "Jan 1", what: "New minimum wages in 16 states and a $192,300 Social Security wage base", detail: "January 1 is a Friday, so many pay weeks contain two rates.", who: "Payroll", href: B + "january-2027-payroll-changes-checklist-employers", home: true },
  { iso: "2027-01-04", date: "Jan 4", what: "FedEx 2027 rates take effect", detail: "Another set of changes follows on January 18 and February 1.", who: "Shipping", href: B + "2027-shipping-rate-increases-ups-fedex-usps-small-business-plan" },
  { iso: "2027-01-14", date: "Jan 14", what: "Older OpenAI models are listed for shutdown", detail: "gpt-4o and gpt-4.1 snapshots appear on a published deprecation list. Confirm on OpenAI's page.", who: "Automation", href: B + "openai-agent-builder-shutdown-migration-checklist", home: true },
  { iso: "2027-01-17", date: "Jan 17", what: "USPS prices rise and an 11% fuel surcharge starts", detail: "The surcharge replaces the temporary 8% charge. New fees apply to wrong weights and unreadable labels.", who: "Shipping", href: B + "2027-shipping-rate-increases-ups-fedex-usps-small-business-plan", home: true },
  { iso: "2027-02-01", date: "Feb 1", what: "W-2 and 1099-NEC forms are due", detail: "1099s now go through IRIS because the IRS retired FIRE. A new access code can take up to 45 days.", who: "Finance", href: B + "irs-iris-1099-filing-fire-retired-2027-checklist", home: true },
  { iso: "2027-03-31", date: "Mar 31", what: "1099-MISC forms are due if you e-file", detail: "Paper filers have until March 1.", who: "Finance", href: B + "irs-iris-1099-filing-fire-retired-2027-checklist" },
];

/** Home page band: only dates still ahead at build time, so the section empties itself instead of going stale. */
export function upcomingForHome(): ReadinessDate[] {
  const today = new Date().toISOString().slice(0, 10);
  return READINESS_DATES.filter((d) => d.home && d.iso >= today);
}
