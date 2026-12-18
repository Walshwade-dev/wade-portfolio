"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Briefcase,
  BookOpen,
  Minus,
  Plus,
  Share2,
  Trash2,
} from "lucide-react";
import type {
  ApplicationStatus,
  GrowthTrackerData,
  SkillStatus,
  SkillTrack,
} from "@/lib/trackerStore";

interface TrackerPayload extends GrowthTrackerData {
  liveStats: {
    weekStart: string;
    notesThisWeek: number;
    totalNotes: number;
    applicationsThisWeek: number;
  };
}

const APP_STATUSES: ApplicationStatus[] = [
  "saved",
  "applied",
  "screening",
  "interview",
  "offer",
  "archived",
];

const SKILL_STATUSES: SkillStatus[] = ["queued", "in_progress", "published"];

export function GrowthTrackerPanel({ ownerKey }: { ownerKey: string }) {
  const [data, setData] = useState<TrackerPayload | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add application form
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [cvTrack, setCvTrack] = useState<"cv-swe" | "cv-ict">("cv-swe");
  const [appStatus, setAppStatus] = useState<ApplicationStatus>("applied");
  const [followUpDate, setFollowUpDate] = useState("");

  // Add skill form
  const [skillTopic, setSkillTopic] = useState("");
  const [skillTrack, setSkillTrack] = useState<SkillTrack>("SWE");

  const mutate = useCallback(
    async (payload: Record<string, unknown>) => {
      setBusy(true);
      setError(null);
      try {
        const res = await fetch("/api/tracker", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-owner-key": ownerKey,
          },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (!res.ok) {
          setError(json.error ?? "Failed to update tracker.");
          return;
        }
        setData(json as TrackerPayload);
      } catch {
        setError("Network error while saving tracker update.");
      } finally {
        setBusy(false);
      }
    },
    [ownerKey]
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/tracker", {
          headers: { "x-owner-key": ownerKey },
        });
        if (!res.ok || cancelled) return;
        const json = (await res.json()) as TrackerPayload;
        if (!cancelled) setData(json);
      } catch {
        if (!cancelled) setError("Could not load tracker data.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [ownerKey]);

  const handleAddApplication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim() || !role.trim()) return;
    await mutate({
      action: "add_application",
      company,
      role,
      cvTrack,
      status: appStatus,
      followUpDate,
    });
    setCompany("");
    setRole("");
    setFollowUpDate("");
  };

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!skillTopic.trim()) return;
    await mutate({
      action: "add_skill",
      topic: skillTopic,
      track: skillTrack,
    });
    setSkillTopic("");
  };

  if (!data) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-8 text-center font-mono text-xs text-zinc-400">
        {error ?? "Loading Growth & Job Tracker..."}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-300">
          {error}
        </p>
      )}

      {/* Weekly Consistency Scorecard */}
      <section className="space-y-3">
        <div className="flex items-center justify-between font-mono text-xs">
          <span className="uppercase tracking-[0.12em] text-zinc-400">
            Weekly Targets · {data.weekly.weekKey}
          </span>
          <span className="text-[11px] text-zinc-500">
            Total notes live: {data.liveStats.totalNotes}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {/* Notes This Week */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Learning Notes</span>
              </span>
              <span>Auto-counted</span>
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-zinc-100">
              {data.liveStats.notesThisWeek}{" "}
              <span className="text-sm font-normal text-zinc-500">
                / {data.weekly.notesTarget}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-zinc-500">
              Run <code className="text-zinc-300">wade-learn sync</code> to publish
            </p>
          </div>

          {/* LinkedIn Posts */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Share2 className="h-3.5 w-3.5 text-sky-400" aria-hidden="true" />
                <span>LinkedIn Posts</span>
              </span>
              <div className="inline-flex items-center gap-1">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void mutate({ action: "increment_linkedin", delta: -1 })}
                  aria-label="Decrement LinkedIn posts"
                  className="rounded border border-white/[0.1] bg-[#0c0c0f] p-1 text-zinc-400 hover:text-white"
                >
                  <Minus className="h-3 w-3" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void mutate({ action: "increment_linkedin", delta: 1 })}
                  aria-label="Increment LinkedIn posts"
                  className="rounded border border-white/[0.1] bg-[#0c0c0f] p-1 text-zinc-300 hover:text-white"
                >
                  <Plus className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-zinc-100">
              {data.weekly.linkedinPostsCount}{" "}
              <span className="text-sm font-normal text-zinc-500">
                / {data.weekly.linkedinTarget}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-zinc-500">
              Spin drafts from notes with <code className="text-zinc-300">wade-learn linkedin</code>
            </p>
          </div>

          {/* Job Applications */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#111114] p-4">
            <div className="flex items-center justify-between font-mono text-[11px] text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Applications</span>
              </span>
              <span>This week</span>
            </div>
            <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-zinc-100">
              {data.liveStats.applicationsThisWeek}{" "}
              <span className="text-sm font-normal text-zinc-500">
                / {data.weekly.applicationsTarget}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-zinc-500">
              {data.applications.length} total tracked in pipeline
            </p>
          </div>
        </div>
      </section>

      {/* Job Application Pipeline */}
      <section className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-zinc-200">
          Job Application Pipeline
        </h2>

        <form
          onSubmit={handleAddApplication}
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
        >
          <input
            type="text"
            required
            placeholder="Company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 sm:col-span-3"
          />
          <input
            type="text"
            required
            placeholder="Role (e.g. Backend Engineer)"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 sm:col-span-3"
          />
          <select
            value={cvTrack}
            onChange={(e) => setCvTrack(e.target.value as "cv-swe" | "cv-ict")}
            aria-label="CV track used"
            className="rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-2.5 py-2 font-mono text-xs text-zinc-200 sm:col-span-2"
          >
            <option value="cv-swe">CV: SWE</option>
            <option value="cv-ict">CV: ICT/NetOps</option>
          </select>
          <select
            value={appStatus}
            onChange={(e) => setAppStatus(e.target.value as ApplicationStatus)}
            aria-label="Initial status"
            className="rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-2.5 py-2 font-mono text-xs text-zinc-200 sm:col-span-2"
          >
            {APP_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-9 items-center justify-center rounded-xl bg-zinc-100 px-3 py-2 font-mono text-xs font-semibold text-zinc-950 hover:bg-white sm:col-span-2"
          >
            + Add
          </button>
          <input
            type="date"
            aria-label="Follow-up date (optional)"
            value={followUpDate}
            onChange={(e) => setFollowUpDate(e.target.value)}
            className="rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-3 py-1.5 font-mono text-[11px] text-zinc-300 sm:col-span-4"
          />
        </form>

        {data.applications.length === 0 ? (
          <p className="rounded-xl border border-white/[0.06] bg-[#0c0c0f] p-4 font-mono text-xs text-zinc-500">
            No applications logged yet. Add one above or run{" "}
            <code className="text-zinc-300">
              wade-learn apply &quot;Company&quot; &quot;Role&quot; --cv swe
            </code>
            .
          </p>
        ) : (
          <div className="space-y-2.5">
            {data.applications.map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0c0c0f] px-3.5 py-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-zinc-100">
                    {app.company}{" "}
                    <span className="font-normal text-zinc-400">— {app.role}</span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-zinc-500">
                    {app.cvTrack === "cv-ict" ? "ICT/NetOps CV" : "SWE CV"} ·{" "}
                    {app.createdAt.slice(0, 10)}
                    {app.followUpDate ? ` · Follow-up: ${app.followUpDate}` : ""}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={app.status}
                    disabled={busy}
                    aria-label={`Status for ${app.company}`}
                    onChange={(e) =>
                      void mutate({
                        action: "update_application_status",
                        id: app.id,
                        status: e.target.value,
                      })
                    }
                    className="rounded-lg border border-white/[0.1] bg-[#111114] px-2.5 py-1.5 font-mono text-[11px] uppercase text-zinc-200"
                  >
                    {APP_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={busy}
                    onClick={() =>
                      void mutate({ action: "delete_application", id: app.id })
                    }
                    aria-label={`Delete ${app.company} application`}
                    className="rounded-lg border border-white/[0.08] bg-[#111114] p-1.5 text-zinc-400 hover:border-red-500/30 hover:text-red-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Upskilling Queue */}
      <section className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#111114] p-5">
        <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-zinc-200">
          Upskilling Queue (Turn Each Into a Note + LinkedIn Post)
        </h2>

        <form
          onSubmit={handleAddSkill}
          className="grid grid-cols-1 gap-2.5 sm:grid-cols-12"
        >
          <input
            type="text"
            required
            placeholder="Next skill or engineering topic to master..."
            value={skillTopic}
            onChange={(e) => setSkillTopic(e.target.value)}
            className="rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 sm:col-span-8"
          />
          <select
            value={skillTrack}
            onChange={(e) => setSkillTrack(e.target.value as SkillTrack)}
            aria-label="Skill track"
            className="rounded-xl border border-white/[0.1] bg-[#0c0c0f] px-2.5 py-2 font-mono text-xs text-zinc-200 sm:col-span-2"
          >
            <option value="SWE">SWE</option>
            <option value="NetOps">NetOps</option>
            <option value="Security">Security</option>
            <option value="Cloud">Cloud</option>
          </select>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-9 items-center justify-center rounded-xl bg-zinc-100 px-3 py-2 font-mono text-xs font-semibold text-zinc-950 hover:bg-white sm:col-span-2"
          >
            + Queue
          </button>
        </form>

        <div className="space-y-2">
          {data.skills.map((skill) => (
            <div
              key={skill.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.06] bg-[#0c0c0f] px-3.5 py-2.5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="rounded border border-white/[0.1] bg-[#16161b] px-2 py-0.5 font-mono text-[10px] text-zinc-300">
                  {skill.track}
                </span>
                <span className="text-xs font-medium text-zinc-200">
                  {skill.topic}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={skill.status}
                  disabled={busy}
                  aria-label={`Status for ${skill.topic}`}
                  onChange={(e) =>
                    void mutate({
                      action: "update_skill_status",
                      id: skill.id,
                      status: e.target.value,
                    })
                  }
                  className="rounded-lg border border-white/[0.1] bg-[#111114] px-2.5 py-1 font-mono text-[11px] uppercase text-zinc-200"
                >
                  {SKILL_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s.replace("_", " ")}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void mutate({ action: "delete_skill", id: skill.id })}
                  aria-label={`Delete skill ${skill.topic}`}
                  className="rounded-lg border border-white/[0.08] bg-[#111114] p-1.5 text-zinc-400 hover:border-red-500/30 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
