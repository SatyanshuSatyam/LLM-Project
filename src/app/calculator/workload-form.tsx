"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import LiveEstimate from "./live-estimate";
import { validateIntakeDraft, type ExtractedWorkload, type IntakeField } from "@/lib/ai-intake";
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

function toWorkloadLine(draft: ExtractedWorkload & { id: string }): WorkloadLine {
  return {
    id: draft.id,
    provider: draft.provider,
    model: draft.model,
    requestsPerMonth: draft.requestsPerMonth,
    inputTokens: draft.inputTokens,
    outputTokens: draft.outputTokens,
    taskType: draft.taskType,
    qualityRequirement: draft.qualityRequirement,
    repeatedPrefixPercent: draft.repeatedPrefixPercent,
    cacheRequestsPerWrite: draft.cacheRequestsPerWrite,
    batchEligiblePercent: draft.batchEligiblePercent,
    routingEligiblePercent: draft.routingEligiblePercent,
  };
}

function NumberField({ label, value, onChange, min = 0, max, suffix, inferred }: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  suffix?: string;
  inferred?: boolean;
}) {
  return (
    <label className="field">
      <span>{label}{inferred && <em className="inferred-tag">AI estimate</em>}</span>
      <span className="input-with-suffix">
        <input type="number" min={min} max={max} step="1" value={value} onChange={(event) => onChange(Math.max(min, Math.min(max ?? Number.MAX_SAFE_INTEGER, Number(event.target.value) || 0)))} />
        {suffix && <span className="input-suffix">{suffix}</span>}
      </span>
    </label>
  );
}

export default function WorkloadForm() {
  const [lines, setLines] = useState<WorkloadLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [description, setDescription] = useState("");
  const [intakeStatus, setIntakeStatus] = useState("");
  const [intakeBusy, setIntakeBusy] = useState(false);
  const [intakeReviewPending, setIntakeReviewPending] = useState(false);
  const [pendingAiIds, setPendingAiIds] = useState<string[]>([]);
  const [inferredByLine, setInferredByLine] = useState<Record<string, IntakeField[]>>({});
  const validationErrors = lines.length > 0 ? validateWorkloads(lines) : [];
  const [saveMessage, setSaveMessage] = useState("Loading saved workloads…");

  useEffect(() => {
    try {
      const stored = localStorage.getItem(workloadStorageKey);
      if (stored) {
        const parsed: unknown = JSON.parse(stored);
        if (isWorkloadFormState(parsed)) {
          setLines(parsed.lines.map((line) => ({
            ...line,
            cacheRequestsPerWrite: line.cacheRequestsPerWrite ?? 10,
            routingEligiblePercent: line.routingEligiblePercent ?? 0,
          })));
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
    setInferredByLine((current) => {
      const next = { ...current };
      next[id] = (next[id] ?? []).filter((field) => !(field in update));
      return next;
    });
  }

  async function createDraftFromDescription() {
    if (intakeReviewPending) {
      setIntakeStatus("Review or discard the current AI draft before creating another one.");
      return;
    }
    setIntakeBusy(true);
    setIntakeStatus("");
    try {
      const response = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const payload: unknown = await response.json();
      if (!response.ok) {
        const message = typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
          ? payload.error
          : "AI intake could not make a draft. You can use the manual form below.";
        setIntakeStatus(message);
        return;
      }
      const validated = validateIntakeDraft(payload);
      if (!validated.draft) {
        setIntakeStatus("The AI draft did not pass the app's checks. You can use the manual form below.");
        return;
      }
      const imported = validated.draft.workloads.map((draft) => ({ ...draft, id: crypto.randomUUID() }));
      if (lines.length + imported.length > maxWorkloads) {
        setIntakeStatus(`This draft has ${imported.length} workloads, but your form already has ${lines.length}. Remove some lines to stay within the ${maxWorkloads}-line limit, then try again.`);
        return;
      }
      const ids = imported.map((line) => line.id);
      setLines((current) => [...current, ...imported.map(toWorkloadLine)]);
      setInferredByLine((current) => ({ ...current, ...Object.fromEntries(imported.map((line) => [line.id, line.inferredFields])) }));
      setPendingAiIds(ids);
      setIntakeReviewPending(true);
      setIntakeStatus("AI draft added. Check every field below; no estimate is calculated until you confirm it.");
    } catch {
      setIntakeStatus("AI intake is temporarily unavailable. You can continue with the manual form below.");
    } finally {
      setIntakeBusy(false);
    }
  }

  function confirmIntakeDraft() {
    setIntakeReviewPending(false);
    setPendingAiIds([]);
    setIntakeStatus("Draft reviewed. The cost estimate is now shown below the workloads.");
  }

  function discardIntakeDraft() {
    setLines((current) => current.filter((line) => !pendingAiIds.includes(line.id)));
    setInferredByLine((current) => Object.fromEntries(Object.entries(current).filter(([id]) => !pendingAiIds.includes(id))));
    setPendingAiIds([]);
    setIntakeReviewPending(false);
    setIntakeStatus("AI draft removed. You can keep using the manual form.");
  }

  function inferred(id: string, field: IntakeField) {
    return inferredByLine[id]?.includes(field) ?? false;
  }

  function addLine() {
    if (lines.length >= maxWorkloads) return;
    setLines((current) => [...current, createWorkloadLine()]);
  }

  return (
    <main className="calculator-page">
      <nav className="topbar calculator-topbar" aria-label="Main navigation">
        <Link className="brand" href="/" aria-label="Meterwise home"><span className="brand-mark">m</span>meterwise</Link>
        <span className="calculator-step">WORKLOAD + LIVE ESTIMATE</span>
      </nav>
      <section className="calculator-main">
        <Link className="back-link" href="/">← Back to overview</Link>
        <div className="calculator-heading">
          <p className="eyebrow"><span className="status-dot" /> Start with what you know</p>
          <h1>What does your<br />workload <span>look like?</span></h1>
          <p className="hero-description">Add each kind of AI work separately. Your estimate and model comparison update below as you edit.</p>
        </div>

        <section className="ai-intake-panel" aria-labelledby="ai-intake-title">
          <div><p className="eyebrow">OPTIONAL AI HELPER</p><h2 id="ai-intake-title">Describe it in your own words</h2><p>AI can suggest form values. You review and edit them before the estimate runs. The manual form works without AI.</p><p>Your description is sent to OpenAI for extraction and is not saved by Meterwise.</p></div>
          <label className="field" htmlFor="workload-description"><span>What LLM work does your product do?</span>
            <textarea id="workload-description" value={description} maxLength={2500} rows={4} placeholder="Example: We run a support chat helper for about 40,000 chats a month. It has a long shared system prompt, and each night we classify around 200,000 support tickets." onChange={(event) => setDescription(event.target.value)} />
            <small>{description.length}/2500 characters</small>
          </label>
          <button className="secondary-button" type="button" onClick={createDraftFromDescription} disabled={intakeBusy || description.trim().length < 12}>
            {intakeBusy ? "Preparing a draft..." : "Suggest workload fields"}
          </button>
          {intakeStatus && <p className="intake-status" role="status">{intakeStatus}</p>}
        </section>

        <div className="form-toolbar">
          <div><h2>Your workloads <span className="line-count">{lines.length}</span></h2><p>Different tasks or models belong on separate lines.</p><p>Cache assumes the repeated prefix is reused this many requests before a new write. Routing is a what-if for requests you believe a cheaper model can handle. Keep batch and routing shares at 100% or less combined.</p></div>
          <button className="secondary-button" type="button" onClick={addLine} disabled={lines.length >= maxWorkloads}>＋ Add workload</button>
        </div>

        {intakeReviewPending && <div className="intake-review-notice" role="status">
          <strong>Review the AI draft before calculating.</strong>
          <p>AI-estimated values are tagged below. Edit any field that looks wrong, then confirm. Nothing is sent back to the AI when you edit.</p>
        </div>}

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
                  <label className="field"><span>Provider{inferred(line.id, "provider") && <em className="inferred-tag">AI estimate</em>}</span><select value={line.provider} onChange={(event) => { const provider = event.target.value as Provider; updateLine(line.id, { provider, model: modelOptions[provider][0] }); }}>{providers.map((provider) => <option key={provider}>{provider}</option>)}</select></label>
                  <label className="field"><span>Current model{inferred(line.id, "model") && <em className="inferred-tag">AI estimate</em>}</span><select value={line.model} onChange={(event) => updateLine(line.id, { model: event.target.value })}>{modelOptions[line.provider].map((model) => <option key={model}>{model}</option>)}</select></label>
                  <NumberField label="Requests per month" value={line.requestsPerMonth} onChange={(requestsPerMonth) => updateLine(line.id, { requestsPerMonth })} inferred={inferred(line.id, "requestsPerMonth")} />
                  <label className="field"><span>Task type{inferred(line.id, "taskType") && <em className="inferred-tag">AI estimate</em>}</span><select value={line.taskType} onChange={(event) => updateLine(line.id, { taskType: event.target.value as WorkloadLine["taskType"] })}>{taskOptions.map((task) => <option value={task.value} key={task.value}>{task.label}</option>)}</select></label>
                  <NumberField label="Input tokens per request" value={line.inputTokens} onChange={(inputTokens) => updateLine(line.id, { inputTokens })} inferred={inferred(line.id, "inputTokens")} />
                  <NumberField label="Output tokens per request" value={line.outputTokens} onChange={(outputTokens) => updateLine(line.id, { outputTokens })} inferred={inferred(line.id, "outputTokens")} />
                  <label className="field"><span>Quality requirement{inferred(line.id, "qualityRequirement") && <em className="inferred-tag">AI estimate</em>}</span><select value={line.qualityRequirement} onChange={(event) => updateLine(line.id, { qualityRequirement: event.target.value as WorkloadLine["qualityRequirement"] })}>{qualityOptions.map((quality) => <option value={quality.value} key={quality.value}>{quality.label}</option>)}</select></label>
                  <NumberField label="Repeated input prefix" value={line.repeatedPrefixPercent} onChange={(repeatedPrefixPercent) => updateLine(line.id, { repeatedPrefixPercent })} max={100} suffix="%" inferred={inferred(line.id, "repeatedPrefixPercent")} />
                  <NumberField label="Requests per cache write" value={line.cacheRequestsPerWrite} onChange={(cacheRequestsPerWrite) => updateLine(line.id, { cacheRequestsPerWrite })} min={1} inferred={inferred(line.id, "cacheRequestsPerWrite")} />
                  <NumberField label="Requests that can wait 24h" value={line.batchEligiblePercent} onChange={(batchEligiblePercent) => updateLine(line.id, { batchEligiblePercent })} max={100} suffix="%" inferred={inferred(line.id, "batchEligiblePercent")} />
                  <NumberField label="Simple requests for cheaper routing" value={line.routingEligiblePercent} onChange={(routingEligiblePercent) => updateLine(line.id, { routingEligiblePercent })} max={100} suffix="%" inferred={inferred(line.id, "routingEligiblePercent")} />
                </div>
              </article>
            ))}
            <button className="add-another" type="button" onClick={addLine} disabled={lines.length >= maxWorkloads}>＋ Add another workload</button>
          </div>
        )}
        {validationErrors.length > 0 && <div className="validation-summary" role="alert"><strong>Check these details:</strong><ul>{validationErrors.map((error) => <li key={error}>{error}</li>)}</ul></div>}
        {intakeReviewPending && <div className="intake-review-actions"><button className="primary-button" type="button" onClick={confirmIntakeDraft}>Confirm reviewed values and calculate</button><button className="secondary-button" type="button" onClick={discardIntakeDraft}>Discard AI draft</button></div>}
        <LiveEstimate lines={lines} paused={intakeReviewPending} />
        <div className="form-footer"><p role="status"><span className="save-dot" />{saveMessage}</p></div>
        <p className="catalog-note">Model choices reflect publicly priced API models checked 2026-12-19. Estimates include source links and assumptions.</p>
      </section>
      <footer><Link className="brand footer-brand" href="/"><span className="brand-mark">m</span>meterwise</Link><span>Your draft stays in this browser.</span></footer>
    </main>
  );
}
