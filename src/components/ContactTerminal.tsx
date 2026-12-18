"use client";

import { useState } from "react";
import { Check, Copy, FileText, Lock, Mail, ShieldCheck } from "lucide-react";
import { GithubIcon, LinkedinIcon } from "./Icons";
import { Mode } from "./ModeToggle";
import { ResourceId } from "@/lib/accessResources";

interface ContactTerminalProps {
  mode: Mode;
  onRequestAccess: (resource: ResourceId) => void;
}

export function getContactEmail(): string {
  return ["chokwewalshwade", "gmail.com"].join("@");
}

export function ContactTerminal({
  mode,
  onRequestAccess,
}: ContactTerminalProps) {
  const [revealedEmail, setRevealedEmail] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async () => {
    const email = getContactEmail();
    setRevealedEmail(email);
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2400);
    } catch {
      // Clipboard unavailable; email remains visible
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="scroll-mt-20 border-t border-sky-200/[0.12] py-14"
    >
      <div className="mb-8">
        <p className="font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-amber-300">
          05 · CV &amp; Contact
        </p>
        <h2
          id="contact-heading"
          className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-50"
        >
          Gated CV Access &amp; Direct Outreach
        </h2>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
        {/* Left: Privacy-Preserving Outreach */}
        <div className="flex flex-col justify-between space-y-6 rounded-2xl border border-sky-200/[0.14] bg-slate-900/65 p-6 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] md:col-span-6">
          <div className="space-y-4">
            <div
              className={`glass-sheen inline-flex items-center rounded-none border border-sky-200/[0.16] border-l-2 px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-slate-100 ${
                mode === "fullstack"
                  ? "border-l-teal-300"
                  : "border-l-sky-300"
              }`}
            >
              <span>OPEN TO SWE &amp; INFRA ROLES</span>
            </div>

            <p className="text-sm leading-relaxed text-slate-200 [text-wrap:pretty]">
              Available for Full-Stack Software Engineering, FinTech backend systems, and ICT Infrastructure / Network Automation engagements.
            </p>

            {/* Anti-scrape Email Reveal / Copy */}
            <div className="rounded-xl border border-sky-200/[0.12] bg-slate-950/65 p-4 font-mono text-xs">
              <div className="flex items-center justify-between gap-2 text-slate-300">
                <span className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                  <span>Direct Email</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>On-demand reveal</span>
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-teal-300 to-cyan-300 px-3.5 py-1.5 text-xs font-semibold text-slate-950 transition-all hover:brightness-105"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-900" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Reveal &amp; Copy</span>
                    </>
                  )}
                </button>

                {revealedEmail && (
                  <a
                    href={`mailto:${revealedEmail}`}
                    className="rounded-lg border border-sky-200/[0.16] bg-slate-800/80 px-3 py-1.5 text-xs text-cyan-100 hover:border-cyan-300/40 hover:text-white"
                  >
                    {revealedEmail}
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3 border-t border-sky-200/[0.1] pt-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://www.linkedin.com/in/walshwade-kihohia-6b704a235/"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-sheen inline-flex min-h-9 items-center gap-2 rounded-lg border border-sky-200/[0.16] px-3.5 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:border-sky-300/45 hover:text-white"
              >
                <LinkedinIcon className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                <span>LinkedIn</span>
              </a>

              <a
                href="https://github.com/Walshwade-dev"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-sheen inline-flex min-h-9 items-center gap-2 rounded-lg border border-sky-200/[0.16] px-3.5 py-1.5 text-xs font-medium text-slate-100 transition-colors hover:border-teal-300/45 hover:text-white"
              >
                <GithubIcon className="h-3.5 w-3.5 text-teal-300" aria-hidden="true" />
                <span>GitHub</span>
              </a>
            </div>

            <p className="flex items-start gap-2 text-xs leading-relaxed text-slate-400">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-300" aria-hidden="true" />
              <span>
                Personal particulars, full employment details, and references are omitted publicly and provided only in approved CVs.
              </span>
            </p>
          </div>
        </div>

        {/* Right: Approval-Gated CV Vault */}
        <div className="flex flex-col justify-between space-y-5 rounded-2xl border border-sky-200/[0.14] bg-slate-900/65 p-6 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] md:col-span-6">
          <div className="space-y-3">
            <div className="flex w-full items-center justify-between gap-2 font-mono text-[10px]">
              <span className="tracking-[0.08em] text-cyan-200 whitespace-nowrap">
                CV &amp; RESUME VAULT
              </span>
              <span className="ml-auto text-right font-medium uppercase tracking-[0.09em] text-amber-300 whitespace-nowrap">
                APPROVAL REQUIRED
              </span>
            </div>

            <h3 className="text-base font-semibold text-slate-50">
              Request Tailored CV (PDF)
            </h3>

            <p className="text-xs leading-relaxed text-slate-300">
              Resumes are kept offline from public crawling. Clicking below submits an access request; upon approval, an expiring 24-hour download link is sent directly to your work email.
            </p>
          </div>

          <div className="space-y-2.5 pt-2 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => onRequestAccess("cv-swe")}
              className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-300 via-cyan-300 to-sky-300 px-3.5 py-2 font-semibold text-slate-950 shadow-[0_0_22px_-6px_rgba(45,212,191,0.7)] transition-all hover:brightness-105 whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Request Software Engineer CV</span>
            </button>

            <button
              type="button"
              onClick={() => onRequestAccess("cv-ict")}
              className="glass-sheen flex min-h-10 w-full items-center justify-center gap-2 rounded-xl border border-sky-200/[0.18] px-3.5 py-2 text-slate-100 transition-colors hover:border-sky-300/50 hover:text-white whitespace-nowrap"
            >
              <Lock className="h-3.5 w-3.5 shrink-0 text-sky-300" aria-hidden="true" />
              <span>Request ICT &amp; NetOps CV</span>
            </button>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {copiedEmail ? "Contact email copied to clipboard." : ""}
      </p>
    </section>
  );
}
