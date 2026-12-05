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

const ADMIN_CUSTOM_TESTS_KEY = "crackbpsc_admin_custom_tests_v1";
const DEFAULT_15_MOCK_NAMES: string[] = [
  "All-India Mega Full Length Mock Test 01",
  "Commission Pattern Full Length Mock Test 02",
  "Bihar Special & History Ranker Mock Test 03",
  "General Science & Polity Ranker Mock Test 04",
  "Geography, Economy & Budget Mock Test 05",
  "National & Bihar Current Affairs Mock Test 06",
  "NCERT & Standard Books Full Mock Test 07",
  "Statement & Analytical Level Mock Test 08",
  "Previous Year Trend Full Length Mock Test 09",
  "High-Yield Static GK & Core Mock Test 10",
  "Speed & Accuracy Booster Mock Test 11",
  "Super-150 Most Expected Full Mock Test 12",
  "Final Revision Grand Full Mock Test 13",
  "Pre-Exam Final Touch Full Mock Test 14",
  "All-India Final Selection Grand Mock Test 15",
];
export function getExamTestSets(examName: string, questions: any[]): ExamTestItem[] {
  const safeExam = examName || "72वीं BPSC CCE";
  const cfg = getAdminPassBannerConfig();
  const freeLimit = typeof cfg.globalFreeCount === "number" ? cfg.globalFreeCount : 2;
  if (typeof window !== "undefined") {
    try {
      const customRaw = localStorage.getItem(ADMIN_CUSTOM_TESTS_KEY);
      if (customRaw) {
        const customMap = JSON.parse(customRaw);
        if (Array.isArray(customMap?.[safeExam]) && customMap[safeExam].length > 0) {
          return customMap[safeExam];
        }
      }
    } catch {}
  }
  const matched = Array.isArray(questions)
    ? questions.filter((q) => {
        const sub = String(q?.subExam || q?.exam || "").toLowerCase();
        return (sub && safeExam.toLowerCase().includes(sub)) || sub.includes(safeExam.toLowerCase());
      })
    : [];
  const liveCount = matched.length;
  return DEFAULT_15_MOCK_NAMES.map((mockLabel, idx) => {
    const num = idx + 1;
    const baseSubtitle = "150 Qs • 120 Mins • Bilingual • Negative Marking";
    const subtitle =
      num === 1 && liveCount > 0
        ? `Live Admin Bank (${liveCount} Qs) • Bilingual`
        : baseSubtitle;
    return {
      id: `${safeExam}_full_mock_${num}`,
      title: `${safeExam} — ${mockLabel}`,
      subtitle,
      sectionTag: "Practice Test",
      isFree: idx < freeLimit,
      questionCount: num === 1 && liveCount > 0 ? liveCount : 150,
      durationMins: 120,
    };
  });
}
export function saveCustomExamTestSets(examName: string, sets: ExamTestItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(ADMIN_CUSTOM_TESTS_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[examName] = sets;
    localStorage.setItem(ADMIN_CUSTOM_TESTS_KEY, JSON.stringify(map));
    window.dispatchEvent(new Event("crackbpsc_tests_updated"));
  } catch {}
}

