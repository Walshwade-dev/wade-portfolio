import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_RESOURCES,
  mintDownloadToken,
  verifyApprovalToken,
  verifyOwnerKey,
} from "@/lib/accessCrypto";
import {
  isAdminRateLimited,
  listStoredRequests,
  recordAdminAuthFailure,
  updateStoredRequestStatus,
} from "@/lib/requestStore";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

async function sendRequesterApprovalEmail(params: {
  to: string;
  name: string;
  resourceLabel: string;
  downloadUrl?: string;
}): Promise<boolean> {
  const resendKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  if (!resendKey || !fromEmail) return false;

  const text = params.downloadUrl
    ? [
        `Hello ${params.name},`,
        "",
        `Your request for "${params.resourceLabel}" has been approved by Walshwade K.`,
        "",
        `Download link (expires in 24 hours):`,
        params.downloadUrl,
        "",
        "Please treat this document as confidential.",
      ].join("\n")
    : [
        `Hello ${params.name},`,
        "",
        `Your request for "${params.resourceLabel}" has been approved by Walshwade K.`,
        "A private walkthrough invite or credentialed demo session will follow directly.",
      ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [params.to],
        subject: `Access Approved: ${params.resourceLabel}`,
        text,
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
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

  try {
    const body = (await req.json()) as {
      action?: "approve" | "reject";
      approvalToken?: string;
      requestId?: string;
    };

    const action = body.action;
    if (action !== "approve" && action !== "reject") {
      return NextResponse.json(
        { error: "Invalid action. Expected 'approve' or 'reject'." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    let resolvedToken = body.approvalToken;
    if (!resolvedToken && body.requestId) {
      const stored = await listStoredRequests();
      resolvedToken = stored.find(
        (r) => r.requestId === body.requestId
      )?.approvalToken;
    }

    if (!resolvedToken) {
      return NextResponse.json(
        { error: "Missing approvalToken or matching requestId." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const payload = verifyApprovalToken(resolvedToken);
    if (!payload) {
      return NextResponse.json(
        { error: "Approval token is invalid or expired." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const spec = ACCESS_RESOURCES[payload.resource];

    if (action === "reject") {
      await updateStoredRequestStatus(payload.requestId, "rejected");
      return NextResponse.json(
        {
          requestId: payload.requestId,
          status: "rejected",
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    let downloadUrl: string | undefined;
    if (spec.kind === "cv" || spec.kind === "cert") {
      const downloadToken = mintDownloadToken({
        requestId: payload.requestId,
        resource: payload.resource,
        email: payload.email,
      });
      downloadUrl = `${req.nextUrl.origin}/api/access/download?token=${encodeURIComponent(
        downloadToken
      )}`;
    }

    await updateStoredRequestStatus(payload.requestId, "approved", downloadUrl);

    const emailedRequester = await sendRequesterApprovalEmail({
      to: payload.email,
      name: payload.name,
      resourceLabel: spec.label,
      downloadUrl,
    });

    const confirmationReply = downloadUrl
      ? `Hi ${payload.name}, your request for ${spec.label} is approved. Secure viewing link (valid 24h): ${downloadUrl}`
      : spec.kind === "contact"
        ? `Hi ${payload.name}, your direct contact request is approved. Happy to connect via email.`
        : `Hi ${payload.name}, your request for ${spec.label} is approved. Let's schedule a live 15-minute technical walkthrough at your convenience.`;

    return NextResponse.json(
      {
        requestId: payload.requestId,
        status: "approved",
        resource: payload.resource,
        resourceLabel: spec.label,
        downloadUrl,
        emailedRequester,
        confirmationReply,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to process approval action." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
