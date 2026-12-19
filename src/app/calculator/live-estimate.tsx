"use client";

import { estimateMonthlyCost } from "@/lib/cost-engine";
import { validateWorkloads, type WorkloadLine } from "@/lib/workload";

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function LiveEstimate({ lines, paused = false }: { lines: WorkloadLine[]; paused?: boolean }) {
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
        <h3>Current and suggested model by workload</h3>
        {estimate.lines.map((line, index) => (
          <div className="selected-cost-row" key={line.lineId}>
            <span>Workload {index + 1} - {line.taskType}<small>{line.provider} / {line.modelName} → {line.recommendedProvider} / {line.recommendedModelName}</small></span>
            <strong>{money.format(line.monthlyAfterBatchCost)} → {money.format(line.recommendedMonthlyAfterBatchCost)} / month<small>{line.estimatedModelChange > 0 ? `Model change: ${money.format(line.estimatedModelChange)} lower before batch` : line.estimatedModelChange < 0 ? `Model change: ${money.format(Math.abs(line.estimatedModelChange))} higher before batch` : "Model change: same list-price estimate"}</small></strong>
          </div>
        ))}
      </div>

      <div className="savings-message" role="status">
        {estimate.estimatedMonthlySavings > 0
          ? <p>Using the suggested quality-fit models and eligible batch pricing could save about <strong>{money.format(estimate.estimatedMonthlySavings)} per month</strong> ({money.format(estimate.estimatedAnnualSavings)} per year) before cache, routing, or committed-capacity savings.</p>
          : estimate.estimatedMonthlySavings < 0
            ? <p>The quality preference makes the suggested setup about <strong>{money.format(Math.abs(estimate.estimatedMonthlySavings))} more per month</strong> than current list-price use. Check the quality requirement and test whether the suggested models are needed.</p>
            : <p>The current list-price estimate and the quality-fit estimate are the same. The remaining saving levers are not yet modeled.</p>}
        {estimate.estimatedMonthlySavings > 1_000 && <p className="meterline-callout">A team with this much possible savings may want to ask Meterline about committed API capacity.</p>}
        {estimate.estimatedMonthlySavings >= 0 && estimate.estimatedMonthlySavings < 50 && <p>Estimated savings are under $50 per month. This setup may already be efficient; a price-change alert could be more useful than a sales call.</p>}
      </div>

      <section className="savings-breakdown" aria-labelledby="savings-title">
        <div className="comparison-heading"><h3 id="savings-title">Where the estimate changes</h3><p>The calculation applies model fit first, then batch pricing. Unmodeled levers stay visible so missing assumptions are not mistaken for zero-cost savings.</p></div>
        <div className="savings-bars">
          {([
            ["Model change", estimate.savingsByLever.modelChange],
            ["Batch discount", estimate.savingsByLever.batch],
            ["Prompt caching", estimate.savingsByLever.caching],
            ["Request routing", estimate.savingsByLever.routing],
            ["Meterline committed capacity", estimate.savingsByLever.committedCapacity],
          ] as const).map(([label, amount]) => {
            const maxAmount = Math.max(estimate.savingsByLever.modelChange, estimate.savingsByLever.batch, 0);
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
