"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  isWorkloadFormState,
  taskOptions,
  workloadStorageKey,
  type WorkloadLine,
} from "@/lib/workload";

export default function WorkloadReview() {
  const [lines, setLines] = useState<WorkloadLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(workloadStorageKey);
      if (raw) {
        const parsed: unknown = JSON.parse(raw);
        if (isWorkloadFormState(parsed)) setLines(parsed.lines);
      }
    } catch {
      // The review stays usable as a clear recovery state when browser storage is blocked.
    }
    setReady(true);
  }, []);

  if (!ready) return <main className="calculator-page"><p className="review-loading" role="status">Loading your saved workload…</p></main>;

  return (
    <main className="calculator-page">
      <nav className="topbar calculator-topbar" aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="Meterwise home"><span className="brand-mark">m</span>meterwise</Link>
        <span className="calculator-step">REVIEW DETAILS <span>02 / 03</span></span>
      </nav>
      <section className="calculator-main review-main">
        <Link className="back-link" href="/calculator">← Edit workloads</Link>
        <div className="calculator-heading">
          <p className="eyebrow"><span className="status-dot" /> Your inputs, at a glance</p>
          <h1>Does this look<br /><span>about right?</span></h1>
          <p className="hero-description">Check the volumes and assumptions below. You can edit anything before we calculate costs.</p>
        </div>
        {lines.length === 0 ? (
          <div className="empty-state"><h3>No saved workload found</h3><p>Go back to add at least one workload. Your input is stored only in this browser.</p><Link className="primary-button" href="/calculator">Add a workload <span aria-hidden="true">→</span></Link></div>
        ) : (
          <div className="review-list">
            {lines.map((line, index) => (
              <article className="review-card" key={line.id}>
                <div className="review-card-title"><span className="workload-index">WORKLOAD {String(index + 1).padStart(2, "0")}</span><h2>{taskOptions.find((task) => task.value === line.taskType)?.label} on {line.model}</h2><p>{line.provider} · {line.qualityRequirement === "frontier" ? "Must stay frontier" : line.qualityRequirement === "cheapest" ? "Cheapest that works" : "Good enough is fine"}</p></div>
                <dl className="review-stats">
                  <div><dt>Requests / month</dt><dd>{line.requestsPerMonth.toLocaleString()}</dd></div>
                  <div><dt>Input tokens / request</dt><dd>{line.inputTokens.toLocaleString()}</dd></div>
                  <div><dt>Output tokens / request</dt><dd>{line.outputTokens.toLocaleString()}</dd></div>
                  <div><dt>Repeated prefix</dt><dd>{line.repeatedPrefixPercent}%</dd></div>
                  <div><dt>Can wait up to 24h</dt><dd>{line.batchEligiblePercent}%</dd></div>
                </dl>
              </article>
            ))}
            <div className="review-notice"><span aria-hidden="true">i</span><p>Prices are estimates from official provider API pricing pages, checked 2026-12-18. Review each workload&apos;s source and assumptions on the next screen.</p></div>
            <div className="review-actions"><Link className="secondary-button" href="/calculator">← Make changes</Link><Link className="primary-button" href="/calculator/estimate">See cost estimate <span aria-hidden="true">→</span></Link></div>
          </div>
        )}
      </section>
      <footer><Link className="brand footer-brand" href="/"><span className="brand-mark">m</span>meterwise</Link><span>Review before calculating.</span></footer>
    </main>
  );
}
