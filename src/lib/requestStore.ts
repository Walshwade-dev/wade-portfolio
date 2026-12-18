import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { ResourceId } from "./accessCrypto";

export type RequestStatus = "pending" | "approved" | "rejected";

export interface StoredAccessRequest {
  requestId: string;
  resource: ResourceId;
  name: string;
  organization: string;
  email: string;
  note: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  approvalToken: string;
  downloadUrl?: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const STORE_PATH = path.join(DATA_DIR, "access-requests.json");

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateBuckets = new Map<string, number[]>();

const ADMIN_FAIL_WINDOW_MS = 15 * 60 * 1000;
const ADMIN_FAIL_MAX = 8;
const adminFailBuckets = new Map<string, number[]>();

export function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateBuckets.get(ip) ?? []).filter(
    (ts) => now - ts < RATE_WINDOW_MS
  );
  if (timestamps.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return true;
}

export function isAdminRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (adminFailBuckets.get(ip) ?? []).filter(
    (ts) => now - ts < ADMIN_FAIL_WINDOW_MS
  );
  adminFailBuckets.set(ip, recent);
  return recent.length >= ADMIN_FAIL_MAX;
}

export function recordAdminAuthFailure(ip: string): void {
  const now = Date.now();
  const recent = (adminFailBuckets.get(ip) ?? []).filter(
    (ts) => now - ts < ADMIN_FAIL_WINDOW_MS
  );
  recent.push(now);
  adminFailBuckets.set(ip, recent);
}

export async function listStoredRequests(): Promise<StoredAccessRequest[]> {
  try {
    const raw = await readFile(STORE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function saveNewRequest(
  entry: StoredAccessRequest
): Promise<void> {
  try {
    await mkdir(DATA_DIR, { recursive: true });
    const existing = await listStoredRequests();
    const updated = [entry, ...existing].slice(0, 200);
    await writeFile(STORE_PATH, JSON.stringify(updated, null, 2), "utf8");
  } catch {
    // Graceful no-op on read-only serverless filesystems (signed tokens still work)
  }
}

export async function updateStoredRequestStatus(
  requestId: string,
  status: RequestStatus,
  downloadUrl?: string
): Promise<StoredAccessRequest | null> {
  try {
    await mkdir(DATA_DIR, { recursive: true });
    const existing = await listStoredRequests();
    let updatedItem: StoredAccessRequest | null = null;
    const next = existing.map((item) => {
      if (item.requestId !== requestId) return item;
      updatedItem = {
        ...item,
        status,
        updatedAt: new Date().toISOString(),
        ...(downloadUrl ? { downloadUrl } : {}),
      };
      return updatedItem;
    });
    await writeFile(STORE_PATH, JSON.stringify(next, null, 2), "utf8");
    return updatedItem;
  } catch {
    return null;
  }
}
