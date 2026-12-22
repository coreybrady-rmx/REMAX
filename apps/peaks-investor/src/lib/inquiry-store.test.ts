import assert from "node:assert/strict";
import test from "node:test";
import { inquiryStorePersists } from "./inquiry-store.ts";

test("a local process can keep inquiry records", () => {
  assert.equal(inquiryStorePersists({}), true);
  assert.equal(inquiryStorePersists({ NODE_ENV: "production" }), true);
});

test("a Vercel instance cannot keep inquiry records", () => {
  assert.equal(inquiryStorePersists({ VERCEL: "1" }), false);
});
