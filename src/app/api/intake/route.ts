import { intakeJsonSchema, intakeSystemPrompt, validateIntakeDraft } from "@/lib/ai-intake";
import { reserveAiRequest } from "@/lib/supabase-admin";

export const runtime = "nodejs";

const maxDescriptionLength = 2_500;
const maxOutputTokens = 1_200;
const intakeModel = "gpt-6-luna";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Please enter a workload description in plain language." }, { status: 400 });
  }

  const description = isObject(body) ? body.description : undefined;
  if (typeof description !== "string" || description.trim().length < 12 || description.length > maxDescriptionLength) {
    return Response.json({ error: `Description must be between 12 and ${maxDescriptionLength} characters.` }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return Response.json({ error: "AI intake is not configured yet. You can still add a workload with the manual form below." }, { status: 503 });
  }

  let reservation;
  try {
    reservation = await reserveAiRequest(request);
  } catch {
    return Response.json({ error: "AI intake safety limits are unavailable. Please use the manual form." }, { status: 503 });
  }
  if (!reservation) {
    return Response.json({ error: "AI intake safety limits are not configured yet. Please use the manual form." }, { status: 503 });
  }
  if (!reservation.allowed) {
    const limitedByIp = reservation.reason === "rate_limit";
    return Response.json({ error: limitedByIp
      ? "Too many AI intake requests. Please wait 15 minutes or use the manual form."
      : "The shared daily AI allowance has been reached. AI intake will return tomorrow; the manual form still works." }, { status: limitedByIp ? 429 : 503 });
  }

  try {
    const upstream = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: intakeModel,
        store: false,
        max_output_tokens: maxOutputTokens,
        input: [
          { role: "system", content: intakeSystemPrompt },
          { role: "user", content: description.trim() },
        ],
        text: {
          format: {
            type: "json_schema",
            name: "workload_intake",
            strict: true,
            schema: intakeJsonSchema,
          },
        },
      }),
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
    });

    if (!upstream.ok) {
      return Response.json({ error: "The AI service could not prepare a draft. Please use the manual form." }, { status: 502 });
    }

    const response: unknown = await upstream.json();
    const text = getOutputText(response);
    if (!text) {
      return Response.json({ error: "The AI returned no usable draft. Please use the manual form." }, { status: 502 });
    }

    let decoded: unknown;
    try {
      decoded = JSON.parse(text);
    } catch {
      return Response.json({ error: "The AI response was not valid JSON. Please use the manual form." }, { status: 502 });
    }

    const result = validateIntakeDraft(decoded);
    if (!result.draft) {
      return Response.json({ error: "The AI draft did not pass our checks. Please use the manual form." }, { status: 502 });
    }
    return Response.json(result.draft, { status: 200 });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return Response.json({ error: timedOut
      ? "AI intake took too long. Please use the manual form or try again."
      : "AI intake is temporarily unavailable. Please use the manual form." }, { status: timedOut ? 504 : 502 });
  }
}

function getOutputText(value: unknown): string | undefined {
  if (!isObject(value) || value.status !== "completed" || !Array.isArray(value.output)) return undefined;
  for (const item of value.output) {
    if (!isObject(item) || item.type !== "message" || !Array.isArray(item.content)) continue;
    for (const part of item.content) {
      if (isObject(part) && part.type === "output_text" && typeof part.text === "string") return part.text;
    }
  }
  return undefined;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
