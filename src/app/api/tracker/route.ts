import { NextRequest, NextResponse } from "next/server";
import { verifyOwnerKey } from "@/lib/accessCrypto";
import { getAllPublishedNotes } from "@/lib/notes";
import { isAdminRateLimited, recordAdminAuthFailure } from "@/lib/requestStore";
import {
  ApplicationStatus,
  SkillStatus,
  SkillTrack,
  createId,
  getWeekStartIso,
  readTrackerData,
  writeTrackerData,
} from "@/lib/trackerStore";

const NO_STORE_HEADERS = {
  "Cache-Control": "private, no-store, max-age=0",
  "X-Robots-Tag": "noindex, nofollow, noarchive",
};

function sanitize(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val.trim().replace(/\s+/g, " ").slice(0, maxLen);
}

function withLiveStats(data: Awaited<ReturnType<typeof readTrackerData>>) {
  const weekStart = getWeekStartIso();
  const notes = getAllPublishedNotes();
  const notesThisWeek = notes.filter((n) => n.date >= weekStart).length;
  const applicationsThisWeek = data.applications.filter(
    (app) => app.status !== "saved" && app.createdAt.slice(0, 10) >= weekStart
  ).length;

  return {
    ...data,
    liveStats: {
      weekStart,
      notesThisWeek,
      totalNotes: notes.length,
      applicationsThisWeek,
    },
  };
}

export async function GET(req: NextRequest) {
  const ip =
    (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "local";
  if (isAdminRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many failed attempts. Try again later." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  if (!verifyOwnerKey(req.headers.get("x-owner-key"))) {
    recordAdminAuthFailure(ip);
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  const data = await readTrackerData();
  return NextResponse.json(withLiveStats(data), {
    status: 200,
    headers: NO_STORE_HEADERS,
  });
}

export async function POST(req: NextRequest) {
  const ip =
    (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "local";
  if (isAdminRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many failed attempts. Try again later." },
      { status: 429, headers: NO_STORE_HEADERS }
    );
  }

  if (!verifyOwnerKey(req.headers.get("x-owner-key"))) {
    recordAdminAuthFailure(ip);
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401, headers: NO_STORE_HEADERS }
    );
  }

  try {
    const body = (await req.json()) as Record<string, unknown>;
    const action = sanitize(body.action, 40);
    const data = await readTrackerData();
    const nowIso = new Date().toISOString();

    if (action === "increment_linkedin") {
      const delta = Number(body.delta) === -1 ? -1 : 1;
      data.weekly.linkedinPostsCount = Math.max(
        0,
        data.weekly.linkedinPostsCount + delta
      );
    } else if (action === "update_targets") {
      const notesTarget = Math.min(14, Math.max(1, Number(body.notesTarget) || 3));
      const linkedinTarget = Math.min(
        14,
        Math.max(1, Number(body.linkedinTarget) || 2)
      );
      const applicationsTarget = Math.min(
        50,
        Math.max(1, Number(body.applicationsTarget) || 5)
      );
      data.weekly.notesTarget = notesTarget;
      data.weekly.linkedinTarget = linkedinTarget;
      data.weekly.applicationsTarget = applicationsTarget;
    } else if (action === "add_skill") {
      const topic = sanitize(body.topic, 160);
      const track = sanitize(body.track, 20) as SkillTrack;
      if (!topic) {
        return NextResponse.json(
          { error: "Skill topic is required." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
      const validTracks: SkillTrack[] = ["SWE", "NetOps", "Security", "Cloud"];
      data.skills.unshift({
        id: createId(),
        topic,
        track: validTracks.includes(track) ? track : "SWE",
        status: "queued",
        updatedAt: nowIso,
      });
    } else if (action === "update_skill_status") {
      const id = sanitize(body.id, 60);
      const status = sanitize(body.status, 20) as SkillStatus;
      const valid: SkillStatus[] = ["queued", "in_progress", "published"];
      if (valid.includes(status)) {
        data.skills = data.skills.map((s) =>
          s.id === id ? { ...s, status, updatedAt: nowIso } : s
        );
      }
    } else if (action === "delete_skill") {
      const id = sanitize(body.id, 60);
      data.skills = data.skills.filter((s) => s.id !== id);
    } else if (action === "add_application") {
      const company = sanitize(body.company, 120);
      const role = sanitize(body.role, 140);
      const cvTrack = body.cvTrack === "cv-ict" ? "cv-ict" : "cv-swe";
      const status = sanitize(body.status, 20) as ApplicationStatus;
      const followUpDate = sanitize(body.followUpDate, 20) || undefined;
      const notes = sanitize(body.notes, 300) || undefined;
      const validStatuses: ApplicationStatus[] = [
        "saved",
        "applied",
        "screening",
        "interview",
        "offer",
        "archived",
      ];

      if (!company || !role) {
        return NextResponse.json(
          { error: "Company and role are required." },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }

      data.applications.unshift({
        id: createId(),
        company,
        role,
        cvTrack,
        status: validStatuses.includes(status) ? status : "applied",
        followUpDate,
        notes,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    } else if (action === "update_application_status") {
      const id = sanitize(body.id, 60);
      const status = sanitize(body.status, 20) as ApplicationStatus;
      const validStatuses: ApplicationStatus[] = [
        "saved",
        "applied",
        "screening",
        "interview",
        "offer",
        "archived",
      ];
      if (validStatuses.includes(status)) {
        data.applications = data.applications.map((a) =>
          a.id === id ? { ...a, status, updatedAt: nowIso } : a
        );
      }
    } else if (action === "delete_application") {
      const id = sanitize(body.id, 60);
      data.applications = data.applications.filter((a) => a.id !== id);
    } else {
      return NextResponse.json(
        { error: "Unknown tracker action." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    await writeTrackerData(data);
    return NextResponse.json(withLiveStats(data), {
      status: 200,
      headers: NO_STORE_HEADERS,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update growth tracker." },
      { status: 500, headers: NO_STORE_HEADERS }
    );
  }
}
