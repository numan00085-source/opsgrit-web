import type { Metadata } from "next";
import Link from "next/link";
import { READINESS_DATES } from "@/lib/readiness";
import { getAllPostMeta } from "@/lib/posts";
import { SITE } from "@/lib/site";
import PostCard from "@/components/PostCard";
import NewsletterCard from "@/components/NewsletterCard";

export const metadata: Metadata = {
  title: "2027 readiness calendar for operations",
  description:
    "January to March 2027 dates for operations teams: AI rules, payroll limits, W-2 and 1099 deadlines, carrier rate increases and AI model shutdowns, with a guide for each.",
  alternates: { canonical: "/2027-readiness" },
};

const NEXT = [
  "ai-agent-kill-switch-runbook-stop-compromised-agent",
  "ai-agent-onboarding-offboarding-sop-identity-owner-sponsor",
  "ai-agent-pricing-models-credits-actions-outcomes-comparison",
  "ai-automation-roadmap-2027-operations-teams",
  "year-end-close-checklist-template",
  "vendor-w9-tin-cleanup-1099-prep-accounts-payable",
];

const FIRST = [
  { t: "Apply for an IRIS code, or book a 1099 filing service", d: "The code can take longer than the time left before February 1.", href: "/blog/irs-iris-1099-filing-fire-retired-2027-checklist" },
  { t: "List every tool that scores or ranks people", d: "It takes one message to each team, and it tells you if the AI rules touch you at all.", href: "/blog/ai-compliance-checklist-january-2027-operations-teams" },
  { t: "Check five settings before the first January payroll", d: "Wage base, deferral limit, minimum wages, state unemployment rate and year-to-date resets.", href: "/blog/january-2027-payroll-changes-checklist-employers" },
];

export default function ReadinessPage() {
  const all = getAllPostMeta();
  const next = NEXT.map((s) => all.find((p) => p.slug === s)).filter((p): p is NonNullable<typeof p> => Boolean(p));
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "2027 readiness calendar for operations",
    url: `${SITE.url}/2027-readiness`,
    hasPart: [...new Set(READINESS_DATES.map((d) => d.href))].map((h) => ({ "@type": "Article", url: SITE.url + h })),
  };
  return (
    <div className="container-page py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <nav aria-label="Breadcrumb" className="mb-8 text-sm text-ink-500"><Link href="/" className="hover:text-gold-700">Home</Link> / 2027 readiness</nav>
      <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-ink-900 sm:text-5xl">2027 readiness calendar for operations</h1>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed text-ink-600">
        Rules, rates and deadlines that change between now and the end of March, in date order. Each one links to a guide with the sources and a checklist.
      </p>

      <section className="mt-12" aria-labelledby="first">
        <h2 id="first" className="text-2xl font-extrabold tracking-tight text-ink-900">If you only do three things this week</h2>
        <ol className="mt-5 grid gap-5 md:grid-cols-3">
          {FIRST.map((f, i) => (
            <li key={f.href}>
              <Link href={f.href} className="card group block h-full p-6">
                <span className="gold-tile grid h-8 w-8 place-items-center rounded-lg text-sm font-extrabold text-ink-900">{i + 1}</span>
                <span className="mt-4 block text-lg font-bold leading-snug text-ink-900 group-hover:text-gold-700">{f.t}</span>
                <span className="mt-2 block text-sm leading-relaxed text-ink-600">{f.d}</span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14" aria-labelledby="dates">
        <h2 id="dates" className="text-2xl font-extrabold tracking-tight text-ink-900">The dates</h2>
        <ul className="card mt-5 divide-y divide-cream-300 !p-0">
          {READINESS_DATES.map((d) => (
            <li key={d.what}>
              <Link href={d.href} className="group grid gap-1 p-5 sm:grid-cols-[6rem_minmax(0,1fr)_7rem] sm:items-baseline sm:gap-5">
                <time dateTime={d.iso} className="font-extrabold text-gold-700">{d.date}</time>
                <span>
                  <span className="block font-bold leading-snug text-ink-900 group-hover:underline group-hover:underline-offset-4">{d.what}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-600">{d.detail}</span>
                </span>
                <span className="text-sm text-ink-500 sm:text-right">{d.who}</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink-500">
          Checked on December 23, 2026. US focus. This is general information, not legal or tax advice, and dates can move, so confirm with the source in each guide. Spotted a change? <Link href="/contact" className="underline underline-offset-2">Tell us</Link>.
        </p>
      </section>

      <section className="mt-14" aria-labelledby="after">
        <h2 id="after" className="text-2xl font-extrabold tracking-tight text-ink-900">Once the deadlines are handled</h2>
        <div className="mt-6 grid gap-7 md:grid-cols-2 lg:grid-cols-3">{next.map((p) => <PostCard key={p.slug} post={p} />)}</div>
      </section>
      <div className="mt-16"><NewsletterCard /></div>
    </div>
  );
}
