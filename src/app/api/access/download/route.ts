import { readFile } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { ACCESS_RESOURCES, verifyDownloadToken } from "@/lib/accessCrypto";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
};

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.json(
      { error: "Missing authorization token." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const payload = verifyDownloadToken(token);
  if (!payload) {
    return NextResponse.json(
      { error: "Authorization link is invalid or expired." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const spec = ACCESS_RESOURCES[payload.resource];

  // Handle gated certificate / badge images
  if (spec.kind === "cert" && spec.badgeFilename) {
    try {
      const localPath = path.join(
        process.cwd(),
        "private",
        "badges",
        spec.badgeFilename
      );
      const imgBuffer = await readFile(localPath);
      const filename = spec.downloadName ?? "Credential.webp";
      return new NextResponse(new Uint8Array(imgBuffer), {
        status: 200,
        headers: {
          ...NO_STORE_HEADERS,
          "Content-Type": "image/webp",
          "Content-Disposition": `inline; filename="${filename}"`,
          "Content-Security-Policy": "default-src 'none'; sandbox",
        },
      });
    } catch {
      return NextResponse.json(
        { error: "Protected credential asset is currently unavailable." },
        { status: 404, headers: NO_STORE_HEADERS }
      );
    }
  }

  if (spec.kind !== "cv" || !spec.pdfFilename) {
    return NextResponse.json(
      { error: "Requested resource is not a downloadable asset." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  let pdfBuffer: Buffer | null = null;

  // Prefer local gitignored private vault first
  try {
    const localPath = path.join(
      process.cwd(),
      "private",
      "cv",
      spec.pdfFilename
    );
    pdfBuffer = await readFile(localPath);
  } catch {
    // Fallback to configured private external URL on serverless deployments
    const externalUrl = spec.envUrlKey ? process.env[spec.envUrlKey] : undefined;
    if (externalUrl) {
      try {
        const res = await fetch(externalUrl);
        if (res.ok) {
          const arr = await res.arrayBuffer();
          pdfBuffer = Buffer.from(arr);
        }
      } catch {
        pdfBuffer = null;
      }
    }
  }

  if (!pdfBuffer) {
    return NextResponse.json(
      { error: "Protected CV asset is currently unavailable on this host." },
      { status: 404, headers: NO_STORE_HEADERS }
    );
  }

  const filename = spec.downloadName ?? "Walshwade_K_CV.pdf";

  return new NextResponse(new Uint8Array(pdfBuffer), {
    status: 200,
    headers: {
      ...NO_STORE_HEADERS,
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
