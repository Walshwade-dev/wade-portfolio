"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Check, Copy, KeyRound, Lock, RefreshCw, ShieldCheck, XCircle } from "lucide-react";
import { ACCESS_RESOURCES, ResourceId } from "@/lib/accessResources";
import type { StoredAccessRequest } from "@/lib/requestStore";
import { GrowthTrackerPanel } from "@/components/GrowthTrackerPanel";

interface TokenPreview {
  requestId: string;
  resource: ResourceId;
  name: string;
  organization: string;
  email: string;
  note: string;
}

function ApprovalsConsoleInner() {
  const searchParams = useSearchParams();
  const queryToken = searchParams.get("token") ?? "";

  const [ownerKey, setOwnerKey] = useState("");
  const [unlockedKey, setUnlockedKey] = useState("");
  const [activeTab, setActiveTab] = useState<"requests" | "growth">("requests");
  const [requests, setRequests] = useState<StoredAccessRequest[]>([]);
  const [tokenPreview, setTokenPreview] = useState<TokenPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [issuedReplies, setIssuedReplies] = useState<
    Record<string, { downloadUrl?: string; confirmationReply: string; emailed?: boolean }>
  >({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fetchAdminData = useCallback(
    async (keyToUse: string) => {
      setLoading(true);
      setError(null);
      try {
        const qs = queryToken ? `?token=${encodeURIComponent(queryToken)}` : "";
        const res = await fetch(`/api/access/admin${qs}`, {
          headers: { "x-owner-key": keyToUse },
        });
        if (!res.ok) {
          setUnlockedKey("");
          setError(
            res.status === 429
              ? "Too many failed attempts. Please wait 15 minutes before retrying."
              : res.status === 401
              ? "Invalid owner key."
              : "Failed to load approval inbox."
          );
          return;
        }
        const data = (await res.json()) as {
          requests: StoredAccessRequest[];
          tokenPayload: TokenPreview | null;
        };
        setUnlockedKey(keyToUse);
        setRequests(data.requests ?? []);
        setTokenPreview(data.tokenPayload ?? null);
      } catch {
        setError("Network error while reaching /api/access/admin.");
      } finally {
        setLoading(false);
      }
    },
    [queryToken]
  );

  useEffect(() => {
    let cancelled = false;
    const saved =
      typeof window !== "undefined"
        ? sessionStorage.getItem("portfolio_owner_key")
        : null;
    if (!saved) return;

    (async () => {
      try {
        const qs = queryToken ? `?token=${encodeURIComponent(queryToken)}` : "";
        const res = await fetch(`/api/access/admin${qs}`, {
          headers: { "x-owner-key": saved },
        });
        if (cancelled) return;
        if (!res.ok) {
          setOwnerKey(saved);
          setUnlockedKey("");
          setError(
            res.status === 429
              ? "Too many failed attempts. Please wait 15 minutes before retrying."
              : res.status === 401
              ? "Invalid owner key."
              : "Failed to load approval inbox."
          );
          return;
        }
        const data = (await res.json()) as {
          requests: StoredAccessRequest[];
          tokenPayload: TokenPreview | null;
        };
        if (cancelled) return;
        setOwnerKey(saved);
        setUnlockedKey(saved);
        setRequests(data.requests ?? []);
        setTokenPreview(data.tokenPayload ?? null);
      } catch {
        if (!cancelled) {
          setError("Network error while reaching /api/access/admin.");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [queryToken]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ownerKey.trim()) return;
    sessionStorage.setItem("portfolio_owner_key", ownerKey.trim());
    void fetchAdminData(ownerKey.trim());
  };

  const handleDecision = async (
    action: "approve" | "reject",
    target: { approvalToken?: string; requestId: string }
  ) => {
    if (!unlockedKey) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/access/approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-owner-key": unlockedKey,
        },
        body: JSON.stringify({
          action,
          approvalToken: target.approvalToken,
          requestId: target.requestId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Action failed.");
        return;
      }
      if (action === "approve") {
        setIssuedReplies((prev) => ({
          ...prev,
          [target.requestId]: {
            downloadUrl: data.downloadUrl,
            confirmationReply: data.confirmationReply,
            emailed: data.emailedRequester,
          },
        }));
      }
      await fetchAdminData(unlockedKey);
    } catch {
      setError("Network error while updating approval.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  if (!unlockedKey) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-12">
        <div className="rounded-2xl border border-white/[0.1] bg-[#111114] p-6 shadow-2xl">
          <div className="mb-4 flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.12em] text-zinc-400">
            <Lock className="h-4 w-4 text-emerald-400" aria-hidden="true" />
            <span>Owner Approval Console</span>
          </div>

          <h1 className="text-xl font-semibold text-zinc-100">
            Unlock Access Requests
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
            Enter your owner access key to review CV, certificate, contact, and private demo requests.
          </p>

          <form onSubmit={handleUnlock} className="mt-5 space-y-3">
            <div>
              <label htmlFor="owner-key-input" className="sr-only">
                Owner Admin Key
              </label>
              <input
                id="owner-key-input"
                type="password"
                value={ownerKey}
                onChange={(e) => setOwnerKey(e.target.value)}
                placeholder="Paste OWNER_ADMIN_KEY..."
                className="w-full rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-3.5 py-2.5 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
                required
              />
            </div>

            {error && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 font-mono text-xs text-red-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
            >
              <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{loading ? "Verifying..." : "Unlock Console"}</span>
            </button>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-4xl px-5 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-emerald-400">
            Owner Gatekeeper · Private Console
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-zinc-100">
            Approvals &amp; Growth Command
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="tablist"
            aria-label="Owner console views"
            className="inline-flex items-center gap-1 rounded-xl border border-white/[0.1] bg-[#111114] p-1 font-mono text-xs"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "requests"}
              onClick={() => setActiveTab("requests")}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                activeTab === "requests"
                  ? "bg-zinc-100 font-semibold text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              Access Requests ({requests.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "growth"}
              onClick={() => setActiveTab("growth")}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                activeTab === "growth"
                  ? "bg-zinc-100 font-semibold text-zinc-950"
                  : "text-zinc-400 hover:text-zinc-100"
              }`}
            >
              Growth &amp; Jobs
            </button>
          </div>

          <button
            type="button"
            onClick={() => void fetchAdminData(unlockedKey)}
            disabled={loading}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#111114] px-3 py-1.5 font-mono text-xs text-zinc-200 hover:border-white/[0.2]"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem("portfolio_owner_key");
              setUnlockedKey("");
              setOwnerKey("");
            }}
            className="inline-flex min-h-9 items-center rounded-lg border border-white/[0.1] bg-[#111114] px-3 py-1.5 font-mono text-xs text-zinc-400 hover:text-zinc-100"
          >
            Lock
          </button>
        </div>
      </div>

      {activeTab === "growth" ? (
        <GrowthTrackerPanel ownerKey={unlockedKey} />
      ) : (
        <>

      {error && (
        <p className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-300">
          {error}
        </p>
      )}

      {/* Direct token from email/Telegram link */}
      {tokenPreview && (
        <section className="mb-8 rounded-2xl border border-emerald-500/35 bg-[#111114] p-5">
          <div className="mb-3 flex items-center justify-between font-mono text-xs">
            <span className="text-emerald-400">DIRECT APPROVAL LINK</span>
            <span className="text-zinc-400">
              {ACCESS_RESOURCES[tokenPreview.resource]?.label ?? tokenPreview.resource}
            </span>
          </div>
          <div className="text-sm font-semibold text-zinc-100">
            {tokenPreview.name} · {tokenPreview.organization}
          </div>
          <div className="mt-1 font-mono text-xs text-zinc-400">
            {tokenPreview.email}
          </div>
          {tokenPreview.note && (
            <p className="mt-2 text-xs text-zinc-300">{tokenPreview.note}</p>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                void handleDecision("approve", {
                  approvalToken: queryToken,
                  requestId: tokenPreview.requestId,
                })
              }
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-1.5 font-mono text-xs font-semibold text-zinc-950 hover:bg-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Approve &amp; Issue Link</span>
            </button>
            <button
              type="button"
              onClick={() =>
                void handleDecision("reject", {
                  approvalToken: queryToken,
                  requestId: tokenPreview.requestId,
                })
              }
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-1.5 font-mono text-xs text-red-300 hover:bg-red-500/20"
            >
              <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reject</span>
            </button>
          </div>
        </section>
      )}

      {/* Stored Inbox */}
      <section className="space-y-4">
        {requests.length === 0 ? (
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-8 text-center font-mono text-xs text-zinc-400">
            No stored requests yet. New requests submitted via the portfolio appear here automatically.
          </div>
        ) : (
          requests.map((reqItem) => {
            const spec = ACCESS_RESOURCES[reqItem.resource];
            const issued = issuedReplies[reqItem.requestId];
            const activeLink = issued?.downloadUrl ?? reqItem.downloadUrl;

            return (
              <article
                key={reqItem.requestId}
                className="rounded-2xl border border-white/[0.08] bg-[#111114] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
                  <span className="text-zinc-300">
                    {spec?.label ?? reqItem.resource}
                  </span>
                  <span
                    className={`rounded border px-2 py-0.5 uppercase ${
                      reqItem.status === "approved"
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                        : reqItem.status === "rejected"
                        ? "border-red-500/30 bg-red-500/10 text-red-300"
                        : "border-amber-500/30 bg-amber-500/10 text-amber-300"
                    }`}
                  >
                    {reqItem.status}
                  </span>
                </div>

                <div className="mt-2 text-base font-semibold text-zinc-100">
                  {reqItem.name}{" "}
                  <span className="font-normal text-zinc-400">
                    — {reqItem.organization}
                  </span>
                </div>

                <div className="mt-1 font-mono text-xs text-zinc-400">
                  {reqItem.email} · {new Date(reqItem.createdAt).toLocaleString()}
                </div>

                {reqItem.note && (
                  <p className="mt-2.5 rounded-lg border border-white/[0.06] bg-[#0c0c0f] p-3 text-xs text-zinc-300">
                    {reqItem.note}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      void handleDecision("approve", {
                        approvalToken: reqItem.approvalToken,
                        requestId: reqItem.requestId,
                      })
                    }
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-zinc-100 px-3.5 py-1.5 font-mono text-xs font-semibold text-zinc-950 hover:bg-white"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {reqItem.status === "approved"
                        ? "Re-Issue 24h Link"
                        : "Approve & Issue Link"}
                    </span>
                  </button>

                  {reqItem.status !== "rejected" && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        void handleDecision("reject", {
                          approvalToken: reqItem.approvalToken,
                          requestId: reqItem.requestId,
                        })
                      }
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-1.5 font-mono text-xs text-red-300 hover:bg-red-500/20"
                    >
                      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reject</span>
                    </button>
                  )}

                  {activeLink && (
                    <button
                      type="button"
                      onClick={() => void handleCopy(reqItem.requestId, activeLink)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-white/[0.12] bg-[#0c0c0f] px-3 py-1.5 font-mono text-xs text-emerald-300 hover:border-white/[0.22]"
                    >
                      {copiedId === reqItem.requestId ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied Private Link</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy 24h Download Link</span>
                        </>
                      )}
                    </button>
                  )}
                </div>

                {issued && (
                  <div className="mt-3 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.05] p-3 font-mono text-[11px] text-emerald-200">
                    <div>
                      {issued.emailed
                        ? "Email sent automatically to requester."
                        : "Copy and send this confirmation:"}
                    </div>
                    <div className="mt-1 break-all text-zinc-200">
                      {issued.confirmationReply}
                    </div>
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>
        </>
      )}
    </main>
  );
}

export default function ApprovalsPage() {
  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5]">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center font-mono text-xs text-zinc-400">
            Loading console...
          </div>
        }
      >
        <ApprovalsConsoleInner />
      </Suspense>
    </div>
  );
}
