import { strFromU8, strToU8, unzlibSync, zlibSync } from "fflate";
import { z } from "zod";
import { scenarioSchema } from "./scenario";

export class SharePayloadTooLargeError extends Error {
  length: number;
  constructor(length: number) {
    super(`Share payload too large: ${length} chars`);
    this.name = "SharePayloadTooLargeError";
    this.length = length;
  }
}

export class InvalidSharePayloadError extends Error {
  constructor(message = "Invalid share payload") {
    super(message);
    this.name = "InvalidSharePayloadError";
  }
}

export const sharePayloadSchema = z.object({
  schemaVersion: z.literal(1),
  scenario: scenarioSchema
}).strict();

export type SharePayload = z.infer<typeof sharePayloadSchema>;

function base64UrlEncode(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") return Buffer.from(bytes).toString("base64url");
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(input: string): Uint8Array {
  if (typeof Buffer !== "undefined") return new Uint8Array(Buffer.from(input, "base64url"));
  const pad = input.length % 4 === 0 ? "" : "=".repeat(4 - (input.length % 4));
  const b64 = input.replace(/-/g, "+").replace(/_/g, "/") + pad;
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

export function encodeSharePayload(payload: SharePayload, maxLength = 8000): string {
  const json = JSON.stringify(sharePayloadSchema.parse(payload));
  const compressed = zlibSync(strToU8(json));
  const encoded = `v1.${base64UrlEncode(compressed)}`;
  if (encoded.length > maxLength) throw new SharePayloadTooLargeError(encoded.length);
  return encoded;
}

export function decodeSharePayload(encoded: string): SharePayload {
  try {
    const [version, body] = encoded.split(".", 2);
    if (version !== "v1" || !body) throw new Error("bad version");
    const json = strFromU8(unzlibSync(base64UrlDecode(body)));
    return sharePayloadSchema.parse(JSON.parse(json));
  } catch (e) {
    if (e instanceof SharePayloadTooLargeError) throw e;
    throw new InvalidSharePayloadError();
  }
}
