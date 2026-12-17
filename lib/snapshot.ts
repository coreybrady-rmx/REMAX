import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { MarketSnapshot } from "./market";

const FILE = path.join(process.cwd(), "data", "market-snapshot.json");
/** Older public object. Its URL is cached by the blob CDN for up to a month. */
const PUBLIC_BLOB_PATH = "market-snapshot.json";
/**
 * Object the live page reads. Private blobs can skip the CDN, so the morning
 * cron is visible on the next request instead of the next time that month-long
 * public cache expires.
 */
export const LIVE_BLOB_PATH = "market-snapshot-live.json";

export const LIVE_BLOB_PUT = {
  access: "private" as const,
  addRandomSuffix: false,
  allowOverwrite: true,
  contentType: "application/json",
  cacheControlMaxAge: 60,
};

export type SnapshotBlobGetResult = {
  statusCode: number;
  stream: ReadableStream<Uint8Array> | null;
};

export type SnapshotBlobGet = (
  pathname: string,
  options: { token: string; access: "private" | "public"; useCache?: boolean },
) => Promise<SnapshotBlobGetResult | null>;

export type SnapshotBlobPut = (
  pathname: string,
  body: string,
  options: {
    token: string;
    access: "private";
    addRandomSuffix: boolean;
    allowOverwrite: boolean;
    contentType: string;
    cacheControlMaxAge: number;
  },
) => Promise<unknown>;

export async function readSnapshot(): Promise<MarketSnapshot> {
  const fromBlob = await readBlobSnapshot();
  if (fromBlob) return fromBlob;
  return readFileSnapshot();
}

export async function readFileSnapshot(): Promise<MarketSnapshot> {
  const raw = await readFile(FILE, "utf8");
  return JSON.parse(raw) as MarketSnapshot;
}

export async function saveSnapshot(snapshot: MarketSnapshot): Promise<{ file: boolean; blob: boolean }> {
  let file = false;
  try {
    await writeFile(FILE, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
    file = true;
  } catch {
    file = false;
  }
  const blob = await writeBlobSnapshot(snapshot);
  return { file, blob };
}

export async function readLiveSnapshot(getBlob: SnapshotBlobGet, token: string): Promise<MarketSnapshot | null> {
  let result: SnapshotBlobGetResult | null;
  try {
    result = await getBlob(LIVE_BLOB_PATH, { token, access: "private", useCache: false });
  } catch {
    return null;
  }
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  try {
    return JSON.parse(await readStream(result.stream)) as MarketSnapshot;
  } catch {
    return null;
  }
}

export async function writeLiveSnapshot(
  snapshot: MarketSnapshot,
  token: string,
  putBlob: SnapshotBlobPut,
): Promise<boolean> {
  try {
    await putBlob(LIVE_BLOB_PATH, JSON.stringify(snapshot), { ...LIVE_BLOB_PUT, token });
    return true;
  } catch {
    return false;
  }
}

async function readBlobSnapshot(): Promise<MarketSnapshot | null> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return null;
  try {
    const { get, head } = await import("@vercel/blob");
    const live = await readLiveSnapshot(get, token);
    if (live) return live;
    const blob = await head(PUBLIC_BLOB_PATH, { token });
    const response = await fetch(blob.url, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as MarketSnapshot;
  } catch {
    return null;
  }
}

async function writeBlobSnapshot(snapshot: MarketSnapshot): Promise<boolean> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return false;
  const { put } = await import("@vercel/blob");
  return writeLiveSnapshot(snapshot, token, put);
}

async function readStream(stream: ReadableStream<Uint8Array>): Promise<string> {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  const total = chunks.reduce((sum, chunk) => sum + chunk.byteLength, 0);
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}
