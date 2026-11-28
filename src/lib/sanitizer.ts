/**
 * Local redaction pipeline (Anchor Vault "hard redaction" principle, SSOT M4).
 *
 * EVERY prompt that may leave the device passes through sanitize() first.
 * On-device (Gemini Nano) prompts also pass through it, so the rule is uniform
 * and auditable: no real secret material ever enters an AI prompt.
 * The demo uses ONLY fictional sample data.
 */
export interface RedactionHit {
  kind: string;
  original: string;
  replacement: string;
}

export interface SanitizeResult {
  text: string;
  hits: RedactionHit[];
}

interface Rule {
  kind: string;
  pattern: RegExp;
  replacement: string | ((m: string) => string);
}

const RULES: Rule[] = [
  {
    kind: "api-key",
    // sk-..., ghp_..., AKIA..., xox...- style keys
    pattern: /\b(?:sk-[A-Za-z0-9_-]{8,}|ghp_[A-Za-z0-9]{8,}|AKIA[A-Z0-9]{12,}|xox[baprs]-[A-Za-z0-9-]{8,})\b/g,
    replacement: "[REDACTED_API_KEY]",
  },
  {
    kind: "card-number",
    // 13-19 digits, optionally separated by spaces or dashes (fictional test cards included)
    pattern: /\b(?:\d[ -]?){12,18}\d\b/g,
    replacement: (m) => `[CARD •••• ${m.replace(/\D/g, "").slice(-4)}]`,
  },
  {
    kind: "cvv",
    pattern: /\b(?:cvv|cvc)\s*[:=]?\s*\d{3,4}\b/gi,
    replacement: "[REDACTED_CVV]",
  },
  {
    kind: "password",
    pattern: /\b(?:password|passwd|pwd)\s*[:=]\s*\S+/gi,
    replacement: "password: [REDACTED_PASSWORD]",
  },
  {
    kind: "totp-secret",
    pattern: /\b(?:totp|otp secret|2fa secret)\s*[:=]?\s*[A-Z2-7]{16,}\b/gi,
    replacement: "[REDACTED_TOTP_SECRET]",
  },
  {
    kind: "email",
    pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    replacement: "[EMAIL]",
  },
  {
    kind: "phone",
    pattern: /(?:\+\d{1,3}[ -]?)?(?:\(\d{3}\)[ -]?|\d{3}[ -])\d{3,4}[ -]\d{4}\b/g,
    replacement: "[PHONE]",
  },
  {
    kind: "id-number",
    // labelled document numbers, e.g. "Passport No: E12345678"
    pattern: /\b(?:passport|id|ssn|document)\s*(?:no\.?|number|#)?\s*[:=]?\s*[A-Z0-9]{6,}\b/gi,
    replacement: "[REDACTED_ID]",
  },
];

export function sanitize(input: string): SanitizeResult {
  let text = input;
  const hits: RedactionHit[] = [];
  for (const rule of RULES) {
    text = text.replace(rule.pattern, (m) => {
      const replacement =
        typeof rule.replacement === "function" ? rule.replacement(m) : rule.replacement;
      hits.push({ kind: rule.kind, original: m, replacement });
      return replacement;
    });
  }
  return { text, hits };
}

/** Hard assertion used before any cloud call: throws if a known secret pattern survived. */
export function assertCloudSafe(text: string): void {
  for (const rule of RULES) {
    rule.pattern.lastIndex = 0;
    if (rule.pattern.test(text)) {
      throw new Error(`Redaction pipeline failure: a ${rule.kind} pattern survived sanitization. Cloud call blocked.`);
    }
  }
}
