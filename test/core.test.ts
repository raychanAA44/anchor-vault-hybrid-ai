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
