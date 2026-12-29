"use client";

import { useState } from "react";
import { estimateMonthlyCost } from "@/lib/cost-engine";
import { validateWorkloads, type WorkloadLine } from "@/lib/workload";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function LiveEstimate({ lines, paused = false }: { lines: WorkloadLine[]; paused?: boolean }) {
  const [shareState, setShareState] = useState("");
  const [reportUrl, setReportUrl] = useState("");
  const [leadMessage, setLeadMessage] = useState("");
  const [leadBusy, setLeadBusy] = useState(false);
  if (lines.length === 0) return null;

  if (paused) return <section className="live-estimate"><h2>Cost estimate paused</h2><p>Review the AI-suggested fields above and confirm them before calculating.</p></section>;

  const errors = validateWorkloads(lines);
  if (errors.length > 0) {
    return <section className="live-estimate"><h2>Cost estimate</h2><p>Complete the workload details above to see the live estimate and model comparison.</p></section>;
  }

  const estimate = estimateMonthlyCost(lines);

  return (
    <section className="live-estimate" aria-labelledby="estimate-title">
      <div className="estimate-section-heading">
        <p className="eyebrow"><span className="status-dot" /> Updates as you edit</p>
        <h2 id="estimate-title">Your cost estimate</h2>
        <p>Change any workload above and these totals recalculate right away.</p>
      </div>
      <div className="live-estimate-summary">
        <div><span>Current models - list price</span><strong>{money.format(estimate.monthlyBaseTotal)}</strong></div>
        <div><span>Optimized estimate</span><strong>{money.format(estimate.optimizedMonthlyTotal)}</strong></div>
        <div aria-live="polite" aria-atomic="true"><span>Estimated monthly savings</span><strong>{estimate.estimatedMonthlySavings >= 0 ? money.format(estimate.estimatedMonthlySavings) : `-${money.format(Math.abs(estimate.estimatedMonthlySavings))}`}</strong></div>
        <div><span>Estimated annual savings</span><strong>{estimate.estimatedAnnualSavings >= 0 ? money.format(estimate.estimatedAnnualSavings) : `-${money.format(Math.abs(estimate.estimatedAnnualSavings))}`}</strong></div>
      </div>

      <div className="selected-workload-costs">
        <h3>Current list price and combined scenario by workload</h3>
        {estimate.lines.map((line, index) => (
          <div className="selected-cost-row" key={line.lineId}>
            <span>Workload {index + 1} - {line.taskType}<small>{line.provider} / {line.modelName} → {line.recommendedProvider} / {line.recommendedModelName}</small></span>
            <strong>{money.format(line.monthlyBaseCost)} → {money.format(line.recommendedMonthlyAfterBatchCost)} / month<small>{line.estimatedModelChange > 0 ? `Model change: ${money.format(line.estimatedModelChange)} lower before other savings` : line.estimatedModelChange < 0 ? `Model change: ${money.format(Math.abs(line.estimatedModelChange))} higher before other savings` : "Model change: same list-price estimate"}<br />{line.recommendationReason}</small></strong>
          </div>
        ))}
      </div>

      <div className="savings-message" role="status">
        {estimate.estimatedMonthlySavings > 0
          ? <p>Using the quality-fit model, selected batch/cache/routing assumptions, and Meterline&apos;s hypothetical 20% committed-capacity offer gives a scenario saving of about <strong>{money.format(estimate.estimatedMonthlySavings)} per month</strong> ({money.format(estimate.estimatedAnnualSavings)} per year).</p>
          : estimate.estimatedMonthlySavings < 0
            ? <p>The quality preference makes the suggested setup about <strong>{money.format(Math.abs(estimate.estimatedMonthlySavings))} more per month</strong> than current list-price use. Check the quality requirement and test whether the suggested models are needed.</p>
            : <p>The current list-price estimate and the combined scenario estimate are the same. Check the assumptions and each savings lever below.</p>}
        {estimate.estimatedMonthlySavings > 1_000 && <p className="meterline-callout">A team with this much possible savings may want to ask Meterline about committed API capacity.</p>}
        {estimate.estimatedMonthlySavings >= 0 && estimate.estimatedMonthlySavings < 50 && <p>Estimated savings are under $50 per month. This setup may already be efficient. <a href="#share-report">Save the report below to opt into the price-change alert waitlist.</a> Price alerts are not sent automatically yet.</p>}
      </div>

      <div className="share-report-panel" id="share-report">
        <h3>Save and share this estimate</h3>
        <p>Creates a public link with your workload assumptions and recalculated estimate. It does not include your email.</p>
        <button className="secondary-button" type="button" onClick={async () => {
          setShareState("Saving report...");
          try {
            const response = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lines }) });
            const result = await response.json() as { reportUrl?: string; error?: string };
            if (!response.ok || !result.reportUrl) throw new Error(result.error ?? "Could not save report.");
            setReportUrl(result.reportUrl);
            setShareState("Report saved. Copy the link below.");
          } catch (error) { setShareState(error instanceof Error ? error.message : "Report saving is unavailable."); }
        }}>Save shareable report</button>
        {reportUrl && <p><a href={reportUrl}>{reportUrl}</a> <button className="text-button" type="button" onClick={() => void navigator.clipboard.writeText(reportUrl).then(() => setShareState("Link copied."), () => setShareState("Select and copy the link above."))}>Copy link</button></p>}
        {shareState && <p role="status">{shareState}</p>}
        {reportUrl && <form className="report-email-form" onSubmit={async (event) => {
          event.preventDefault();
          const form = event.currentTarget;
          const data = new FormData(form);
          setLeadBusy(true); setLeadMessage("");
          try {
            const response = await fetch("/api/leads", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: reportUrl.split("/").pop(), email: data.get("email"), company: data.get("company"), role: data.get("role"), spendRange: data.get("spendRange"), wantsPriceAlert: data.get("priceAlert") === "on", consent: data.get("consent") === "on" }) });
            const result = await response.json() as { message?: string; error?: string };
            if (!response.ok) throw new Error(result.error ?? "Could not submit the request.");
            setLeadMessage(result.message ?? "Request received.");
          } catch (error) { setLeadMessage(error instanceof Error ? error.message : "Could not submit the request."); }
          finally { setLeadBusy(false); }
        }}>
          <h4>Email me a copy</h4>
          <label className="field"><span>Email address</span><input type="email" name="email" maxLength={254} autoComplete="email" required /></label>
          <details><summary>Optional details</summary><div className="field-grid"><label className="field"><span>Company</span><input name="company" maxLength={160} autoComplete="organization" /></label><label className="field"><span>Role</span><input name="role" maxLength={120} autoComplete="organization-title" /></label><label className="field"><span>Approximate monthly AI spend</span><select name="spendRange"><option value="">Choose if you want</option><option value="under-1k">Under $1,000</option><option value="1k-5k">$1,000–$5,000</option><option value="5k-20k">$5,000–$20,000</option><option value="20k-plus">$20,000+</option><option value="prefer-not-to-say">Prefer not to say</option></select></label></div></details>
          <label className="consent-field"><input name="consent" type="checkbox" required /><span>Email me a copy of this report. My email address is not shown on the public report.</span></label>
          <label className="consent-field"><input name="priceAlert" type="checkbox" /><span>Also add me to the price-change alert waitlist. Alerts are not sent automatically yet.</span></label>
          <button className="secondary-button" type="submit" disabled={leadBusy}>{leadBusy ? "Sending..." : "Email my report"}</button>
          {leadMessage && <p role="status">{leadMessage}</p>}
        </form>}
      </div>

      <section className="savings-breakdown" aria-labelledby="savings-title">
        <div className="comparison-heading"><h3 id="savings-title">Where the estimate changes</h3><p>Model fit is chosen first. Batch, routing, and cache reuse use separate request shares so the same request does not receive two provider discounts. The hypothetical 20% committed-capacity offer applies last.</p></div>
        <div className="savings-bars">
          {([
            ["Model change", estimate.savingsByLever.modelChange],
            ["Batch discount", estimate.savingsByLever.batch],
            ["Prompt caching", estimate.savingsByLever.caching],
            ["Request routing", estimate.savingsByLever.routing],
            ["Meterline committed capacity", estimate.savingsByLever.committedCapacity],
          ] as const).map(([label, amount]) => {
            const maxAmount = Math.max(estimate.savingsByLever.modelChange, estimate.savingsByLever.batch, estimate.savingsByLever.caching ?? 0, estimate.savingsByLever.routing, estimate.savingsByLever.committedCapacity, 0);
            const width = amount === null || amount <= 0 || maxAmount === 0 ? 0 : Math.max(2, amount / maxAmount * 100);
            return <div className="savings-bar-row" key={label}>
              <span>{label}</span><div className="savings-bar-track" aria-hidden="true"><i style={{ width: `${width}%` }} /></div>
              <strong>{amount === null ? "Not estimated" : amount < 0 ? `Adds ${money.format(Math.abs(amount))}/mo` : `${money.format(amount)}/mo`}</strong>
            </div>;
          })}
        </div>
      </section>

      <div className="comparison-heading">
        <h3>Compare models for each workload</h3>
        <p>Each workload is ranked on its own token mix, request volume, batch eligibility, and quality preference. Rows show model cost with batch eligibility; the combined scenario assumptions are summarized above.</p>
      </div>
      <div className="comparison-table-wrap" tabIndex={0} role="region" aria-label="Per-workload model cost comparisons">
        <table className="comparison-table">
          <thead><tr><th scope="col">Model</th><th scope="col">Quality fit</th><th scope="col">Positioning</th><th scope="col">Est. / month</th><th scope="col">vs. current model</th><th scope="col">Source</th></tr></thead>
          {estimate.lines.map((line, index) => (
            <tbody key={line.lineId}>
              <tr className="comparison-workload-heading"><th colSpan={6} scope="rowgroup">
                Workload {index + 1} - {line.taskType} - {line.qualityRequirement.replace("-", " ")} - current: {line.modelName} ({money.format(line.monthlyAfterBatchCost)}/month)
              </th></tr>
              {line.comparisons.map((item) => (
                <tr key={item.modelId} className={item.isCurrent ? "comparison-current" : undefined}>
                  <th scope="row"><strong>{item.modelName}</strong><span>{item.provider}{item.isCurrent ? " - Current choice" : ""}{item.isLowestCostFit ? " - Lowest-cost fit" : ""}{item.isTopThreeQualityFit ? " - Top 3 fit" : ""}</span></th>
                  <td>{item.meetsQualityPreference ? `${item.qualityTier} - meets preference` : `${item.qualityTier} - below preference`}</td>
                  <td>{item.positioning}</td>
                  <td>{money.format(item.monthlyAfterBatchCost)}</td>
                  <td>{item.isCurrent ? "Baseline" : item.differenceFromCurrent < 0 ? `${money.format(Math.abs(item.differenceFromCurrent))} less` : item.differenceFromCurrent > 0 ? `${money.format(item.differenceFromCurrent)} more` : "Same"}</td>
                  <td><a href={item.pricingSource} target="_blank" rel="noreferrer">Official source</a></td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <aside className="live-estimate-notes">
        <strong>How to interpret this comparison</strong>
        <ul>{estimate.notes.map((note) => <li key={note}>{note}</li>)}</ul>
        <p>All priced models stay visible; quality-fit labels follow the documented starting tiers and the lowest-cost fit is only a candidate. These tiers are not measured quality scores. Models may use different token counts or reasoning effort on the same task. Test quality on your own examples before switching.</p>
      </aside>
    </section>
  );
}
