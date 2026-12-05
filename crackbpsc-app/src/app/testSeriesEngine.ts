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
const ADMIN_DISABLED_EXAMS_KEY = "crackbpsc_admin_disabled_exams_v1";

export type TestLang = "HI" | "EN";

export function isHindiLang(lang?: string): boolean {
  const l = (lang || "").toUpperCase();
  return l !== "EN" && l !== "ENGLISH";
}

export function getDisabledExamsList(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ADMIN_DISABLED_EXAMS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function isExamTestSeriesEnabled(examName: string): boolean {
  if (!examName) return true;
  if (examName.includes("71वीं BPSC")) return false;
  return !getDisabledExamsList().includes(examName);
}

export function toggleExamTestSeriesEnabled(examName: string): boolean {
  if (typeof window === "undefined") return true;
  try {
    const list = getDisabledExamsList();
    const exists = list.includes(examName);
    const updated = exists ? list.filter((x) => x !== examName) : [...list, examName];
    localStorage.setItem(ADMIN_DISABLED_EXAMS_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event("crackbpsc_tests_updated"));
    return exists;
  } catch {
    return true;
  }
}

export interface ExamPatternSpec {
  questionCount: number;
  durationMins: number;
  negativeLabel: string;
  positiveMark: number;
  negativeMark: number;
  optionPattern: string;
  hasMandatoryFifthUnattemptedOption?: boolean;
  blankPenalty?: number;
}

export interface SyllabusSubjectGroup {
  id: string;
  name: string;
  tests: ExamTestItem[];
}

export function getExamPatternSpec(examName: string, lang: string = "HI"): ExamPatternSpec {
  const e = (examName || "").toLowerCase();
  const hi = isHindiLang(lang);

  // 1. BIHAR TEACHER (BPSC TRE 4.0 PRT/6-8/TGT/PGT, Head Teacher) — -1/3 Negative, 5 Options (Option E अन-उत्तरित अनिवार्य)
  if (e.includes("tre") || e.includes("head teacher")) {
    return {
      questionCount: 150,
      durationMins: 150,
      negativeLabel: hi ? "-1/3 नेगेटिव (विकल्प E अनिवार्य)" : "-1/3 Negative (Option E Mandatory)",
      positiveMark: 1,
      negativeMark: 1 / 3,
      optionPattern: hi ? "5 विकल्प (A/B/C/D + E अनुत्तरित)" : "5 Options (A/B/C/D + E Unattempted)",
      hasMandatoryFifthUnattemptedOption: true,
      blankPenalty: 1 / 3,
    };
  }

  // 2. BPSC (72वीं CCE, Assistant, CDPO, Auditor, Judicial)
  if (e.includes("bpsc")) {
    return {
      questionCount: 150,
      durationMins: 120,
      negativeLabel: hi ? "-1/3 नेगेटिव" : "-1/3 Negative",
      positiveMark: 1,
      negativeMark: 1 / 3,
      optionPattern: hi ? "4 विकल्प (A/B/C/D)" : "4 Options (A/B/C/D)",
    };
  }

  // 3. TET (CTET, Bihar STET, BTET, UPTET, JTET, REET, HTET, Super TET)
  if (e.includes("tet") || e.includes("ctet") || e.includes("stet") || e.includes("reet")) {
    return {
      questionCount: 150,
      durationMins: 150,
      negativeLabel: hi ? "कोई नेगेटिव नहीं" : "No Negative",
      positiveMark: 1,
      negativeMark: 0,
      optionPattern: hi ? "4 विकल्प (A/B/C/D)" : "4 Options (A/B/C/D)",
    };
  }

  // 4. BIHAR POLICE (SI दरोगा, Prohibition SI) & (Constable, Fireman)
  if (e.includes("दरोगा") || e.includes("police si") || e.includes("prohibition si")) {
    return {
      questionCount: 100,
      durationMins: 120,
      negativeLabel: hi ? "-0.2 नेगेटिव (+2/-0.2)" : "-0.2 Negative (+2/-0.2)",
      positiveMark: 2,
      negativeMark: 0.2,
      optionPattern: hi ? "4 विकल्प (A/B/C/D)" : "4 Options (A/B/C/D)",
    };
  }
  if (e.includes("constable") || e.includes("fireman")) {
    return {
      questionCount: 100,
      durationMins: 120,
      negativeLabel: hi ? "कोई नेगेटिव नहीं" : "No Negative",
      positiveMark: 1,
      negativeMark: 0,
      optionPattern: hi ? "4 विकल्प (A/B/C/D)" : "4 Options (A/B/C/D)",
    };
  }

  // 5. BSSC & STATE (BSSC CGL-4, Inter Level, Civil Court, Vidhan Sabha)
  if (e.includes("bssc")) {
    return {
      questionCount: 150,
      durationMins: 135,
      negativeLabel: hi ? "-1/4 नेगेटिव (+4/-1)" : "-1/4 Negative (+4/-1)",
      positiveMark: 4,
      negativeMark: 1,
      optionPattern: hi ? "4 विकल्प (A/B/C/D)" : "4 Options (A/B/C/D)",
    };
  }
  if (e.includes("civil court") || e.includes("vidhan sabha")) {
    return {
      questionCount: 100,
      durationMins: 120,
      negativeLabel: hi ? "कोई नेगेटिव नहीं" : "No Negative",
      positiveMark: 1,
      negativeMark: 0,
      optionPattern: hi ? "4 विकल्प (A/B/C/D)" : "4 Options (A/B/C/D)",
    };
  }

  // 6. UPSC (IAS/IPS, EPFO, CAPF AC)
  if (e.includes("upsc") || e.includes("epfo") || e.includes("capf")) {
    return {
      questionCount: 100,
      durationMins: 120,
      negativeLabel: hi ? "-1/3 नेगेटिव" : "-1/3 Negative",
      positiveMark: 2,
      negativeMark: 2 / 3,
      optionPattern: hi ? "4 विकल्प (कथन आधारित)" : "4 Options (Statement Based)",
    };
  }

  // 7. SSC (CGL, CHSL, CPO, JE, MTS, GD)
  if (e.includes("ssc")) {
    const isGDorMTS = e.includes("gd") || e.includes("mts");
    return {
      questionCount: isGDorMTS ? 80 : 100,
      durationMins: 60,
      negativeLabel: isGDorMTS ? (hi ? "-0.25 नेगेटिव" : "-0.25 Negative") : (hi ? "-0.50 नेगेटिव" : "-0.50 Negative"),
      positiveMark: 2,
      negativeMark: isGDorMTS ? 0.25 : 0.5,
      optionPattern: hi ? "4 विकल्प (TCS पैटर्न)" : "4 Options (TCS Pattern)",
    };
  }

  // 8. RAILWAY (RRB NTPC, ALP, Technician, RRC Group D, RRB JE, RPF)
  if (e.includes("rrb") || e.includes("rrc") || e.includes("ntpc") || e.includes("group d") || e.includes("alp") || e.includes("rpf")) {
    const isALP = e.includes("alp") || e.includes("technician");
    return {
      questionCount: isALP ? 75 : 100,
      durationMins: isALP ? 60 : 90,
      negativeLabel: hi ? "-1/3 नेगेटिव" : "-1/3 Negative",
      positiveMark: 1,
      negativeMark: 1 / 3,
      optionPattern: hi ? "4 विकल्प (CBT पैटर्न)" : "4 Options (CBT Pattern)",
    };
  }

  // 9. BANKING (IBPS, SBI, RBI)
  if (e.includes("ibps") || e.includes("sbi") || e.includes("rbi")) {
    return {
      questionCount: 100,
      durationMins: 60,
      negativeLabel: hi ? "-0.25 नेगेटिव" : "-0.25 Negative",
      positiveMark: 1,
      negativeMark: 0.25,
      optionPattern: hi ? "5 विकल्प (A/B/C/D/E)" : "5 Options (A/B/C/D/E)",
    };
  }

  // 10. DEFENCE (NDA, CDS, AFCAT, Airforce, Agniveer)
  if (e.includes("nda") || e.includes("cds") || e.includes("afcat") || e.includes("airforce") || e.includes("agniveer")) {
    const isAgni = e.includes("agniveer") || e.includes("airforce");
    return {
      questionCount: isAgni ? 50 : 100,
      durationMins: isAgni ? 45 : 120,
      negativeLabel: isAgni ? (hi ? "-0.25 नेगेटिव" : "-0.25 Negative") : (hi ? "-1/3 नेगेटिव" : "-1/3 Negative"),
      positiveMark: isAgni ? 1 : 2.5,
      negativeMark: isAgni ? 0.25 : 2.5 / 3,
      optionPattern: hi ? "4 विकल्प (A/B/C/D)" : "4 Options (A/B/C/D)",
    };
  }

  return {
    questionCount: 150,
    durationMins: 120,
    negativeLabel: hi ? "-1/3 नेगेटिव" : "-1/3 Negative",
    positiveMark: 1,
    negativeMark: 1 / 3,
    optionPattern: hi ? "4 विकल्प (A/B/C/D)" : "4 Options (A/B/C/D)",
  };
}

