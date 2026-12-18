import { NextRequest, NextResponse } from "next/server";
import { verifyApprovalToken, verifyOwnerKey } from "@/lib/accessCrypto";
import {
  isAdminRateLimited,
  listStoredRequests,
  recordAdminAuthFailure,
} from "@/lib/requestStore";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

export async function GET(req: NextRequest) {
  const ip =
    (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "local";
  if (isAdminRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many failed attempts. Try again later." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  const ownerKey = req.headers.get("x-owner-key");
  if (!verifyOwnerKey(ownerKey)) {
    recordAdminAuthFailure(ip);
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const token = req.nextUrl.searchParams.get("token");
  const tokenPayload = token ? verifyApprovalToken(token) : null;
  const requests = await listStoredRequests();

  return NextResponse.json(
    {
      requests,
      tokenPayload,
      tokenValid: token ? Boolean(tokenPayload) : undefined,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}
