---
title: "Idempotent Mobile Money Reconciliation Patterns"
date: "2026-12-15"
category: "FinTech & Backend"
tags: ["fintech", "postgresql", "idempotency", "distributed-systems"]
summary: "Handling duplicate payment callbacks, webhook timeouts, and end-of-day drawer mismatches cleanly with idempotency keys, transactional outboxes, and exponential backoff."
published: true
linkedinHook: "In mobile money integrations, callbacks arrive late, twice, or never. Your ledger only stays accurate if every write is idempotent by design."
---

## Why Naive Callback Handlers Drift

Payment gateways deliver asynchronous webhooks over unreliable mobile networks. Three failure modes happen constantly in production:

- **Duplicate deliveries** when an acknowledgement times out.
- **Out-of-order status updates** when a manual status query races with a delayed webhook.
- **Partial failures** where a payment settles externally but the local ledger insert rolls back.

## Practical Safeguards

1. **Unique constraint on provider transaction reference** — Let PostgreSQL enforce single-settlement semantics rather than relying on `SELECT` then `INSERT`.
2. **Explicit state machine transitions** — Only move `PENDING -> CONFIRMED` or `PENDING -> FAILED`; ignore backwards or duplicate transitions safely.
3. **Bounded exponential backoff on reconciliation polls** — Respect provider `429` rate limits with jittered retries and dead-letter logging.

```sql
CREATE TABLE ledger_entries (
  id BIGSERIAL PRIMARY KEY,
  idempotency_key TEXT NOT NULL UNIQUE,
  external_ref TEXT UNIQUE,
  amount_minor BIGINT NOT NULL CHECK (amount_minor > 0),
  status TEXT NOT NULL CHECK (status IN ('PENDING', 'CONFIRMED', 'FAILED')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## Key Takeaway

Make every webhook handler and reconciliation worker safe to replay ten times in a row. When recovery is just re-running the same idempotent pipeline, midnight incidents turn into boring logs.
