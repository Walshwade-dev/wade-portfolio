"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, Award, X } from "lucide-react";
import type { AchievementItem } from "@/data/achievements";
import {
  attachDialogBackdropFallback,
  closeTopLayerDialog,
} from "@/lib/dialogAnimation";

interface BadgePreviewDialogProps {
  item: AchievementItem | null;
  onClose: () => void;
}

export function BadgePreviewDialog({ item, onClose }: BadgePreviewDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const isOpen = item !== null;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      requestAnimationFrame(() => closeBtnRef.current?.focus());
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

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="badge-preview-title"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      onClose={onClose}
      className="top-layer-dialog m-auto w-[min(94vw,46rem)] overflow-hidden rounded-2xl border border-brand-cyan/35 bg-brand-slate/95 p-0 text-brand-white backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_0_52px_-20px_rgba(0,180,240,0.45),0_28px_70px_-16px_rgba(5,8,11,0.92)]"
    >
      {item && (
        <>
          <div className="flex items-start justify-between gap-4 border-b border-white/[0.1] bg-brand-black/50 px-5 py-4">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-cyan">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.issuer}</span>
                <span className="text-white/25">/</span>
                <span className="text-[#c8d7e3]">{item.badgeType}</span>
              </div>
              <h2
                id="badge-preview-title"
                className="text-base font-semibold tracking-tight text-brand-white"
              >
                {item.title}
              </h2>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              onClick={requestClose}
              aria-label="Close certificate preview"
              className="glass-sheen shrink-0 rounded-lg border border-white/[0.14] p-1.5 text-[#c8d7e3] transition-colors hover:border-brand-cyan/60 hover:text-brand-white"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="space-y-4 p-5">
            {item.badgeImage && (
              <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-xl border border-white/[0.14] bg-brand-black">
                {item.badgeOrientation && item.badgeOrientation !== "landscape" ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.badgeImage}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-35 blur-2xl"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.badgeImage}
                      alt={`${item.title} — ${item.issuer}`}
                      className="relative z-10 mx-auto max-h-[64vh] w-auto object-contain p-4 drop-shadow-[0_12px_30px_rgba(5,8,11,0.75)]"
                    />
                  </>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.badgeImage}
                    alt={`${item.title} — ${item.issuer}`}
                    className="block max-h-[66vh] w-full object-contain"
                  />
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="font-mono text-[11px] text-[#c8d7e3] tabular-nums">
                Issued {item.date}
                {item.validUntil ? ` · Valid until ${item.validUntil}` : ""}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {item.verificationUrl && (
                  <a
                    href={item.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-sheen inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-brand-cyan/45 px-3.5 py-1.5 font-mono text-xs font-medium text-brand-cyan transition-colors hover:border-brand-cyan hover:text-brand-white"
                  >
                    <span>Verify Online</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}

                <button
                  type="button"
                  onClick={requestClose}
                  className="brand-cta inline-flex min-h-9 items-center justify-center rounded-xl px-4 py-1.5 text-xs font-semibold transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </dialog>
  );
}
