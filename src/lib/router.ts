/**
 * Hybrid routing policy — kept as a pure function, separate from Firebase code,
 * so it is unit-testable and the UI can explain every routing decision.
 *
 * Policy (competition core):
 *  - Short Q&A  -> prefer on-device (Gemini Nano first, SDK falls back to cloud)
 *  - Long documents (policy texts) -> cloud only, because Nano's context
 *    window cannot hold them; the text is sanitized locally BEFORE it is sent.
 *
 * Mode strings intentionally equal Firebase AI Logic's InferenceMode values
 * ("prefer_on_device" / "only_in_cloud"); src/lib/ai.ts maps them to the
 * SDK enum, so this file has no SDK dependency.
 */
export type RouteMode = "prefer_on_device" | "only_in_cloud";

export const ON_DEVICE_MAX_CHARS = 2_500;

export interface RoutePlan {
  mode: RouteMode;
  kind: "short-qa" | "long-document";
  reason: string;
}

export function planRoute(text: string): RoutePlan {
  if (text.length > ON_DEVICE_MAX_CHARS) {
    return {
      mode: "only_in_cloud",
      kind: "long-document",
      reason: `Long document (${text.length.toLocaleString()} chars > ${ON_DEVICE_MAX_CHARS.toLocaleString()} on-device budget): routed to cloud Gemini after local redaction.`,
    };
  }
  return {
    mode: "prefer_on_device",
    kind: "short-qa",
    reason: `Short prompt (${text.length.toLocaleString()} chars): Gemini Nano on-device first, automatic cloud fallback if Nano is unavailable.`,
  };
}
