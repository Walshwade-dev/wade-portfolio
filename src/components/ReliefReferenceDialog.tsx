"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { Mode } from "./ModeToggle";
import { ReliefFinish } from "@/lib/topographicRelief";
import {
  attachDialogBackdropFallback,
  closeTopLayerDialog,
} from "@/lib/dialogAnimation";

const REFERENCE_IMAGE_URL =
  "https://i.pinimg.com/1200x/ac/34/7b/ac347b16676fea437ac166ad3980eab7.jpg";

interface ReliefReferenceDialogProps {
  isOpen: boolean;
  onClose: () => void;
  mode: Mode;
  finish: ReliefFinish;
  onToggleFinish: () => void;
}

const CRAFT_NOTES = [
  {
    index: "01",
    title: "Stencil Geometry",
    detail:
      "Filleted modular WADE cavities, parallel W–A diagonal bridge, raised inner D island, and shallow-debossed W A L S H.",
  },
  {
    index: "02",
    title: "16 Parametric Strata",
    detail:
      "Continuous domain-warped terrain sliced via Marching Squares and Chaikin-smoothed seamlessly across all four letters.",
  },
  {
    index: "03",
    title: "Physical Paper Optics",
    detail:
      "High-DPI Canvas 2D multi-pass drop shadows, sunlit cut-edge rims, cardstock fiber grain, and pointer-reactive lighting.",
  },
] as const;

export function ReliefReferenceDialog({
  isOpen,
  onClose,
  mode,
  finish,
  onToggleFinish,
}: ReliefReferenceDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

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

  const isFS = mode === "fullstack";
  const isPaper = finish === "paper";

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="relief-ref-title"
      aria-describedby="relief-ref-desc"
      onCancel={(e) => {
        e.preventDefault();
        requestClose();
      }}
      onClose={onClose}
      className={`top-layer-dialog m-auto w-[min(92vw,34rem)] overflow-hidden rounded-2xl border border-sky-200/[0.18] bg-[#0d1528]/90 p-0 text-slate-50 backdrop-blur-2xl ${
        isFS
          ? "shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_52px_-20px_rgba(45,212,191,0.45),0_28px_70px_-16px_rgba(2,6,23,0.92)]"
          : "shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_52px_-20px_rgba(56,189,248,0.45),0_28px_70px_-16px_rgba(2,6,23,0.92)]"
      }`}
    >
      <div className="relative flex items-center justify-between gap-4 border-b border-white/[0.09] bg-gradient-to-br from-white/[0.06] via-white/[0.02] to-transparent px-5 py-4">
        <h2
          id="relief-ref-title"
          className="text-base font-semibold tracking-tight text-zinc-100"
        >
          Inspired by Architectural Paper Reliefs
        </h2>

        <button
          ref={closeBtnRef}
          type="button"
          onClick={requestClose}
          aria-label="Close reference appreciation dialog"
          className="glass-sheen rounded-lg border border-white/[0.1] p-1.5 text-zinc-400 transition-colors hover:border-white/[0.24] hover:text-zinc-100"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-4 p-5">
        <p
          id="relief-ref-desc"
          className="text-xs leading-relaxed text-zinc-300 sm:text-[13px]"
        >
          This custom{" "}
          <span className="font-mono text-zinc-100">WADE / WALSH</span> relief
          pays tribute to the hand-cut{" "}
          <span className="font-medium text-zinc-100">
            &ldquo;ZAHA HADID&rdquo;
          </span>{" "}
          layered paper-cut typography artwork and{" "}
          <span className="font-medium text-zinc-100">Zaha Hadid&rsquo;s</span>{" "}
          studio practice of building stacked white card reliefs and
          parametric contour models. Grateful for the inspiration that bridged
          physical model-making craft with real-time computational geometry.
        </p>

        <a
          href={REFERENCE_IMAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className={`glass-sheen group flex items-center justify-between gap-3 rounded-xl border border-white/[0.1] p-3.5 transition-all duration-200 ${
            isFS
              ? "hover:border-emerald-300/35 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_24px_-10px_rgba(52,211,153,0.45)]"
              : "hover:border-sky-300/35 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_0_24px_-10px_rgba(56,189,248,0.45)]"
          }`}
        >
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-zinc-100 group-hover:text-white">
              View Original Paper-Cut Reference
            </p>
            <p className="font-mono text-[11px] text-zinc-400">
              Layered hand-cut topographic typography honoring Zaha Hadid
            </p>
          </div>
          <ArrowUpRight
            className="h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-zinc-100"
            aria-hidden="true"
          />
        </a>

        <div className="glass-tray divide-y divide-white/[0.06] rounded-xl px-4 py-1">
          {CRAFT_NOTES.map((item) => (
            <div key={item.index} className="space-y-0.5 py-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-300">
                <span className={isFS ? "text-emerald-300" : "text-sky-300"}>
                  {item.index}
                </span>{" "}
                · {item.title}
              </p>
              <p className="text-xs leading-relaxed text-zinc-400">
                {item.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
          <div
            role="group"
            aria-label="Preview relief finish"
            className="glass-tray inline-flex items-center gap-1 rounded-xl p-1"
          >
            <button
              type="button"
              onClick={() => {
                if (isPaper) onToggleFinish();
              }}
              aria-pressed={!isPaper}
              className={`inline-flex min-h-7 items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] transition-all duration-200 ${
                !isPaper
                  ? isFS
                    ? "glass-tab-active-fs text-white"
                    : "glass-tab-active-net text-white"
                  : "border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
              }`}
            >
              Obsidian
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isPaper) onToggleFinish();
              }}
              aria-pressed={isPaper}
              className={`inline-flex min-h-7 items-center justify-center rounded-lg px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] transition-all duration-200 ${
                isPaper
                  ? "border border-white/75 bg-gradient-to-br from-white/95 via-zinc-100/90 to-zinc-200/85 text-zinc-950 shadow-[inset_0_1px_0_rgba(255,255,255,1),0_0_18px_-6px_rgba(255,255,255,0.55)]"
                  : "border border-transparent text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
              }`}
            >
              Paper
            </button>
          </div>

          <button
            type="button"
            onClick={requestClose}
            className="inline-flex min-h-9 items-center justify-center rounded-xl bg-zinc-100 px-4 py-1.5 text-xs font-semibold text-zinc-950 transition-colors hover:bg-white"
          >
            Close
          </button>
        </div>
      </div>
    </dialog>
  );
}
