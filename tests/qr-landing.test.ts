import assert from "node:assert/strict";
import test from "node:test";
import { HEADLINE_COOKIE, headlineForIndex, parseHeadlineCookie } from "../lib/headlines.ts";

const origin = process.env.QR_TEST_ORIGIN;
test("a QR scan renders with or without cookie storage, retaining the chosen headline", { skip: !origin }, async () => {
  const url = new URL("/your-next-move?utm_source=qr", origin);
  async function visit(cookie?: string) {
    const response = await fetch(url, { redirect: "manual", headers: cookie ? { cookie } : {} });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("location"), null);
    const html = await response.text();
    assert.match(html, /RE\/MAX Peaks Logan Office/);
    assert.equal(html.split('src="/_vercel/insights/script.js"').length - 1, 1);
    assert.match(html, /home worth/);
    assert.match(html, /looking to buy/);
    return { html, saved: response.headers.get("set-cookie") };
  }
  for (const cookie of [undefined, undefined, "cv_headline=invalid"]) {
    const { html, saved } = await visit(cookie);
    const index = parseHeadlineCookie(saved?.match(/cv_headline=(\d+)/)?.[1]);
    assert.notEqual(index, null);
    assert.ok(saved?.includes("Path=/your-next-move"));
    const headline = headlineForIndex(index!);
    assert.ok(html.replaceAll("&#x27;", "'").includes("<h1>" + headline + "</h1>"));
    const next = await visit(HEADLINE_COOKIE + "=" + index);
    assert.ok(next.html.replaceAll("&#x27;", "'").includes("<h1>" + headline + "</h1>"));
    assert.equal(next.saved, null);
  }
});
