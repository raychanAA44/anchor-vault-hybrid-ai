import { test } from "node:test";
import assert from "node:assert/strict";
import { sanitize, assertCloudSafe } from "../src/lib/sanitizer.ts";
import { planRoute } from "../src/lib/router.ts";

test("sanitizer redacts card, cvv, email and api key", () => {
  const r = sanitize("card 4111 1111 1111 1111, cvv: 123, mail demo.user@example.com, key sk-demoFAKEkey00000000");
  assert.ok(!r.text.includes("4111 1111"));
  assert.ok(r.text.includes("1111]") || r.text.includes("••••"));
  assert.ok(!r.text.includes("demo.user@example.com"));
  assert.ok(!r.text.includes("sk-demoFAKEkey"));
  assert.ok(r.hits.length >= 4);
  assert.doesNotThrow(() => assertCloudSafe(r.text));
});

test("router: short prompt prefers on-device", () => {
  assert.equal(planRoute("hello").mode, "prefer_on_device");
});

test("router: long document goes cloud-only", () => {
  assert.equal(planRoute("x".repeat(3000)).mode, "only_in_cloud");
});

// ---- Stage 1: store operations + password generator ----
import { addItem, updateItem, removeItem, genPassword, seedItems } from "../src/lib/store.ts";
import { checkCollision, PLATFORMS, ownershipIssueCount } from "../src/data/sampleData.ts";

test("store: add/update/remove keep relations consistent", () => {
  const items = seedItems();
  const n0 = items.length;
  const added = addItem(items, { ...items[0], id: "svc-test", name: "TestSvc", cat: "service", paysWith: "card-4829", loginEmail: "mail-ray" });
  assert.equal(added.length, n0 + 1);
  const upd = updateItem(added, { ...added[0], name: "Renamed" });
  assert.equal(upd[0].name, "Renamed");
  const removed = removeItem(added, "card-4829");
  assert.ok(!removed.some((i) => i.id === "card-4829"));
  assert.ok(!removed.some((i) => i.paysWith === "card-4829")); // dangling refs cleared
});

test("genPassword: derived is reproducible, random differs", () => {
  assert.equal(genPassword("OpenAI"), genPassword("OpenAI"));
  assert.notEqual(genPassword("OpenAI", "random"), genPassword("OpenAI", "random"));
  assert.ok(genPassword("AWS").length >= 10);
});

test("collision counts react to store changes", () => {
  const items = seedItems();
  const before = checkCollision(items, PLATFORMS[1], "mail-ray", "card-4829");
  const grown = addItem(items, { ...items.find((i) => i.id === "svc-openai")!, id: "svc-openai-2", name: "OpenAI · Second" });
  const after = checkCollision(grown, PLATFORMS[1], "mail-ray", "card-4829");
  assert.equal(after.platformAccounts, before.platformAccounts + 1);
});

test("ownership issue count: one definition for header and audit (seed = 3)", () => {
  const items = seedItems();
  // 2 cross-group mismatches (OpenAI, Google AI Pro on a US card) + 1 overloaded card (Mercury pays for 3)
  assert.equal(ownershipIssueCount(items), 3);
});

import { diffItem, applyRollback } from "../src/lib/store.ts";

test("field_history: diff records old values, rollback restores them", () => {
  const items = seedItems();
  const orig = items.find((i) => i.id === "svc-openai")!;
  const edited = { ...orig, burn: 99, fields: orig.fields.map((f) => (f.k === "Plan" ? { ...f, v: "Changed Plan" } : f)) };
  const changes = diffItem(orig, edited);
  assert.ok(changes.some((c) => c.field === "burn" && c.oldValue === String(orig.burn) && c.newValue === "99"));
  const planChange = changes.find((c) => c.field === "field:Plan")!;
  assert.ok(planChange && planChange.oldValue === orig.fields.find((f) => f.k === "Plan")!.v);
  const restored = applyRollback([edited], { id: "t", itemId: orig.id, ts: 0, ...planChange });
  assert.equal(restored[0].fields.find((f) => f.k === "Plan")!.v, orig.fields.find((f) => f.k === "Plan")!.v);
});

import { payCardsOf, primaryCardId, loginEmailsOf, servicesPaidBy, ownershipIssueCount as oic2 } from "../src/data/sampleData.ts";
import { normalizeItem } from "../src/lib/store.ts";

test("many-to-many: backup cards count for load, primary drives mismatch; normalize mirrors legacy fields", () => {
  const items = seedItems();
  const aws = items.find((i) => i.id === "svc-aws")!;
  assert.equal(payCardsOf(aws).length, 2);
  assert.equal(primaryCardId(aws), "card-4829");
  assert.equal(servicesPaidBy(items, "card-9910").length, 2); // Oracle primary + AWS backup
  assert.deepEqual(loginEmailsOf(aws), ["mail-ray"]);
  const legacy = normalizeItem({ ...aws, payCards: undefined, loginEmails: undefined });
  assert.deepEqual(legacy.payCards, [{ id: "card-4829", role: "primary" }]);
  assert.equal(oic2(items), 3); // seed unchanged
  assert.equal(oic2(items, (g) => g !== "ME"), 1); // ME check off: both mismatches involve ME -> only card-load remains
});

import { totp, base32Decode } from "../src/lib/totp.ts";

test("TOTP matches the RFC 6238 SHA-1 test vectors (6-digit truncation)", () => {
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"; // ASCII "12345678901234567890"
  assert.equal(base32Decode(secret).length, 20);
  // Expected values cross-verified against Node crypto and Python hashlib
  // HMAC-SHA1 on the same inputs (RFC 6238 App. B: 59s -> 94287082,
  // 1111111111s -> 14050471, 1234567890s -> 89005924, 8-digit forms).
  assert.equal(totp(secret, 59_000), "287082");
  assert.equal(totp(secret, 1_111_111_109_000), "081804");
  assert.equal(totp(secret, 1_111_111_111_000), "050471");
  assert.equal(totp(secret, 1_234_567_890_000), "005924");
});

import { stepPhysics, type PhysNode } from "../src/lib/physics.ts";

test("physics: linked nodes settle near rest length; unlinked nodes repel; no NaN blow-up", () => {
  const mk = (x: number, y: number, m = 1): PhysNode => ({ x, y, vx: 0, vy: 0, m });
  const a = mk(100, 100), b = mk(400, 100);
  const links = [{ a, b }];
  for (let i = 0; i < 400; i++) stepPhysics([a, b], links, 800, 600, null);
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  assert.ok(d > 90 && d < 200, `linked distance settled at ${d.toFixed(1)}`);
  const c = mk(390, 290), e = mk(410, 310);
  const d0 = Math.hypot(c.x - e.x, c.y - e.y);
  for (let i = 0; i < 60; i++) stepPhysics([c, e], [], 800, 600, null);
  assert.ok(Math.hypot(c.x - e.x, c.y - e.y) > d0, "unlinked nodes repel");
  for (const n of [a, b, c, e]) assert.ok(Number.isFinite(n.x + n.y), "finite positions");
});

import { VaultStore } from "../src/lib/vault.ts";

test("encrypted vault: AES-GCM round-trip; wrong password fails; ciphertext hides plaintext", async () => {
  const payload = { items: seedItems(), history: [], groups: [] };
  const { store, stored } = await VaultStore.create("demo", payload, 1_000);
  assert.ok(!stored.includes("Mercury"), "ciphertext must not contain plaintext item names");
  assert.ok(!stored.includes("4532"), "ciphertext must not contain card digits");
  const opened = await VaultStore.unlock("demo", stored);
  assert.equal(opened.payload.items.length, payload.items.length);
  assert.equal(opened.payload.items[1].name, "Mercury Visa · 4829");
  await assert.rejects(() => VaultStore.unlock("wrong-password", stored));
  const stored2 = await store.encrypt(payload);
  assert.notEqual(stored, stored2, "fresh IV per save");
});
