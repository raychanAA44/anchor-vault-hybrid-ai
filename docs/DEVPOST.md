# Devpost Submission Copy — #BuildHybridAI 2026

## Project name
Anchor Vault — Hybrid AI Edition

## Tagline
A privacy-first personal asset vault whose AI assistant runs on-device when it
can, in the cloud when it must — and never sees your secrets.

## Inspiration
People keep their digital lives in one place: accounts, bank cards, IDs, API
keys. AI assistants could help manage all of that — but pasting real credentials
into a cloud prompt is exactly what a vault must never allow. Anchor Vault is an
existing product concept (offline-first personal asset & credential vault);
for #BuildHybridAI we built its mobile assistant the way the product demands:
hybrid inference with a hard local redaction gate.

## What it does
- **A working vault:** full CRUD over an **encrypted local vault**
  (AES-256-GCM at rest, PBKDF2 master-password key, plaintext only in memory
  after unlock) — create, edit and delete accounts, cards, identities, emails
  and nodes with a field-level editor; every edit is recorded in a
  **field-level history with one-click rollback**. Relations are
  **many-to-many** (multiple cards with primary/backup roles, mailboxes,
  phone numbers and API credential sets per service) and **ownership groups
  are user-defined**, each with its own consistency-check switch. Overview
  with frequent items, identity strip and a card deck that resonates with
  the services each card pays for.
- **Registration desk that writes back:** before you register on a new
  platform, it computes collision counts from your live data (same-platform
  accounts, card load, email load, cross-group ownership warnings) and
  generates a registration sheet with a reproducible derived password — then
  commits the new account into the vault in one click.
- **Mail Hub & relationship graph:** mailboxes act as the registration hub —
  verification, billing and security mail grouped per mailbox, the services
  bound to each address, and one-click "draft a registration from this email".
  A canvas graph runs a **live force-directed physics simulation** of the
  relations (gold = pays-with, grey = login-email, blue = bound phone, red =
  ownership mismatch; rings coloured by ownership group) with drag, inertial
  panning and cursor-centred zoom.
- **Privacy touches:** hold-to-reveal secret fields, a one-key mask mode,
  privacy-mask mode (⌘.), press-and-hold reveal for secret fields, and a local
  command console (`/audit` ownership audit, `show`, real RFC 6238 OTP) whose
  output is always masked.
- **Hybrid AI assistant:** short questions are answered by **Gemini Nano
  on-device** via Firebase AI Logic (`PREFER_ON_DEVICE`); long policy documents
  are automatically routed to **cloud Gemini** (`ONLY_IN_CLOUD`). Every prompt
  first passes a **local redaction pipeline** that masks card numbers, CVVs,
  passwords, API keys, TOTP secrets, emails, phones and ID numbers — and a hard
  assertion blocks the cloud call if any secret pattern survives. The UI shows
  the redacted text and the engine that actually answered
  (`inferenceSource`: ON_DEVICE / IN_CLOUD).

## How we built it
Vite + TypeScript PWA (installable on Android), Firebase AI Logic JS SDK with
the Gemini Developer API backend on the Spark free plan. Routing is a pure,
unit-tested function (2,500-char on-device budget); the redaction pipeline is
regex-based, deterministic and tested. The full production product targets a
Tauri 2 / Rust core — this slice keeps its data model, design tokens and
redaction rules byte-faithful.

## Challenges
Gemini Nano's context window can't hold real policy documents, so the router —
not the SDK default — decides per request. And "redact before cloud" had to be
a hard gate in code, not a promise in a README.

## Accomplishments
A working hybrid loop where the engine badge is reported by the SDK itself,
plus a redaction pipeline with tests proving secrets don't survive it.

## What's next
Wire the assistant into the full Anchor Vault mobile app (Tauri 2 + Rust core),
add structured output for registration-risk summaries, and ship the Android
build with the same hybrid assistant.

## Try it (judge test instructions)
Live demo: https://raychanaa44.github.io/anchor-vault-hybrid-ai/
1. First visit shows the vault setup screen — the demo password **demo** is
   pre-filled; click "Create vault & enter". Later visits ask for the same
   password on the unlock screen (the hint is printed there too).
2. Registration desk: pick a platform, watch the collision counts, generate
   the sheet, commit — then find the new account in the Vault.
3. Open the Assistant (top right): ask a short question (on-device preferred),
   then paste the long sample policy text (routes to cloud). The redaction
   card shows exactly what left the device.
4. Vault → AWS: see the live RFC 6238 two-factor code ticking down, its
   primary + backup cards and bound phone. Graph: drag a node and flick the
   background.

## Built with
Firebase AI Logic, Gemini Nano, Gemini (cloud), TypeScript, Vite, PWA
