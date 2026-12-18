import { NextRequest, NextResponse } from "next/server";
import {
  ACCESS_RESOURCES,
  ResourceId,
  createRequestId,
  mintApprovalToken,
} from "@/lib/accessCrypto";
import { checkRateLimit, saveNewRequest } from "@/lib/requestStore";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().replace(/\s+/g, " ").slice(0, maxLen);
}

async function notifyOwner(params: {
  name: string;
  organization: string;
  email: string;
  resourceLabel: string;
  note: string;
  approvalUrl: string;
}): Promise<void> {
  const tgToken = process.env.TELEGRAM_BOT_TOKEN;
  const tgChatId = process.env.TELEGRAM_CHAT_ID;

  if (tgToken && tgChatId) {
    const text = [
      "New Portfolio Access Request",
      `Resource: ${params.resourceLabel}`,
      `Name: ${params.name}`,
      `Org: ${params.organization}`,
      `Email: ${params.email}`,
      params.note ? `Note: ${params.note}` : "",
      `Review & Approve: ${params.approvalUrl}`,
    ]
      .filter(Boolean)
      .join("\n");

    fetch(`https://api.telegram.org/bot${tgToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: tgChatId,
        text,
        disable_web_page_preview: true,
      }),
    }).catch(() => {});
  }

  const resendKey = process.env.RESEND_API_KEY;
  const ownerEmail = process.env.OWNER_EMAIL;
  const fromEmail = process.env.RESEND_FROM_EMAIL;

  if (resendKey && ownerEmail && fromEmail) {
    fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [ownerEmail],
        subject: `[Approval Needed] ${params.resourceLabel} — ${params.name}`,
        text: [
          `Requester: ${params.name} (${params.organization})`,
          `Email: ${params.email}`,
          `Requested: ${params.resourceLabel}`,
          params.note ? `Note: ${params.note}` : "",
          "",
          `Approve or reject here: ${params.approvalUrl}`,
        ]
          .filter(Boolean)
          .join("\n"),
      }),
    }).catch(() => {});
  }
}

export async function POST(req: NextRequest) {
  try {
    const forwarded = req.headers.get("x-forwarded-for") ?? "";
    const ip = forwarded.split(",")[0]?.trim() || "local";

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a few minutes before retrying." },
        { status: 429, headers: NO_STORE_HEADERS }
      );
    }

    const body = (await req.json()) as Record<string, unknown>;

    // Honeypot check: bots fill hidden fields; return generic 201 without storing
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json(
        {
          requestId: "accepted",
          status: "pending_approval",
          message: "Request submitted and awaiting owner approval.",
        },
        { status: 201, headers: NO_STORE_HEADERS }
      );
    }

    const name = sanitizeText(body.name, 100);
    const organization = sanitizeText(body.organization, 120);
    const email = sanitizeText(body.email, 160).toLowerCase();
    const note = sanitizeText(body.note, 400);
    const resource = sanitizeText(body.resource, 40) as ResourceId;

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!organization || organization.length < 2) {
      return NextResponse.json(
        { error: "Please enter your company or organization." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!EMAIL_RE.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid work email address." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    if (!(resource in ACCESS_RESOURCES)) {
      return NextResponse.json(
        { error: "Invalid requested resource." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const requestId = createRequestId();
    const approvalToken = mintApprovalToken({
      requestId,
      resource,
      name,
      organization,
      email,
      note,
    });

    const nowIso = new Date().toISOString();
    await saveNewRequest({
      requestId,
      resource,
      name,
      organization,
      email,
      note,
      status: "pending",
      createdAt: nowIso,
      updatedAt: nowIso,
      approvalToken,
    });

    const origin = req.nextUrl.origin;
    const approvalUrl = `${origin}/approvals?token=${encodeURIComponent(
      approvalToken
    )}`;

    await notifyOwner({
      name,
      organization,
      email,
      resourceLabel: ACCESS_RESOURCES[resource].label,
      note,
      approvalUrl,
    });

    return NextResponse.json(
      {
        requestId,
        status: "pending_approval",
        message:
          "Request logged and sent for owner approval. Once approved, an expiring access link will be issued to your email.",
      },
      { status: 201, headers: NO_STORE_HEADERS }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to process request right now." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
