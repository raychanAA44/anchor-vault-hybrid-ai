# Anchor Vault — Hybrid AI Competition Slice

A thin, runnable slice of **Anchor Vault Mobile** (personal digital-asset &
credential vault) built for **#BuildHybridAI 2026** (Google / Devpost).

> All data in this demo is **fictional sample data**. No real credentials are
> used, stored, or transmitted — that is the product's founding rule.

## What this slice demonstrates

1. **Vault at a glance** — read-only overview cards (account / bank card /
   identity / API key) in the Anchor Vault ink-gold design language
   (SSOT colour tokens: `#0C0B0A` canvas, `#CAA862` champagne gold, zero gradients).
2. **Registration desk** — pick a platform, see live collision counts computed
   from the local registration data (same-platform / same-category), then
   generate a registration sheet from candidate assets.
3. **Hybrid AI assistant (the core)** — powered by **Firebase AI Logic**:
   - Short questions run with `InferenceMode.PREFER_ON_DEVICE` — **Gemini Nano**
     on-device via the Chrome Prompt API, with seamless cloud fallback.
   - Long policy documents are routed by a pure, unit-tested routing function
     to `InferenceMode.ONLY_IN_CLOUD` (cloud Gemini), because they exceed
     Nano's on-device context budget.
   - **Before anything can leave the device**, the prompt passes through a
     local redaction pipeline (`src/lib/sanitizer.ts`) that masks card
     numbers, CVVs, passwords, API keys, TOTP secrets, emails, phones and ID
     numbers. A hard gate (`assertCloudSafe`) blocks the cloud call if any
     secret pattern survives. The UI shows the redacted text and which engine
     actually answered (`inferenceSource`: `ON_DEVICE` / `IN_CLOUD`).

The Firebase AI Logic SDK is imported and called at runtime in
`src/lib/ai.ts` — hybrid inference is exercised in code, not just described.

## Stack

Vite + TypeScript (strict), installable PWA (runs in Chrome, installable to an
Android home screen), Firebase AI Logic JS SDK with the Gemini Developer API
backend on the **Spark (free) plan — no billing account linked**.

> Why not the product's full Tauri 2 / Rust stack? The competition slice is
> optimised for a verifiable hybrid-inference demo within the event window;
> the production Anchor Vault roadmap (Tauri + Rust core) is unaffected.

## Run it

```bash
npm install
cp .env.example .env.local   # fill in your own Spark-plan Firebase web config
npm run dev                  # http://localhost:5173
npm test                     # routing + redaction unit tests (Node >= 22)
npm run build                # production build to dist/
```

On-device inference needs Chrome >= 139 on desktop with the Prompt API /
Gemini Nano enabled; without it, `PREFER_ON_DEVICE` transparently falls back
to the cloud model — which is exactly the hybrid behaviour being demonstrated.

## Firebase setup (Spark plan, zero cost)

1. Create a project at https://console.firebase.google.com — **do not link a
   billing account** (linking billing converts Gemini calls to pay-as-you-go).
2. In the project, open **AI Logic** and enable the **Gemini Developer API**.
3. Register a Web app, copy its config into `.env.local`.
4. Optional hosting: `npx firebase-tools deploy --only hosting`.

## Licence

Apache License 2.0 — see [LICENSE](./LICENSE).
