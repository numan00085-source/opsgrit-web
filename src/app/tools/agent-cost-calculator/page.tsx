import type { Metadata } from "next";
import Link from "next/link";
import AgentCostCalculator from "./AgentCostCalculator";
import ToolNext from "@/components/ToolNext";

export const metadata: Metadata = {
  title: "AI agent cost calculator",
  description:
    "Free AI agent cost calculator: compare per-action, per-conversation, credit-pack and per-outcome pricing, and see the true cost per finished task.",
  alternates: { canonical: "/tools/agent-cost-calculator" },
};

export default function Page() {
  return (
    <div className="container-page py-14">
      <nav className="mb-6 text-sm text-ink-500"><Link href="/tools" className="hover:text-gold-700">Tools</Link> / AI agent cost calculator</nav>
      <h1 className="text-4xl font-extrabold tracking-tight text-ink-900">AI agent cost calculator</h1>
      <p className="mt-3 max-w-2xl text-lg text-ink-600">
        Vendors charge by action, conversation, credit or outcome. Enter one job and see what each quote really costs per finished task.
      </p>
      <AgentCostCalculator />
      <div className="prose mt-12 max-w-3xl">
        <h2>How the numbers work</h2>
        <ul>
          <li><strong>Per action</strong> = tasks × actions per task × price per action.</li>
          <li><strong>Per conversation</strong> = tasks × price per conversation, whatever happens inside it.</li>
          <li><strong>Credit packs</strong> = credits used, rounded up to whole packs, × price per pack.</li>
          <li><strong>Per outcome</strong> = finished tasks × price per outcome.</li>
          <li><strong>Human time</strong> = unfinished tasks × minutes each × hourly cost. It is the same for every model, and often larger than the vendor bill.</li>
          <li><strong>Cost per finished task</strong> = (vendor bill + human time) ÷ finished tasks.</li>
        </ul>
        <p>
          The starting prices are public US list prices we checked in December 2026: $0.10 per action (Salesforce Flex Credits), $2 per
          conversation (Salesforce), $200 per 25,000 credits (Microsoft Copilot Studio) and $0.99 per outcome (Intercom Fin). They change, so
          replace them with your own quotes. The full reasoning, with sources, is in{" "}
          <Link href="/blog/ai-agent-pricing-models-credits-actions-outcomes-comparison">AI agent pricing explained</Link>.
        </p>
        <p className="text-sm text-ink-500">
          This compares billing models, not product quality. Vendors count steps differently, and platform fees, licenses, setup and review
          time are not included. Your inputs stay in your browser.
        </p>
      </div>
      <ToolNext
        items={[
          { href: "/blog/ai-agent-pricing-models-credits-actions-outcomes-comparison", tag: "Guide", title: "AI agent pricing explained", body: "The same 1,000 tasks priced four ways, step by step." },
          { href: "/tools/roi-calculator", tag: "Calculator", title: "Automation ROI calculator", body: "Check payback once you know the running cost." },
          { href: "/blog/ai-workflow-cost-budget-control", tag: "Guide", title: "AI workflow cost control", body: "Set budgets, caps and alerts before the bill arrives." },
        ]}
      />
    </div>
  );
}
