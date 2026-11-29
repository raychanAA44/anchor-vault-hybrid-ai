/**
 * Local item store — Stage 1 of the v4.4 alignment.
 *
 * The vault's items live in memory as a plain array and persist to
 * localStorage (competition slice: no backend, fictional data only).
 * On first run the store is seeded from the fictional sample data.
 * Pure array operations are exported separately so they can be unit-tested
 * without a DOM.
 */
import { ITEMS, DEFAULT_GROUPS, type VaultItem, type GroupDef } from "../data/sampleData.ts";

/** Materialise the many-to-many arrays from the legacy single-value mirrors
 *  (and keep the mirrors in sync) so every consumer can rely on them. */
export function normalizeItem(it: VaultItem): VaultItem {
  const out = { ...it };
  if (!out.payCards) out.payCards = out.paysWith ? [{ id: out.paysWith, role: "primary" as const }] : [];
  if (!out.loginEmails) out.loginEmails = out.loginEmail ? [out.loginEmail] : [];
  if (!out.phoneIds) out.phoneIds = [];
  const prim = out.payCards.find((p) => p.role === "primary") ?? out.payCards[0];
  if (prim) out.paysWith = prim.id; else delete out.paysWith;
  if (out.loginEmails[0]) out.loginEmail = out.loginEmails[0]; else delete out.loginEmail;
  return out;
}
export const normalizeItems = (items: VaultItem[]) => items.map(normalizeItem);

const KEY = "anchor-vault-items-v2";

export function seedItems(): VaultItem[] {
  return normalizeItems(JSON.parse(JSON.stringify(ITEMS)) as VaultItem[]);
}

export function loadItems(): VaultItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as VaultItem[];
      if (Array.isArray(parsed) && parsed.length > 0) return normalizeItems(parsed);
    }
  } catch { /* storage unavailable — fall through to seed */ }
  const seed = seedItems();
  saveItems(seed);
  return seed;
}

export function saveItems(items: VaultItem[]): void {
  try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* ignore */ }
}

export function resetItems(): VaultItem[] {
  const seed = seedItems();
  saveItems(seed);
  return seed;
}

/* ---- Pure operations (unit-tested) ---- */

export function addItem(items: VaultItem[], item: VaultItem): VaultItem[] {
  return [item, ...items];
}

export function updateItem(items: VaultItem[], item: VaultItem): VaultItem[] {
  return items.map((i) => (i.id === item.id ? item : i));
}

export function removeItem(items: VaultItem[], id: string): VaultItem[] {
  return items
    .filter((i) => i.id !== id)
    .map((i) => {
      const copy = { ...i };
      if (copy.paysWith === id) delete copy.paysWith;
      if (copy.loginEmail === id) delete copy.loginEmail;
      if (copy.payCards) copy.payCards = copy.payCards.filter((p) => p.id !== id);
      if (copy.loginEmails) copy.loginEmails = copy.loginEmails.filter((e) => e !== id);
      if (copy.phoneIds) copy.phoneIds = copy.phoneIds.filter((p) => p !== id);
      return normalizeItem(copy);
    });
}

export function newItemId(prefix = "item"): string {
  return `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
}

/**
 * Password generator (mirrors the v4.4 prototype's genPwd idea):
 *  - "derived": deterministic from the platform name — same input, same
 *    password, so a registration sheet is reproducible.
 *  - "random": crypto-random from the full printable set.
 */
export function genPassword(platform: string, mode: "derived" | "random" = "derived"): string {
  if (mode === "random") {
    const set = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!#$_";
    const buf = new Uint32Array(16);
    crypto.getRandomValues(buf);
    return Array.from(buf, (n) => set[n % set.length]).join("");
  }
  const base = platform.replace(/[^A-Za-z]/g, "") || "Vault";
  let h = 7;
  for (const ch of base) h = (h * 31 + ch.charCodeAt(0)) % 9973;
  const frag = (h * 7919) % 100000;
  return `${base.slice(0, 2)}!${base.slice(2, 6) || "Acct"}#${String(frag).padStart(5, "0")}_26`;
}

/* ---- field_history: field-level change log with rollback ----
 * SSOT red line: every change to a sensitive field or a relation is
 * recorded with its previous value — never silently overwritten.
 * The log persists separately (anchor-vault-history-v1). */

export interface HistoryEntry {
  id: string;
  itemId: string;
  ts: number;
  field: string; // scalar key, "field:<label>" for data fields, "__created"
  label: string;
  oldValue: string;
  newValue: string;
  secret?: boolean;
  note?: string;
}

const HKEY = "anchor-vault-history-v1";

export function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HKEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HistoryEntry[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch { /* ignore */ }
  return [];
}

export function saveHistory(h: HistoryEntry[]): void {
  try { localStorage.setItem(HKEY, JSON.stringify(h)); } catch { /* ignore */ }
}

export function recordHistory(
  log: HistoryEntry[],
  itemId: string,
  changes: Array<Omit<HistoryEntry, "id" | "ts" | "itemId">>,
  ts = Date.now(),
): HistoryEntry[] {
  const added = changes.map((c, i) => ({ ...c, itemId, ts: ts + i, id: `h-${ts.toString(36)}-${i}-${Math.floor(Math.random() * 1296).toString(36)}` }));
  // Persistence is owned by the encrypted vault payload (see lib/vault.ts);
  // this function only computes the next log.
  return [...added, ...log];
}

export function historyFor(log: HistoryEntry[], itemId: string): HistoryEntry[] {
  return log.filter((e) => e.itemId === itemId);
}

const SCALARS: Array<[keyof VaultItem, string]> = [
  ["name", "Name"], ["subtitle", "Subtitle"], ["type", "Type"], ["group", "Ownership Group"],
  ["region", "Region"], ["status", "Status"], ["burn", "Monthly burn"], ["note", "Note"],
  ["paysWith", "Payment Card"], ["loginEmail", "Login Email"],
];

/** Field-by-field diff between two versions of one item (pure, tested). */
export function diffItem(oldI: VaultItem, newI: VaultItem): Array<Omit<HistoryEntry, "id" | "ts" | "itemId">> {
  const out: Array<Omit<HistoryEntry, "id" | "ts" | "itemId">> = [];
  for (const [key, label] of SCALARS) {
    const a = String((oldI[key] as string | number | undefined) ?? "");
    const b = String((newI[key] as string | number | undefined) ?? "");
    if (a !== b) out.push({ field: String(key), label, oldValue: a, newValue: b });
  }
  for (const [key, label] of [["payCards", "Payment Cards"], ["loginEmails", "Login Emails"], ["phoneIds", "Phones"], ["apiSets", "API Credential Sets"]] as Array<[keyof VaultItem, string]>) {
    const a = JSON.stringify((oldI[key] as unknown[]) ?? []);
    const b = JSON.stringify((newI[key] as unknown[]) ?? []);
    if (a !== b) out.push({ field: String(key), label, oldValue: a, newValue: b });
  }
  const keys = new Set([...oldI.fields.map((f) => f.k), ...newI.fields.map((f) => f.k)]);
  for (const k of keys) {
    const a = oldI.fields.find((f) => f.k === k);
    const b = newI.fields.find((f) => f.k === k);
    const av = a?.v ?? "", bv = b?.v ?? "";
    if (av !== bv) out.push({ field: `field:${k}`, label: k, oldValue: av, newValue: bv, secret: !!(a?.secret || b?.secret) });
  }
  return out;
}

/** Restore one history entry's old value onto the item (pure, tested). */
export function applyRollback(items: VaultItem[], entry: HistoryEntry): VaultItem[] {
  return items.map((it) => {
    if (it.id !== entry.itemId) return it;
    const copy: VaultItem = { ...it, fields: it.fields.map((f) => ({ ...f })) };
    if (entry.field.startsWith("field:")) {
      const k = entry.field.slice(6);
      const f = copy.fields.find((x) => x.k === k);
      if (f) f.v = entry.oldValue;
      else if (entry.oldValue) copy.fields.push({ k, v: entry.oldValue, secret: entry.secret });
    } else if (["payCards", "loginEmails", "phoneIds", "apiSets"].includes(entry.field)) {
      try { (copy as unknown as Record<string, unknown>)[entry.field] = JSON.parse(entry.oldValue || "[]"); } catch { /* keep current */ }
      return normalizeItem(copy);
    } else if (entry.field === "paysWith" || entry.field === "loginEmail") {
      if (entry.oldValue) copy[entry.field] = entry.oldValue; else delete copy[entry.field];
    } else if (entry.field === "burn") {
      copy.burn = Number(entry.oldValue) || 0;
    } else if (entry.field === "note") {
      copy.note = entry.oldValue || undefined;
    } else if (["name", "subtitle", "type", "group", "region", "status"].includes(entry.field)) {
      (copy as unknown as Record<string, string>)[entry.field] = entry.oldValue;
    }
    return copy;
  });
}

/* ---- Custom groups (user-defined; seeded from DEFAULT_GROUPS) ---- */
const GKEY = "anchor-vault-groups-v1";
export function loadGroups(): GroupDef[] {
  try {
    const raw = localStorage.getItem(GKEY);
    if (raw) {
      const parsed = JSON.parse(raw) as GroupDef[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch { /* ignore */ }
  return JSON.parse(JSON.stringify(DEFAULT_GROUPS)) as GroupDef[];
}
export function saveGroups(g: GroupDef[]): void {
  try { localStorage.setItem(GKEY, JSON.stringify(g)); } catch { /* ignore */ }
}
