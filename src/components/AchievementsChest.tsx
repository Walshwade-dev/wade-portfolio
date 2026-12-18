"use client";

import { useState } from "react";
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Lock,
  PackageOpen,
  ShieldCheck,
} from "lucide-react";
import {
  ACHIEVEMENTS,
  AchievementCategory,
  AchievementItem,
} from "@/data/achievements";
import { ResourceId } from "@/lib/accessResources";
import { Mode } from "./ModeToggle";

interface AchievementsChestProps {
  mode: Mode;
  onRequestAccess: (resource: ResourceId) => void;
}

const CATEGORIES: ("All" | AchievementCategory)[] = [
  "All",
  "Cybersecurity",
  "Cloud & Infra",
  "Software & Data",
  "Accreditation",
];

function LearningProgressRow({
  item,
  spotlight = false,
  onRequestAccess,
}: {
  item: AchievementItem;
  spotlight?: boolean;
  onRequestAccess: (resource: ResourceId) => void;
}) {
  const gatedResource = item.resourceId;

  const handleActivate = () => {
    if (gatedResource) {
      onRequestAccess(gatedResource);
    }
  };

  return (
    <article
      role={gatedResource ? "button" : undefined}
      tabIndex={gatedResource ? 0 : undefined}
      onClick={gatedResource ? handleActivate : undefined}
      onKeyDown={
        gatedResource
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleActivate();
              }
            }
          : undefined
      }
      aria-label={
        gatedResource
          ? `${item.title} — request owner authorization to view full certificate`
          : undefined
      }
      className={`group/card rounded-2xl border p-6 shadow-xl shadow-brand-black/60 transition-all md:p-7 ${
        gatedResource ? "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan" : ""
      } ${
        spotlight
          ? "border-brand-cyan/45 bg-brand-black/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_14px_32px_-16px_rgba(0,180,240,0.35)] hover:border-brand-cyan/75"
          : "border-white/[0.12] bg-brand-black/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_14px_28px_-16px_rgba(5,8,11,0.9)] hover:border-brand-cyan/45"
      }`}
    >
      {/* Top row: Header metadata + title/issuer on left, protected miniature on right */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em]">
              <span
                className={`inline-flex items-center gap-1 rounded border px-1.5 py-0.5 ${
                  spotlight
                    ? "border-brand-cyan/45 bg-brand-cyan/15 text-brand-cyan"
                    : "border-white/[0.12] bg-brand-slate text-[#c8d7e3]"
                }`}
              >
                <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
                <span>{spotlight ? "Latest Completed" : item.badgeType}</span>
              </span>

              <span className="text-[#8ea4b8]">{item.category}</span>
            </div>

            <span className="font-mono text-[10px] text-[#c8d7e3] tabular-nums">
              {item.date}
              {item.validUntil ? ` · exp ${item.validUntil}` : ""}
            </span>
          </div>

          <h4 className="mt-2.5 text-sm font-semibold tracking-tight text-brand-white">
            {item.title}
          </h4>
          <p className="mt-0.5 font-mono text-[11px] text-brand-cyan">
            {item.issuer}
            {spotlight ? ` · ${item.badgeType}` : ""}
          </p>
        </div>

        {/* Protected Badge / Certificate Miniature (redacted preview; full view requires owner authorization) */}
        {item.badgeImage && gatedResource && (
          <div
            onContextMenu={(e) => e.preventDefault()}
            title="Authorization required to inspect full certificate"
            className="relative h-[80px] w-[114px] shrink-0 self-start overflow-hidden rounded-lg border border-white/[0.18] bg-brand-slate p-0 select-none shadow-xl shadow-brand-black/80 transition-all group-hover/card:border-brand-cyan group-hover/card:shadow-[0_0_22px_-6px_rgba(0,180,240,0.75)]"
          >
            {item.badgeOrientation && item.badgeOrientation !== "landscape" ? (
              <>
                {/* Ambient blurred backdrop so square/portrait items fill edge-to-edge cleanly */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.badgeImage}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  loading="lazy"
                  className="pointer-events-none select-none absolute inset-0 h-full w-full scale-125 object-cover opacity-85 blur-md"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.badgeImage}
                  alt={`${item.title} protected miniature preview`}
                  draggable={false}
                  loading="lazy"
                  className="pointer-events-none select-none relative z-10 h-full w-full object-contain p-1 drop-shadow-[0_2px_6px_rgba(5,8,11,0.55)] transition-transform duration-200 group-hover/card:scale-[1.05]"
                />
              </>
            ) : (
              /* Landscape certificates fit edge-to-edge uniformly inside the 114x80 container */
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={item.badgeImage}
                alt={`${item.title} protected miniature preview`}
                draggable={false}
                loading="lazy"
                className="pointer-events-none select-none h-full w-full object-fill transition-transform duration-200 group-hover/card:scale-[1.04]"
              />
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-1.5 bottom-1.5 z-20 flex h-5 w-5 items-center justify-center rounded-md border border-white/25 bg-brand-black/90 text-brand-cyan transition-colors group-hover/card:border-brand-cyan group-hover/card:bg-brand-cyan group-hover/card:text-brand-black"
            >
              <Lock className="h-2.5 w-2.5" />
            </span>
          </div>
        )}
      </div>

      {/* Full-width summary & fields covered spanning edge-to-edge across the card */}
      <p className="mt-3 w-full text-xs leading-relaxed text-[#c8d7e3] [text-wrap:pretty]">
        {item.summary}
      </p>

      <div className="mt-3.5 grid w-full grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        {item.skills.map((skill) => (
          <span
            key={skill}
            className="flex-1 rounded border border-brand-cyan/25 bg-brand-slate/80 px-2.5 py-1 text-center font-mono text-[10px] text-brand-white sm:min-w-[fit-content]"
          >
            {skill}
          </span>
        ))}
      </div>
    </article>
  );
}

export function AchievementsChest({
  mode: _mode,
  onRequestAccess,
}: AchievementsChestProps) {
  void _mode;
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | AchievementCategory
  >("All");

  const completed = ACHIEVEMENTS.filter((a) => a.status === "completed");
  const inProgress = ACHIEVEMENTS.filter((a) => a.status === "in_progress");

  const spotlight =
    completed.find((a) => a.highlight) ?? completed[0] ?? null;

  const filteredCompleted = completed.filter((item) => {
    if (selectedCategory !== "All" && item.category !== selectedCategory) {
      return false;
    }
    if (!isOpen && spotlight && item.id === spotlight.id) {
      return false;
    }
    return true;
  });

  // Compact list shows spotlight + next 2 items; expanded shows full stacked list
  const visibleItems = isOpen
    ? filteredCompleted
    : filteredCompleted.slice(0, 2);

  return (
    <div className="mt-6 rounded-2xl border border-white/[0.14] bg-brand-slate/80 p-6 shadow-xl shadow-brand-black/75 backdrop-blur-md sm:p-7 shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_20px_48px_-20px_rgba(5,8,11,0.92)]">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.1] pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-brand-cyan/40 bg-brand-cyan/15 text-brand-cyan">
            {isOpen ? (
              <PackageOpen className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Award className="h-4 w-4" aria-hidden="true" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-brand-white">
                My Learning Progress
              </h3>
              <span className="rounded-full border border-white/[0.14] bg-brand-black/70 px-2.5 py-0.5 font-mono text-[10px] text-[#c8d7e3] tabular-nums">
                {completed.length} Completed
                {inProgress.length > 0
                  ? ` · ${inProgress.length} Active`
                  : ""}
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#c8d7e3]">
              Verified certifications, technical badges, and academic milestones—miniatures are redacted previews; full views require owner authorization.
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((prev) => !prev)}
          className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-[11px] font-medium transition-colors ${
            isOpen
              ? "border-brand-cyan bg-brand-cyan text-brand-black hover:bg-[#24c3f7]"
              : "glass-sheen border-white/[0.16] text-brand-white hover:border-brand-cyan/60"
          }`}
        >
          <span>
            {isOpen
              ? "Show Less"
              : `View All Progress (${completed.length})`}
          </span>
          {isOpen ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Category Filters (shown when expanded) */}
      {isOpen && (
        <div
          role="group"
          aria-label="Filter learning progress by discipline"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  active
                    ? "border-brand-cyan bg-brand-cyan font-semibold text-brand-black"
                    : "border-white/[0.12] bg-brand-black/65 text-[#c8d7e3] hover:border-brand-cyan/45 hover:text-brand-white"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      )}

      {/* Single-Column Stacked List of Learning Milestones */}
      <ol className="mt-4 space-y-3">
        {!isOpen && spotlight && (
          <li>
            <LearningProgressRow
              item={spotlight}
              spotlight
              onRequestAccess={onRequestAccess}
            />
          </li>
        )}

        {visibleItems.map((item) => (
          <li key={item.id}>
            <LearningProgressRow
              item={item}
              spotlight={isOpen && item.id === spotlight?.id}
              onRequestAccess={onRequestAccess}
            />
          </li>
        ))}
      </ol>

      {/* Active / Currently Learning Shelf */}
      {inProgress.length > 0 && (
        <div className="mt-4 rounded-xl border border-dashed border-brand-cyan/35 bg-brand-black/70 p-3.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-brand-cyan">
            <Clock className="h-3 w-3" aria-hidden="true" />
            <span>Currently Learning</span>
          </div>
          <div className="mt-2 space-y-2">
            {inProgress.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <span className="font-semibold text-brand-white">
                    {item.title}
                  </span>
                  <span className="text-[#c8d7e3]"> · {item.issuer}</span>
                </div>
                <span className="rounded border border-brand-cyan/35 bg-brand-cyan/15 px-2 py-0.5 font-mono text-[10px] text-brand-cyan">
                  In Progress · {item.date}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Privacy & Verification Footer */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] pt-3 font-mono text-[10px] text-[#8ea4b8]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-brand-cyan" aria-hidden="true" />
          <span>Redacted previews · Full certificates locked</span>
        </span>
        <span className="inline-flex items-center gap-1">
          <Lock className="h-3 w-3 text-brand-cyan" aria-hidden="true" />
          <span>Expiring 24h view links issued after owner approval</span>
        </span>
      </div>
    </div>
  );
}
