import "./style.css";
import {
  ITEMS, GROUPS, PLATFORMS, SAMPLE_POLICY_TEXT,
  itemById, cards, emails, services, servicesPaidBy, checkCollision,
  type VaultItem,
} from "./data/sampleData";
import { sanitize } from "./lib/sanitizer";
import { askAssistant, askOnDeviceOnly, isAiConfigured } from "./lib/ai";

const esc = (s: string) => s.replace(/</g, "&lt;");
const state = {
  view: "ov" as "ov" | "va" | "reg",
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
      <button class="nav-b" data-view="ov">总览</button>
      <button class="nav-b" data-view="va">资产库</button>
      <button class="nav-b" data-view="reg">注册台</button>
    </nav>
  </div>
  <div class="top-r">
    <span class="small" id="fb-state"></span>
    <button class="lnk" id="btn-mask">防窥 ⌘.</button>
    <button class="lnk gold" id="btn-assistant">✦ 助手</button>
  </div>
</header>
<main id="stage"></main>
<footer id="foot">
  <span>参赛切片 · 全部为虚构演示数据 · 脱敏在本机完成，云端只收打码文本</span>
  <span class="mono">HYBRID AI · BUILDHYBRIDAI 2026</span>
</footer>
<aside id="drawer"></aside>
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

/* ---------------- Overview ---------------- */
function renderOverview() {
  const freq = [...ITEMS].sort((a, b) => b.burn - a.burn).slice(0, 7);
  const identity = itemById("id-ray")!;
  stage.innerHTML = `
  <div class="ov">
    <section class="pane">
      <div class="h-row"><span class="h-title">快捷访问</span><span class="h-meta">按月支出与取用频次排序 · 悬停右侧卡包联动聚焦</span></div>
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
      <div class="alert-line">⚠ 隔离告警：Mercury *4829（美区业务）正为「个人主力」的 OpenAI 扣款——跨组串卡，去注册台可复现同类检查。</div>
    </section>
    <section class="pane alt">
      <div class="h-row"><span class="h-title">身份与卡包</span><span class="h-meta">悬停卡面共振左栏</span></div>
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
        ${cards().map((c) => {
          const load = servicesPaidBy(c.id);
          const conflict = load.some((s) => s.group !== c.group);
          return `
          <div class="m-card" data-deck="${c.id}">
            <div class="mc-top">
              <div><div class="mc-bank">${esc(disp(c))}</div><div class="dim">${c.subtitle}</div></div>
              <span class="mono" style="color:${conflict ? "var(--v-err)" : "var(--v-gold)"}">${conflict ? "● 跨组串用" : GROUPS[c.group]}</span>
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
  const types = ["全部", ...Array.from(new Set(ITEMS.map((i) => i.type)))];
  const list = ITEMS.filter((i) => state.vaType === "全部" || i.type === state.vaType);
  const sel = itemById(state.selId) ?? list[0] ?? ITEMS[0];
  const totalBurn = ITEMS.reduce((s, a) => s + a.burn, 0);
  const errN = ITEMS.filter((i) => i.status === "err").length;
  stage.innerHTML = `
  <div class="va">
    <aside class="va-col alt">
      <div class="d-p">分类</div>
      ${types.map((t) => `<div class="d-c ${state.vaType === t ? "on" : ""}" data-type="${t}"><span>${t}</span><span class="mono dim">${t === "全部" ? ITEMS.length : ITEMS.filter((i) => i.type === t).length}</span></div>`).join("")}
      <div class="d-p" style="margin-top:10px">隔离分组</div>
      ${Object.entries(GROUPS).map(([k, v]) => `<div class="d-c"><span>${v}</span><span class="mono dim">${ITEMS.filter((i) => i.group === k).length}</span></div>`).join("")}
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
        <div class="ed-m"><div class="ed-m-k">条目总量</div><div class="ed-m-v">${ITEMS.length}</div></div>
        <div class="ed-m"><div class="ed-m-k">月度支出折算</div><div class="ed-m-v" style="color:var(--v-gold)">$${totalBurn}</div></div>
        <div class="ed-m"><div class="ed-m-k">隔离异常</div><div class="ed-m-v" style="color:var(--v-err)">0${errN}</div></div>
      </div>
      <div class="detail-body">
        <div class="mono gold-sm">${sel.type} // ${sel.region} · ${GROUPS[sel.group]}</div>
        <div class="d-name">${esc(disp(sel))}</div>
        <div class="r-sub" style="margin-bottom:12px">${sel.subtitle}</div>
        ${sel.fields.map((f) => `
          <div class="field-box">
            <div class="field-k"><span>${f.k}</span>${f.secret ? '<span class="mono dim">SECRET</span>' : ""}</div>
            <div class="field-v"><span class="mono">${esc(val(f))}</span><button class="act" data-copy="${esc(f.v)}" data-label="${esc(sel.name)} ${f.k}">复制</button></div>
          </div>`).join("")}
        ${sel.apiJson ? `<div class="svc-t">API / JSON 配置</div><pre>${esc(sel.apiJson)}</pre><button class="act gold" data-copy="${esc(sel.apiJson)}" data-label="${esc(sel.name)} JSON">速拷 JSON</button>` : ""}
        ${sel.note ? `<div class="note">📌 ${sel.note}</div>` : ""}
      </div>
    </section>
  </div>`;
  stage.querySelectorAll<HTMLElement>("[data-type]").forEach((el) =>
    el.addEventListener("click", () => { state.vaType = el.dataset.type!; renderVault(); }));
  stage.querySelectorAll<HTMLElement>("[data-sel]").forEach((el) =>
    el.addEventListener("click", () => { state.selId = el.dataset.sel!; renderVault(); }));
  bindCommon();
}

/* ---------------- Registration desk ---------------- */
function renderRegister() {
  const p = PLATFORMS[state.regPlatform];
  const rep = checkCollision(p, state.regEmail, state.regCard);
  stage.innerHTML = `
  <div class="reg">
    <section class="pane">
      <div class="h-row"><span class="h-title">新建与注册引导</span><span class="h-meta">平台政策为预置知识 · 碰撞数全部由本地数据实时算出</span></div>
      <label class="fl">目标平台</label>
      <select id="reg-platform">${PLATFORMS.map((x, i) => `<option value="${i}" ${i === state.regPlatform ? "selected" : ""}>${x.name} · ${x.type}</option>`).join("")}</select>
      <div class="policy">风控政策（预置）：${p.policy}</div>
      <label class="fl">注册邮箱</label>
      <select id="reg-email">${emails().map((e) => `<option value="${e.id}" ${e.id === state.regEmail ? "selected" : ""}>${e.name}（${GROUPS[e.group]}）</option>`).join("")}</select>
      <label class="fl">扣款卡</label>
      <select id="reg-card">${cards().map((c) => `<option value="${c.id}" ${c.id === state.regCard ? "selected" : ""}>${c.name}（${GROUPS[c.group]}）</option>`).join("")}</select>
      <button class="primary" id="gen-sheet">生成注册单</button>
    </section>
    <section class="pane alt">
      <div class="h-row"><span class="h-title">碰撞检查</span><span class="h-meta">实时计算 · 非写死数字</span></div>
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
    const em = itemById(state.regEmail)!;
    const cd = itemById(state.regCard)!;
    state.sheet = `
      <div class="sheet-card">
        <div class="mono gold-sm">REGISTRATION SHEET // ${p.name}</div>
        <div class="field-box"><div class="field-k"><span>平台 / 地区</span></div><div class="field-v"><span>${p.name} · 建议「${GROUPS[p.region]}」</span></div></div>
        <div class="field-box"><div class="field-k"><span>注册邮箱</span></div><div class="field-v"><span class="mono">${esc(em.fields[0].v)}</span><button class="act" data-copy="${esc(em.fields[0].v)}" data-label="注册邮箱">复制</button></div></div>
        <div class="field-box"><div class="field-k"><span>扣款卡</span></div><div class="field-v"><span class="mono">${esc(cd.fields[0].v)}</span><button class="act" data-copy="${esc(cd.fields[0].v)}" data-label="卡号">复制</button></div></div>
        <div class="field-box"><div class="field-k"><span>账单邮编（须与银行记录一致）</span></div><div class="field-v"><span class="mono">${esc(cd.fields[4].v)}</span><button class="act" data-copy="${esc(cd.fields[4].v)}" data-label="账单邮编">复制</button></div></div>
        <div class="r-sub">清单：备妥实体手机号接收验证码 · 注册 IP 地区与账单地址一致 · 完成后把新条目归入「${GROUPS[p.region]}」。</div>
      </div>`;
    renderRegister();
  });
  bindCommon();
}

/* ---------------- Assistant drawer (Firebase AI Logic hybrid) ---------------- */
function renderDrawer() {
  const d = $("#drawer");
  d.className = state.assistantOpen ? "show" : "";
  d.innerHTML = `
    <div class="dr-head"><span class="h-title">混合 AI 助手</span><button class="lnk" id="dr-close">关闭 Esc</button></div>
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
  else renderRegister();
}
document.querySelectorAll<HTMLElement>(".nav-b").forEach((b) =>
  b.addEventListener("click", () => { state.view = b.dataset.view as typeof state.view; render(); }));
$("#btn-mask").addEventListener("click", () => {
  state.mask = !state.mask;
  ($("#btn-mask") as HTMLElement).textContent = state.mask ? "防窥已开" : "防窥 ⌘.";
  document.body.classList.toggle("masked", state.mask);
  render();
});
$("#btn-assistant").addEventListener("click", () => { state.assistantOpen = !state.assistantOpen; renderDrawer(); });
window.addEventListener("keydown", (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key === ".") { e.preventDefault(); ($("#btn-mask") as HTMLElement).click(); }
  if (e.key === "Escape") { state.assistantOpen = false; renderDrawer(); }
});
render();
renderDrawer();
