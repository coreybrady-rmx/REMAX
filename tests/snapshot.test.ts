import assert from "node:assert/strict";
import test from "node:test";
import {
  LIVE_BLOB_PATH,
  readLiveSnapshot,
  writeLiveSnapshot,
  type SnapshotBlobGet,
  type SnapshotBlobPut,
} from "../lib/snapshot.ts";
import type { MarketSnapshot } from "../lib/market.ts";

const snapshot: MarketSnapshot = {
  status: "live",
  updatedAt: "2026-12-17T13:00:00.000Z",
  county: "Cache",
  source: "UtahRealEstate",
  singleFamily: { count: 12, medianListPrice: 500_000, averageListPrice: 510_000 },
  townhome: null,
  cities: {},
  subtypes: [],
};

function jsonStream(value: unknown): ReadableStream<Uint8Array> {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode(JSON.stringify(value)));
      controller.close();
    },
  });
}

test("the live page reads the private snapshot without the CDN cache", async () => {
  const calls: Array<{ pathname: string; options: Parameters<SnapshotBlobGet>[1] }> = [];
  const getBlob: SnapshotBlobGet = async (pathname, options) => {
    calls.push({ pathname, options });
    return { statusCode: 200, stream: jsonStream(snapshot) };
  };

  const read = await readLiveSnapshot(getBlob, "blob-token");

  assert.deepEqual(read, snapshot);
  assert.deepEqual(calls, [
    {
      pathname: LIVE_BLOB_PATH,
      options: { token: "blob-token", access: "private", useCache: false },
    },
  ]);
});

test("a missing live snapshot does not throw, so the previous copy can be shown", async () => {
  const getBlob: SnapshotBlobGet = async () => null;
  assert.equal(await readLiveSnapshot(getBlob, "blob-token"), null);
});

test("the morning refresh stores the snapshot where the live page reads it", async () => {
  const calls: Array<{ pathname: string; body: string; options: Parameters<SnapshotBlobPut>[2] }> = [];
  const putBlob: SnapshotBlobPut = async (pathname, body, options) => {
    calls.push({ pathname, body, options });
  };

  assert.equal(await writeLiveSnapshot(snapshot, "blob-token", putBlob), true);
  assert.equal(calls.length, 1);
  assert.equal(calls[0]?.pathname, LIVE_BLOB_PATH);
  assert.equal(calls[0]?.body, JSON.stringify(snapshot));
  assert.equal(calls[0]?.options.access, "private");
  assert.equal(calls[0]?.options.allowOverwrite, true);
  assert.equal(calls[0]?.options.cacheControlMaxAge, 60);
  assert.equal(calls[0]?.options.token, "blob-token");
});
