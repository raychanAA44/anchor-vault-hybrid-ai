/**
 * Local item store — Stage 1 of the v4.4 alignment.
 *
 * The vault's items live in memory as a plain array and persist to
 * localStorage (competition slice: no backend, fictional data only).
 * On first run the store is seeded from the fictional sample data.
 * Pure array operations are exported separately so they can be unit-tested
 * without a DOM.
 */
import { ITEMS, type VaultItem } from "../data/sampleData.ts";

const KEY = "anchor-vault-items-v1";

export function seedItems(): VaultItem[] {
  return JSON.parse(JSON.stringify(ITEMS)) as VaultItem[];
}

export function loadItems(): VaultItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as VaultItem[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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
      return copy;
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
