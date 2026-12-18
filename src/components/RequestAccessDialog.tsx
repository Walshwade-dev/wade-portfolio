"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Lock, Send, ShieldCheck, X } from "lucide-react";
import { ACCESS_RESOURCES, ResourceId } from "@/lib/accessResources";
import {
  attachDialogBackdropFallback,
  closeTopLayerDialog,
} from "@/lib/dialogAnimation";

interface RequestAccessDialogProps {
  resource: ResourceId | null;
  onClose: () => void;
}

const CV_OPTIONS: { id: ResourceId; shortLabel: string }[] = [
  { id: "cv-swe", shortLabel: "Software & Systems CV" },
  { id: "cv-ict", shortLabel: "ICT & NetOps CV" },
];

export function RequestAccessDialog({
  resource,
  onClose,
}: RequestAccessDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const [cvOverride, setCvOverride] = useState<ResourceId | null>(null);
  const [name, setName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    requestId: string;
    message: string;
  } | null>(null);

  const isOpen = resource !== null;
  const selectedResource: ResourceId = cvOverride ?? resource ?? "cv-swe";
  const activeSpec = ACCESS_RESOURCES[selectedResource];
  const resourceKind = activeSpec?.kind ?? "cv";
  const isCvRequest = resourceKind === "cv";

  const dialogBadgeLabel =
    resourceKind === "cv"
      ? "Approval-Gated CV"
      : resourceKind === "cert"
      ? "Protected Credential View"
      : resourceKind === "contact"
      ? "Gated Direct Contact"
      : "Private Demo Request";

  const dialogDescription =
    resourceKind === "cv"
      ? "CVs and personal credentials are not directly downloadable. Submit your details below; once approved, a 24-hour signed download link will be issued to your email."
      : resourceKind === "cert"
      ? "Full-resolution certificates, registration numbers, and verification links are kept private to protect against credential scraping. Submit your details below; upon owner approval, a 24-hour signed viewing link will be issued."
      : resourceKind === "contact"
      ? "Personal email addresses are omitted from public pages. Submit your details below to request direct email contact from Walshwade K."
      : "Project deployments and source internals are confidential to their organizations. Submit your details to request a vetted private walkthrough or sandbox session.";

  const notePlaceholder =
    resourceKind === "cv"
      ? "Role or team you are hiring for..."
      : resourceKind === "cert"
      ? "Purpose of credential verification (e.g., background check, hiring review)..."
      : resourceKind === "contact"
      ? "Role, project inquiry, or brief message..."
      : "What aspects of the system would you like to review?";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => nameInputRef.current?.focus());
    } else if (dialog.open) {
      void closeTopLayerDialog(dialog);
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    return attachDialogBackdropFallback(dialog, () => {
      void closeTopLayerDialog(dialog);
    });
  }, []);

  const requestClose = () => {
    const dialog = dialogRef.current;
    if (dialog && dialog.open) {
      void closeTopLayerDialog(dialog);
    } else {
      onClose();
    }
  };

  const resetFormState = () => {
    setCvOverride(null);
    setName("");
    setOrganization("");
    setEmail("");
    setNote("");
    setWebsite("");
    setError(null);
    setSubmittedResult(null);
    formRef.current?.reset();
  };

  const syncAriaValidity = (
    el: HTMLInputElement | HTMLTextAreaElement
  ) => {
    const invalid = el.matches(":user-invalid");
    el.setAttribute("aria-invalid", invalid ? "true" : "false");
    const errorId = el.dataset.error;
    if (!errorId) return;
    const currentIds = (el.getAttribute("aria-describedby") ?? "")
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (invalid) {
      currentIds.push(errorId);
    }
    if (currentIds.length > 0) {
      el.setAttribute("aria-describedby", currentIds.join(" "));
    } else {
      el.removeAttribute("aria-describedby");
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form
        .querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
          "input[required], textarea[required]"
        )
        .forEach((field) => syncAriaValidity(field));
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/access/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resource: selectedResource,
          name,
          organization,
          email,
          note,
          website,
        }),
      });

      const data = (await res.json()) as {
        requestId?: string;
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setError(data.error ?? "Unable to submit request. Please try again.");
        return;
      }

      setSubmittedResult({
        requestId: data.requestId ?? "logged",
        message:
          data.message ??
          "Request submitted and awaiting owner approval.",
      });
    } catch {
      setError("Network error while submitting request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="request-access-title"
      aria-describedby="request-access-desc"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      onClose={() => {
        resetFormState();
        onClose();
      }}
      className="top-layer-dialog m-auto w-[min(92vw,32rem)] rounded-2xl border border-brand-cyan/30 bg-brand-slate/95 p-0 text-brand-white shadow-2xl backdrop-blur-2xl"
    >
      <div className="flex items-start justify-between gap-4 border-b border-white/[0.08] px-5 py-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-brand-cyan">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{dialogBadgeLabel}</span>
          </div>
          <h2
            id="request-access-title"
            className="text-base font-semibold tracking-tight text-zinc-100"
          >
            {activeSpec?.label ?? "Request Access"}
          </h2>
        </div>

        <button
          type="button"
          onClick={requestClose}
          aria-label="Close request dialog"
          className="rounded-lg border border-white/[0.08] bg-[#17171c] p-1.5 text-zinc-400 transition-colors hover:text-zinc-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="p-5">
        <p
          id="request-access-desc"
          className="text-xs leading-relaxed text-[#c8d7e3]"
        >
          {dialogDescription}
        </p>

        {isCvRequest && !submittedResult && (
          <div
            role="group"
            aria-label="Select CV track"
            className="mt-4 grid grid-cols-2 gap-2"
          >
            {CV_OPTIONS.map((opt) => {
              const active = selectedResource === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCvOverride(opt.id)}
                  className={`rounded-xl border px-3 py-2 font-mono text-[11px] transition-colors ${
                    active
                      ? "border-emerald-500/40 bg-emerald-500/10 font-semibold text-zinc-100"
                      : "border-white/[0.08] bg-[#0c0c0f] text-zinc-400 hover:border-white/[0.18] hover:text-zinc-200"
                  }`}
                >
                  {opt.shortLabel}
                </button>
              );
            })}
          </div>
        )}

        {submittedResult ? (
          <div className="mt-5 space-y-4">
            <div
              role="status"
              className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] p-4"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400"
                  aria-hidden="true"
                />
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold text-zinc-100">
                    Request Logged — Pending Owner Approval
                  </p>
                  <p className="text-xs leading-relaxed text-zinc-300">
                    {submittedResult.message}
                  </p>
                  <p className="pt-1 font-mono text-[11px] text-zinc-400">
                    Ref: {submittedResult.requestId.slice(0, 8)}
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={requestClose}
              className="flex min-h-10 w-full items-center justify-center rounded-xl bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
            >
              Done
            </button>
          </div>
        ) : (
          <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="mt-4 space-y-3.5"
          >
            {/* Honeypot field hidden from human users */}
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="req-website">Website</label>
              <input
                id="req-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
              />
            </div>

            <div>
              <label
                htmlFor="req-name"
                className="block font-mono text-[11px] uppercase tracking-wider text-zinc-300"
              >
                Full Name <span className="text-emerald-400">*</span>
              </label>
              <input
                ref={nameInputRef}
                id="req-name"
                name="name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                aria-invalid="false"
                data-error="req-name-error"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  syncAriaValidity(e.currentTarget);
                }}
                onBlur={(e) => syncAriaValidity(e.currentTarget)}
                placeholder="Jane Doe"
                className="field-input mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              <p
                id="req-name-error"
                className="field-error-msg mt-1 font-mono text-[11px] text-red-300"
              >
                Please enter your full name (at least 2 characters).
              </p>
            </div>

            <div>
              <label
                htmlFor="req-org"
                className="block font-mono text-[11px] uppercase tracking-wider text-zinc-300"
              >
                Company / Organization <span className="text-emerald-400">*</span>
              </label>
              <input
                id="req-org"
                name="organization"
                type="text"
                required
                minLength={2}
                maxLength={120}
                autoComplete="organization"
                aria-invalid="false"
                data-error="req-org-error"
                value={organization}
                onChange={(e) => {
                  setOrganization(e.target.value);
                  syncAriaValidity(e.currentTarget);
                }}
                onBlur={(e) => syncAriaValidity(e.currentTarget)}
                placeholder="Acme Corp / Recruiting Team"
                className="field-input mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              <p
                id="req-org-error"
                className="field-error-msg mt-1 font-mono text-[11px] text-red-300"
              >
                Please enter your company or organization.
              </p>
            </div>

            <div>
              <label
                htmlFor="req-email"
                className="block font-mono text-[11px] uppercase tracking-wider text-zinc-300"
              >
                Work Email <span className="text-emerald-400">*</span>
              </label>
              <span
                id="req-email-hint"
                className="mt-0.5 block font-mono text-[10px] text-zinc-500"
              >
                Approved download links or walkthrough invites are sent here.
              </span>
              <input
                id="req-email"
                name="email"
                type="email"
                required
                maxLength={160}
                autoComplete="email"
                aria-invalid="false"
                aria-describedby="req-email-hint"
                data-error="req-email-error"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  syncAriaValidity(e.currentTarget);
                }}
                onBlur={(e) => syncAriaValidity(e.currentTarget)}
                placeholder="you@company.com"
                className="field-input mt-1.5 w-full rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
              <p
                id="req-email-error"
                className="field-error-msg mt-1 font-mono text-[11px] text-red-300"
              >
                Please enter a valid email address (e.g. you@company.com).
              </p>
            </div>

            <div>
              <label
                htmlFor="req-note"
                className="block font-mono text-[11px] uppercase tracking-wider text-zinc-300"
              >
                Context / Role <span className="text-zinc-500">(optional)</span>
              </label>
              <textarea
                id="req-note"
                name="note"
                rows={2}
                maxLength={400}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={notePlaceholder}
                className="mt-1.5 w-full resize-none rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 font-mono text-xs text-red-300"
              >
                {error}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-zinc-500">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400/80" aria-hidden="true" />
                <span>Manual owner review</span>
              </span>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-zinc-100 px-4 py-2 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white disabled:opacity-60"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{submitting ? "Submitting..." : "Submit Request"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </dialog>
  );
}
