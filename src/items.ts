export const DEFAULT_ITEMS = ["A", "B", "C", "D"] as const;
export const MAX_LABEL_CODEPOINTS = 64;

export function parseItems(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

const STRIP_PATTERN = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200D\uFEFF]/g;

export function sanitizeItem(raw: string): string {
  const stripped = raw.trim().replace(STRIP_PATTERN, "");
  const collapsed = stripped.replace(/\s+/g, " ").trim();
  const codepoints = Array.from(collapsed);
  if (codepoints.length <= MAX_LABEL_CODEPOINTS) return collapsed;
  return codepoints.slice(0, MAX_LABEL_CODEPOINTS).join("") + "…";
}

export function prepareItems(raw: string): string[] {
  const parsed = parseItems(raw);
  const seen = new Set<string>();
  const cleaned: string[] = [];
  for (const line of parsed) {
    const sanitized = sanitizeItem(line);
    if (!sanitized) continue;
    if (seen.has(sanitized)) continue;
    seen.add(sanitized);
    cleaned.push(sanitized);
  }
  if (cleaned.length === 0) return [...DEFAULT_ITEMS];
  return cleaned;
}
