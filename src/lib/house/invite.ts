import { normalizeHouseCode } from "./id";

export function buildInviteLink(code: string, houseName: string): string {
  const url = new URL(`/join/${code}`, window.location.origin);
  url.searchParams.set("name", houseName);
  return url.toString();
}

/**
 * Turns a scanned QR payload or a manually typed value into an in-app path.
 * Accepts either a full invite URL or a bare house code.
 */
export function resolveScannedValue(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    // Only trust the path from a QR/link that actually points at this app —
    // otherwise a malicious code could spoof an arbitrary house name/code
    // by pointing to a lookalike origin that happens to use a /join/ path.
    if (url.origin === window.location.origin && url.pathname.startsWith("/join/")) {
      return `${url.pathname}${url.search}`;
    }
  } catch {
    // Not a URL — fall through to bare-code handling.
  }

  if (/^[A-Z0-9]{4,10}$/i.test(trimmed)) {
    return `/join/${normalizeHouseCode(trimmed)}`;
  }

  return null;
}
