import { decodeSharePayload, encodeSharePayload, type SharePayload } from "@three-buckets/shared";

export function writeScenarioHash(payload: SharePayload): string {
  return `#scenario=${encodeSharePayload(payload)}`;
}

export function readScenarioFromHash(): SharePayload | { error: string } | null {
  const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : window.location.hash;
  const params = new URLSearchParams(hash);
  const raw = params.get("scenario");
  if (!raw) return null;
  try {
    return decodeSharePayload(raw);
  } catch {
    return { error: "Invalid share payload" };
  }
}
