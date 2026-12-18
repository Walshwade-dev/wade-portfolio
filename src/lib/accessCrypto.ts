import { createHmac, randomUUID, timingSafeEqual } from "crypto";
import { ACCESS_RESOURCES, ResourceId, ResourceSpec } from "./accessResources";

export { ACCESS_RESOURCES };
export type { ResourceId, ResourceSpec };

export interface ApprovalTokenPayload {
  purpose: "approve";
  requestId: string;
  resource: ResourceId;
  name: string;
  organization: string;
  email: string;
  note: string;
  iat: number;
  exp: number;
}

export interface DownloadTokenPayload {
  purpose: "download";
  requestId: string;
  resource: ResourceId;
  email: string;
  iat: number;
  exp: number;
}

function getSigningSecret(): string {
  const secret = process.env.ACCESS_SIGNING_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("ACCESS_SIGNING_SECRET is not configured.");
  }
  return secret;
}

function signPayload(payloadObj: object): string {
  const encoded = Buffer.from(JSON.stringify(payloadObj), "utf8").toString(
    "base64url"
  );
  const sig = createHmac("sha256", getSigningSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken<T extends { exp: number; purpose: string }>(
  token: string,
  expectedPurpose: T["purpose"]
): T | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, providedSig] = parts;
    if (!encoded || !providedSig) return null;

    const expectedSig = createHmac("sha256", getSigningSecret())
      .update(encoded)
      .digest("base64url");

    const bufA = Buffer.from(providedSig, "utf8");
    const bufB = Buffer.from(expectedSig, "utf8");
    if (bufA.length !== bufB.length || !timingSafeEqual(bufA, bufB)) {
      return null;
    }

    const parsed = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as T;

    if (parsed.purpose !== expectedPurpose) return null;
    if (typeof parsed.exp !== "number" || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createRequestId(): string {
  return randomUUID();
}

export function mintApprovalToken(
  data: Omit<ApprovalTokenPayload, "purpose" | "iat" | "exp">,
  ttlMs = 7 * 24 * 60 * 60 * 1000
): string {
  const now = Date.now();
  return signPayload({
    purpose: "approve",
    ...data,
    iat: now,
    exp: now + ttlMs,
  } satisfies ApprovalTokenPayload);
}

export function verifyApprovalToken(token: string): ApprovalTokenPayload | null {
  const payload = verifyToken<ApprovalTokenPayload>(token, "approve");
  if (!payload || !(payload.resource in ACCESS_RESOURCES)) return null;
  return payload;
}

export function mintDownloadToken(
  data: Omit<DownloadTokenPayload, "purpose" | "iat" | "exp">,
  ttlMs = 24 * 60 * 60 * 1000
): string {
  const now = Date.now();
  return signPayload({
    purpose: "download",
    ...data,
    iat: now,
    exp: now + ttlMs,
  } satisfies DownloadTokenPayload);
}

export function verifyDownloadToken(token: string): DownloadTokenPayload | null {
  const payload = verifyToken<DownloadTokenPayload>(token, "download");
  if (!payload || !(payload.resource in ACCESS_RESOURCES)) return null;
  return payload;
}

export function verifyOwnerKey(provided: string | null): boolean {
  const expected = process.env.OWNER_ADMIN_KEY;
  if (!expected || !provided) return false;
  const bufA = Buffer.from(provided, "utf8");
  const bufB = Buffer.from(expected, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}
