import { mkdir, readFile, writeFile } from "fs/promises";
import { randomUUID } from "crypto";
import path from "path";

export type SkillTrack = "SWE" | "NetOps" | "Security" | "Cloud";
export type SkillStatus = "queued" | "in_progress" | "published";

export interface SkillItem {
  id: string;
  topic: string;
  track: SkillTrack;
  status: SkillStatus;
  noteSlug?: string;
  updatedAt: string;
}

export type ApplicationStatus =
  | "saved"
  | "applied"
  | "screening"
  | "interview"
  | "offer"
  | "archived";

export interface JobApplication {
  id: string;
  company: string;
  role: string;
  cvTrack: "cv-swe" | "cv-ict";
  status: ApplicationStatus;
  followUpDate?: string;
  url?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyTargets {
  weekKey: string;
  notesTarget: number;
  linkedinTarget: number;
  applicationsTarget: number;
  linkedinPostsCount: number;
}

export interface GrowthTrackerData {
  weekly: WeeklyTargets;
  skills: SkillItem[];
  applications: JobApplication[];
}

const DATA_DIR = path.join(process.cwd(), ".data");
const TRACKER_PATH = path.join(DATA_DIR, "growth-tracker.json");

export function getCurrentWeekKey(now = new Date()): string {
  const d = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

export function getWeekStartIso(now = new Date()): string {
  const d = new Date(now);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString().slice(0, 10);
}

function defaultTracker(): GrowthTrackerData {
  return {
    weekly: {
      weekKey: getCurrentWeekKey(),
      notesTarget: 3,
      linkedinTarget: 2,
      applicationsTarget: 5,
      linkedinPostsCount: 0,
    },
    skills: [
      {
        id: randomUUID(),
        topic: "Introduction to Cybersecurity (Cisco Networking Academy)",
        track: "Security",
        status: "in_progress",
        updatedAt: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        topic: "Distributed Idempotency & Transactional Outbox Patterns",
        track: "SWE",
        status: "in_progress",
        updatedAt: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        topic: "PostgreSQL EXPLAIN (ANALYZE, BUFFERS) & Partial Indexes",
        track: "SWE",
        status: "queued",
        updatedAt: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        topic: "PortSwigger AppSec Labs (SQLi, IDOR, Auth/JWT)",
        track: "Security",
        status: "queued",
        updatedAt: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        topic: "Container Hardening, Least-Privilege Linux & Zero-Trust Network Policies",
        track: "NetOps",
        status: "queued",
        updatedAt: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        topic: "Cloud Infrastructure-as-Code & Observability Pipelines",
        track: "Cloud",
        status: "queued",
        updatedAt: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        topic: "Introduction to Critical Infrastructure Protection (OPSWAT ICIP)",
        track: "Security",
        status: "published",
        updatedAt: new Date().toISOString(),
      },
      {
        id: randomUUID(),
        topic: "High-DPI Canvas 2D Procedural Topographic Paper Relief",
        track: "SWE",
        status: "published",
        noteSlug: "procedural-topographic-paper-relief-canvas-2d",
        updatedAt: new Date().toISOString(),
      },
    ],
    applications: [],
  };
}

export async function readTrackerData(): Promise<GrowthTrackerData> {
  const currentWeek = getCurrentWeekKey();
  try {
    const raw = await readFile(TRACKER_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<GrowthTrackerData>;
    const weekly = parsed.weekly ?? defaultTracker().weekly;
    if (weekly.weekKey !== currentWeek) {
      weekly.weekKey = currentWeek;
      weekly.linkedinPostsCount = 0;
    }
    return {
      weekly,
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
      applications: Array.isArray(parsed.applications) ? parsed.applications : [],
    };
  } catch {
    return defaultTracker();
  }
}

export async function writeTrackerData(data: GrowthTrackerData): Promise<void> {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(TRACKER_PATH, JSON.stringify(data, null, 2), "utf8");
}

export function createId(): string {
  return randomUUID();
}
