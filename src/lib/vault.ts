/**
 * Encrypted local storage (SSOT: AES-256 at rest, key derived from the
 * master password, plaintext only in memory after unlock).
 *
 * Web Crypto: PBKDF2-HMAC-SHA256 (iterations stored with the vault) derives
 * an AES-GCM-256 key; the whole payload { items, history, groups } is one
 * encrypted JSON blob. A fresh IV is generated for every save. Decryption
 * with a wrong password fails the GCM tag check and throws.
 */
import type { VaultItem, GroupDef } from "../data/sampleData.ts";
import type { HistoryEntry } from "./store.ts";

export interface VaultPayload { items: VaultItem[]; history: HistoryEntry[]; groups: GroupDef[] }

interface StoredVault { v: 1; iter: number; salt: string; iv: string; ct: string }

const DEFAULT_ITER = 210_000;

function toB64(buf: Uint8Array): string {
  let s = "";
  for (let i = 0; i < buf.length; i += 8192) s += String.fromCharCode(...buf.subarray(i, i + 8192));
  return btoa(s);
}
function fromB64(s: string): Uint8Array {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deriveKey(password: string, salt: Uint8Array, iter: number): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: salt as BufferSource, iterations: iter, hash: "SHA-256" },
    base,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}

export class VaultStore {
  private key: CryptoKey;
  private salt: Uint8Array;
  private iter: number;
  private constructor(key: CryptoKey, salt: Uint8Array, iter: number) {
    this.key = key; this.salt = salt; this.iter = iter;
  }

  /** Create a brand-new vault; returns the store plus the string to persist. */
  static async create(password: string, payload: VaultPayload, iter = DEFAULT_ITER): Promise<{ store: VaultStore; stored: string }> {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const key = await deriveKey(password, salt, iter);
    const store = new VaultStore(key, salt, iter);
    return { store, stored: await store.encrypt(payload) };
  }

  /** Open an existing vault string; throws if the password is wrong. */
  static async unlock(password: string, stored: string): Promise<{ store: VaultStore; payload: VaultPayload }> {
    const parsed = JSON.parse(stored) as StoredVault;
    if (parsed.v !== 1) throw new Error("unsupported vault version");
    const salt = fromB64(parsed.salt);
    const key = await deriveKey(password, salt, parsed.iter);
    const store = new VaultStore(key, salt, parsed.iter);
    const payload = await store.decryptParsed(parsed);
    return { store, payload };
  }

  async encrypt(payload: VaultPayload): Promise<string> {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const plain = new TextEncoder().encode(JSON.stringify(payload));
    const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv as BufferSource }, this.key, plain as BufferSource));
    const stored: StoredVault = { v: 1, iter: this.iter, salt: toB64(this.salt), iv: toB64(iv), ct: toB64(ct) };
    return JSON.stringify(stored);
  }

  private async decryptParsed(parsed: StoredVault): Promise<VaultPayload> {
    const pt = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: fromB64(parsed.iv) as BufferSource },
      this.key,
      fromB64(parsed.ct) as BufferSource,
    );
    return JSON.parse(new TextDecoder().decode(pt)) as VaultPayload;
  }
}
