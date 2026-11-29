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
