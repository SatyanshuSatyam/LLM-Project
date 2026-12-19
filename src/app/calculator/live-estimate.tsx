"use client";

import { estimateMonthlyCost } from "@/lib/cost-engine";
import { validateWorkloads, type WorkloadLine } from "@/lib/workload";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function LiveEstimate({ lines }: { lines: WorkloadLine[] }) {
  if (lines.length === 0) return null;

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
        <div aria-live="polite" aria-atomic="true"><span>Current model choices - monthly</span><strong>{money.format(estimate.monthlyAfterBatchTotal)}</strong></div>
        <div><span>Before batch discounts</span><strong>{money.format(estimate.monthlyBaseTotal)}</strong></div>
        <div><span>Estimated batch savings</span><strong>{money.format(estimate.monthlyBatchSavings)}</strong></div>
        <div><span>Annualized after batch</span><strong>{money.format(estimate.annualAfterBatchTotal)}</strong></div>
      </div>

      <div className="selected-workload-costs">
        <h3>Current selections by workload</h3>
        {estimate.lines.map((line, index) => (
          <div className="selected-cost-row" key={line.lineId}>
            <span>Workload {index + 1} - {line.provider} / {line.modelName}</span>
            <strong>{money.format(line.monthlyAfterBatchCost)} / month</strong>
          </div>
        ))}
      </div>

      <div className="comparison-heading">
        <h3>Compare models for each workload</h3>
        <p>Each workload is ranked on its own token mix, request volume, batch eligibility, and quality preference. Different workloads can have different lowest-cost fits.</p>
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
                  <th scope="row"><strong>{item.modelName}</strong><span>{item.provider}{item.isCurrent ? " - Current choice" : ""}{item.isLowestCostFit ? " - Lowest-cost fit" : ""}</span></th>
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
