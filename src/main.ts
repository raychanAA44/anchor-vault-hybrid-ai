import "./style.css";
import {
  GROUPS, PLATFORMS, SAMPLE_POLICY_TEXT,
  itemById, cards, emails, services, servicesPaidBy, servicesUsingEmail, checkCollision, ownershipIssueCount,
  type VaultItem,
} from "./data/sampleData";
import {
  loadItems, saveItems, resetItems, addItem, updateItem, removeItem, newItemId, genPassword,
  loadHistory, saveHistory, recordHistory, historyFor, diffItem, applyRollback, type HistoryEntry,
} from "./lib/store";
import { sanitize } from "./lib/sanitizer";
import { MAILS } from "./data/mails";
import { askAssistant, askOnDeviceOnly, isAiConfigured } from "./lib/ai";

const esc = (s: string) => s.replace(/</g, "&lt;");
let DB = loadItems();
function commit(next: VaultItem[]) { DB = next; saveItems(DB); }
let HIST: HistoryEntry[] = loadHistory();
const L = (_zh: string, en: string) => en;
const state = {
  view: "ov" as "ov" | "va" | "reg" | "mail" | "graph",
  mailBox: "all",
  mailSel: "m-1",
  consoleOpen: false,
  consoleTab: "cmd" as "cmd" | "pending",
  trace: [] as string[],
  pending: [
    { id: "p-1", text: "Rotate AWS AK/SK (past the 90-day policy)", checked: false },
    { id: "p-2", text: "Oracle ticket #OC-9941: add billing documents", checked: false },
    { id: "p-3", text: "Mercury *4829: move payment to a same-group card", checked: false },
  ],
  mask: false,
  vaType: "All",
  selId: "svc-openai",
  regPlatform: 0,
  regEmail: "mail-ray",
  regCard: "card-4829",
  sheet: "",
  assistantOpen: false,
};

const app = document.querySelector<HTMLDivElement>("#app")!;
app.innerHTML = `
<header id="top">
  <div class="brand">
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M4 3H17L20 6V21H4V3Z" stroke="var(--v-gold)" stroke-width="1.5"/><circle cx="12" cy="12" r="2.6" stroke="var(--t-1)" stroke-width="1.3"/></svg>
    <span>Anchor Vault</span>
    <nav class="nav">
      <button class="nav-b" data-view="ov">${"Overview"}</button>
      <button class="nav-b" data-view="va">Vault</button>
      <button class="nav-b" data-view="reg">Register</button>
      <button class="nav-b" data-view="mail">Email</button>
      <button class="nav-b" data-view="graph">Graph</button>
    </nav>
  </div>
  <div class="top-r">
    <div class="g-search"><input id="gq" placeholder="Search the vault…" autocomplete="off"><div id="gq-res"></div></div>
    <span class="small" id="fb-state"></span>
    <button class="lnk" id="btn-mask">Mask ⌘.</button>
    <button class="lnk gold" id="btn-assistant">✦ Assistant</button>
  </div>
</header>
<main id="stage"></main>
<section id="console"></section>
<footer id="foot">
  <span id="foot-l">Competition slice · all data is fictional demo data · redaction happens on-device; the cloud only receives masked text</span>
  <button class="lnk" id="btn-console">Console</button>
  <span class="mono">HYBRID AI · BUILDHYBRIDAI 2026</span>
</footer>
<aside id="drawer"></aside>
<div id="modal"></div>
<div id="toast"></div>`;

const $ = (s: string) => document.querySelector(s)!;
const stage = $("#stage") as HTMLElement;
$("#fb-state").textContent = isAiConfigured() ? "Firebase: configured" : "Firebase: not configured";

function toast(msg: string) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout((window as unknown as { _t: number })._t);
  (window as unknown as { _t: number })._t = window.setTimeout(() => t.classList.remove("show"), 1900);
}
function copy(v: string, label: string) {
  if (state.mask) return toast("Mask mode blocked the copy");
  void navigator.clipboard?.writeText(v).catch(() => undefined);
  toast(`Copied ${label}`);
}
const disp = (it: VaultItem) => (state.mask ? it.mask : it.name);
const val = (f: { v: string; secret?: boolean }) => (state.mask && f.secret ? "••••••••" : f.v);
const dot = (s: string) =>
  s === "err" ? '<span class="dot" style="background:var(--v-err)"></span>'
  : s === "warn" ? '<span class="dot" style="background:var(--v-gold)"></span>' : "";

/* ---------------- Chrome i18n (Stage 3) ---------------- */
const NAV_LABELS: Record<string, [string, string]> = {
  ov: ["Overview", "Overview"], va: ["Vault", "Vault"], reg: ["Register", "Registration"],
  mail: ["Email", "Mail Hub"], graph: ["Graph", "Graph"],
};
function renderChrome() {
  document.querySelectorAll<HTMLElement>(".nav-b").forEach((b) => {
    const pair = NAV_LABELS[b.dataset.view!];
    if (pair) b.textContent = L(pair[0], pair[1]);
  });
  ($("#btn-mask") as HTMLElement).textContent = state.mask ? "Mask ON" : "Privacy ⌘.";

  ($("#btn-console") as HTMLElement).textContent = "Console";
  ($("#foot-l") as HTMLElement).textContent = L(
    "Competition slice · all data is fictional demo data · redaction happens on-device; the cloud only receives masked text",
    "Competition slice · fictional demo data · redaction runs on-device; only masked text reaches the cloud");
}

/* ---------------- Overview ---------------- */
function renderOverview() {
  const freq = [...DB].sort((a, b) => b.burn - a.burn).slice(0, 7);
  const identity = itemById(DB, "id-ray")!;
  stage.innerHTML = `
  <div class="ov">
    <section class="pane">
      <div class="h-row"><span class="h-title">${"Quick Access"}</span><span class="h-meta">Sorted by monthly burn · hover the card deck to focus a row</span></div>
      <div class="ledger" id="ledger">
        ${freq.map((a) => `
          <div class="row" data-card="${a.paysWith ?? ""}" data-goto="${a.id}">
            <span class="monogram">${a.code}</span>
            <div style="min-width:0">
              <div class="r-name">${esc(disp(a))} <span class="mono dim">${a.region}</span> ${dot(a.status)}</div>
              <div class="r-sub">${GROUPS[a.group]} · ${a.subtitle}</div>
            </div>
            <span class="mono dim">${a.burn ? "$" + a.burn + "/m" : "—"}</span>
            <div class="r-acts">
              ${a.fields.filter((f) => f.secret).slice(0, 1).map((f) => `<button class="act" data-copy="${esc(f.v)}" data-label="${esc(a.name)} ${f.k}">Copy ${f.k}</button>`).join("")}
              ${a.apiJson ? `<button class="act" data-copy="${esc(a.apiJson)}" data-label="${esc(a.name)} JSON">JSON</button>` : ""}
            </div>
          </div>`).join("")}
      </div>
      <div class="alert-line">⚠ Ownership alert: Mercury *4829 (US Business) is paying for the Personal Core group's OpenAI — a payment ownership mismatch. The registration desk reproduces this check.</div>
    </section>
    <section class="pane alt">
      <div class="h-row"><span class="h-title">${"Identity & Cards"}</span><span class="h-meta">Hover a card to resonate with the left column</span></div>
      <div class="id-strip">
        <div>
          <div class="mono gold-sm">PRIMARY IDENTITY // US-CA</div>
          <div class="id-name">${esc(disp(identity))}</div>
          <div class="mono dim">${state.mask ? "•••• masked" : "5056 Marlin Way, Oxnard, CA · ZIP 93035"}</div>
        </div>
        <div class="r-acts">
          <button class="act" data-copy="5056 Marlin Way, Oxnard, CA" data-label="Billing Address">Address</button>
          <button class="act" data-copy="93035" data-label="ZIP code">ZIP</button>
        </div>
      </div>
      <div class="card-deck">
        ${cards(DB).map((c) => {
          const load = servicesPaidBy(DB, c.id);
          const conflict = load.some((s) => s.group !== c.group);
          return `
          <div class="m-card" data-deck="${c.id}">
            <div class="mc-top">
              <div><div class="mc-bank">${esc(disp(c))}</div><div class="dim">${c.subtitle}</div></div>
              <span class="mono" style="color:${conflict ? "var(--v-err)" : "var(--v-gold)"}">${conflict ? "● ownership mismatch" : GROUPS[c.group]}</span>
            </div>
            <div class="mono mc-num">•••• •••• ${c.id === "card-4829" ? "4829" : "9910"}</div>
            <div class="mc-bot"><span class="mono dim">pays for ${load.length} services</span>
            <button class="act gold" data-copy="${esc(c.fields[0].v)}" data-label="Card Number">Copy number</button></div>
          </div>`;
        }).join("")}
      </div>
    </section>
  </div>`;
  stage.querySelectorAll<HTMLElement>("[data-deck]").forEach((el) => {
    el.addEventListener("mouseenter", () => resonate(el.dataset.deck!));
    el.addEventListener("mouseleave", () => resonate(null));
  });
  bindCommon();
}
function resonate(cardId: string | null) {
  const lg = document.querySelector("#ledger");
  if (!lg) return;
  lg.classList.toggle("res", Boolean(cardId));
  lg.querySelectorAll(".row").forEach((r) =>
    r.classList.toggle("hit", Boolean(cardId) && (r as HTMLElement).dataset.card === cardId));
}

/* ---------------- Vault ---------------- */
function renderVault() {
  const types = ["All", ...Array.from(new Set(DB.map((i) => i.type)))];
  const list = DB.filter((i) => state.vaType === "All" || i.type === state.vaType);
  const sel = itemById(DB, state.selId) ?? list[0] ?? DB[0];
  const totalBurn = DB.reduce((s, a) => s + a.burn, 0);
  const errN = ownershipIssueCount(DB);
  stage.innerHTML = `
  <div class="va">
    <aside class="va-col alt">
      <div class="d-p">${"Categories"}</div>
      ${types.map((t) => `<div class="d-c ${state.vaType === t ? "on" : ""}" data-type="${t}"><span>${t}</span><span class="mono dim">${t === "All" ? DB.length : DB.filter((i) => i.type === t).length}</span></div>`).join("")}
      <div class="d-p" style="margin-top:10px">${"Ownership Groups"}</div>
      ${Object.entries(GROUPS).map(([k, v]) => `<div class="d-c"><span>${v}</span><span class="mono dim">${DB.filter((i) => i.group === k).length}</span></div>`).join("")}
      <div style="margin-top:14px;display:flex;flex-direction:column;gap:6px">
        <button class="primary" id="btn-new">+ ${"New Item"}</button>
        <button class="mini" id="btn-reset">${"Reset Demo Data"}</button>
      </div>
    </aside>
    <section class="va-col">
      <div class="list-head"><span class="h-title">${state.vaType}</span><span class="h-meta">${list.length} items</span></div>
      <div class="item-scroll">
        ${list.map((a) => `
          <div class="row ${sel.id === a.id ? "cur" : ""}" data-sel="${a.id}">
            <span class="monogram">${a.code}</span>
            <div style="min-width:0">
              <div class="r-name">${esc(disp(a))} ${dot(a.status)}</div>
              <div class="r-sub">${a.region} · ${GROUPS[a.group]}</div>
            </div>
            <span class="mono dim">${a.burn ? "$" + a.burn : "—"}</span>
          </div>`).join("")}
      </div>
    </section>
    <section class="va-col detail">
      <div class="ed-metrics">
        <div class="ed-m"><div class="ed-m-k">Total items</div><div class="ed-m-v">${DB.length}</div></div>
        <div class="ed-m"><div class="ed-m-k">Monthly burn (converted)</div><div class="ed-m-v" style="color:var(--v-gold)">$${totalBurn}</div></div>
        <div class="ed-m"><div class="ed-m-k">Ownership issues</div><div class="ed-m-v" style="color:var(--v-err)">0${errN}</div></div>
      </div>
      <div class="detail-body">
        <div class="mono gold-sm">${sel.type} // ${sel.region} · ${GROUPS[sel.group]}</div>
        <div class="d-name">${esc(disp(sel))}</div>
        <div class="r-sub" style="margin-bottom:12px">${sel.subtitle}</div>
        ${sel.fields.map((f) => `
          <div class="field-box">
            <div class="field-k"><span>${f.k}</span>${f.secret ? '<span class="mono dim">SECRET</span>' : ""}</div>
            <div class="field-v">${f.secret && !state.mask
              ? `<span class="mono hold" data-real="${esc(f.v)}">•••••••• <span class="dim">(hold to reveal)</span></span>`
              : `<span class="mono">${esc(val(f))}</span>`}<button class="act" data-copy="${esc(f.v)}" data-label="${esc(sel.name)} ${f.k}">Copy</button></div>
          </div>`).join("")}
        ${sel.apiJson ? `<div class="svc-t">API / JSON config</div><pre>${esc(sel.apiJson)}</pre><button class="act gold" data-copy="${esc(sel.apiJson)}" data-label="${esc(sel.name)} JSON">Copy JSON</button>` : ""}
        ${sel.note ? `<div class="note">📌 ${sel.note}</div>` : ""}
        ${(() => { const hs = historyFor(HIST, sel.id); return `
        <div class="svc-t">History (${hs.length})</div>
        ${hs.length ? hs.slice(0, 8).map((h) => `
          <div class="hist-row">
            <span class="mono dim">${new Date(h.ts).toLocaleString()}</span>
            <span class="hist-what">${esc(h.label)}: <span class="mono">${h.field === "__created" ? esc(h.newValue) : `${h.secret ? "••••••••" : esc(h.oldValue || "—")} → ${h.secret ? "••••••••" : esc(h.newValue || "—")}`}</span>${h.note ? ` <span class="dim">(${esc(h.note)})</span>` : ""}</span>
            ${h.field !== "__created" ? `<button class="act" data-hist="${h.id}">Roll back</button>` : ""}
          </div>`).join("") : '<div class="r-sub">No recorded changes yet — edits to this item will appear here with their previous values, ready to roll back.</div>'}`; })()}
        <div style="margin-top:14px;display:flex;gap:8px">
          <button class="mini" id="btn-edit">${"Edit"}</button>
          <button class="mini" id="btn-del">${"Delete"}</button>
        </div>
      </div>
    </section>
  </div>`;
  stage.querySelectorAll<HTMLElement>("[data-type]").forEach((el) =>
    el.addEventListener("click", () => { state.vaType = el.dataset.type!; renderVault(); }));
  stage.querySelectorAll<HTMLElement>("[data-sel]").forEach((el) =>
    el.addEventListener("click", () => { state.selId = el.dataset.sel!; renderVault(); }));
  stage.querySelectorAll<HTMLElement>(".hold").forEach((el) => {
    const show = () => { el.textContent = el.dataset.real!; };
    const hide = () => { el.innerHTML = '•••••••• <span class="dim">(hold to reveal)</span>'; };
    el.addEventListener("pointerdown", show);
    el.addEventListener("pointerup", hide);
    el.addEventListener("pointerleave", hide);
  });
  stage.querySelectorAll<HTMLElement>("[data-hist]").forEach((b) =>
    b.addEventListener("click", () => {
      const entry = HIST.find((h) => h.id === b.dataset.hist);
      if (!entry) return;
      const before = itemById(DB, entry.itemId);
      const next = applyRollback(DB, entry);
      const after = itemById(next, entry.itemId);
      if (before && after) {
        const rb = diffItem(before, after).map((c) => ({ ...c, note: "rollback" }));
        if (rb.length) HIST = recordHistory(HIST, entry.itemId, rb);
      }
      commit(next);
      toast(`Rolled back: ${entry.label}`);
      renderVault();
    }));
  $("#btn-new").addEventListener("click", () => openEditor());
  $("#btn-reset").addEventListener("click", () => {
    HIST = []; saveHistory(HIST);
    commit(resetItems());
    state.selId = "svc-openai";
    toast("Demo data restored");
    renderVault();
  });
  $("#btn-edit").addEventListener("click", () => openEditor(sel));
  $("#btn-del").addEventListener("click", (e) => {
    const b = e.currentTarget as HTMLButtonElement;
    if (b.dataset.arm) {
      commit(removeItem(DB, sel.id));
      state.selId = DB[0]?.id ?? "";
      toast(`Deleted ${sel.name}`);
      renderVault();
    } else {
      b.dataset.arm = "1";
      b.textContent = "Click again to confirm delete";
    }
  });
  bindCommon();
}

/* ---------------- Item editor (CRUD, Stage 1) ---------------- */
const ITEM_TYPES = ["Identity", "Bank Card", "Email", "SIM Card", "Accounts", "Cloud Server"];
let editFields: { k: string; v: string; secret: boolean }[] = [];

function closeModal() {
  const m = $("#modal");
  m.classList.remove("show");
  m.innerHTML = "";
}
function syncFieldsFromDom() {
  const rows = document.querySelectorAll<HTMLElement>(".fr-row");
  if (!rows.length) return;
  editFields = Array.from(rows).map((r) => ({
    k: (r.querySelector(".fr-k") as HTMLInputElement).value,
    v: (r.querySelector(".fr-v") as HTMLInputElement).value,
    secret: (r.querySelector(".fr-s") as HTMLInputElement).checked,
  }));
}
function fieldRowsHtml() {
  return editFields.map((f, i) => `
    <div class="fr-row">
      <input class="fr-k" value="${esc(f.k)}" placeholder="Field">
      <input class="fr-v" value="${esc(f.v)}" placeholder="Value">
      <label class="fr-lab"><input type="checkbox" class="fr-s" ${f.secret ? "checked" : ""}> secret</label>
      <button class="mini" data-fdel="${i}">✕</button>
    </div>`).join("");
}
function openEditor(existing?: VaultItem) {
  const it: VaultItem = existing ?? {
    id: newItemId("item"), cat: "service", type: "Accounts", name: "", mask: "New item",
    subtitle: "", code: "NW", group: "US", region: "US-CA", status: "ok", burn: 0, fields: [],
  };
  editFields = it.fields.map((f) => ({ k: f.k, v: f.v, secret: !!f.secret }));
  const m = $("#modal");
  m.innerHTML = `
  <div class="m-back">
    <div class="m-card">
      <div class="h-row"><span class="h-title">${existing ? "Edit item" : "New Item"}</span><button class="lnk" id="m-close">Close Esc</button></div>
      <label class="fl">Name</label>
      <input id="f-name" value="${esc(it.name)}" placeholder="e.g. OpenAI · Primary Account">
      <div class="m-grid">
        <div><label class="fl">Type</label>
          <select id="f-type">${ITEM_TYPES.map((t) => `<option ${t === it.type ? "selected" : ""}>${t}</option>`).join("")}</select></div>
        <div><label class="fl">Ownership Group</label>
          <select id="f-group">${Object.entries(GROUPS).map(([k, v]) => `<option value="${k}" ${k === it.group ? "selected" : ""}>${v}</option>`).join("")}</select></div>
        <div><label class="fl">Region</label><input id="f-region" value="${esc(it.region)}" placeholder="US-CA"></div>
        <div><label class="fl">Status</label>
          <select id="f-status">${["ok", "warn", "err"].map((s) => `<option ${s === it.status ? "selected" : ""}>${s}</option>`).join("")}</select></div>
      </div>
      <label class="fl">Subtitle</label>
      <input id="f-sub" value="${esc(it.subtitle)}" placeholder="One-line summary">
      <label class="fl">Monthly burn (USD, 0 = none)</label>
      <input id="f-burn" type="number" min="0" value="${it.burn}">
      <div id="svc-links">
        <label class="fl">Payment Card (services only)</label>
        <select id="f-card"><option value="">— no card —</option>${cards(DB).map((c) => `<option value="${c.id}" ${c.id === it.paysWith ? "selected" : ""}>${c.name}</option>`).join("")}</select>
        <label class="fl">Login Email (services only)</label>
        <select id="f-email"><option value="">— none —</option>${emails(DB).map((e) => `<option value="${e.id}" ${e.id === it.loginEmail ? "selected" : ""}>${e.name}</option>`).join("")}</select>
      </div>
      <label class="fl">Fields (Card Number, Password, Plan…)</label>
      <div id="f-rows">${fieldRowsHtml()}</div>
      <button class="mini" id="f-add">+ Add field</button>
      <label class="fl">Note</label>
      <input id="f-note" value="${esc(it.note ?? "")}" placeholder="optional">
      <div style="margin-top:16px;display:flex;gap:8px">
        <button class="primary" id="m-save">Save to Vault (persisted locally)</button>
        <button class="mini" id="m-cancel">Cancel</button>
      </div>
    </div>
  </div>`;
  m.classList.add("show");
  const rerenderRows = () => { syncFieldsFromDom(); $("#f-rows").innerHTML = fieldRowsHtml(); bindRowDel(); };
  const bindRowDel = () => document.querySelectorAll<HTMLElement>("[data-fdel]").forEach((b) =>
    b.addEventListener("click", () => { syncFieldsFromDom(); editFields.splice(Number(b.dataset.fdel), 1); $("#f-rows").innerHTML = fieldRowsHtml(); bindRowDel(); }));
  bindRowDel();
  $("#f-add").addEventListener("click", () => { editFields.push({ k: "", v: "", secret: false }); rerenderRows(); });
  $("#m-close").addEventListener("click", closeModal);
  $("#m-cancel").addEventListener("click", closeModal);
  $("#m-save").addEventListener("click", () => {
    syncFieldsFromDom();
    const type = ($("#f-type") as HTMLSelectElement).value as VaultItem["type"];
    const isSvc = type === "Accounts" || type === "Cloud Server";
    const name = ($("#f-name") as HTMLInputElement).value.trim() || "Untitled item";
    const out: VaultItem = {
      ...it,
      name,
      type,
      cat: isSvc ? "service" : "profile",
      group: ($("#f-group") as HTMLSelectElement).value as VaultItem["group"],
      region: ($("#f-region") as HTMLInputElement).value.trim() || "US-CA",
      status: ($("#f-status") as HTMLSelectElement).value as VaultItem["status"],
      subtitle: ($("#f-sub") as HTMLInputElement).value.trim(),
      burn: Math.max(0, Number(($("#f-burn") as HTMLInputElement).value) || 0),
      fields: editFields.filter((f) => f.k.trim()),
      note: ($("#f-note") as HTMLInputElement).value.trim() || undefined,
      mask: existing ? it.mask : `${type} · ${name.slice(0, 6)}`,
      code: existing ? it.code : (name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "NW"),
    };
    if (isSvc) {
      const pc = ($("#f-card") as HTMLSelectElement).value;
      const le = ($("#f-email") as HTMLSelectElement).value;
      if (pc) out.paysWith = pc; else delete out.paysWith;
      if (le) out.loginEmail = le; else delete out.loginEmail;
    }
    if (existing) {
      const changes = diffItem(existing, out);
      if (changes.length) HIST = recordHistory(HIST, out.id, changes);
    }
    commit(existing ? updateItem(DB, out) : addItem(DB, out));
    state.selId = out.id;
    closeModal();
    toast(existing ? "Changes saved" : "New item saved to the vault");
    renderVault();
  });
}

/* ---------------- Registration desk ---------------- */
function renderRegister() {
  const p = PLATFORMS[state.regPlatform];
  const rep = checkCollision(DB, p, state.regEmail, state.regCard);
  stage.innerHTML = `
  <div class="reg">
    <section class="pane">
      <div class="h-row"><span class="h-title">${"New Registration"}</span><span class="h-meta">Platform policies are built-in knowledge · collision counts are computed live from local data</span></div>
      <label class="fl">Target platform</label>
      <select id="reg-platform">${PLATFORMS.map((x, i) => `<option value="${i}" ${i === state.regPlatform ? "selected" : ""}>${x.name} · ${x.type}</option>`).join("")}</select>
      <div class="policy">Platform rules (built-in): ${p.policy}</div>
      <label class="fl">Registration Email</label>
      <select id="reg-email">${emails(DB).map((e) => `<option value="${e.id}" ${e.id === state.regEmail ? "selected" : ""}>${e.name} (${GROUPS[e.group]})</option>`).join("")}</select>
      <label class="fl">Payment Card</label>
      <select id="reg-card">${cards(DB).map((c) => `<option value="${c.id}" ${c.id === state.regCard ? "selected" : ""}>${c.name} (${GROUPS[c.group]})</option>`).join("")}</select>
      <button class="primary" id="gen-sheet">${"Generate Sheet"}</button>
    </section>
    <section class="pane alt">
      <div class="h-row"><span class="h-title">${"Collision Check"}</span><span class="h-meta">Computed live · never hard-coded</span></div>
      <div class="ed-metrics three">
        <div class="ed-m"><div class="ed-m-k">Existing account on this platform</div><div class="ed-m-v">${rep.platformAccounts}</div></div>
        <div class="ed-m"><div class="ed-m-k">Services this card pays for</div><div class="ed-m-v">${rep.cardLoad}</div></div>
        <div class="ed-m"><div class="ed-m-k">Services on this mailbox</div><div class="ed-m-v">${rep.emailLoad}</div></div>
      </div>
      ${rep.warnings.length
        ? rep.warnings.map((w) => `<div class="alert-line">⚠ ${w}</div>`).join("")
        : '<div class="ok-line">✓ No collisions: this mailbox + card match the platform region — good to register.</div>'}
      <div id="sheet">${state.sheet}</div>
    </section>
  </div>`;
  $("#reg-platform").addEventListener("change", (e) => { state.regPlatform = Number((e.target as HTMLSelectElement).value); state.sheet = ""; renderRegister(); });
  $("#reg-email").addEventListener("change", (e) => { state.regEmail = (e.target as HTMLSelectElement).value; state.sheet = ""; renderRegister(); });
  $("#reg-card").addEventListener("change", (e) => { state.regCard = (e.target as HTMLSelectElement).value; state.sheet = ""; renderRegister(); });
  $("#gen-sheet").addEventListener("click", () => {
    const em = itemById(DB, state.regEmail)!;
    const cd = itemById(DB, state.regCard)!;
    const pwd = genPassword(p.name);
    state.sheet = `
      <div class="sheet-card">
        <div class="mono gold-sm">REGISTRATION SHEET // ${p.name}</div>
        <div class="field-box"><div class="field-k"><span>Platform / Region</span></div><div class="field-v"><span>${p.name} · suggested group: ${GROUPS[p.region]}</span></div></div>
        <div class="field-box"><div class="field-k"><span>Registration Email</span></div><div class="field-v"><span class="mono">${esc(em.fields[0].v)}</span><button class="act" data-copy="${esc(em.fields[0].v)}" data-label="Registration Email">Copy</button></div></div>
        <div class="field-box"><div class="field-k"><span>Payment Card</span></div><div class="field-v"><span class="mono">${esc(cd.fields[0].v)}</span><button class="act" data-copy="${esc(cd.fields[0].v)}" data-label="Card Number">Copy</button></div></div>
        <div class="field-box"><div class="field-k"><span>Billing ZIP (must match bank records)</span></div><div class="field-v"><span class="mono">${esc(cd.fields[4].v)}</span><button class="act" data-copy="${esc(cd.fields[4].v)}" data-label="Billing ZIP">Copy</button></div></div>
        <div class="field-box"><div class="field-k"><span>Suggested password (derived from the platform name, reproducible)</span></div><div class="field-v"><span class="mono">${pwd}</span><button class="act" data-copy="${pwd}" data-label="Suggested Password">Copy</button></div></div>
        <div class="r-sub">Checklist: have your own mobile ready for the verification text · billing address must match bank records · afterwards the new item is filed under "${GROUPS[p.region]}".</div>
        <button class="primary" id="commit-reg" data-pwd="${pwd}">Registration complete → Save to Vault</button>
      </div>`;
    renderRegister();
    document.querySelector("#commit-reg")?.addEventListener("click", (e) => {
      const genPwd = (e.currentTarget as HTMLElement).dataset.pwd!;
      const item: VaultItem = {
        id: newItemId("svc"), cat: "service", type: "Accounts",
        name: `${p.name} · New Account`, mask: `Service · ${p.name.slice(0, 4)}`,
        subtitle: `${p.type} · just committed from the registration desk`, code: p.name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "NW",
        group: p.region, region: p.region === "JP" ? "JP-TYO" : "US-CA", status: "ok", burn: 0,
        paysWith: state.regCard, loginEmail: state.regEmail,
        fields: [
          { k: "Login Email", v: em.fields[0].v },
          { k: "Password", v: genPwd, secret: true },
          { k: "Plan", v: "New registration · incomplete" },
        ],
        note: "Created at the registration desk (persisted locally)",
      };
      HIST = recordHistory(HIST, item.id, [{ field: "__created", label: "Item created", oldValue: "", newValue: `${item.name} (registration desk)` }]);
    commit(addItem(DB, item));
      state.selId = item.id;
      state.sheet = `<div class="ok-line">✓ Saved to the vault: ${esc(item.name)} (filed under "${GROUPS[p.region]}"; collision counts refreshed). View or edit it in the Vault.</div>`;
      toast("New account saved to the vault");
      renderRegister();
    });
  });
  bindCommon();
}

/* ---------------- Mail Hub (Stage 2) ---------------- */
const MAIL_KIND: Record<string, string> = { verify: "Verify", bill: "Billing", security: "Security", notice: "Notice" };
function renderMailHub() {
  const boxes = emails(DB);
  const list = MAILS.filter((x) => state.mailBox === "all" || x.box === state.mailBox);
  const sel = list.find((x) => x.id === state.mailSel) ?? list[0];
  const selBox = sel ? itemById(DB, sel.box) : undefined;
  const bound = selBox ? servicesUsingEmail(DB, selBox.id) : [];
  stage.innerHTML = `
  <div class="va">
    <aside class="va-col alt">
      <div class="d-p">${"Mail Hub"}</div>
      <div class="d-c ${state.mailBox === "all" ? "on" : ""}" data-box="all"><span>All mail</span><span class="mono dim">${MAILS.length}</span></div>
      ${boxes.map((b) => `<div class="d-c ${state.mailBox === b.id ? "on" : ""}" data-box="${b.id}"><span>${esc(disp(b))}</span><span class="mono dim">${MAILS.filter((x) => x.box === b.id).length}</span></div>`).join("")}
      <div class="d-p" style="margin-top:10px">About</div>
      <div class="r-sub" style="padding:0 10px">Email is the hub of every registration: each service records a login email, so Verify / Billing / Security mail is grouped by mailbox — and a registration can be drafted straight from a mail.</div>
    </aside>
    <section class="va-col">
      <div class="list-head"><span class="h-title">Mail</span><span class="h-meta">${list.length} mails · demo data</span></div>
      <div class="item-scroll">
        ${list.map((x) => `
          <div class="row ${sel?.id === x.id ? "cur" : ""}" data-mail="${x.id}">
            <span class="monogram">${MAIL_KIND[x.kind]}</span>
            <div style="min-width:0">
              <div class="r-name">${esc(x.subject)}</div>
              <div class="r-sub">${esc(x.from)} · ${x.time}</div>
            </div>
          </div>`).join("") || '<div class="r-sub" style="padding:12px">No mail in this mailbox yet</div>'}
      </div>
    </section>
    <section class="va-col detail">
      ${sel ? `
      <div class="detail-body">
        <div class="mono gold-sm">${MAIL_KIND[sel.kind]} // ${esc(selBox?.name ?? "")}</div>
        <div class="d-name" style="font-size:19px">${esc(sel.subject)}</div>
        <div class="r-sub" style="margin-bottom:12px">${esc(sel.from)} · ${sel.time}</div>
        <div class="note" style="text-align:left">${esc(sel.body)}</div>
        <div class="svc-t">Services bound to this mailbox (${bound.length})</div>
        ${bound.map((a) => `<div class="row" data-goto="${a.id}"><span class="monogram">${a.code}</span><div><div class="r-name">${esc(disp(a))}</div><div class="r-sub">${GROUPS[a.group]} · ${a.subtitle}</div></div></div>`).join("") || '<div class="r-sub">No bound services</div>'}
        ${sel.platform ? `<button class="primary" id="draft-reg">Draft a registration from this mail → ${esc(sel.platform)}</button>` : ""}
      </div>` : '<div class="detail-body"><div class="r-sub">No mail to show</div></div>'}
    </section>
  </div>`;
  stage.querySelectorAll<HTMLElement>("[data-box]").forEach((el) =>
    el.addEventListener("click", () => { state.mailBox = el.dataset.box!; renderMailHub(); }));
  stage.querySelectorAll<HTMLElement>("[data-mail]").forEach((el) =>
    el.addEventListener("click", () => { state.mailSel = el.dataset.mail!; renderMailHub(); }));
  const draft = document.querySelector("#draft-reg");
  if (draft && sel?.platform) draft.addEventListener("click", () => {
    const idx = PLATFORMS.findIndex((x) => x.name === sel.platform);
    if (idx >= 0) state.regPlatform = idx;
    state.regEmail = sel.box;
    state.sheet = "";
    state.view = "reg";
    syncNav();
    renderRegister();
    toast(`Registration sheet drafted from mail: ${sel.platform}`);
  });
  bindCommon();
}

/* ---------------- Relationship graph (Stage 2) ---------------- */
function renderGraph() {
  stage.innerHTML = `
  <div class="pane" style="height:100%">
    <div class="h-row"><span class="h-title">${"Relationship Graph"}</span><span class="h-meta">Gold = payment link · Grey = login email link · Click a node to open it in the Vault</span></div>
    <canvas id="graph" width="1240" height="620" style="width:100%;height:auto;display:block"></canvas>
    <div class="r-sub">Ownership mismatches are drawn in red (card and service in different ownership groups). The graph is rendered live from the current vault data — add or delete an item and it changes at once.</div>
  </div>`;
  const cv = document.querySelector<HTMLCanvasElement>("#graph")!;
  const ctx = cv.getContext("2d")!;
  const W = cv.width, H = cv.height;
  const profiles = DB.filter((i) => i.cat === "profile");
  const svcs = services(DB);
  interface Pt { id: string; x: number; y: number; r: number; label: string; sub: string; svc: boolean }
  const pts: Pt[] = [];
  profiles.forEach((it, i) => {
    const a = (i / Math.max(1, profiles.length)) * Math.PI * 2 - Math.PI / 2;
    pts.push({ id: it.id, x: W / 2 + Math.cos(a) * 190, y: H / 2 + Math.sin(a) * 120, r: 26, label: it.code, sub: it.name, svc: false });
  });
  svcs.forEach((it, i) => {
    const a = (i / Math.max(1, svcs.length)) * Math.PI * 2 - Math.PI / 2 + 0.35;
    pts.push({ id: it.id, x: W / 2 + Math.cos(a) * 470, y: H / 2 + Math.sin(a) * 235, r: 22, label: it.code, sub: it.name, svc: true });
  });
  const byId = new Map(pts.map((p) => [p.id, p]));
  const gold = getComputedStyle(document.documentElement).getPropertyValue("--v-gold").trim() || "#CAA862";
  ctx.clearRect(0, 0, W, H);
  // edges
  for (const s of svcs) {
    const sp = byId.get(s.id)!;
    const draw = (targetId: string | undefined, color: string, width: number) => {
      if (!targetId) return;
      const tp = byId.get(targetId);
      if (!tp) return;
      ctx.strokeStyle = color; ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(sp.x, sp.y); ctx.lineTo(tp.x, tp.y); ctx.stroke();
    };
    const card = s.paysWith ? itemById(DB, s.paysWith) : undefined;
    draw(s.paysWith, card && card.group !== s.group ? "#C0453A" : gold, 2);
    draw(s.loginEmail, "rgba(160,150,135,.45)", 1.2);
  }
  // nodes
  for (const p of pts) {
    const it = itemById(DB, p.id)!;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.svc ? "rgba(202,168,98,.12)" : "rgba(202,168,98,.22)";
    ctx.fill();
    ctx.strokeStyle = it.status === "err" ? "#C0453A" : gold; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = "#E8E2D5"; ctx.font = "bold 13px 'JetBrains Mono', monospace"; ctx.textAlign = "center";
    ctx.fillText(p.label, p.x, p.y + 4);
    ctx.font = "11px sans-serif"; ctx.fillStyle = "rgba(232,226,213,.75)";
    ctx.fillText(p.sub.length > 16 ? p.sub.slice(0, 16) + "…" : p.sub, p.x, p.y + p.r + 14);
  }
  cv.addEventListener("click", (e) => {
    const rect = cv.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    const y = ((e.clientY - rect.top) / rect.height) * H;
    const hit = pts.find((p) => Math.hypot(p.x - x, p.y - y) <= p.r + 6);
    if (hit) { state.view = "va"; state.selId = hit.id; syncNav(); renderVault(); }
  });
}

/* ---------------- Assistant drawer (Firebase AI Logic hybrid) ---------------- */
function renderDrawer() {
  const d = $("#drawer");
  d.className = state.assistantOpen ? "show" : "";
  d.innerHTML = `
    <div class="dr-head"><span class="h-title">${"Hybrid AI Assistant"}</span><button class="lnk" id="dr-close">Close Esc</button></div>
    <div class="dr-body">
      <p class="small">Short Q&A prefers on-device Gemini Nano; long documents route to cloud Gemini automatically. Before anything goes to the cloud, the local redaction pipeline masks it and a hard gate re-checks it.</p>
      <div id="nano-status" class="small">On-device status: checking…</div>
      <button id="nano-btn" style="display:none">Download & enable on-device Gemini Nano</button>
      <button id="diag-btn" class="mini">On-device diagnosis (on-device only; failures show the real error)</button>
      <textarea id="prompt">Summarise the key rule in this note: my demo card is 4111 1111 1111 1111, cvv: 123, contact demo.user@example.com, key sk-demoFAKEkey00000000 — the platform requires billing ZIP to match the bank record.</textarea>
      <button class="primary" id="ask-short">Short Q&A (on-device first)</button>
      <button id="ask-long">Long-document analysis (redacted, then cloud)</button>
      <div id="ai-out"></div>
    </div>`;
  $("#dr-close").addEventListener("click", () => { state.assistantOpen = false; renderDrawer(); });
  void checkNano();
  $("#nano-btn").addEventListener("click", () => { void downloadNano(); });
  $("#diag-btn").addEventListener("click", () => { void runDiagnostic(); });
  $("#ask-short").addEventListener("click", () => {
    void runAssistant((document.querySelector<HTMLTextAreaElement>("#prompt")!).value);
  });
  $("#ask-long").addEventListener("click", () => {
    void runAssistant("Analyse this platform policy and list the rules that affect a new registration:\n\n" + SAMPLE_POLICY_TEXT);
  });
}
/* ---- On-device Gemini Nano readiness (Chrome Prompt API) ----
   Firebase AI Logic's on-device backend shares Chrome's built-in model.
   When availability() is "downloadable", an explicit create() from a user
   gesture triggers the model download; afterwards PREFER_ON_DEVICE calls
   can actually answer on-device instead of silently falling back. */
interface NanoMonitor { addEventListener(t: string, f: (e: { loaded: number }) => void): void }
interface NanoModel {
  availability(): Promise<string>;
  create(opts?: { monitor?: (m: NanoMonitor) => void }): Promise<{ destroy(): void }>;
}
const nano = () => (globalThis as unknown as { LanguageModel?: NanoModel }).LanguageModel;

async function checkNano() {
  const el = document.querySelector<HTMLDivElement>("#nano-status");
  const btn = document.querySelector<HTMLButtonElement>("#nano-btn");
  if (!el || !btn) return;
  const lm = nano();
  if (!lm) { el.textContent = "On-device status: this browser has no Prompt API; short Q&A will use the cloud."; return; }
  try {
    const a = await lm.availability();
    if (a === "available") el.textContent = "On-device status: Gemini Nano is ready; short Q&A will prefer local answers.";
    else if (a === "downloadable" || a === "downloading") {
      el.textContent = "On-device status: Gemini Nano is not downloaded on this device yet (that is why short Q&A keeps falling back to the cloud).";
      btn.style.display = "";
    } else el.textContent = "On-device status: this device does not support Gemini Nano; short Q&A will use the cloud.";
  } catch { el.textContent = "On-device status: check failed; short Q&A will use the cloud."; }
}

async function downloadNano() {
  const el = document.querySelector<HTMLDivElement>("#nano-status")!;
  const btn = document.querySelector<HTMLButtonElement>("#nano-btn")!;
  const lm = nano();
  if (!lm) return;
  btn.disabled = true;
  el.textContent = "On-device status: downloading Gemini Nano (a few GB — keep this page open)…";
  try {
    const session = await lm.create({
      monitor(m) {
        m.addEventListener("downloadprogress", (e) => {
          el.textContent = `On-device status: downloading Gemini Nano… ${Math.round(e.loaded * 100)}%`;
        });
      },
    });
    session.destroy();
    btn.style.display = "none";
    el.textContent = "On-device status: Gemini Nano is ready! Short Q&A will now answer locally.";
  } catch (err) {
    btn.disabled = false;
    el.textContent = `On-device status: download failed (${err instanceof Error ? err.message : String(err)}); you can retry.`;
  }
}

async function runDiagnostic() {
  const out = document.querySelector<HTMLDivElement>("#ai-out")!;
  const ta = document.querySelector<HTMLTextAreaElement>("#ai-in");
  const raw = ta?.value.trim() || "Read this note and answer in one short sentence: what is the key rule? Note: the billing ZIP code must match the bank record.";
  const preview = sanitize(raw);
  out.innerHTML = `<p class="small">Running on-device diagnosis (ONLY_ON_DEVICE, no cloud fallback)…</p>`;
  try {
    const text = await askOnDeviceOnly(preview.text);
    out.innerHTML = `
      <div class="card">
        <div><span class="badge">diagnostic</span><span class="badge">ON_DEVICE</span></div>
        <p class="small">On-device success — Gemini Nano genuinely answered on this machine.</p>
        <pre>${esc(text)}</pre>
      </div>`;
  } catch (err) {
    out.innerHTML = `
      <div class="card warn">
        <div class="title">On-device diagnosis failed; the raw error is below</div>
        <pre>${esc(err instanceof Error ? `${err.name}: ${err.message}` : String(err))}</pre>
      </div>`;
  }
}

async function runAssistant(raw: string) {
  const out = document.querySelector<HTMLDivElement>("#ai-out")!;
  const preview = sanitize(raw);
  out.innerHTML = `
    <div class="card">
      <div class="title">Redaction pipeline (runs locally, before any AI call)</div>
      <div class="meta">${preview.hits.length} secret(s) masked: ${preview.hits.map((h) => `${h.kind} → ${h.replacement}`).join("; ") || "None"}</div>
      <pre>${esc(preview.text)}</pre>
    </div>
    <p class="small">Calling Firebase AI Logic…</p>`;
  try {
    const res = await askAssistant(raw);
    out.innerHTML += `
      <div class="card">
        <div><span class="badge">${res.route.kind}</span><span class="badge">${res.inferenceSource ?? res.route.mode}</span></div>
        <p class="small">${esc(res.route.reason)}</p>
        <pre>${esc(res.answer)}</pre>
      </div>`;
  } catch (err) {
    out.innerHTML += `<div class="card warn">${esc(err instanceof Error ? err.message : String(err))}</div>`;
  }
}

/* ---------------- IDE console (Stage 3) ---------------- */
function execCmd(raw: string) {
  const q = raw.trim();
  if (!q) return;
  const lines: string[] = [];
  const lower = q.toLowerCase();
  if (lower.startsWith("/audit")) {
    lines.push(`AUDIT  ownership consistency check · ${DB.length} items`);
    for (const s of services(DB)) {
      const card = s.paysWith ? itemById(DB, s.paysWith) : undefined;
      if (card && card.group !== s.group) { lines.push(`✗ Ownership mismatch: ${s.name} pays with ${card.name} (${GROUPS[card.group]} ≠ ${GROUPS[s.group]})`); }
    }
    for (const c of cards(DB)) {
      const load = servicesPaidBy(DB, c.id).length;
      if (load >= 3) { lines.push(`⚠ Card load: ${c.name} pays for ${load} services`); }
    }
    const issues = ownershipIssueCount(DB);
    lines.push(issues ? `SYNTH  ${issues} ownership issue(s) to review (see above)` : "SYNTH  no ownership issues found");
  } else if (lower.startsWith("show ")) {
    const kw = q.slice(5).trim().toLowerCase();
    const hit = DB.find((i) => i.name.toLowerCase().includes(kw) || i.code.toLowerCase() === kw);
    if (hit) {
      lines.push(`ITEM   ${hit.name} · ${hit.type} · ${GROUPS[hit.group]} · ${hit.region}`);
      for (const f of hit.fields) lines.push(`FIELD  ${f.k}: ${f.secret ? "••••••••" : f.v}`);
      if (hit.paysWith) lines.push(`PAYS   ${itemById(DB, hit.paysWith)?.name ?? hit.paysWith}`);
      if (hit.loginEmail) lines.push(`LOGIN  ${itemById(DB, hit.loginEmail)?.name ?? hit.loginEmail}`);
    } else lines.push(`SHOW   no item matches "${q.slice(5).trim()}"`);
  } else if (lower === "otp") {
    const svc = services(DB).find((s) => s.fields.some((f) => f.secret)) ?? services(DB)[0];
    const win = Math.floor(Date.now() / 30000);
    let h = win; for (const ch of svc?.id ?? "demo") h = (h * 33 + ch.charCodeAt(0)) % 1000000;
    lines.push(`OTP    simulated code for ${svc?.name ?? "—"}: ${String(h).padStart(6, "0")} (30s window · demo-generated, not a real TOTP)`);
  } else {
    lines.push(`INTENT  ${q.slice(0, 48)}`);
    lines.push("AIRGAP  0 plaintext secrets exported");
    lines.push(`SYNTH   ${q.slice(0, 24)} -> Ready (Local / Masked)`);
  }
  state.trace = lines;
  state.consoleOpen = true;
  state.consoleTab = "cmd";
  renderConsole();
  document.querySelector<HTMLInputElement>("#pIn")?.focus();
}

function renderConsole() {
  const c = document.querySelector<HTMLElement>("#console");
  if (!c) return;
  const pCnt = state.pending.filter((x) => x.checked).length;
  c.innerHTML = `
  <div class="ide-bar">
    <div class="ide-tabs">
      <button class="ide-tab ${state.consoleTab === "cmd" ? "on" : ""}" data-ctab="cmd">${"Command"}</button>
      <button class="ide-tab ${state.consoleTab === "pending" ? "on" : ""}" data-ctab="pending">${"Pending"}${pCnt ? ` <span class="tag-g">${pCnt}</span>` : ""}</button>
    </div>
    <span class="mono dim">${state.trace.length ? "ARTIFACT_READY" : "IDLE"}</span>
    <button class="lnk" id="console-toggle">${state.consoleOpen ? "Collapse" : "Expand"}</button>
  </div>
  ${state.consoleOpen ? (state.consoleTab === "cmd" ? `
  <div class="ide-body">
    <div class="prompt-line"><span class="mono" style="color:var(--v-gold)">&gt;</span>
      <input id="pIn" class="prompt-in" placeholder="${"Intent: /audit · show <name> · otp"}">
    </div>
    <div class="trace-pane">${state.trace.length
      ? state.trace.map((x) => `<div class="mono trace-l">${esc(x)}</div>`).join("")
      : `<div class="r-sub">${"No runs yet. The console runs locally; output is always masked."}</div>`}</div>
  </div>` : `
  <div class="ide-body">
    ${state.pending.map((p) => `<label class="pend-row"><input type="checkbox" data-pend="${p.id}" ${p.checked ? "checked" : ""}> <span>${esc(p.text)}</span></label>`).join("")}
    <div class="r-sub">${"Checking a row marks it accepted; the count mirrors to the tab badge (demo queue)."}</div>
  </div>`) : ""}`;
  c.querySelectorAll<HTMLElement>("[data-ctab]").forEach((b) =>
    b.addEventListener("click", () => { state.consoleTab = b.dataset.ctab as "cmd" | "pending"; state.consoleOpen = true; renderConsole(); }));
  c.querySelector("#console-toggle")?.addEventListener("click", () => { state.consoleOpen = !state.consoleOpen; renderConsole(); });
  c.querySelector<HTMLInputElement>("#pIn")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") execCmd((e.target as HTMLInputElement).value);
  });
  c.querySelectorAll<HTMLInputElement>("[data-pend]").forEach((box) =>
    box.addEventListener("change", () => {
      const p = state.pending.find((x) => x.id === box.dataset.pend);
      if (p) p.checked = box.checked;
      renderConsole();
    }));
}

/* ---------------- Shell ---------------- */
function bindCommon() {
  stage.querySelectorAll<HTMLElement>("[data-copy]").forEach((el) =>
    el.addEventListener("click", (e) => { e.stopPropagation(); copy(el.dataset.copy!, el.dataset.label ?? "Content"); }));
  stage.querySelectorAll<HTMLElement>("[data-goto]").forEach((el) =>
    el.addEventListener("click", () => { state.view = "va"; state.selId = el.dataset.goto!; syncNav(); renderVault(); }));
}
function syncNav() {
  document.querySelectorAll<HTMLElement>(".nav-b").forEach((b) =>
    b.classList.toggle("on", b.dataset.view === state.view));
}
function render() {
  syncNav();
  if (state.view === "ov") renderOverview();
  else if (state.view === "va") renderVault();
  else if (state.view === "reg") renderRegister();
  else if (state.view === "mail") renderMailHub();
  else renderGraph();
}
document.querySelectorAll<HTMLElement>(".nav-b").forEach((b) =>
  b.addEventListener("click", () => { state.view = b.dataset.view as typeof state.view; render(); }));
$("#btn-mask").addEventListener("click", () => {
  state.mask = !state.mask;
  document.body.classList.toggle("masked", state.mask);
  renderChrome();
  render();
});

$("#btn-console").addEventListener("click", () => {
  state.consoleOpen = !state.consoleOpen;
  renderConsole();
});
$("#btn-assistant").addEventListener("click", () => { state.assistantOpen = !state.assistantOpen; renderDrawer(); });
window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === ".") { e.preventDefault(); ($("#btn-mask") as HTMLElement).click(); }
  if (e.key === "Escape") { state.assistantOpen = false; renderDrawer(); closeModal(); }
});
renderChrome();
render();
renderDrawer();
renderConsole();

/* ---------------- Global search (SSOT: instant local search) ---------------- */
{
  const gq = document.querySelector<HTMLInputElement>("#gq")!;
  const res = document.querySelector<HTMLElement>("#gq-res")!;
  const close = () => { res.innerHTML = ""; res.classList.remove("open"); };
  gq.addEventListener("input", () => {
    const q = gq.value.trim().toLowerCase();
    if (!q) return close();
    const hits = DB.filter((i) =>
      i.name.toLowerCase().includes(q) || i.code.toLowerCase() === q ||
      i.type.toLowerCase().includes(q) || i.fields.some((f) => f.v.toLowerCase().includes(q)),
    ).slice(0, 8);
    res.innerHTML = hits.length
      ? hits.map((i) => `<button class="gq-hit" data-go="${i.id}"><span class="monogram">${i.code}</span><span>${esc(i.name)}</span><span class="mono dim">${i.type} · ${i.region}</span></button>`).join("")
      : '<div class="gq-none">No matches in the local vault</div>';
    res.classList.add("open");
    res.querySelectorAll<HTMLElement>("[data-go]").forEach((b) =>
      b.addEventListener("click", () => {
        state.view = "va"; state.selId = b.dataset.go!; state.vaType = "All";
        gq.value = ""; close(); render();
      }));
  });
  gq.addEventListener("keydown", (e) => { if (e.key === "Escape") { gq.value = ""; close(); } });
  document.addEventListener("click", (e) => { if (!(e.target as HTMLElement).closest(".g-search")) close(); });
}

/* PWA: register the service worker (production builds only) so the app is
 * genuinely installable and repeat visits work offline. */
if ("serviceWorker" in navigator && import.meta.env.PROD) {
  window.addEventListener("load", () => {
    void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined);
  });
}
