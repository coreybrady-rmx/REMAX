import assert from "node:assert/strict";
import test from "node:test";
import { publicPath } from "./public-path.ts";

const mounted = "/peaks-home-builders-investor-portal";

test("plan filters stay under the mounted portal path", () => {
  assert.equal(publicPath("/plans", undefined), "/plans");
  assert.equal(publicPath("/plans", mounted), `${mounted}/plans`);
  assert.equal(publicPath("/plans", `${mounted}/`), `${mounted}/plans`);
  assert.equal(publicPath(`${mounted}/plans`, mounted), `${mounted}/plans`);
});
