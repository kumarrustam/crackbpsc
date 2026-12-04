
export interface ExamTestItem {
  id: string;
  title: string;
  subtitle: string;
  sectionTag: "Practice Test" | "PYQs" | "Current Affairs";
  isFree: boolean;
  questionCount: number;
  durationMins: number;
}

export interface AdminPassBannerConfig {
  text: string;
  subText: string;
  badgeText: string;
  buttonText: string;
  imageUrl: string;
  size: "SLIM" | "MODERATE" | "LARGE";
  theme: "AMBER" | "INDIGO" | "EMERALD" | "CRIMSON";
  position: "TOP" | "BOTTOM" | "BOTH" | "NONE";
  showCloseButton: boolean;
  autoHideSeconds: number;
  reappearMode: "ON_RELOAD" | "TIMED_MINS" | "PERMANENT";
  reappearMinutes: number;
  globalFreeCount: number;
}

const ADMIN_PASS_BANNER_KEY = "crackbpsc_admin_pass_banner_v2";
const USER_BANNER_DISMISS_KEY = "crackbpsc_user_banner_dismissed_v2";

export const DEFAULT_PASS_BANNER_CONFIG: AdminPassBannerConfig = {
  text: "CrackBPSC Pass लें — सभी PRO टेस्ट सीरीज़ और PYQs अनलॉक करें!",
  subText: "50,000+ Mock Tests, PYQs, Live Rank और सभी परीक्षाओं का अनलिमिटेड एक्सेस",
  badgeText: "PASS",
  buttonText: "Buy →",
  imageUrl: "",
  size: "SLIM",
  theme: "AMBER",
  position: "BOTH",
  showCloseButton: true,
  autoHideSeconds: 0,
  reappearMode: "ON_RELOAD",
  reappearMinutes: 60,
  globalFreeCount: 2,
};

export function getAdminPassBannerConfig(): AdminPassBannerConfig {
  if (typeof window === "undefined") return { ...DEFAULT_PASS_BANNER_CONFIG };
  try {
    const raw = localStorage.getItem(ADMIN_PASS_BANNER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_PASS_BANNER_CONFIG, ...parsed };
    }
  } catch {}
  return { ...DEFAULT_PASS_BANNER_CONFIG };
}

export function saveAdminPassBannerConfig(cfg: AdminPassBannerConfig): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ADMIN_PASS_BANNER_KEY, JSON.stringify(cfg));
    localStorage.removeItem(USER_BANNER_DISMISS_KEY);
    window.dispatchEvent(new Event("crackbpsc_banner_updated"));
  } catch {}
}

export function isBannerDismissedByUser(cfg: AdminPassBannerConfig): boolean {
  if (typeof window === "undefined") return false;
  if (cfg.reappearMode === "ON_RELOAD") return false;
  try {
    const raw = localStorage.getItem(USER_BANNER_DISMISS_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (cfg.reappearMode === "PERMANENT") return Boolean(data.permanent);
    if (cfg.reappearMode === "TIMED_MINS" && data.until) {
      return Date.now() < Number(data.until);
    }
  } catch {}
  return false;
}

export function dismissBannerForUser(cfg: AdminPassBannerConfig): void {
  if (typeof window === "undefined") return;
  if (cfg.reappearMode === "ON_RELOAD") return;
  try {
    if (cfg.reappearMode === "PERMANENT") {
      localStorage.setItem(USER_BANNER_DISMISS_KEY, JSON.stringify({ permanent: true }));
    } else if (cfg.reappearMode === "TIMED_MINS") {
      const mins = Math.max(1, Number(cfg.reappearMinutes) || 60);
      localStorage.setItem(USER_BANNER_DISMISS_KEY, JSON.stringify({ until: Date.now() + mins * 60 * 1000 }));
    }
  } catch {}
}

export function isUserPassValid(studentProfile: any): boolean {
  if (!studentProfile) return false;
  if (studentProfile.isPro || studentProfile.hasPass || studentProfile.passActive) {
    if (!studentProfile.passExpiry) return true;
    const exp = new Date(studentProfile.passExpiry).getTime();
    return !Number.isNaN(exp) ? exp > Date.now() : true;
  }
  return false;
}

export function getExamTestSets(examName: string, questions: any[]): ExamTestItem[] {
  const safeExam = examName || "72वीं BPSC CCE";
  const cfg = getAdminPassBannerConfig();
  const freeLimit = typeof cfg.globalFreeCount === "number" ? cfg.globalFreeCount : 2;

  const matched = Array.isArray(questions)
    ? questions.filter((q) => {
        const sub = String(q?.subExam || q?.exam || "").toLowerCase();
        return (sub && safeExam.toLowerCase().includes(sub)) || sub.includes(safeExam.toLowerCase());
      })
    : [];

  const liveCount = matched.length;
  const liveTag = liveCount > 0 ? `Live Admin Bank (${liveCount} Qs)` : "150 Qs • 120 Mins • Bilingual";

  const rawSets: Omit<ExamTestItem, "isFree">[] = [
    {
      id: `${safeExam}_mock_1`,
      title: `${safeExam} — Full Length Mock Test #1`,
      subtitle: liveTag,
      sectionTag: "Practice Test",
      questionCount: liveCount > 0 ? liveCount : 150,
      durationMins: 120,
    },
    {
      id: `${safeExam}_pyq_1`,
      title: `${safeExam} — Official Previous Year Paper (Solved)`,
      subtitle: "100 Qs • 90 Mins • Detailed Explanation",
      sectionTag: "PYQs",
      questionCount: 100,
      durationMins: 90,
    },
    {
      id: `${safeExam}_mock_2`,
      title: `${safeExam} — All-India Ranker Mock Test #2`,
      subtitle: "150 Qs • 120 Mins • Negative Marking",
      sectionTag: "Practice Test",
      questionCount: 150,
      durationMins: 120,
    },
    {
      id: `${safeExam}_mock_3`,
      title: `${safeExam} — Special Topic & Bihar GK Booster`,
      subtitle: "100 Qs • 60 Mins • High-Yield Questions",
      sectionTag: "Practice Test",
      questionCount: 100,
      durationMins: 60,
    },
    {
      id: `${safeExam}_ca_1`,
      title: `${safeExam} — Monthly Current Affairs Marathon`,
      subtitle: "75 Qs • 45 Mins • National + Bihar CA",
      sectionTag: "Current Affairs",
      questionCount: 75,
      durationMins: 45,
    },
  ];

  return rawSets.map((item, idx) => ({
    ...item,
    isFree: idx < freeLimit,
  }));
}
