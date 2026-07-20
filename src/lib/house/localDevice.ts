// The only things that are genuinely per-device rather than shared: which
// houses this device has ever created/joined (for the "Tus casas" quick
// list), and which member this device is currently "acting as" per house.
// Everything else (house name, members, zones, tasks...) lives in Supabase
// — see remote.ts.

const KNOWN_HOUSES_KEY = "nestly:known-houses";
const activeMemberKey = (code: string) => `nestly:active-member:${code}`;
const EVENT = "nestly:local-storage";

// Same cache-by-raw-string trick as before: useSyncExternalStore needs
// getSnapshot to return a stable reference when the underlying value hasn't
// changed, or React re-renders forever comparing a freshly-parsed array to
// itself.
const parsedCache = new Map<string, { raw: string | null; parsed: unknown }>();

function read<T>(key: string, fallback: T): T {
  const raw = localStorage.getItem(key);
  const cached = parsedCache.get(key);
  if (cached && cached.raw === raw) return cached.parsed as T;

  let parsed: T;
  try {
    parsed = raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    parsed = fallback;
  }
  parsedCache.set(key, { raw, parsed });
  return parsed;
}

function write<T>(key: string, value: T) {
  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

function remove(key: string) {
  localStorage.removeItem(key);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: key }));
}

export function subscribeLocalDevice(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function listKnownHouseCodes(): string[] {
  return read<string[]>(KNOWN_HOUSES_KEY, []);
}

export function rememberHouse(code: string) {
  const codes = listKnownHouseCodes();
  if (!codes.includes(code)) write(KNOWN_HOUSES_KEY, [...codes, code]);
}

export function forgetHouse(code: string) {
  write(
    KNOWN_HOUSES_KEY,
    listKnownHouseCodes().filter((c) => c !== code),
  );
  remove(activeMemberKey(code));
}

export function getActiveMemberId(code: string): string | undefined {
  return read<string | undefined>(activeMemberKey(code), undefined);
}

export function setActiveMemberId(code: string, memberId: string) {
  write(activeMemberKey(code), memberId);
}

export function clearActiveMemberId(code: string) {
  remove(activeMemberKey(code));
}
