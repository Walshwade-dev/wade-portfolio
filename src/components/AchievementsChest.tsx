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
  const hasPreview = Boolean(item.badgeImage && gatedResource);

  return (
    <article
      className={`flex flex-col items-center gap-5 rounded-2xl border p-5 transition-colors sm:p-6 md:flex-row md:items-center md:gap-7 ${
        spotlight
          ? "border-brand-cyan/45 bg-brand-black/80 hover:border-brand-cyan/75"
          : "border-white/[0.1] bg-brand-black/65 hover:border-brand-cyan/45"
      }`}
    >
      {/* Left: Elevated protected badge / certificate miniature preview */}
      {hasPreview && item.badgeImage && gatedResource && (
        <div className="shrink-0">
          <button
            type="button"
            onClick={() => onRequestAccess(gatedResource)}
            onContextMenu={(e) => e.preventDefault()}
            aria-label={`Request owner authorization to view full ${item.title} certificate`}
            title="Authorization required to inspect full certificate"
            className="group/thumb relative block h-[112px] w-[156px] overflow-hidden rounded-xl border border-white/[0.16] bg-brand-slate p-0 shadow-xl shadow-brand-black/80 select-none transition-all hover:border-brand-cyan hover:shadow-[0_0_24px_-6px_rgba(0,180,240,0.75)]"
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
                  className="pointer-events-none select-none relative z-10 h-full w-full object-contain p-1.5 drop-shadow-[0_2px_6px_rgba(5,8,11,0.55)] transition-transform duration-200 group-hover/thumb:scale-[1.05]"
                />
              </>
            ) : (
              /* Landscape certificates fit edge-to-edge uniformly inside the framed cover */
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={item.badgeImage}
                alt={`${item.title} protected miniature preview`}
                draggable={false}
                loading="lazy"
                className="pointer-events-none select-none h-full w-full object-fill transition-transform duration-200 group-hover/thumb:scale-[1.04]"
              />
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-2 bottom-2 z-20 flex h-6 w-6 items-center justify-center rounded-md border border-white/25 bg-brand-black/90 text-brand-cyan transition-colors group-hover/thumb:border-brand-cyan group-hover/thumb:bg-brand-cyan group-hover/thumb:text-brand-black"
            >
              <Lock className="h-3 w-3" />
            </span>
          </button>
        </div>
      )}

      {/* Right: Clean stacked editorial typography & metadata */}
      <div
        className={`flex min-w-0 flex-1 flex-col ${
          hasPreview
            ? "items-center text-center md:items-start md:text-left"
            : "items-start text-left"
        }`}
      >
        <h4 className="text-base font-semibold leading-snug tracking-tight text-brand-white sm:text-lg">
          {item.title}
        </h4>

        <p className="mt-0.5 text-sm font-medium text-brand-cyan">
          {item.issuer}
        </p>

        <div
          className={`mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] font-medium text-[#8ea4b8] ${
            hasPreview ? "justify-center md:justify-start" : "justify-start"
          }`}
        >
          <span
            className={`inline-flex items-center gap-1 ${
              spotlight ? "text-brand-cyan" : "text-[#c8d7e3]"
            }`}
          >
            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            <span>{spotlight ? "Latest Completed" : item.badgeType}</span>
          </span>
          <span aria-hidden="true">·</span>
          <span>{item.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {item.date}
            {item.validUntil ? ` · exp ${item.validUntil}` : ""}
          </span>
        </div>

        <p className="mt-2.5 text-xs leading-relaxed text-[#c8d7e3] [text-wrap:pretty]">
          {item.summary}
        </p>

        <div
          className={`mt-3.5 flex w-full flex-wrap items-center gap-2 ${
            hasPreview
              ? "justify-center md:justify-between"
              : "justify-between"
          }`}
        >
          <div
            className={`flex flex-wrap gap-1.5 ${
              hasPreview ? "justify-center md:justify-start" : "justify-start"
            }`}
          >
            {item.skills.map((skill) => (
              <span
                key={skill}
                className="rounded border border-brand-cyan/25 bg-brand-slate/80 px-2 py-0.5 font-mono text-[10px] text-brand-white"
              >
                {skill}
              </span>
            ))}
          </div>

          {gatedResource && (
            <button
              type="button"
              onClick={() => onRequestAccess(gatedResource)}
              className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-brand-cyan transition-colors hover:text-brand-white"
            >
              <Lock className="h-3 w-3" aria-hidden="true" />
              <span>Request Full View</span>
            </button>
          )}
        </div>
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
    <div className="mt-6 rounded-2xl border border-white/[0.12] bg-brand-slate/75 p-5 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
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
