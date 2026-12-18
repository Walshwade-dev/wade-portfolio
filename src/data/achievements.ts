import rawAchievements from "./achievements.json";

export type AchievementCategory =
  | "Cybersecurity"
  | "Cloud & Infra"
  | "Software & Data"
  | "Accreditation";

export type AchievementStatus = "completed" | "in_progress";

export interface AchievementItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  validUntil?: string;
  category: AchievementCategory;
  status: AchievementStatus;
  badgeType: string;
  highlight?: boolean;
  summary: string;
  verificationUrl?: string;
  badgeImage?: string;
  badgeOrientation?: "landscape" | "square" | "portrait";
  skills: string[];
}

export const ACHIEVEMENTS: AchievementItem[] =
  rawAchievements as AchievementItem[];
