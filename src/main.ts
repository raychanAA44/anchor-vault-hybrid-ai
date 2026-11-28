import "./style.css";
import { SAMPLE_CARDS, SAMPLE_CANDIDATES, SAMPLE_POLICY_TEXT, collisionCount } from "./data/sampleData";
import { sanitize } from "./lib/sanitizer";
import { askAssistant, isAiConfigured } from "./lib/ai";

const app = document.querySelector<HTMLDivElement>("#app")!;

app.innerHTML = `
<header>
  <h1>Anchor Vault</h1>
  <p>Hybrid AI competition slice · fictional sample data only · Firebase: ${
    isAiConfigured() ? "configured" : "not configured (routing + redaction still run locally)"
  }</p>
</header>
<main>
  <section id="overview">
    <h2>1 · Vault at a glance</h2>
    <div id="cards"></div>
  </section>

  <section id="register">
    <h2>2 · Registration desk — collision check</h2>
    <label class="small">Platform</label>
    <select id="platform">
      <option>GitHub</option><option>Figma</option><option>Demo Bank</option><option>Notion</option>
    </select>
    <label class="small">Category</label>
    <select id="category">
      <option>developer</option><option>design</option><option>finance</option><option>productivity</option>
    </select>
    <div id="collision"></div>
    <button id="gen-sheet">Generate registration sheet</button>
    <div id="sheet"></div>
  </section>

  <section id="assistant">
    <h2>3 · Hybrid AI assistant — redaction first, then Nano or cloud</h2>
    <textarea id="prompt">Summarise the key rule in this note: my demo card is 4111 1111 1111 1111, cvv: 123, contact demo.user@example.com, key sk-demoFAKEkey00000000 — the platform requires billing ZIP to match the bank record.</textarea>
    <button id="ask-short">Ask (short — on-device first)</button>
    <div style="height:8px"></div>
    <button id="ask-long">Analyse sample policy text (long — cloud after redaction)</button>
    <div id="ai-out"></div>
  </section>
</main>`;

// ---- Slice 1: read-only vault overview -------------------------------------
document.querySelector("#cards")!.innerHTML = SAMPLE_CARDS.map(
  (c) => `<div class="card">
    <div class="title">${c.title}</div>
    <div class="sub">${c.subtitle}</div>
    <div class="value">${c.displayValue}</div>
    <div class="meta">${c.meta}</div>
  </div>`,
).join("");

// ---- Slice 2: registration desk --------------------------------------------
const platformEl = document.querySelector<HTMLSelectElement>("#platform")!;
const categoryEl = document.querySelector<HTMLSelectElement>("#category")!;
function renderCollision() {
  const { samePlatform, sameCategory } = collisionCount(platformEl.value, categoryEl.value);
  document.querySelector("#collision")!.innerHTML = `
    <div class="card">
      <div>Same platform already registered: <b>${samePlatform}</b>
        ${samePlatform > 0 ? '<span class="warn">— collision risk, pick a fresh email/card</span>' : '<span class="ok">— clear</span>'}
      </div>
      <div class="meta">Same category total: ${sameCategory}</div>
    </div>`;
}
platformEl.addEventListener("change", renderCollision);
categoryEl.addEventListener("change", renderCollision);
renderCollision();

document.querySelector("#gen-sheet")!.addEventListener("click", () => {
  const rows = SAMPLE_CANDIDATES.map(
    (a) => `<div class="card"><div class="title">${a.kind}</div><div class="value">${a.label}</div></div>`,
  ).join("");
  document.querySelector("#sheet")!.innerHTML =
    `<p class="small">Registration sheet for ${platformEl.value} (${categoryEl.value}) — tap-to-copy in the full product:</p>${rows}`;
});

// ---- Slice 3: hybrid assistant ----------------------------------------------
const out = document.querySelector<HTMLDivElement>("#ai-out")!;
async function runAssistant(raw: string) {
  const preview = sanitize(raw);
  out.innerHTML = `
    <div class="card">
      <div class="title">Redaction pipeline (runs locally, before any AI call)</div>
      <div class="meta">${preview.hits.length} secret pattern(s) redacted: ${
        preview.hits.map((h) => `${h.kind} → ${h.replacement}`).join("; ") || "none"
      }</div>
      <pre>${preview.text.replace(/</g, "&lt;")}</pre>
    </div>
    <p class="small">Asking Firebase AI Logic…</p>`;
  try {
    const res = await askAssistant(raw);
    out.innerHTML += `
      <div class="card">
        <div><span class="badge">${res.route.kind}</span>
        <span class="badge">${res.inferenceSource ?? res.route.mode}</span></div>
        <p class="small">${res.route.reason}</p>
        <pre>${res.answer.replace(/</g, "&lt;")}</pre>
      </div>`;
  } catch (err) {
    out.innerHTML += `<div class="card warn">${err instanceof Error ? err.message : String(err)}</div>`;
  }
}
document.querySelector("#ask-short")!.addEventListener("click", () => {
  void runAssistant(document.querySelector<HTMLTextAreaElement>("#prompt")!.value);
});
document.querySelector("#ask-long")!.addEventListener("click", () => {
  void runAssistant(
    "Analyse this platform policy and list the rules that affect a new registration:\n\n" + SAMPLE_POLICY_TEXT,
  );
});
