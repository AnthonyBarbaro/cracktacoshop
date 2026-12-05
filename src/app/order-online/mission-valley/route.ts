import { missionValleyToastUrls } from "@/data/locations";

type ToastAvailability = "available" | "missing" | "unknown";

const checkIntervalMs = 60_000;
let cachedCheck: { expiresAt: number; destination: Promise<string> } | undefined;

async function checkToastUrl(url: string): Promise<ToastAvailability> {
  try {
    const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(2_000) });
    if (!response.ok) {
      void response.body?.cancel().catch(() => {});
      return response.status === 404 || response.status === 410 ? "missing" : "unknown";
    }

    const html = await response.text();
    const title = html.match(/<title\b[^>]*>([^<]*)<\/title>/i)?.[1] ?? "";
    if (/\b(?:404|page not found)\b/i.test(title)) return "missing";
    return /\b(?:mission\s+valley|4242\s+camino\s+del\s+rio)\b/i.test(title) ? "available" : "unknown";
  } catch {
    return "unknown";
  }
}

async function chooseDestination(): Promise<string> {
  const { preferred, current } = missionValleyToastUrls;
  const [preferredStatus, currentStatus] = await Promise.all([
    checkToastUrl(preferred),
    checkToastUrl(current),
  ]);

  if (preferredStatus === "available") return preferred;
  if (currentStatus === "missing") return "/locations/mission-valley";
  return current;
}

export async function GET(): Promise<Response> {
  const now = Date.now();
  if (!cachedCheck || now >= cachedCheck.expiresAt) {
    cachedCheck = { expiresAt: now + checkIntervalMs, destination: chooseDestination() };
  }

  return new Response(null, {
    status: 307,
    headers: {
      Location: await cachedCheck.destination,
      "Cache-Control": "no-store",
    },
  });
}
