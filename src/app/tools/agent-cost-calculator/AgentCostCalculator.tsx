"use client";

import { useEffect, useMemo, useState } from "react";

interface Field { key: string; label: string; hint: string; step: number; prefix?: string }

const JOB: Field[] = [
  { key: "tasks", label: "Tasks per month", hint: "How many jobs will the agent attempt?", step: 50 },
  { key: "actions", label: "Actions per task", hint: "Billable steps. Measure on 50 real tasks.", step: 1 },
  { key: "success", label: "Finished without a person (%)", hint: "Partly finished counts as unfinished.", step: 5 },
  { key: "minutes", label: "Minutes a person needs per unfinished task", hint: "Time to pick up and complete it.", step: 1 },
  { key: "rate", label: "Loaded hourly cost of that person", hint: "Pay plus benefits and overhead.", step: 1, prefix: "$" },
];
const PRICES: Field[] = [
  { key: "pAction", label: "Price per action", hint: "Usage pricing.", step: 0.01, prefix: "$" },
  { key: "pConv", label: "Price per conversation", hint: "Flat per session.", step: 0.1, prefix: "$" },
  { key: "pOutcome", label: "Price per outcome", hint: "Charged only on success.", step: 0.01, prefix: "$" },
  { key: "pPack", label: "Price per credit pack", hint: "Prepaid, monthly.", step: 10, prefix: "$" },
  { key: "packSize", label: "Credits in one pack", hint: "Unused credits are counted as cost.", step: 1000 },
  { key: "credits", label: "Credits per task", hint: "Example: 6 actions × 5 credits + 2 for a reply.", step: 1 },
];
const DEFAULTS: Record<string, number> = {
  tasks: 1000, actions: 6, success: 60, minutes: 8, rate: 32,
  pAction: 0.1, pConv: 2, pOutcome: 0.99, pPack: 200, packSize: 25000, credits: 32,
};
const KEYS = Object.keys(DEFAULTS);

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");
const usd2 = (n: number) => (Number.isFinite(n) ? "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "n/a");

export default function AgentCostCalculator() {
  const [v, setV] = useState<Record<string, number>>(DEFAULTS);
  const [ready, setReady] = useState(false);
  const [note, setNote] = useState("");

  // Load numbers from a shared link.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const next = { ...DEFAULTS };
    let any = false;
    for (const k of KEYS) {
      const raw = q.get(k);
      const n = raw === null || raw === "" ? NaN : Number(raw);
      if (Number.isFinite(n) && n >= 0 && n <= 1e9) {
        next[k] = k === "success" ? Math.min(100, n) : n;
        any = true;
      }
    }
    if (any) setV(next);
    setReady(true);
  }, []);

  // Keep the address bar in step so the page can be shared or bookmarked.
  useEffect(() => {
    if (!ready) return;
    const changed = KEYS.some((k) => v[k] !== DEFAULTS[k]);
    const q = new URLSearchParams(KEYS.map((k) => [k, String(v[k])]));
    try {
      window.history.replaceState(null, "", window.location.pathname + (changed ? `?${q}` : ""));
    } catch {
      /* ignore */
    }
  }, [v, ready]);

  const r = useMemo(() => {
    const done = v.tasks * (v.success / 100);
    const human = ((v.tasks - done) * v.minutes * v.rate) / 60;
    const packs = v.packSize > 0 ? Math.ceil((v.tasks * v.credits) / v.packSize) : 0;
    const rows = [
      { name: "Per action", bill: v.tasks * v.actions * v.pAction, note: `${(v.tasks * v.actions).toLocaleString("en-US")} actions` },
      { name: "Per conversation", bill: v.tasks * v.pConv, note: `${v.tasks.toLocaleString("en-US")} conversations` },
      { name: "Credit packs", bill: packs * v.pPack, note: `${packs.toLocaleString("en-US")} pack${packs === 1 ? "" : "s"}` },
      { name: "Per outcome", bill: done * v.pOutcome, note: `${Math.round(done).toLocaleString("en-US")} outcomes` },
    ].map((x) => ({ ...x, vendorEach: done > 0 ? x.bill / done : Infinity, each: done > 0 ? (x.bill + human) / done : Infinity }));
    rows.sort((a, b) => a.bill - b.bill);
    return { done, human, rows, byHand: (v.minutes * v.rate) / 60, breakEven: v.pAction > 0 ? v.pConv / v.pAction : 0 };
  }, [v]);

  const max = Math.max(1, ...r.rows.map((x) => x.bill));
  const set = (k: string, raw: string) => {
    const n = raw === "" ? 0 : Number(raw);
    if (!Number.isFinite(n) || n < 0) return;
    setV((p) => ({ ...p, [k]: k === "success" ? Math.min(100, n) : n }));
  };
  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setNote(msg);
    } catch {
      setNote("Copy is blocked in this browser.");
    }
    setTimeout(() => setNote(""), 2200);
  };
  const summary = () =>
    `AI agent cost estimate (OpsGrit calculator)\n${v.tasks} tasks a month, ${v.success}% finished without a person\n` +
    r.rows.map((x) => `${x.name}: ${usd(x.bill)} a month, ${usd2(x.vendorEach)} per finished task`).join("\n") +
    `\nHuman time on unfinished tasks: ${usd(r.human)} a month\n${window.location.href}`;

  const input = (f: Field) => (
    <label key={f.key} className="block">
      <span className="text-sm font-semibold text-ink-900">{f.label}</span>
      <div className="mt-1.5 flex items-center rounded-lg border border-cream-300 bg-white focus-within:border-gold-500">
        {f.prefix && <span className="pl-3 text-ink-500">{f.prefix}</span>}
        <input type="number" inputMode="decimal" min={0} max={f.key === "success" ? 100 : undefined} step={f.step} value={v[f.key]} onChange={(e) => set(f.key, e.target.value)} className="w-full rounded-lg bg-transparent px-3 py-2.5 text-ink-900 outline-none" />
      </div>
      <span className="mt-1 block text-xs text-ink-500">{f.hint}</span>
    </label>
  );

  return (
    <>
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <fieldset className="card min-w-0 p-6">
          <legend className="sr-only">The job</legend>
          <h2 className="text-lg font-extrabold text-ink-900">1. The job</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">{JOB.map(input)}</div>
        </fieldset>
        <fieldset className="card min-w-0 p-6">
          <legend className="sr-only">The quotes</legend>
          <h2 className="text-lg font-extrabold text-ink-900">2. The quotes</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">{PRICES.map(input)}</div>
        </fieldset>
      </div>

      <section className="mt-8 rounded-2xl bg-night-950 p-6 text-white sm:p-8" aria-live="polite" aria-labelledby="agent-cost-result">
        <h2 id="agent-cost-result" className="text-xs font-bold uppercase tracking-[0.18em] text-gold-300">Lowest vendor bill first</h2>
        <ul className="mt-5 space-y-5">
          {r.rows.map((x, i) => (
            <li key={x.name}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="font-bold">{x.name} <span className="text-sm font-normal text-slate-400">{x.note}</span></span>
                <span><strong className="text-xl">{usd(x.bill)}</strong> <span className="text-sm text-slate-400">a month</span></span>
              </div>
              <div className="mt-2 h-2.5 rounded-full bg-white/10"><div className={`h-2.5 rounded-full ${i === 0 ? "bg-gold-400" : "bg-slate-500"}`} style={{ width: `${Math.max(1, (x.bill / max) * 100)}%` }} /></div>
              <p className="mt-1.5 text-sm text-slate-300">{usd2(x.vendorEach)} per finished task, {usd2(x.each)} with human time included</p>
            </li>
          ))}
        </ul>
        <dl className="mt-7 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
          <div><dt className="text-sm text-slate-400">Human time on unfinished tasks</dt><dd className="mt-1 text-xl font-extrabold">{usd(r.human)} <span className="text-sm font-normal text-slate-400">a month</span></dd></div>
          <div><dt className="text-sm text-slate-400">Cost of one task done by hand</dt><dd className="mt-1 text-xl font-extrabold">{usd2(r.byHand)}</dd></div>
          <div><dt className="text-sm text-slate-400">Conversation beats per action above</dt><dd className="mt-1 text-xl font-extrabold">{r.breakEven.toFixed(1).replace(/\.0$/, "")} <span className="text-sm font-normal text-slate-400">actions per task</span></dd></div>
        </dl>
        {r.done > 0 && r.rows[0].each >= r.byHand && (
          <p className="mt-6 rounded-lg bg-white/10 p-3 text-sm text-slate-200">Even the cheapest option costs as much per finished task as doing it by hand. Improve the success rate before you negotiate the price.</p>
        )}
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" className="btn-primary" onClick={() => copy(window.location.href, "Link copied. It opens with your numbers.")}>Copy link with my numbers</button>
        <button type="button" className="btn-ghost" onClick={() => copy(summary(), "Summary copied.")}>Copy summary</button>
        <button type="button" className="text-sm font-semibold text-gold-700 underline underline-offset-2" onClick={() => setV(DEFAULTS)}>Reset to example</button>
        <span className="text-sm text-ink-500" role="status" aria-live="polite">{note}</span>
      </div>
    </>
  );
}
