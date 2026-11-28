# Demo Video Script — Anchor Vault Hybrid AI (target 2:30, hard cap 3:00)

**Format:** screen capture of the live web demo in Chrome (desktop) + one shot of
the app installed on an Android home screen. English narration.

| Time | Visual | Narration |
|---|---|---|
| 0:00–0:15 | Anchor Vault overview screen, ink-gold UI | "This is Anchor Vault — a personal vault for your accounts, cards, identities and API keys. Everything you see is fictional demo data. Real credentials should never reach the cloud… so we built an AI assistant that makes sure they don't." |
| 0:15–0:45 | Vault cards + registration desk | "The vault gives you one-glance access to what matters. And when you register on a new platform, the registration desk checks collisions first — it counts how many accounts already use the same platform and category, so you never reuse the wrong email or card." |
| 0:45–1:20 | Assistant: type a short question containing a demo card number | "Now the assistant. I paste a note that contains a card number, a CVV and an API key — watch what happens before any AI sees it. The local redaction pipeline masks every secret, on-device. Only the redacted text can ever leave." |
| 1:20–1:55 | Ask short question; badge shows ON_DEVICE | "For short questions, Firebase AI Logic runs Gemini Nano right on the device — the badge proves the answer came from ON_DEVICE. Nothing was uploaded, it works offline, and it's free." |
| 1:55–2:35 | Load the long sample policy text; badge shows IN_CLOUD | "A long policy document doesn't fit Nano's context window. The router detects that and switches to cloud Gemini — but only after redaction, and a hard gate blocks the call if any secret pattern survives. The badge now shows IN_CLOUD: same assistant, right engine for the job." |
| 2:35–2:50 | Repo page + closing screen | "Anchor Vault: on-device when it can be, cloud when it must be, redacted always. Built with Firebase AI Logic hybrid inference. Code is open source under Apache 2.0." |

**Recording notes:** Chrome ≥ 139 with Gemini Nano enabled; keep each take under
the timestamps; captions burned in for accessibility.
