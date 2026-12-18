"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { estimateMonthlyCost, type CostEstimate } from "@/lib/cost-engine";
import { isWorkloadFormState, workloadStorageKey } from "@/lib/workload";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function EstimateResults() {
  const [estimate, setEstimate] = useState<CostEstimate | null>(null);
  const [message, setMessage] = useState("Calculating from your saved workload…");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(workloadStorageKey);
      if (!raw) {
        setMessage("No saved workload was found. Add a workload to get an estimate.");
        return;
      }
      const parsed: unknown = JSON.parse(raw);
      if (!isWorkloadFormState(parsed)) {
        setMessage("The saved workload is outdated or invalid. Please review it before estimating.");
        return;
      }
      setEstimate(estimateMonthlyCost(parsed.lines));
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not calculate this estimate.");
    }
  }, []);

  return (
    <main className="calculator-page">
      <nav className="topbar calculator-topbar" aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="Meterwise home"><span className="brand-mark">m</span>meterwise</Link>
        <span className="calculator-step">COST ESTIMATE <span>03 / 03</span></span>
      </nav>
      <section className="calculator-main review-main">
        <Link className="back-link" href="/calculator/review">← Back to review</Link>
        <div className="calculator-heading">
          <p className="eyebrow"><span className="status-dot" /> A transparent estimate</p>
          <h1>Your estimated<br /><span>monthly cost.</span></h1>
          <p className="hero-description">Based on your entered token volumes and public API rates. Actual invoices depend on real token use and provider billing rules.</p>
        </div>
        {message && <div className="review-notice" role="status"><span aria-hidden="true">i</span><p>{message}</p><Link className="secondary-button" href="/calculator">Edit workloads</Link></div>}
        {estimate && (
          <>
            <div className="review-card estimate-total">
              <div><span className="workload-index">MONTHLY ESTIMATE AFTER BATCH</span><h2>{money.format(estimate.monthlyAfterBatchTotal)}</h2><p>Annualized: {money.format(estimate.annualAfterBatchTotal)}</p></div>
              <div className="estimate-before"><span>Before batch savings</span><strong>{money.format(estimate.monthlyBaseTotal)}</strong><span>Batch savings</span><strong>{money.format(estimate.monthlyBatchSavings)}</strong></div>
            </div>
            <div className="review-list">
              {estimate.lines.map((line, index) => (
                <article className="review-card" key={line.lineId}>
                  <div className="review-card-title"><span className="workload-index">WORKLOAD {String(index + 1).padStart(2, "0")}</span><h2>{line.modelName}</h2><p><a href={line.pricingSource} target="_blank" rel="noreferrer">Official pricing source ↗</a></p></div>
                  <dl className="review-stats"><div><dt>Before batch</dt><dd>{money.format(line.monthlyBaseCost)} / mo</dd></div><div><dt>Batch savings</dt><dd>{money.format(line.monthlyBatchSavings)} / mo</dd></div><div><dt>After batch</dt><dd>{money.format(line.monthlyAfterBatchCost)} / mo</dd></div></dl>
                </article>
              ))}
            </div>
            <aside className="review-notice estimate-notes"><span aria-hidden="true">i</span><div><strong>How to read this estimate</strong><ul>{estimate.notes.map((note) => <li key={note}>{note}</li>)}</ul><p>Cache savings are not included yet. This keeps the estimate from assuming how many times a cached prefix is reused.</p></div></aside>
            <div className="review-actions"><Link className="secondary-button" href="/calculator">Edit workloads</Link><Link className="primary-button" href="/calculator/review">Review assumptions <span aria-hidden="true">→</span></Link></div>
          </>
        )}
      </section>
      <footer><Link className="brand footer-brand" href="/"><span className="brand-mark">m</span>meterwise</Link><span>Prices checked 2026-12-18.</span></footer>
    </main>
  );
}
