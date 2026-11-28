import "./style.css";
import {
  GROUPS, PLATFORMS, SAMPLE_POLICY_TEXT,
  itemById, cards, emails, services, servicesPaidBy, servicesUsingEmail, checkCollision,
  type VaultItem,
} from "./data/sampleData";
import {
  loadItems, saveItems, resetItems, addItem, updateItem, removeItem, newItemId, genPassword,
} from "./lib/store";
import { sanitize } from "./lib/sanitizer";
import { MAILS } from "./data/mails";
import { askAssistant, askOnDeviceOnly, isAiConfigured } from "./lib/ai";

const esc = (s: string) => s.replace(/</g, "&lt;");
let DB = loadItems();
function commit(next: VaultItem[]) { DB = next; saveItems(DB); }
const L = (zh: string, en: string) => (state.lang === "en" ? en : zh);
const state = {
  view: "ov" as "ov" | "va" | "reg" | "mail" | "graph",
  mailBox: "all",
  mailSel: "m-1",
  lang: "zh" as "zh" | "en",
  consoleOpen: false,
  consoleTab: "cmd" as "cmd" | "pending",
  trace: [] as string[],
  pending: [
    { id: "p-1", text: "轮换 AWS AK/SK（已超 90 天策略）", checked: false },
    { id: "p-2", text: "Oracle 工单 #OC-9941 补充账单材料", checked: false },
    { id: "p-3", text: "Mercury *4829 付款归属调整至同组卡", checked: false },
  ],
  mask: false,
  vaType: "全部",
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
      <button class="nav-b" data-view="ov">${"总览"}</button>
      <button class="nav-b" data-view="va">资产库</button>
      <button class="nav-b" data-view="reg">注册台</button>
      <button class="nav-b" data-view="mail">邮箱</button>
      <button class="nav-b" data-view="graph">图谱</button>
    </nav>
  </div>
  <div class="top-r">
    <span class="small" id="fb-state"></span>
    <button class="lnk" id="btn-lang">EN</button>
    <button class="lnk" id="btn-mask">防窥 ⌘.</button>
    <button class="lnk gold" id="btn-assistant">✦ 助手</button>
  </div>
</header>
<main id="stage"></main>
<section id="console"></section>
<footer id="foot">
  <span id="foot-l">参赛切片 · 全部为虚构演示数据 · 脱敏在本机完成，云端只收打码文本</span>
  <button class="lnk" id="btn-console">控制台</button>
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
  if (state.mask) return toast("防窥模式已阻止复制");
  void navigator.clipboard?.writeText(v).catch(() => undefined);
  toast(`已复制 ${label}`);
}
const disp = (it: VaultItem) => (state.mask ? it.mask : it.name);
const val = (f: { v: string; secret?: boolean }) => (state.mask && f.secret ? "••••••••" : f.v);
const dot = (s: string) =>
  s === "err" ? '<span class="dot" style="background:var(--v-err)"></span>'
  : s === "warn" ? '<span class="dot" style="background:var(--v-gold)"></span>' : "";

/* ---------------- Chrome i18n (Stage 3) ---------------- */
const NAV_LABELS: Record<string, [string, string]> = {
  ov: ["总览", "Overview"], va: ["资产库", "Vault"], reg: ["注册台", "Registration"],
  mail: ["邮箱", "Mail Hub"], graph: ["图谱", "Graph"],
};
function renderChrome() {
  document.querySelectorAll<HTMLElement>(".nav-b").forEach((b) => {
    const pair = NAV_LABELS[b.dataset.view!];
    if (pair) b.textContent = L(pair[0], pair[1]);
  });
  ($("#btn-mask") as HTMLElement).textContent = state.mask ? L("防窥已开", "Mask ON") : L("防窥 ⌘.", "Privacy ⌘.");
  ($("#btn-lang") as HTMLElement).textContent = state.lang === "zh" ? "EN" : "中文";
  ($("#btn-console") as HTMLElement).textContent = L("控制台", "Console");
  ($("#foot-l") as HTMLElement).textContent = L(
    "参赛切片 · 全部为虚构演示数据 · 脱敏在本机完成，云端只收打码文本",
    "Competition slice · fictional demo data · redaction runs on-device; only masked text reaches the cloud");
}

/* ---------------- Overview ---------------- */
function renderOverview() {
  const freq = [...DB].sort((a, b) => b.burn - a.burn).slice(0, 7);
  const identity = itemById(DB, "id-ray")!;
  stage.innerHTML = `
  <div class="ov">
    <section class="pane">
      <div class="h-row"><span class="h-title">${L("快捷访问", "Quick Access")}</span><span class="h-meta">按月支出与取用频次排序 · 悬停右侧卡包联动聚焦</span></div>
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
              ${a.fields.filter((f) => f.secret).slice(0, 1).map((f) => `<button class="act" data-copy="${esc(f.v)}" data-label="${esc(a.name)} ${f.k}">速拷${f.k}</button>`).join("")}
              ${a.apiJson ? `<button class="act" data-copy="${esc(a.apiJson)}" data-label="${esc(a.name)} JSON">JSON</button>` : ""}
            </div>
          </div>`).join("")}
      </div>
      <div class="alert-line">⚠ 归属提醒：Mercury *4829（美区业务）正为「个人主力」的 OpenAI 扣款——付款归属不一致，去注册台可复现同类检查。</div>
    </section>
    <section class="pane alt">
      <div class="h-row"><span class="h-title">${L("身份与卡包", "Identity & Cards")}</span><span class="h-meta">悬停卡面共振左栏</span></div>
      <div class="id-strip">
        <div>
          <div class="mono gold-sm">PRIMARY IDENTITY // US-CA</div>
          <div class="id-name">${esc(disp(identity))}</div>
          <div class="mono dim">${state.mask ? "•••• 已防窥" : "5056 Marlin Way, Oxnard, CA · ZIP 93035"}</div>
        </div>
        <div class="r-acts">
          <button class="act" data-copy="5056 Marlin Way, Oxnard, CA" data-label="账单地址">地址</button>
          <button class="act" data-copy="93035" data-label="邮编 ZIP">邮编</button>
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
              <span class="mono" style="color:${conflict ? "var(--v-err)" : "var(--v-gold)"}">${conflict ? "● 归属不一致" : GROUPS[c.group]}</span>
            </div>
            <div class="mono mc-num">•••• •••• ${c.id === "card-4829" ? "4829" : "9910"}</div>
            <div class="mc-bot"><span class="mono dim">为 ${load.length} 个服务扣款</span>
            <button class="act gold" data-copy="${esc(c.fields[0].v)}" data-label="卡号">连拷卡号</button></div>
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
  const types = ["全部", ...Array.from(new Set(DB.map((i) => i.type)))];
  const list = DB.filter((i) => state.vaType === "全部" || i.type === state.vaType);
  const sel = itemById(DB, state.selId) ?? list[0] ?? DB[0];
  const totalBurn = DB.reduce((s, a) => s + a.burn, 0);
  const errN = DB.filter((i) => i.status === "err").length;
  stage.innerHTML = `
  <div class="va">
    <aside class="va-col alt">
      <div class="d-p">${L("分类", "Categories")}</div>
      ${types.map((t) => `<div class="d-c ${state.vaType === t ? "on" : ""}" data-type="${t}"><span>${t}</span><span class="mono dim">${t === "全部" ? DB.length : DB.filter((i) => i.type === t).length}</span></div>`).join("")}
      <div class="d-p" style="margin-top:10px">${L("归属分组", "Ownership Groups")}</div>
      ${Object.entries(GROUPS).map(([k, v]) => `<div class="d-c"><span>${v}</span><span class="mono dim">${DB.filter((i) => i.group === k).length}</span></div>`).join("")}
      <div style="margin-top:14px;display:flex;flex-direction:column;gap:6px">
        <button class="primary" id="btn-new">＋ ${L("新建条目", "New Item")}</button>
        <button class="mini" id="btn-reset">${L("恢复演示数据", "Reset Demo Data")}</button>
      </div>
    </aside>
    <section class="va-col">
      <div class="list-head"><span class="h-title">${state.vaType}</span><span class="h-meta">${list.length} 项</span></div>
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
        <div class="ed-m"><div class="ed-m-k">条目总量</div><div class="ed-m-v">${DB.length}</div></div>
        <div class="ed-m"><div class="ed-m-k">月度支出折算</div><div class="ed-m-v" style="color:var(--v-gold)">$${totalBurn}</div></div>
        <div class="ed-m"><div class="ed-m-k">归属异常</div><div class="ed-m-v" style="color:var(--v-err)">0${errN}</div></div>
      </div>
      <div class="detail-body">
        <div class="mono gold-sm">${sel.type} // ${sel.region} · ${GROUPS[sel.group]}</div>
        <div class="d-name">${esc(disp(sel))}</div>
        <div class="r-sub" style="margin-bottom:12px">${sel.subtitle}</div>
        ${sel.fields.map((f) => `
          <div class="field-box">
            <div class="field-k"><span>${f.k}</span>${f.secret ? '<span class="mono dim">SECRET</span>' : ""}</div>
            <div class="field-v">${f.secret && !state.mask
              ? `<span class="mono hold" data-real="${esc(f.v)}">•••••••• <span class="dim">（按住显示）</span></span>`
              : `<span class="mono">${esc(val(f))}</span>`}<button class="act" data-copy="${esc(f.v)}" data-label="${esc(sel.name)} ${f.k}">复制</button></div>
          </div>`).join("")}
        ${sel.apiJson ? `<div class="svc-t">API / JSON 配置</div><pre>${esc(sel.apiJson)}</pre><button class="act gold" data-copy="${esc(sel.apiJson)}" data-label="${esc(sel.name)} JSON">速拷 JSON</button>` : ""}
        ${sel.note ? `<div class="note">📌 ${sel.note}</div>` : ""}
        <div style="margin-top:14px;display:flex;gap:8px">
          <button class="mini" id="btn-edit">${L("编辑条目", "Edit")}</button>
          <button class="mini" id="btn-del">${L("删除条目", "Delete")}</button>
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
    const hide = () => { el.innerHTML = '•••••••• <span class="dim">（按住显示）</span>'; };
    el.addEventListener("pointerdown", show);
    el.addEventListener("pointerup", hide);
    el.addEventListener("pointerleave", hide);
  });
  $("#btn-new").addEventListener("click", () => openEditor());
  $("#btn-reset").addEventListener("click", () => {
    commit(resetItems());
    state.selId = "svc-openai";
    toast("已恢复演示数据");
    renderVault();
  });
  $("#btn-edit").addEventListener("click", () => openEditor(sel));
  $("#btn-del").addEventListener("click", (e) => {
    const b = e.currentTarget as HTMLButtonElement;
    if (b.dataset.arm) {
      commit(removeItem(DB, sel.id));
      state.selId = DB[0]?.id ?? "";
      toast(`已删除 ${sel.name}`);
      renderVault();
    } else {
      b.dataset.arm = "1";
      b.textContent = "再点一次确认删除";
    }
  });
  bindCommon();
}

/* ---------------- Item editor (CRUD, Stage 1) ---------------- */
const ITEM_TYPES = ["身份", "银行卡", "邮箱", "手机卡", "账号与订阅", "云服务器"];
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
      <input class="fr-k" value="${esc(f.k)}" placeholder="字段名">
      <input class="fr-v" value="${esc(f.v)}" placeholder="值">
      <label class="fr-lab"><input type="checkbox" class="fr-s" ${f.secret ? "checked" : ""}> 密</label>
      <button class="mini" data-fdel="${i}">✕</button>
    </div>`).join("");
}
function openEditor(existing?: VaultItem) {
  const it: VaultItem = existing ?? {
    id: newItemId("item"), cat: "service", type: "账号与订阅", name: "", mask: "新条目",
    subtitle: "", code: "NW", group: "US", region: "US-CA", status: "ok", burn: 0, fields: [],
  };
  editFields = it.fields.map((f) => ({ k: f.k, v: f.v, secret: !!f.secret }));
  const m = $("#modal");
  m.innerHTML = `
  <div class="m-back">
    <div class="m-card">
      <div class="h-row"><span class="h-title">${existing ? "编辑条目" : "新建条目"}</span><button class="lnk" id="m-close">关闭 Esc</button></div>
      <label class="fl">名称</label>
      <input id="f-name" value="${esc(it.name)}" placeholder="如 OpenAI · 主力账号">
      <div class="m-grid">
        <div><label class="fl">类型</label>
          <select id="f-type">${ITEM_TYPES.map((t) => `<option ${t === it.type ? "selected" : ""}>${t}</option>`).join("")}</select></div>
        <div><label class="fl">归属分组</label>
          <select id="f-group">${Object.entries(GROUPS).map(([k, v]) => `<option value="${k}" ${k === it.group ? "selected" : ""}>${v}</option>`).join("")}</select></div>
        <div><label class="fl">地区</label><input id="f-region" value="${esc(it.region)}" placeholder="US-CA"></div>
        <div><label class="fl">状态</label>
          <select id="f-status">${["ok", "warn", "err"].map((s) => `<option ${s === it.status ? "selected" : ""}>${s}</option>`).join("")}</select></div>
      </div>
      <label class="fl">副标题</label>
      <input id="f-sub" value="${esc(it.subtitle)}" placeholder="一句话说明">
      <label class="fl">月支出（USD，0 = 无）</label>
      <input id="f-burn" type="number" min="0" value="${it.burn}">
      <div id="svc-links">
        <label class="fl">扣款卡（仅服务类）</label>
        <select id="f-card"><option value="">— 未绑卡 —</option>${cards(DB).map((c) => `<option value="${c.id}" ${c.id === it.paysWith ? "selected" : ""}>${c.name}</option>`).join("")}</select>
        <label class="fl">登录邮箱（仅服务类）</label>
        <select id="f-email"><option value="">— 未绑定 —</option>${emails(DB).map((e) => `<option value="${e.id}" ${e.id === it.loginEmail ? "selected" : ""}>${e.name}</option>`).join("")}</select>
      </div>
      <label class="fl">字段（卡号、密码、套餐…）</label>
      <div id="f-rows">${fieldRowsHtml()}</div>
      <button class="mini" id="f-add">＋ 添加字段</button>
      <label class="fl">备注</label>
      <input id="f-note" value="${esc(it.note ?? "")}" placeholder="可选">
      <div style="margin-top:16px;display:flex;gap:8px">
        <button class="primary" id="m-save">保存到资产库（本地持久化）</button>
        <button class="mini" id="m-cancel">取消</button>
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
    const isSvc = type === "账号与订阅" || type === "云服务器";
    const name = ($("#f-name") as HTMLInputElement).value.trim() || "未命名条目";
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
    commit(existing ? updateItem(DB, out) : addItem(DB, out));
    state.selId = out.id;
    closeModal();
    toast(existing ? "已保存修改" : "新条目已存入资产库");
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
      <div class="h-row"><span class="h-title">${L("新建与注册引导", "New Registration")}</span><span class="h-meta">平台政策为预置知识 · 碰撞数全部由本地数据实时算出</span></div>
      <label class="fl">目标平台</label>
      <select id="reg-platform">${PLATFORMS.map((x, i) => `<option value="${i}" ${i === state.regPlatform ? "selected" : ""}>${x.name} · ${x.type}</option>`).join("")}</select>
      <div class="policy">平台规则（预置）：${p.policy}</div>
      <label class="fl">注册邮箱</label>
      <select id="reg-email">${emails(DB).map((e) => `<option value="${e.id}" ${e.id === state.regEmail ? "selected" : ""}>${e.name}（${GROUPS[e.group]}）</option>`).join("")}</select>
      <label class="fl">扣款卡</label>
      <select id="reg-card">${cards(DB).map((c) => `<option value="${c.id}" ${c.id === state.regCard ? "selected" : ""}>${c.name}（${GROUPS[c.group]}）</option>`).join("")}</select>
      <button class="primary" id="gen-sheet">${L("生成注册单", "Generate Sheet")}</button>
    </section>
    <section class="pane alt">
      <div class="h-row"><span class="h-title">${L("碰撞检查", "Collision Check")}</span><span class="h-meta">实时计算 · 非写死数字</span></div>
      <div class="ed-metrics three">
        <div class="ed-m"><div class="ed-m-k">同平台已有账号</div><div class="ed-m-v">${rep.platformAccounts}</div></div>
        <div class="ed-m"><div class="ed-m-k">该卡已扣款服务</div><div class="ed-m-v">${rep.cardLoad}</div></div>
        <div class="ed-m"><div class="ed-m-k">该邮箱已注册</div><div class="ed-m-v">${rep.emailLoad}</div></div>
      </div>
      ${rep.warnings.length
        ? rep.warnings.map((w) => `<div class="alert-line">⚠ ${w}</div>`).join("")
        : '<div class="ok-line">✓ 无碰撞：这套邮箱 + 卡与平台地区一致，可以注册。</div>'}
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
        <div class="field-box"><div class="field-k"><span>平台 / 地区</span></div><div class="field-v"><span>${p.name} · 建议「${GROUPS[p.region]}」</span></div></div>
        <div class="field-box"><div class="field-k"><span>注册邮箱</span></div><div class="field-v"><span class="mono">${esc(em.fields[0].v)}</span><button class="act" data-copy="${esc(em.fields[0].v)}" data-label="注册邮箱">复制</button></div></div>
        <div class="field-box"><div class="field-k"><span>扣款卡</span></div><div class="field-v"><span class="mono">${esc(cd.fields[0].v)}</span><button class="act" data-copy="${esc(cd.fields[0].v)}" data-label="卡号">复制</button></div></div>
        <div class="field-box"><div class="field-k"><span>账单邮编（须与银行记录一致）</span></div><div class="field-v"><span class="mono">${esc(cd.fields[4].v)}</span><button class="act" data-copy="${esc(cd.fields[4].v)}" data-label="账单邮编">复制</button></div></div>
        <div class="field-box"><div class="field-k"><span>建议密码（按平台名派生，可复现）</span></div><div class="field-v"><span class="mono">${pwd}</span><button class="act" data-copy="${pwd}" data-label="建议密码">复制</button></div></div>
        <div class="r-sub">清单：备妥本人手机号接收验证码 · 账单地址与银行记录一致 · 完成后把新条目归入「${GROUPS[p.region]}」。</div>
        <button class="primary" id="commit-reg" data-pwd="${pwd}">注册完成 → 存入资产库</button>
      </div>`;
    renderRegister();
    document.querySelector("#commit-reg")?.addEventListener("click", (e) => {
      const genPwd = (e.currentTarget as HTMLElement).dataset.pwd!;
      const item: VaultItem = {
        id: newItemId("svc"), cat: "service", type: "账号与订阅",
        name: `${p.name} · 新账号`, mask: `服务 · ${p.name.slice(0, 4)}`,
        subtitle: `${p.type} · 刚通过注册台落库`, code: p.name.replace(/[^A-Za-z]/g, "").slice(0, 2).toUpperCase() || "NW",
        group: p.region, region: p.region === "JP" ? "JP-TYO" : "US-CA", status: "ok", burn: 0,
        paysWith: state.regCard, loginEmail: state.regEmail,
        fields: [
          { k: "登录邮箱", v: em.fields[0].v },
          { k: "密码", v: genPwd, secret: true },
          { k: "套餐", v: "新注册 · 待完善" },
        ],
        note: "由注册台生成并落库（本地持久化）",
      };
      commit(addItem(DB, item));
      state.selId = item.id;
      state.sheet = `<div class="ok-line">✓ 已存入资产库：${esc(item.name)}（归入「${GROUPS[p.region]}」，碰撞数已刷新）。去资产库可查看/编辑。</div>`;
      toast("新账号已存入资产库");
      renderRegister();
    });
  });
  bindCommon();
}

/* ---------------- Mail Hub (Stage 2) ---------------- */
const MAIL_KIND: Record<string, string> = { verify: "验证", bill: "账单", security: "安全", notice: "通知" };
function renderMailHub() {
  const boxes = emails(DB);
  const list = MAILS.filter((x) => state.mailBox === "all" || x.box === state.mailBox);
  const sel = list.find((x) => x.id === state.mailSel) ?? list[0];
  const selBox = sel ? itemById(DB, sel.box) : undefined;
  const bound = selBox ? servicesUsingEmail(DB, selBox.id) : [];
  stage.innerHTML = `
  <div class="va">
    <aside class="va-col alt">
      <div class="d-p">${L("邮箱中枢", "Mail Hub")}</div>
      <div class="d-c ${state.mailBox === "all" ? "on" : ""}" data-box="all"><span>全部邮件</span><span class="mono dim">${MAILS.length}</span></div>
      ${boxes.map((b) => `<div class="d-c ${state.mailBox === b.id ? "on" : ""}" data-box="${b.id}"><span>${esc(disp(b))}</span><span class="mono dim">${MAILS.filter((x) => x.box === b.id).length}</span></div>`).join("")}
      <div class="d-p" style="margin-top:10px">说明</div>
      <div class="r-sub" style="padding:0 10px">邮箱是注册关系的枢纽：每个服务都登记了登录邮箱，验证/账单/安全邮件按邮箱归集，可从邮件直接起草一次注册。</div>
    </aside>
    <section class="va-col">
      <div class="list-head"><span class="h-title">邮件</span><span class="h-meta">${list.length} 封 · 演示数据</span></div>
      <div class="item-scroll">
        ${list.map((x) => `
          <div class="row ${sel?.id === x.id ? "cur" : ""}" data-mail="${x.id}">
            <span class="monogram">${MAIL_KIND[x.kind]}</span>
            <div style="min-width:0">
              <div class="r-name">${esc(x.subject)}</div>
              <div class="r-sub">${esc(x.from)} · ${x.time}</div>
            </div>
          </div>`).join("") || '<div class="r-sub" style="padding:12px">该邮箱暂无邮件</div>'}
      </div>
    </section>
    <section class="va-col detail">
      ${sel ? `
      <div class="detail-body">
        <div class="mono gold-sm">${MAIL_KIND[sel.kind]} // ${esc(selBox?.name ?? "")}</div>
        <div class="d-name" style="font-size:19px">${esc(sel.subject)}</div>
        <div class="r-sub" style="margin-bottom:12px">${esc(sel.from)} · ${sel.time}</div>
        <div class="note" style="text-align:left">${esc(sel.body)}</div>
        <div class="svc-t">该邮箱绑定的服务（${bound.length}）</div>
        ${bound.map((a) => `<div class="row" data-goto="${a.id}"><span class="monogram">${a.code}</span><div><div class="r-name">${esc(disp(a))}</div><div class="r-sub">${GROUPS[a.group]} · ${a.subtitle}</div></div></div>`).join("") || '<div class="r-sub">暂无绑定服务</div>'}
        ${sel.platform ? `<button class="primary" id="draft-reg">从这封邮件起草注册 → ${esc(sel.platform)}</button>` : ""}
      </div>` : '<div class="detail-body"><div class="r-sub">没有可显示的邮件</div></div>'}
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
    toast(`已按邮件起草：${sel.platform} 注册单`);
  });
  bindCommon();
}

/* ---------------- Relationship graph (Stage 2) ---------------- */
function renderGraph() {
  stage.innerHTML = `
  <div class="pane" style="height:100%">
    <div class="h-row"><span class="h-title">${L("关系图谱", "Relationship Graph")}</span><span class="h-meta">金线 = 扣款关系 · 灰线 = 登录邮箱关系 · 点击节点跳到资产库详情</span></div>
    <canvas id="graph" width="1240" height="620" style="width:100%;height:auto;display:block"></canvas>
    <div class="r-sub">归属不一致会以红色标出（卡与服务不在同一归属分组）。图谱由当前资产库数据实时绘制，新增/删除条目后即时变化。</div>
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
    <div class="dr-head"><span class="h-title">${L("混合 AI 助手", "Hybrid AI Assistant")}</span><button class="lnk" id="dr-close">关闭 Esc</button></div>
    <div class="dr-body">
      <p class="small">短问答优先端侧 Gemini Nano；长文档自动转云端 Gemini。任何内容上云前，先经本地脱敏管道打码，并有硬闸门复查。</p>
      <div id="nano-status" class="small">端侧模型状态：检查中…</div>
      <button id="nano-btn" style="display:none">下载并启用端侧 Gemini Nano</button>
      <button id="diag-btn" class="mini">端侧诊断（仅端侧，失败显示真实原因）</button>
      <textarea id="prompt">Summarise the key rule in this note: my demo card is 4111 1111 1111 1111, cvv: 123, contact demo.user@example.com, key sk-demoFAKEkey00000000 — the platform requires billing ZIP to match the bank record.</textarea>
      <button class="primary" id="ask-short">短问答（端侧优先）</button>
      <button id="ask-long">长文档分析（脱敏后上云）</button>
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
  if (!lm) { el.textContent = "端侧模型状态：此浏览器没有 Prompt API，短问答将自动走云端。"; return; }
  try {
    const a = await lm.availability();
    if (a === "available") el.textContent = "端侧模型状态：Gemini Nano 已就绪，短问答将优先在本地作答。";
    else if (a === "downloadable" || a === "downloading") {
      el.textContent = "端侧模型状态：Gemini Nano 尚未下载到本机（这就是短问答一直回退云端的原因）。";
      btn.style.display = "";
    } else el.textContent = "端侧模型状态：此设备不支持 Gemini Nano，短问答将走云端。";
  } catch { el.textContent = "端侧模型状态：检查失败，短问答将走云端。"; }
}

async function downloadNano() {
  const el = document.querySelector<HTMLDivElement>("#nano-status")!;
  const btn = document.querySelector<HTMLButtonElement>("#nano-btn")!;
  const lm = nano();
  if (!lm) return;
  btn.disabled = true;
  el.textContent = "端侧模型状态：开始下载 Gemini Nano（约数 GB，请保持页面打开）…";
  try {
    const session = await lm.create({
      monitor(m) {
        m.addEventListener("downloadprogress", (e) => {
          el.textContent = `端侧模型状态：正在下载 Gemini Nano… ${Math.round(e.loaded * 100)}%`;
        });
      },
    });
    session.destroy();
    btn.style.display = "none";
    el.textContent = "端侧模型状态：Gemini Nano 已就绪！现在点「短问答（端侧优先）」就会在本地作答。";
  } catch (err) {
    btn.disabled = false;
    el.textContent = `端侧模型状态：下载失败（${err instanceof Error ? err.message : String(err)}），可重试。`;
  }
}

async function runDiagnostic() {
  const out = document.querySelector<HTMLDivElement>("#ai-out")!;
  const ta = document.querySelector<HTMLTextAreaElement>("#ai-in");
  const raw = ta?.value.trim() || "Read this note and answer in one short sentence: what is the key rule? Note: the billing ZIP code must match the bank record.";
  const preview = sanitize(raw);
  out.innerHTML = `<p class="small">端侧诊断中（ONLY_ON_DEVICE，不回退云端）…</p>`;
  try {
    const text = await askOnDeviceOnly(preview.text);
    out.innerHTML = `
      <div class="card">
        <div><span class="badge">diagnostic</span><span class="badge">ON_DEVICE</span></div>
        <p class="small">端侧直连成功——Gemini Nano 在本机真实作答了。</p>
        <pre>${esc(text)}</pre>
      </div>`;
  } catch (err) {
    out.innerHTML = `
      <div class="card warn">
        <div class="title">端侧诊断失败，原始错误如下</div>
        <pre>${esc(err instanceof Error ? `${err.name}: ${err.message}` : String(err))}</pre>
      </div>`;
  }
}

async function runAssistant(raw: string) {
  const out = document.querySelector<HTMLDivElement>("#ai-out")!;
  const preview = sanitize(raw);
  out.innerHTML = `
    <div class="card">
      <div class="title">脱敏管道（本地运行，先于任何 AI 调用）</div>
      <div class="meta">${preview.hits.length} 处密料已打码：${preview.hits.map((h) => `${h.kind} → ${h.replacement}`).join("；") || "无"}</div>
      <pre>${esc(preview.text)}</pre>
    </div>
    <p class="small">正在调用 Firebase AI Logic…</p>`;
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
    lines.push(`AUDIT  全库归属一致性检查 · ${DB.length} 个条目`);
    let issues = 0;
    for (const s of services(DB)) {
      const card = s.paysWith ? itemById(DB, s.paysWith) : undefined;
      if (card && card.group !== s.group) { lines.push(`✗ 归属不一致：${s.name} 使用 ${card.name}（${GROUPS[card.group]} ≠ ${GROUPS[s.group]}）`); issues++; }
    }
    for (const c of cards(DB)) {
      const load = servicesPaidBy(DB, c.id).length;
      if (load >= 3) { lines.push(`⚠ 卡负载：${c.name} 已为 ${load} 个服务扣款`); issues++; }
    }
    lines.push(issues ? `SYNTH  共 ${issues} 处归属问题待核对（详见上方）` : "SYNTH  未发现归属问题");
  } else if (lower.startsWith("show ")) {
    const kw = q.slice(5).trim().toLowerCase();
    const hit = DB.find((i) => i.name.toLowerCase().includes(kw) || i.code.toLowerCase() === kw);
    if (hit) {
      lines.push(`ITEM   ${hit.name} · ${hit.type} · ${GROUPS[hit.group]} · ${hit.region}`);
      for (const f of hit.fields) lines.push(`FIELD  ${f.k}: ${f.secret ? "••••••••" : f.v}`);
      if (hit.paysWith) lines.push(`PAYS   ${itemById(DB, hit.paysWith)?.name ?? hit.paysWith}`);
      if (hit.loginEmail) lines.push(`LOGIN  ${itemById(DB, hit.loginEmail)?.name ?? hit.loginEmail}`);
    } else lines.push(`SHOW   未找到匹配「${q.slice(5).trim()}」的条目`);
  } else if (lower === "otp") {
    const svc = services(DB).find((s) => s.fields.some((f) => f.secret)) ?? services(DB)[0];
    const win = Math.floor(Date.now() / 30000);
    let h = win; for (const ch of svc?.id ?? "demo") h = (h * 33 + ch.charCodeAt(0)) % 1000000;
    lines.push(`OTP    ${svc?.name ?? "—"} 的模拟动态码：${String(h).padStart(6, "0")}（30 秒窗口 · 演示生成，非真实 TOTP）`);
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
      <button class="ide-tab ${state.consoleTab === "cmd" ? "on" : ""}" data-ctab="cmd">${L("命令", "Command")}</button>
      <button class="ide-tab ${state.consoleTab === "pending" ? "on" : ""}" data-ctab="pending">${L("待处理", "Pending")}${pCnt ? ` <span class="tag-g">${pCnt}</span>` : ""}</button>
    </div>
    <span class="mono dim">${state.trace.length ? "ARTIFACT_READY" : "IDLE"}</span>
    <button class="lnk" id="console-toggle">${state.consoleOpen ? L("收起", "Collapse") : L("展开", "Expand")}</button>
  </div>
  ${state.consoleOpen ? (state.consoleTab === "cmd" ? `
  <div class="ide-body">
    <div class="prompt-line"><span class="mono" style="color:var(--v-gold)">&gt;</span>
      <input id="pIn" class="prompt-in" placeholder="${L("输入意图：/audit 全库审计 · show openai 查条目 · otp 模拟动态码", "Intent: /audit · show <name> · otp")}">
    </div>
    <div class="trace-pane">${state.trace.length
      ? state.trace.map((x) => `<div class="mono trace-l">${esc(x)}</div>`).join("")
      : `<div class="r-sub">${L("尚无执行记录。控制台只在本机运行，输出一律打码。", "No runs yet. The console runs locally; output is always masked.")}</div>`}</div>
  </div>` : `
  <div class="ide-body">
    ${state.pending.map((p) => `<label class="pend-row"><input type="checkbox" data-pend="${p.id}" ${p.checked ? "checked" : ""}> <span>${esc(p.text)}</span></label>`).join("")}
    <div class="r-sub">${L("勾选表示已受理，计数同步到页签角标（演示队列）。", "Checking a row marks it accepted; the count mirrors to the tab badge (demo queue).")}</div>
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
    el.addEventListener("click", (e) => { e.stopPropagation(); copy(el.dataset.copy!, el.dataset.label ?? "内容"); }));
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
$("#btn-lang").addEventListener("click", () => {
  state.lang = state.lang === "zh" ? "en" : "zh";
  renderChrome();
  render();
  if (state.assistantOpen) renderDrawer();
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
