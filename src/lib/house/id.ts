// Excludes visually ambiguous characters (0/O, 1/I). Length is a power of
// two (32) so byte % length below is perfectly uniform, no modulo bias.
const CODE_ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/**
 * Short, shareable, human-typeable house code — also doubles as the house id
 * and acts as the bearer secret for joining, so it uses crypto-grade
 * randomness rather than Math.random() (predictable, not meant for anything
 * security-relevant).
 */
export function generateHouseCode(length = 6): string {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  let code = "";
  for (let i = 0; i < length; i++) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

export function generateEntityId(): string {
  return crypto.randomUUID();
}

/** Normalizes a user-typed or scanned code for lookup/storage. */
export function normalizeHouseCode(code: string): string {
  return code.trim().toUpperCase();
}
