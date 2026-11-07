import { randomUUID } from "crypto";
import { PostHog } from "posthog-node";

const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST;

if ((!projectToken || !host) && process.env.NODE_ENV !== "production") {
  console.warn(
    `${!projectToken ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN" : "NEXT_PUBLIC_POSTHOG_HOST"} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${!projectToken ? "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN" : "NEXT_PUBLIC_POSTHOG_HOST"} is configured`,
  );
}

const posthog = projectToken && host
  ? new PostHog(projectToken, {
      host,
      flushAt: 1,
      flushInterval: 0,
      requestTimeout: 2000,
      fetchRetryCount: 0,
      privacyMode: false,
    })
  : null;

export interface AiObservationContext {
  distinctId?: string;
  sessionId?: string | null;
  traceId?: string;
  spanName?: string;
}

interface GeminiGeneration {
  observation?: AiObservationContext;
  model: string;
  prompt: string;
  output?: string;
  startedAt: number;
  usage?: {
    promptTokenCount?: number;
    candidatesTokenCount?: number;
    totalTokenCount?: number;
  };
  error?: unknown;
  maxTokens?: number;
}

const VALID_AI_ID_CHARACTERS = /[^A-Za-z0-9\-_~.@()!':|]/g;

export function createAiObservationContext(
  observation: AiObservationContext = {},
): AiObservationContext {
  return {
    ...observation,
    traceId: observation.traceId || randomUUID(),
  };
}

export async function captureGeminiGeneration({
  observation,
  model,
  prompt,
  output,
  startedAt,
  usage,
  error,
  maxTokens,
}: GeminiGeneration) {
  if (!posthog) {
    return;
  }

  posthog.capture({
    distinctId: observation?.distinctId || "ai-service",
    event: "$ai_generation",
    properties: {
      $ai_trace_id: observation?.traceId || randomUUID(),
      $ai_session_id: observation?.sessionId
        ? observation.sessionId.replace(VALID_AI_ID_CHARACTERS, "_")
        : null,
      $ai_span_name: observation?.spanName,
      $ai_model: model,
      $ai_provider: "gemini",
      $ai_input: [{ role: "user", content: prompt }],
      $ai_input_tokens: usage?.promptTokenCount,
      $ai_output_choices: output
        ? [{ role: "assistant", content: output }]
        : undefined,
      $ai_output_tokens: usage?.candidatesTokenCount,
      $ai_latency: (Date.now() - startedAt) / 1000,
      $ai_max_tokens: maxTokens,
      $ai_is_error: Boolean(error),
      $ai_error: error ? String(error) : undefined,
    },
  });

  await posthog.flush().catch(() => {});
}
