import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { loadPublicReport } from "@/lib/report-store";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
type Props = { params: Promise<{ token: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { token } = await params;
  const report = await loadPublicReport(token).catch(() => null);
  const description = report ? `Estimated monthly savings: ${money.format(report.estimate.estimatedMonthlySavings)}.` : "A shared Meterwise workload estimate.";
  const image = `/report/${token}/opengraph-image`;
  return {
    title: "Shared LLM cost estimate | Meterwise",
    description,
    openGraph: { title: "Shared LLM cost estimate | Meterwise", description, type: "website", images: [{ url: image, width: 1200, height: 630, alt: "Shared Meterwise LLM cost estimate" }] },
    twitter: { card: "summary_large_image", title: "Shared LLM cost estimate | Meterwise", description, images: [image] },
  };
}

export default async function ReportPage({ params }: Props) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{40,}$/.test(token)) notFound();
  const report = await loadPublicReport(token).catch(() => null);
  if (!report) notFound();
  return <main className="report-page"><Link className="brand" href="/"><span className="brand-mark">m</span>meterwise</Link><p className="eyebrow">SHARED COST ESTIMATE</p><h1>LLM workload cost estimate</h1><p>Created {new Date(report.createdAt).toLocaleDateString("en-US", { dateStyle: "medium", timeZone: "UTC" })}. This is a scenario based on the saved assumptions, not a provider quote.</p>
    <div className="live-estimate-summary"><div><span>Current list price</span><strong>{money.format(report.estimate.monthlyBaseTotal)}</strong></div><div><span>Optimized scenario</span><strong>{money.format(report.estimate.optimizedMonthlyTotal)}</strong></div><div><span>Estimated monthly change</span><strong>{money.format(report.estimate.estimatedMonthlySavings)}</strong></div></div>
    <h2>Workloads</h2><div className="workload-list">{report.lines.map((line, i) => { const estimate = report.estimate.lines[i]; return <article className="workload-card" key={line.id}><h3>Workload {i + 1}: {line.taskType}</h3><p>{line.provider} / {line.model} · {line.requestsPerMonth.toLocaleString()} requests/month</p><p>{line.inputTokens.toLocaleString()} input + {line.outputTokens.toLocaleString()} output tokens/request</p><p>{line.repeatedPrefixPercent}% repeated prefix · cache write every {line.cacheRequestsPerWrite} requests · batch {line.batchEligiblePercent}% · routing {line.routingEligiblePercent}%</p><p>Current estimated cost: {money.format(estimate.monthlyBaseCost)}/month</p><p>Suggested scenario: {estimate.recommendedProvider} / {estimate.recommendedModelName} · {money.format(estimate.recommendedMonthlyAfterBatchCost)}/month</p><p>{estimate.recommendationReason}</p></article>; })}</div>
    <ul className="live-estimate-notes">{report.estimate.notes.map((note) => <li key={note}>{note}</li>)}</ul><Link className="primary-button" href="/calculator">Build your own estimate</Link></main>;
}
