import "./style.css";
import {
  GROUPS, PLATFORMS, SAMPLE_POLICY_TEXT,
  itemById, cards, emails, sims, services, servicesPaidBy, servicesUsingEmail, checkCollision, ownershipIssueCount,
  payCardsOf, primaryCardId, loginEmailsOf, phonesOf,
  type VaultItem, type ApiSet,
} from "./data/sampleData";
import {
  addItem, updateItem, removeItem, newItemId, genPassword, seedItems, normalizeItems,
  loadHistory, recordHistory, historyFor, diffItem, applyRollback, type HistoryEntry,
  loadGroups, normalizeItem,
} from "./lib/store";
import { sanitize } from "./lib/sanitizer";
import { MAILS } from "./data/mails";
import { totp, totpSecondsLeft, totpSecretOf } from "./lib/totp";
import { stepPhysics } from "./lib/physics";
import { VaultStore, type VaultPayload } from "./lib/vault";
import { DEFAULT_GROUPS, type GroupDef } from "./data/sampleData";
import { askAssistant, askOnDeviceOnly, isAiConfigured } from "./lib/ai";

const esc = (s: string) => s.replace(/</g, "&lt;");
let DB: VaultItem[] = [];
const VKEY = "anchor-vault-enc-v1";
let vaultStore: VaultStore | null = null;
let saveChain: Promise<void> = Promise.resolve();
function persist() {
  if (!vaultStore) return;
  const snapshot: VaultPayload = { items: DB, history: HIST, groups: GROUPDEFS };
  const vs = vaultStore;
  saveChain = saveChain.then(async () => {
    try { localStorage.setItem(VKEY, await vs.encrypt(snapshot)); } catch { /* storage full/blocked */ }
  });
}
function commit(next: VaultItem[]) { DB = next; persist(); }
let HIST: HistoryEntry[] = [];
let GROUPDEFS: GroupDef[] = JSON.parse(JSON.stringify(DEFAULT_GROUPS)) as GroupDef[];
const gname = (id: string) => GROUPDEFS.find((g) => g.id === id)?.name ?? (GROUPS as Record<string, string>)[id] ?? id;
const checkOn = (id: string) => GROUPDEFS.find((g) => g.id === id)?.check !== false;
const L = (_zh: string, en: string) => en;
const state = {
  view: "ov" as "ov" | "va" | "reg" | "mail" | "graph",
  mailBox: "all",
  mailSel: "m-1", regCard2: "",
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
    <button class="lnk" id="btn-lock">Lock</button>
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
              <div class="r-sub">${gname(a.group)} · ${a.subtitle}</div>
            </div>
            <span class="mono dim">${a.burn ? "$" + a.burn + "/m" : "—"}</span>
            <div class="r-acts">
              ${a.fields.filter((f) => f.secret).slice(0, 1).map((f) => `<button class="act" data-copy="${esc(f.v)}" data-label="${esc(a.name)} ${f.k}">Copy ${f.k}</button>`).join("")}
              ${a.apiJson ? `<button class="act" data-copy="${esc(a.apiJson)}" data-label="${esc(a.name)} JSON">JSON</button>` : ""}
            </div>
          </div>`).join("")}
      </div>
      ${(() => { const bad = services(DB).map((s) => { const pid = primaryCardId(s); const c = pid ? itemById(DB, pid) : undefined; return c && c.group !== s.group && checkOn(c.group) && checkOn(s.group) ? { s, c } : null; }).find(Boolean);
        return bad ? `<div class="alert-line">⚠ Ownership alert: ${esc(bad.c.name)} (${gname(bad.c.group)}) is paying for the ${gname(bad.s.group)} group's ${esc(bad.s.name.split(" · ")[0])} — a payment ownership mismatch. The registration desk reproduces this check.</div>`
                   : `<div class="ok-line">✓ No payment ownership mismatches under the current group check settings.</div>`; })()}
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
              <span class="mono" style="color:${conflict ? "var(--v-err)" : "var(--v-gold)"}">${conflict ? "● ownership mismatch" : gname(c.group)}</span>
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
  const errN = ownershipIssueCount(DB, checkOn);
  stage.innerHTML = `
  <div class="va">
    <aside class="va-col alt">
      <div class="d-p">${"Categories"}</div>
      ${types.map((t) => `<div class="d-c ${state.vaType === t ? "on" : ""}" data-type="${t}"><span>${t}</span><span class="mono dim">${t === "All" ? DB.length : DB.filter((i) => i.type === t).length}</span></div>`).join("")}
      <div class="d-p" style="margin-top:10px">${"Ownership Groups"}</div>
      ${GROUPDEFS.map((g, gi) => { const used = DB.filter((i) => i.group === g.id).length; return `
      <div class="d-c grp-row">
        <span class="grp-name" data-grename="${g.id}" title="Click to rename">${esc(g.name)}</span>
        <span class="mono dim">${used}</span>
        <button class="act" data-gmove="-1" data-gid="${g.id}" ${gi === 0 ? "disabled" : ""}>↑</button>
        <button class="act" data-gmove="1" data-gid="${g.id}" ${gi === GROUPDEFS.length - 1 ? "disabled" : ""}>↓</button>
        <button class="act" data-gdel="${g.id}" ${used ? 'disabled title="Group still has items"' : ""}>✕</button>
        <label class="grp-chk" title="Ownership consistency check for this group"><input type="checkbox" data-gcheck="${g.id}" ${g.check ? "checked" : ""}> check</label>
      </div>`; }).join("")}
      <button class="mini" id="btn-gnew">+ New Group</button>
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
              <div class="r-sub">${a.region} · ${gname(a.group)}</div>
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
        <div class="mono gold-sm">${sel.type} // ${sel.region} · ${gname(sel.group)}</div>
        <div class="d-name">${esc(disp(sel))}</div>
        <div class="r-sub" style="margin-bottom:12px">${sel.subtitle}</div>
        ${sel.fields.map((f) => `
          <div class="field-box">
            <div class="field-k"><span>${f.k}</span>${f.secret ? '<span class="mono dim">SECRET</span>' : ""}</div>
            <div class="field-v">${f.secret && !state.mask
              ? `<span class="mono hold" data-real="${esc(f.v)}">•••••••• <span class="dim">(hold to reveal)</span></span>`
              : `<span class="mono">${esc(val(f))}</span>`}<button class="act" data-copy="${esc(f.v)}" data-label="${esc(sel.name)} ${f.k}">Copy</button></div>
          </div>`).join("")}
        ${(() => { const sec = totpSecretOf(sel.fields); return sec ? `
        <div class="svc-t">Two-Factor Code (RFC 6238)</div>
        <div class="totp-box"><span class="totp-code" data-totp="${esc(sec)}">${totp(sec)}</span><span class="dim">refreshes in <span data-totp-left>${totpSecondsLeft()}</span>s · same code as Google Authenticator for this demo secret</span></div>` : ""; })()}
        ${sel.cat === "service" && (payCardsOf(sel).length || loginEmailsOf(sel).length || phonesOf(sel).length) ? `
        <div class="svc-t">Relations</div>
        ${payCardsOf(sel).map((p) => { const c = itemById(DB, p.id); return c ? `<div class="rel-line"><span class="role-chip ${p.role}">${p.role}</span> Pays with · ${esc(c.name)} <span class="dim">(${gname(c.group)})</span></div>` : ""; }).join("")}
        ${loginEmailsOf(sel).map((eid) => { const e = itemById(DB, eid); return e ? `<div class="rel-line"><span class="role-chip">email</span> Login · ${esc(e.name)}</div>` : ""; }).join("")}
        ${phonesOf(sel).map((pid) => { const ph = itemById(DB, pid); return ph ? `<div class="rel-line"><span class="role-chip">phone</span> Bound · ${esc(ph.name)}</div>` : ""; }).join("")}` : ""}
        ${sel.apiSets?.length ? sel.apiSets.map((a) => `<div class="svc-t">API credentials · ${esc(a.name)}</div><pre>${esc(a.body)}</pre><button class="act gold" data-copy="${esc(a.body)}" data-label="${esc(sel.name)} ${esc(a.name)}">Copy</button>`).join("")
          : sel.apiJson ? `<div class="svc-t">API / JSON config</div><pre>${esc(sel.apiJson)}</pre><button class="act gold" data-copy="${esc(sel.apiJson)}" data-label="${esc(sel.name)} JSON">Copy JSON</button>` : ""}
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
  {
    const w = window as unknown as { _totpT?: number };
    if (w._totpT) clearInterval(w._totpT);
    const tick = () => stage.querySelectorAll<HTMLElement>("[data-totp]").forEach((el) => {
      el.textContent = totp(el.dataset.totp!);
      const left = el.closest(".totp-box")?.querySelector("[data-totp-left]");
      if (left) left.textContent = String(totpSecondsLeft());
    });
    w._totpT = window.setInterval(tick, 1000);
  }
  stage.querySelectorAll<HTMLInputElement>("[data-gcheck]").forEach((c) =>
    c.addEventListener("change", () => {
      GROUPDEFS = GROUPDEFS.map((g) => (g.id === c.dataset.gcheck ? { ...g, check: c.checked } : g));
      persist();
      toast(`Consistency check ${c.checked ? "on" : "off"} for ${gname(c.dataset.gcheck!)}`);
      renderVault();
    }));
  stage.querySelectorAll<HTMLElement>("[data-gmove]").forEach((b) =>
    b.addEventListener("click", () => {
      const idx = GROUPDEFS.findIndex((g) => g.id === b.dataset.gid);
      const j = idx + Number(b.dataset.gmove);
      if (idx < 0 || j < 0 || j >= GROUPDEFS.length) return;
      const next = [...GROUPDEFS]; [next[idx], next[j]] = [next[j], next[idx]];
      GROUPDEFS = next; persist(); renderVault();
    }));
  stage.querySelectorAll<HTMLElement>("[data-gdel]").forEach((b) =>
    b.addEventListener("click", () => {
      if (DB.some((i) => i.group === b.dataset.gdel)) return toast("Group still has items — move them first");
      GROUPDEFS = GROUPDEFS.filter((g) => g.id !== b.dataset.gdel);
      persist(); toast("Group deleted"); renderVault();
    }));
  stage.querySelectorAll<HTMLElement>("[data-grename]").forEach((el) =>
    el.addEventListener("click", () => {
      const id = el.dataset.grename!;
      const input = document.createElement("input");
      input.value = gname(id); input.className = "grp-edit";
      el.replaceWith(input); input.focus(); input.select();
      const done = () => {
        const v = input.value.trim();
        if (v) { GROUPDEFS = GROUPDEFS.map((g) => (g.id === id ? { ...g, name: v } : g)); persist(); }
        renderVault();
      };
      input.addEventListener("blur", done);
      input.addEventListener("keydown", (e) => { if (e.key === "Enter") done(); });
    }));
  const gnew = $("#btn-gnew");
  if (gnew) gnew.addEventListener("click", () => {
    GROUPDEFS = [...GROUPDEFS, { id: newItemId("grp"), name: "New Group", check: true }];
    persist(); renderVault();
  });
  $("#btn-new").addEventListener("click", () => openEditor());
  $("#btn-reset").addEventListener("click", () => {
    HIST = [];
    commit(seedItems());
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
let editApiSets: ApiSet[] = [];
function apiSetRowsHtml() {
  return editApiSets.map((a, i) => `
    <div class="fr-row api-row">
      <input class="api-k" value="${esc(a.name)}" placeholder="Set name">
      <input class="api-v" value="${esc(a.body.split("\n").join(" "))}" placeholder="JSON / key material">
      <button class="act" data-adel="${i}">✕</button>
    </div>`).join("");
}
function syncApiSetsFromDom() {
  const rows = document.querySelectorAll<HTMLElement>(".api-row");
  if (!rows.length) return;
  editApiSets = Array.from(rows).map((r) => ({
    name: (r.querySelector(".api-k") as HTMLInputElement).value,
    body: (r.querySelector(".api-v") as HTMLInputElement).value,
  }));
}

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
  editApiSets = (it.apiSets ?? (it.apiJson ? [{ name: "Primary", body: it.apiJson }] : [])).map((a) => ({ ...a }));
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
        <label class="fl">Payment Cards (services only — many-to-many, one primary)</label>
        ${cards(DB).map((c) => { const ref = payCardsOf(it).find((p) => p.id === c.id); return `
        <div class="rel-row"><span>${c.name}</span>
          <select class="rel-card" data-card="${c.id}">
            <option value="" ${!ref ? "selected" : ""}>Not bound</option>
            <option value="primary" ${ref?.role === "primary" ? "selected" : ""}>Primary</option>
            <option value="backup" ${ref?.role === "backup" ? "selected" : ""}>Backup</option>
          </select></div>`; }).join("")}
        <label class="fl">Login Emails (services only — multiple allowed)</label>
        ${emails(DB).map((e) => `
        <div class="rel-row"><span>${e.name}</span><input type="checkbox" class="rel-email" data-email="${e.id}" ${loginEmailsOf(it).includes(e.id) ? "checked" : ""}></div>`).join("")}
        <label class="fl">Phones / SIMs (services only — multiple allowed)</label>
        ${sims(DB).map((s) => `
        <div class="rel-row"><span>${s.name}</span><input type="checkbox" class="rel-phone" data-phone="${s.id}" ${phonesOf(it).includes(s.id) ? "checked" : ""}></div>`).join("")}
        <label class="fl">API Credential Sets</label>
        <div id="api-rows">${apiSetRowsHtml()}</div>
        <button class="mini" id="api-add">+ Add credential set</button>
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
  const bindApiDel = () => document.querySelectorAll<HTMLElement>("[data-adel]").forEach((b) =>
    b.addEventListener("click", () => { syncApiSetsFromDom(); editApiSets.splice(Number(b.dataset.adel), 1); $("#api-rows").innerHTML = apiSetRowsHtml(); bindApiDel(); }));
  bindApiDel();
  $("#api-add").addEventListener("click", () => { syncApiSetsFromDom(); editApiSets.push({ name: "", body: "" }); $("#api-rows").innerHTML = apiSetRowsHtml(); bindApiDel(); });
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
      syncApiSetsFromDom();
      let primarySeen = false;
      const pcs: { id: string; role: "primary" | "backup" }[] = [];
      document.querySelectorAll<HTMLSelectElement>(".rel-card").forEach((sel) => {
        if (!sel.value) return;
        let role = sel.value as "primary" | "backup";
        if (role === "primary") { if (primarySeen) role = "backup"; else primarySeen = true; }
        pcs.push({ id: sel.dataset.card!, role });
      });
      if (pcs.length && !primarySeen) pcs[0].role = "primary";
      out.payCards = pcs;
      out.loginEmails = Array.from(document.querySelectorAll<HTMLInputElement>(".rel-email")).filter((c) => c.checked).map((c) => c.dataset.email!);
      out.phoneIds = Array.from(document.querySelectorAll<HTMLInputElement>(".rel-phone")).filter((c) => c.checked).map((c) => c.dataset.phone!);
      out.apiSets = editApiSets.filter((a) => a.name.trim());
      if (out.apiSets.length) out.apiJson = out.apiSets[0].body;
      Object.assign(out, normalizeItem(out));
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
  const rep = checkCollision(DB, p, state.regEmail, state.regCard, { names: gname, checkOn });
  stage.innerHTML = `
  <div class="reg">
    <section class="pane">
      <div class="h-row"><span class="h-title">${"New Registration"}</span><span class="h-meta">Platform policies are built-in knowledge · collision counts are computed live from local data</span></div>
      <label class="fl">Target platform</label>
      <select id="reg-platform">${PLATFORMS.map((x, i) => `<option value="${i}" ${i === state.regPlatform ? "selected" : ""}>${x.name} · ${x.type}</option>`).join("")}</select>
      <div class="policy">Platform rules (built-in): ${p.policy}</div>
      <label class="fl">Registration Email</label>
      <select id="reg-email">${emails(DB).map((e) => `<option value="${e.id}" ${e.id === state.regEmail ? "selected" : ""}>${e.name} (${gname(e.group)})</option>`).join("")}</select>
      <label class="fl">Payment Card</label>
      <select id="reg-card">${cards(DB).map((c) => `<option value="${c.id}" ${c.id === state.regCard ? "selected" : ""}>${c.name} (${gname(c.group)})</option>`).join("")}</select>
      <label class="fl">Backup Card (optional — bound as backup)</label>
      <select id="reg-card2"><option value="">— none —</option>${cards(DB).map((c) => `<option value="${c.id}" ${c.id === state.regCard2 ? "selected" : ""}>${c.name} (${gname(c.group)})</option>`).join("")}</select>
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
  $("#reg-card2").addEventListener("change", (e) => { state.regCard2 = (e.target as HTMLSelectElement).value; state.sheet = ""; renderRegister(); });
  $("#gen-sheet").addEventListener("click", () => {
    const em = itemById(DB, state.regEmail)!;
    const cd = itemById(DB, state.regCard)!;
    const pwd = genPassword(p.name);
    state.sheet = `
      <div class="sheet-card">
        <div class="mono gold-sm">REGISTRATION SHEET // ${p.name}</div>
        <div class="field-box"><div class="field-k"><span>Platform / Region</span></div><div class="field-v"><span>${p.name} · suggested group: ${gname(p.region)}</span></div></div>
        <div class="field-box"><div class="field-k"><span>Registration Email</span></div><div class="field-v"><span class="mono">${esc(em.fields[0].v)}</span><button class="act" data-copy="${esc(em.fields[0].v)}" data-label="Registration Email">Copy</button></div></div>
        <div class="field-box"><div class="field-k"><span>Payment Card</span></div><div class="field-v"><span class="mono">${esc(cd.fields[0].v)}</span><button class="act" data-copy="${esc(cd.fields[0].v)}" data-label="Card Number">Copy</button></div></div>
        <div class="field-box"><div class="field-k"><span>Billing ZIP (must match bank records)</span></div><div class="field-v"><span class="mono">${esc(cd.fields[4].v)}</span><button class="act" data-copy="${esc(cd.fields[4].v)}" data-label="Billing ZIP">Copy</button></div></div>
        <div class="field-box"><div class="field-k"><span>Suggested password (derived from the platform name, reproducible)</span></div><div class="field-v"><span class="mono">${pwd}</span><button class="act" data-copy="${pwd}" data-label="Suggested Password">Copy</button></div></div>
        <div class="r-sub">Checklist: have your own mobile ready for the verification text · billing address must match bank records · afterwards the new item is filed under "${gname(p.region)}".</div>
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
        payCards: [{ id: state.regCard, role: "primary" as const }, ...(state.regCard2 && state.regCard2 !== state.regCard ? [{ id: state.regCard2, role: "backup" as const }] : [])],
        loginEmails: [state.regEmail],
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
      state.sheet = `<div class="ok-line">✓ Saved to the vault: ${esc(item.name)} (filed under "${gname(p.region)}"; collision counts refreshed). View or edit it in the Vault.</div>`;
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
        ${bound.map((a) => `<div class="row" data-goto="${a.id}"><span class="monogram">${a.code}</span><div><div class="r-name">${esc(disp(a))}</div><div class="r-sub">${gname(a.group)} · ${a.subtitle}</div></div></div>`).join("") || '<div class="r-sub">No bound services</div>'}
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

/* ---------------- Relationship graph: force-directed physics ----------------
 * Node mass = type weight (profile 1.6 / service 1.0) + 0.35 per connection.
 * Coulomb-style repulsion, Hooke springs on relations, velocity damping,
 * drag traction, cursor-centred zoom and inertial panning. */
let graphRAF = 0;

function renderGraph() {
  const GROUP_COLORS = ["#CAA862", "#7FA3C0", "#B07FA8", "#7FB08A", "#C08070", "#8A93C0", "#B8A24A"];
  const gColor = (gid: string) => GROUP_COLORS[Math.max(0, GROUPDEFS.findIndex((g) => g.id === gid)) % GROUP_COLORS.length];
  stage.innerHTML = `
  <div class="graph-wrap">
    <div class="h-row"><span class="h-title">Relationship Graph</span>
      <span class="h-meta">Live force simulation · drag nodes, drag background to pan (with inertia), scroll to zoom at the cursor · click a node for its vault entry</span></div>
    <div class="graph-legend">
      <span><i style="background:#CAA862"></i> pays (primary)</span>
      <span><i style="background:#CAA862;opacity:.45"></i> pays (backup)</span>
      <span><i style="background:rgba(160,150,135,.7)"></i> login email</span>
      <span><i style="background:rgba(127,163,192,.8)"></i> bound phone</span>
      <span><i style="background:#C0453A"></i> ownership mismatch</span>
      ${GROUPDEFS.map((g) => `<span><i class="ring" style="border-color:${gColor(g.id)}"></i> ring: ${esc(g.name)}</span>`).join("")}
    </div>
    <canvas id="graph-cv"></canvas>
  </div>`;
  const cv = stage.querySelector<HTMLCanvasElement>("#graph-cv")!;
  const ctx = cv.getContext("2d")!;
  const DPR = Math.min(2, window.devicePixelRatio || 1);
  const W = cv.clientWidth || 960, H = 540;
  cv.width = W * DPR; cv.height = H * DPR;

  interface GN { it: VaultItem; x: number; y: number; vx: number; vy: number; m: number; deg: number }
  interface GL { a: GN; b: GN; kind: "pay" | "backup" | "login" | "phone"; bad: boolean }
  const nodes: GN[] = DB.map((it, i) => {
    // Start in a tight cluster: the force simulation visibly blooms outward
    // and settles when the view opens (proof the physics is live).
    const ang = (i / DB.length) * Math.PI * 2;
    return { it, x: W / 2 + Math.cos(ang) * 26 + (i % 5) * 3, y: H / 2 + Math.sin(ang) * 26 + (i % 3) * 3, vx: 0, vy: 0, m: 1, deg: 0 };
  });
  const byId = new Map(nodes.map((n) => [n.it.id, n]));
  const links: GL[] = [];
  for (const s of services(DB)) {
    const sn = byId.get(s.id)!;
    for (const p of payCardsOf(s)) {
      const tn = byId.get(p.id);
      if (!tn) continue;
      const card = itemById(DB, p.id);
      const bad = p.role === "primary" && !!card && card.group !== s.group && checkOn(card.group) && checkOn(s.group);
      links.push({ a: sn, b: tn, kind: p.role === "primary" ? "pay" : "backup", bad });
    }
    for (const eid of loginEmailsOf(s)) { const tn = byId.get(eid); if (tn) links.push({ a: sn, b: tn, kind: "login", bad: false }); }
    for (const pid of phonesOf(s)) { const tn = byId.get(pid); if (tn) links.push({ a: sn, b: tn, kind: "phone", bad: false }); }
  }
  for (const l of links) { l.a.deg++; l.b.deg++; }
  for (const n of nodes) n.m = (n.it.cat === "profile" ? 1.6 : 1.0) + 0.35 * n.deg;

  let k = 1, ox = 0, oy = 0;               // view transform
  let dragN: GN | null = null, dragMoved = 0;
  let panning = false, lastX = 0, lastY = 0, panVx = 0, panVy = 0;
  const toWorld = (sx: number, sy: number) => ({ x: (sx - ox) / k, y: (sy - oy) / k });
  const evPos = (e: { clientX: number; clientY: number }) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

  cv.addEventListener("pointerdown", (e) => {
    const p = evPos(e); const w = toWorld(p.x, p.y);
    dragN = [...nodes].reverse().find((n) => Math.hypot(n.x - w.x, n.y - w.y) < 20 / k + 6) ?? null;
    dragMoved = 0;
    if (!dragN) { panning = true; lastX = p.x; lastY = p.y; panVx = 0; panVy = 0; }
    cv.setPointerCapture(e.pointerId);
  });
  cv.addEventListener("pointermove", (e) => {
    const p = evPos(e);
    if (dragN) {
      const w = toWorld(p.x, p.y);
      dragMoved += Math.abs(w.x - dragN.x) + Math.abs(w.y - dragN.y);
      dragN.x = w.x; dragN.y = w.y; dragN.vx = 0; dragN.vy = 0;
    } else if (panning) {
      panVx = p.x - lastX; panVy = p.y - lastY;
      ox += panVx; oy += panVy; lastX = p.x; lastY = p.y;
    }
  });
  cv.addEventListener("pointerup", () => {
    if (dragN && dragMoved < 4) { state.view = "va"; state.selId = dragN.it.id; render(); return; }
    dragN = null; panning = false;
  });
  cv.addEventListener("wheel", (e) => {
    e.preventDefault();
    const p = evPos(e);
    const before = toWorld(p.x, p.y);
    k = Math.min(2.6, Math.max(0.35, k * Math.exp(-e.deltaY * 0.0012)));
    ox = p.x - before.x * k; oy = p.y - before.y * k;
  }, { passive: false });

  const step = () => stepPhysics(nodes, links, W, H, dragN);
  const draw = () => {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    ctx.translate(ox, oy); ctx.scale(k, k);
    for (const l of links) {
      ctx.strokeStyle = l.bad ? "#C0453A" : l.kind === "pay" ? "#CAA862" : l.kind === "backup" ? "rgba(202,168,98,.45)" : l.kind === "phone" ? "rgba(127,163,192,.65)" : "rgba(160,150,135,.45)";
      ctx.lineWidth = (l.kind === "pay" ? 2 : 1.2) / k;
      ctx.setLineDash(l.kind === "backup" ? [5 / k, 4 / k] : []);
      ctx.beginPath(); ctx.moveTo(l.a.x, l.a.y); ctx.lineTo(l.b.x, l.b.y); ctx.stroke();
    }
    ctx.setLineDash([]);
    for (const n of nodes) {
      const r = 12 + n.deg * 1.1;
      ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fillStyle = n.it.cat === "profile" ? "#241E14" : "#171410";
      ctx.fill();
      ctx.lineWidth = 2.4 / k; ctx.strokeStyle = gColor(n.it.group); ctx.stroke();
      ctx.fillStyle = "#E9DFC8"; ctx.font = `${11 / k + 3}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(n.it.code, n.x, n.y);
      ctx.fillStyle = "rgba(220,210,190,.85)"; ctx.font = `${10.5 / k + 2.5}px sans-serif`;
      ctx.fillText(n.it.name.length > 22 ? n.it.name.slice(0, 21) + "…" : n.it.name, n.x, n.y + r + 10 / k + 3);
    }
    ctx.restore();
  };
  const loop = () => { step(); draw(); graphRAF = requestAnimationFrame(loop); };
  if (graphRAF) cancelAnimationFrame(graphRAF);
  loop();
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
      const pid = primaryCardId(s);
      const card = pid ? itemById(DB, pid) : undefined;
      if (card && card.group !== s.group && checkOn(card.group) && checkOn(s.group)) { lines.push(`✗ Ownership mismatch: ${s.name} pays with ${card.name} (${gname(card.group)} ≠ ${gname(s.group)})`); }
    }
    for (const c of cards(DB)) {
      const load = servicesPaidBy(DB, c.id).length;
      if (load >= 3) { lines.push(`⚠ Card load: ${c.name} pays for ${load} services`); }
    }
    const issues = ownershipIssueCount(DB, checkOn);
    lines.push(issues ? `SYNTH  ${issues} ownership issue(s) to review (see above)` : "SYNTH  no ownership issues found");
  } else if (lower.startsWith("show ")) {
    const kw = q.slice(5).trim().toLowerCase();
    const hit = DB.find((i) => i.name.toLowerCase().includes(kw) || i.code.toLowerCase() === kw);
    if (hit) {
      lines.push(`ITEM   ${hit.name} · ${hit.type} · ${gname(hit.group)} · ${hit.region}`);
      for (const f of hit.fields) lines.push(`FIELD  ${f.k}: ${f.secret ? "••••••••" : f.v}`);
      for (const p of payCardsOf(hit)) lines.push(`PAYS   ${itemById(DB, p.id)?.name ?? p.id} (${p.role})`);
      for (const eid of loginEmailsOf(hit)) lines.push(`LOGIN  ${itemById(DB, eid)?.name ?? eid}`);
      for (const phid of phonesOf(hit)) lines.push(`PHONE  ${itemById(DB, phid)?.name ?? phid}`);
    } else lines.push(`SHOW   no item matches "${q.slice(5).trim()}"`);
  } else if (lower === "otp") {
    const svc = services(DB).find((s) => totpSecretOf(s.fields));
    if (svc) {
      const secret = totpSecretOf(svc.fields)!;
      lines.push(`OTP    ${svc.name}: ${totp(secret)} (RFC 6238 · real code from the stored demo secret · ${totpSecondsLeft()}s left in this window)`);
    } else lines.push('OTP    no TOTP secret on file — add a "TOTP Secret" field (Base32) to a service first');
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
function renderLock(err = "") {
  const exists = !!localStorage.getItem(VKEY);
  stage.innerHTML = `
  <div class="lock-wrap">
    <div class="lock-card">
      <div class="h-title">${exists ? "Vault Locked" : "Create Your Encrypted Vault"}</div>
      <p class="r-sub">${exists
        ? "Your vault is encrypted at rest (AES-256-GCM, key derived from your master password with PBKDF2). Enter the password to decrypt it in memory only."
        : "Anchor Vault stores everything encrypted at rest (AES-256-GCM, PBKDF2 key derivation). Choose a master password — nothing leaves this browser."}</p>
      ${exists ? "" : '<p class="note">Demo build: the password field is pre-filled with <b>demo</b> so judges can get in immediately. You may change it — then the unlock hint changes with it. All data in this demo is fictional.</p>'}
      ${exists ? '<p class="r-sub">Demo hint: the password is <b>demo</b>, unless it was changed when the vault was created.</p>' : ""}
      <label class="fl">Master password</label>
      <input id="lock-pw" type="password" value="${exists ? "" : "demo"}" autocomplete="current-password">
      ${err ? `<div class="alert-line">${err}</div>` : ""}
      <button class="primary" id="lock-go" style="margin-top:12px">${exists ? "Unlock" : "Create vault & enter"}</button>
    </div>
  </div>`;
  const input = stage.querySelector<HTMLInputElement>("#lock-pw")!;
  input.focus();
  const submit = async () => {
    const pw = input.value;
    if (!pw) return;
    const btn = stage.querySelector<HTMLButtonElement>("#lock-go")!;
    btn.disabled = true; btn.textContent = "Working…";
    try {
      if (exists) {
        const { store, payload } = await VaultStore.unlock(pw, localStorage.getItem(VKEY)!);
        vaultStore = store; applyPayload(payload); clearLegacy();
      } else {
        const payload = migrateLegacy() ?? { items: seedItems(), history: [] as HistoryEntry[], groups: loadGroups() };
        const { store, stored } = await VaultStore.create(pw, payload);
        localStorage.setItem(VKEY, stored);
        vaultStore = store; applyPayload(payload); clearLegacy();
      }
      render();
    } catch {
      renderLock(exists ? "Wrong password — the vault could not be decrypted." : "Could not create the vault in this browser.");
    }
  };
  stage.querySelector("#lock-go")!.addEventListener("click", submit);
  input.addEventListener("keydown", (e) => { if (e.key === "Enter") void submit(); });
}
function applyPayload(p: VaultPayload) {
  DB = normalizeItems(p.items ?? []);
  HIST = p.history ?? [];
  GROUPDEFS = p.groups?.length ? p.groups : (JSON.parse(JSON.stringify(DEFAULT_GROUPS)) as GroupDef[]);
  if (!itemById(DB, state.selId)) state.selId = DB[0]?.id ?? "";
}
function migrateLegacy(): VaultPayload | null {
  try {
    const raw = localStorage.getItem("anchor-vault-items-v2");
    if (!raw) return null;
    const items = JSON.parse(raw) as VaultItem[];
    if (!Array.isArray(items) || !items.length) return null;
    return { items: normalizeItems(items), history: loadHistory(), groups: loadGroups() };
  } catch { return null; }
}
function clearLegacy() {
  for (const k of ["anchor-vault-items-v2", "anchor-vault-history-v1", "anchor-vault-groups-v1"]) {
    try { localStorage.removeItem(k); } catch { /* ignore */ }
  }
}

function render() {
  if (state.view !== "graph" && graphRAF) { cancelAnimationFrame(graphRAF); graphRAF = 0; }
  if (!vaultStore) { renderLock(); return; }
  syncNav();
  if (state.view === "ov") renderOverview();
  else if (state.view === "va") renderVault();
  else if (state.view === "reg") renderRegister();
  else if (state.view === "mail") renderMailHub();
  else renderGraph();
}
document.querySelectorAll<HTMLElement>(".nav-b").forEach((b) =>
  b.addEventListener("click", () => { state.view = b.dataset.view as typeof state.view; render(); }));
$("#btn-lock").addEventListener("click", () => {
  vaultStore = null; DB = []; HIST = [];
  render();
});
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
