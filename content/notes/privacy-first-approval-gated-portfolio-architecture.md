---
title: "Approval-Gated Documents with Stateless HMAC Tokens"
date: "2026-12-12"
category: "Security & Web"
tags: ["nextjs", "typescript", "cryptography", "opsec"]
summary: "How to share sensitive PDFs and private project walkthroughs on a public portfolio without exposing static files to scrapers or standing up a heavy auth database."
published: true
linkedinHook: "Putting a full CV in /public means every scraper on the internet has your phone number and history. Signed, approval-gated links fix that cleanly."
---

## The Confidentiality Gap

Most developer portfolios drop full resumes straight into `/public/cv.pdf`. That exposes phone numbers, referee contacts, registration IDs, and client specifics to automated crawlers permanently.

## Minimal Zero-Database Gatekeeper

Instead of public static assets, store documents outside `public/` and serve them through a verified API route:

1. **Requester submits context** (`name`, `organization`, `work email`) behind a honeypot and rate limiter.
2. **Owner receives a signed approval token** (`HMAC-SHA256` with `timingSafeEqual` verification and expiry).
3. **Approval mints a 24-hour download token** bound to the specific resource and requester email.
4. **Download endpoint streams the PDF** with `Cache-Control: private, no-store` and `X-Robots-Tag: noindex, nofollow, noarchive`.

```ts
import { createHmac, timingSafeEqual } from "crypto";

export function verifySignature(encoded: string, provided: string, secret: string): boolean {
  const expected = createHmac("sha256", secret).update(encoded).digest("base64url");
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}
```

## Key Takeaway

Good OPSEC doesn't have to hurt recruiter UX—keep public pages sharp and concise, and put sensitive particulars behind a lightweight, auditable approval handshake.
