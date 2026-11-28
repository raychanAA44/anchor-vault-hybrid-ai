/**
 * Firebase AI Logic — REAL hybrid inference calls.
 *
 * This module actually imports the Firebase AI Logic SDK and calls
 * generateContent() at runtime (competition requirement: a README mention
 * does not count).
 *
 *  - Short prompts: InferenceMode.PREFER_ON_DEVICE
 *      -> Gemini Nano via the Chrome Prompt API when available,
 *         seamless fallback to a cloud Gemini model otherwise.
 *  - Long documents: InferenceMode.ONLY_IN_CLOUD
 *      -> routed by src/lib/router.ts; text is sanitized locally first and
 *         assertCloudSafe() blocks the call if any secret pattern survived.
 *
 * The response's `inferenceSource` (JS SDK >= 12.5) reports whether the answer
 * actually came from ON_DEVICE or IN_CLOUD, and the UI displays it.
 */
import { getAI, getGenerativeModel, GoogleAIBackend, InferenceMode } from "firebase/ai";
import { getFirebaseApp } from "./firebaseConfig";
import { planRoute, type RoutePlan } from "./router";
import { sanitize, assertCloudSafe, type SanitizeResult } from "./sanitizer";

export const CLOUD_MODEL = "gemini-3.5-flash-lite";

export interface AssistantResult {
  answer: string;
  route: RoutePlan;
  sanitized: SanitizeResult;
  /** "ON_DEVICE" | "IN_CLOUD" as reported by the SDK, when available. */
  inferenceSource: string | null;
  configured: boolean;
}

export function isAiConfigured(): boolean {
  return getFirebaseApp() !== null;
}

/**
 * Ask the hybrid assistant. MUST be called from a user interaction handler
 * (Firebase AI Logic requires a user gesture before creating a hybrid model).
 */
export async function askAssistant(rawPrompt: string): Promise<AssistantResult> {
  const sanitized = sanitize(rawPrompt);
  const route = planRoute(sanitized.text);

  const app = getFirebaseApp();
  if (!app) {
    return {
      answer:
        "Firebase is not configured yet in this build (no VITE_FIREBASE_* env). " +
        "The routing and redaction pipeline above ran fully on-device; add a Spark-plan " +
        "Firebase project config to enable live Gemini calls.",
      route,
      sanitized,
      inferenceSource: null,
      configured: false,
    };
  }

  if (route.mode === "only_in_cloud") {
    // Hard gate: nothing leaves the device unless the redaction pipeline is clean.
    assertCloudSafe(sanitized.text);
  }

  const ai = getAI(app, { backend: new GoogleAIBackend() });
  const mode =
    route.mode === "only_in_cloud" ? InferenceMode.ONLY_IN_CLOUD : InferenceMode.PREFER_ON_DEVICE;
  const model = getGenerativeModel(ai, {
    mode,
    inCloudParams: { model: CLOUD_MODEL },
    onDeviceParams: {
      createOptions: {
        expectedInputs: [{ type: "text" }],
        expectedOutputs: [{ type: "text", languages: ["en"] }],
      },
    },
  });

  const result = await model.generateContent(sanitized.text);
  const response = result.response;
  return {
    answer: response.text(),
    route,
    sanitized,
    inferenceSource: (response as { inferenceSource?: string }).inferenceSource ?? null,
    configured: true,
  };
}

/**
 * Diagnostic: ONLY_ON_DEVICE never falls back — it throws, exposing the real
 * reason on-device inference is unavailable on this machine.
 */
export async function askOnDeviceOnly(sanitizedPrompt: string): Promise<string> {
  const app = getFirebaseApp();
  if (!app) throw new Error("Firebase not configured in this build.");
  const ai = getAI(app, { backend: new GoogleAIBackend() });
  const model = getGenerativeModel(ai, {
    mode: InferenceMode.ONLY_ON_DEVICE,
    onDeviceParams: {
      createOptions: {
        expectedInputs: [{ type: "text" }],
        expectedOutputs: [{ type: "text", languages: ["en"] }],
      },
    },
  });
  const result = await model.generateContent(sanitizedPrompt);
  return result.response.text();
}
