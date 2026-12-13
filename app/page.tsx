import { cookies } from "next/headers";
import { Landing } from "@/components/Landing";
import { HEADLINE_COOKIE, headlineForIndex, parseHeadlineCookie } from "@/lib/headlines";
import { readSnapshot } from "@/lib/snapshot";

export const dynamic = "force-dynamic";

export default async function Page() {
  const market = await readSnapshot();
  const jar = await cookies();
  const index = parseHeadlineCookie(jar.get(HEADLINE_COOKIE)?.value) ?? 0;
  return (
    <>
      {/* The public QR path is served by the brokerage domain, which owns Web Analytics. */}
      <script defer src="/_vercel/insights/script.js" />
      <Landing market={market} headline={headlineForIndex(index)} />
    </>
  );
}
