/**
 * The portal database is a SQLite file. On Vercel that file lives under /tmp,
 * which is not shared across instances and can reset. A request written there
 * is not saved for review.
 */
export function inquiryStorePersists(env: NodeJS.Dict<string> = process.env): boolean {
  return !env.VERCEL;
}

export const INQUIRY_STORE_UNAVAILABLE =
  "This form cannot save a request yet. Contact the office through peakshomebuilders.com and we will follow up.";
