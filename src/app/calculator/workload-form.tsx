"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  createWorkloadLine,
  isWorkloadFormState,
  modelOptions,
  maxWorkloads,
  providers,
  qualityOptions,
  taskOptions,
  workloadStorageKey,
  validateWorkloads,
  type Provider,
  type WorkloadLine,
} from "@/lib/workload";

function NumberField({ label, value, onChange, min = 0, max, suffix }: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <span className="input-with-suffix">
        <input type="number" min={min} max={max} step="1" value={value} onChange={(event) => onChange(Math.max(min, Math.min(max ?? Number.MAX_SAFE_INTEGER, Number(event.target.value) || 0)))} />
        {suffix && <span className="input-suffix">{suffix}</span>}
      </span>
    </label>
  );
}

export default function WorkloadForm() {
  const router = useRouter();
  const [lines, setLines] = useState<WorkloadLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [saveMessage, setSaveMessage] = useState("Loading saved workloads…");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(workloadStorageKey);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (isWorkloadFormState(parsed)) {
          setLines(parsed.lines);
          setSaveMessage("Your workloads were restored from this browser.");
        } else {
          localStorage.removeItem(workloadStorageKey);
          setSaveMessage("The saved form was outdated or invalid, so a fresh form is ready.");
        }
      } else {
        setSaveMessage("Your draft saves automatically in this browser.");
      }
    } catch {
      setSaveMessage("Browser storage is unavailable; your draft may not persist after closing this tab.");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(workloadStorageKey, JSON.stringify({ version: 1, lines }));
      setSaveMessage("Draft saved in this browser.");
    } catch {
      setSaveMessage("Could not save in this browser. Your draft may not persist after closing this tab.");
    }
  }, [lines, loaded]);

  function updateLine(id: string, update: Partial<WorkloadLine>) {
    setLines((current) => current.map((line) => line.id === id ? { ...line, ...update } : line));
  }

  function addLine() {
    if (lines.length >= maxWorkloads) return;
    setValidationErrors([]);
    setLines((current) => [...current, createWorkloadLine()]);
  }

  function reviewWorkload() {
    const errors = validateWorkloads(lines);
    setValidationErrors(errors);
    if (errors.length === 0) router.push("/calculator/review");
  }

  return (
    <main className="calculator-page">
      <nav className="topbar calculator-topbar" aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="Meterwise home"><span className="brand-mark">m</span>meterwise</Link>
        <span className="calculator-step">WORKLOAD INPUT <span>01 / 03</span></span>
      </nav>
      <section className="calculator-main">
        <Link className="back-link" href="/">← Back to overview</Link>
        <div className="calculator-heading">
          <p className="eyebrow"><span className="status-dot" /> Start with what you know</p>
          <h1>What does your<br />workload <span>look like?</span></h1>
          <p className="hero-description">Add each kind of AI work separately. Estimates come later, after you review these details.</p>
        </div>

        <div className="form-toolbar">
          <div><h2>Your workloads <span className="line-count">{lines.length}</span></h2><p>Different tasks or models belong on separate lines.</p></div>
          <button className="secondary-button" type="button" onClick={addLine} disabled={lines.length >= maxWorkloads}>＋ Add workload</button>
        </div>

        {lines.length === 0 ? (
          <div className="empty-state"><span className="empty-icon" aria-hidden="true">＋</span><h3>Start with one workload</h3><p>For example, a customer support assistant or a nightly ticket tagging job.</p><button className="primary-button" type="button" onClick={addLine}>Add your first workload <span aria-hidden="true">→</span></button></div>
        ) : (
          <div className="workload-list">
            {lines.map((line, index) => (
              <article className="workload-card" key={line.id}>
                <div className="workload-card-heading"><div><span className="workload-index">WORKLOAD {String(index + 1).padStart(2, "0")}</span><h3>{line.taskType === "chat" ? "AI workload" : taskOptions.find((task) => task.value === line.taskType)?.label}</h3></div>
                  <button className="remove-button" type="button" aria-label={`Remove workload ${index + 1}`} onClick={() => setLines((current) => current.filter((item) => item.id !== line.id))}>Remove</button>
                </div>
                <div className="field-grid">
                  <label className="field"><span>Provider</span><select value={line.provider} onChange={(event) => { const provider = event.target.value as Provider; updateLine(line.id, { provider, model: modelOptions[provider][0] }); }}>{providers.map((provider) => <option key={provider}>{provider}</option>)}</select></label>
                  <label className="field"><span>Current model</span><select value={line.model} onChange={(event) => updateLine(line.id, { model: event.target.value })}>{modelOptions[line.provider].map((model) => <option key={model}>{model}</option>)}</select></label>
                  <NumberField label="Requests per month" value={line.requestsPerMonth} onChange={(requestsPerMonth) => updateLine(line.id, { requestsPerMonth })} />
                  <label className="field"><span>Task type</span><select value={line.taskType} onChange={(event) => updateLine(line.id, { taskType: event.target.value as WorkloadLine["taskType"] })}>{taskOptions.map((task) => <option value={task.value} key={task.value}>{task.label}</option>)}</select></label>
                  <NumberField label="Input tokens per request" value={line.inputTokens} onChange={(inputTokens) => updateLine(line.id, { inputTokens })} />
                  <NumberField label="Output tokens per request" value={line.outputTokens} onChange={(outputTokens) => updateLine(line.id, { outputTokens })} />
                  <label className="field"><span>Quality requirement</span><select value={line.qualityRequirement} onChange={(event) => updateLine(line.id, { qualityRequirement: event.target.value as WorkloadLine["qualityRequirement"] })}>{qualityOptions.map((quality) => <option value={quality.value} key={quality.value}>{quality.label}</option>)}</select></label>
                  <NumberField label="Repeated input prefix" value={line.repeatedPrefixPercent} onChange={(repeatedPrefixPercent) => updateLine(line.id, { repeatedPrefixPercent })} max={100} suffix="%" />
                  <NumberField label="Requests that can wait 24h" value={line.batchEligiblePercent} onChange={(batchEligiblePercent) => updateLine(line.id, { batchEligiblePercent })} max={100} suffix="%" />
                </div>
              </article>
            ))}
            <button className="add-another" type="button" onClick={addLine} disabled={lines.length >= maxWorkloads}>＋ Add another workload</button>
          </div>
        )}
        {validationErrors.length > 0 && <div className="validation-summary" role="alert"><strong>Check these details before continuing:</strong><ul>{validationErrors.map((error) => <li key={error}>{error}</li>)}</ul></div>}
        <div className="form-footer"><p role="status"><span className="save-dot" />{saveMessage}</p><button className="primary-button" type="button" disabled={!loaded || lines.length === 0} onClick={reviewWorkload}>Review workload <span aria-hidden="true">→</span></button></div>
        <p className="catalog-note">Model choices reflect publicly priced API models checked 2026-12-18. Estimates include source links and assumptions.</p>
      </section>
      <footer><Link className="brand footer-brand" href="/"><span className="brand-mark">m</span>meterwise</Link><span>Your draft stays in this browser.</span></footer>
    </main>
  );
}
