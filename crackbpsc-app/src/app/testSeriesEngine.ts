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
  subText: "500+ Mock Tests, PYQs, Live Rank और सभी परीक्षाओं का अनलिमिटेड एक्सेस",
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

export function getExamTestSets(examName: string, questions: any[], lang: string = "HI"): ExamTestItem[] {
  const safeExam = examName || "72वीं BPSC CCE";
  if (!isExamTestSeriesEnabled(safeExam)) return [];

  const hi = isHindiLang(lang);
  const cfg = getAdminPassBannerConfig();
  const freeLimit = typeof cfg.globalFreeCount === "number" ? cfg.globalFreeCount : 2;
  const spec = getExamPatternSpec(safeExam, lang);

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

  return Array.from({ length: 15 }, (_, idx) => {
    const num = idx + 1;
    const numStr = num < 10 ? `0${num}` : `${num}`;
    const mockTitle = hi
      ? `${safeExam} — फुल लेंथ मॉक टेस्ट ${numStr}`
      : `${safeExam} — Full Length Mock Test ${numStr}`;
    const baseSubtitle = hi
      ? `${spec.questionCount} प्रश्न • ${spec.durationMins} मिनट • ${spec.negativeLabel} • ${spec.optionPattern}`
      : `${spec.questionCount} Qs • ${spec.durationMins} Mins • ${spec.negativeLabel} • ${spec.optionPattern}`;
    const subtitle =
      num === 1 && liveCount > 0
        ? hi
          ? `लाइव प्रश्न बैंक (${liveCount} प्रश्न) • ${spec.durationMins} मिनट • ${spec.negativeLabel}`
          : `Live Bank (${liveCount} Qs) • ${spec.durationMins} Mins • ${spec.negativeLabel}`
        : baseSubtitle;

    return {
      id: `${safeExam}_full_mock_${num}`,
      title: mockTitle,
      subtitle,
      sectionTag: "Practice Test",
      isFree: idx < freeLimit,
      questionCount: num === 1 && liveCount > 0 ? liveCount : spec.questionCount,
      durationMins: spec.durationMins,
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

const MONTHS_12_BILINGUAL: Array<{ hi: string; en: string }> = [
  { hi: "जनवरी मासिक करंट अफेयर्स विशेष", en: "January Monthly Current Affairs Special" },
  { hi: "फरवरी मासिक करंट अफेयर्स विशेष", en: "February Monthly Current Affairs Special" },
  { hi: "मार्च मासिक करंट अफेयर्स विशेष", en: "March Monthly Current Affairs Special" },
  { hi: "अप्रैल मासिक करंट अफेयर्स विशेष", en: "April Monthly Current Affairs Special" },
  { hi: "मई मासिक करंट अफेयर्स विशेष", en: "May Monthly Current Affairs Special" },
  { hi: "जून मासिक करंट अफेयर्स विशेष", en: "June Monthly Current Affairs Special" },
  { hi: "जुलाई मासिक करंट अफेयर्स विशेष", en: "July Monthly Current Affairs Special" },
  { hi: "अगस्त मासिक करंट अफेयर्स विशेष", en: "August Monthly Current Affairs Special" },
  { hi: "सितंबर मासिक करंट अफेयर्स विशेष", en: "September Monthly Current Affairs Special" },
  { hi: "अक्टूबर मासिक करंट अफेयर्स विशेष", en: "October Monthly Current Affairs Special" },
  { hi: "नवंबर मासिक करंट अफेयर्स विशेष", en: "November Monthly Current Affairs Special" },
  { hi: "दिसंबर मासिक करंट अफेयर्स विशेष", en: "December Monthly Current Affairs Special" },
];

function buildSubjectTests(
  examName: string,
  subjectLabel: string,
  chapters: Array<{ hi: string; en: string }>,
  spec: ExamPatternSpec,
  lang: string = "HI",
  sectionTag: "Practice Test" | "PYQs" | "Current Affairs" = "Practice Test"
): ExamTestItem[] {
  const hi = isHindiLang(lang);
  return chapters.map((ch, idx) => {
    const num = idx + 1 < 10 ? `0${idx + 1}` : `${idx + 1}`;
    return {
      id: `${examName}_${subjectLabel}_ch_${idx + 1}`,
      title: `${subjectLabel} ${num} — ${hi ? ch.hi : ch.en}`,
      subtitle: hi
        ? `50 प्रश्न • 40 मिनट • ${spec.negativeLabel} • ${spec.optionPattern}`
        : `50 Qs • 40 Mins • ${spec.negativeLabel} • ${spec.optionPattern}`,
      sectionTag,
      isFree: idx < 2,
      questionCount: 50,
      durationMins: 40,
    };
  });
}

export function getExamSyllabusSubjects(examName: string, lang: string = "HI"): SyllabusSubjectGroup[] {
  const safeExam = examName || "72वीं BPSC CCE";
  if (!isExamTestSeriesEnabled(safeExam)) return [];
  const hi = isHindiLang(lang);
  const lower = safeExam.toLowerCase();
  const spec = getExamPatternSpec(safeExam, lang);
  const isTeacher = lower.includes("tre") || lower.includes("head teacher");
  const isTET = lower.includes("tet") || lower.includes("ctet") || lower.includes("stet") || lower.includes("reet");
  const isBihar = lower.includes("bpsc") || lower.includes("bihar") || lower.includes("bssc") || lower.includes("दरोगा") || lower.includes("tre") || lower.includes("civil court") || lower.includes("vidhan sabha");
  const isBank = lower.includes("ibps") || lower.includes("sbi") || lower.includes("rbi");
  const isSSC = lower.includes("ssc");
  const isRly = lower.includes("rrb") || lower.includes("rrc") || lower.includes("ntpc") || lower.includes("group d") || lower.includes("alp") || lower.includes("rpf");
  const isDefence = lower.includes("nda") || lower.includes("cds") || lower.includes("afcat") || lower.includes("airforce") || lower.includes("agniveer");
  const isUPSC = lower.includes("upsc") || lower.includes("epfo") || lower.includes("capf");
  const subjects: SyllabusSubjectGroup[] = [];
  subjects.push({
    id: "pyqs",
    name: hi ? "Previous Year Papers (PYQs)" : "Previous Year Papers",
    tests: [
      {
        id: `${safeExam}_pyq_latest_1`,
        title: hi
          ? `${safeExam} — नवीनतम प्रीवियस ईयर पेपर (हल सहित)`
          : `${safeExam} — Latest Previous Year Paper (Solved)`,
        subtitle: hi
          ? `${spec.qCount} प्रश्न • ${spec.mins} मिनट • 100% निःशुल्क`
          : `${spec.qCount} Qs • ${spec.mins} Mins • 100% Free`,
        sectionTag: "PYQs",
        isFree: true,
        questionCount: spec.qCount,
        durationMins: spec.mins,
      },
      {
        id: `${safeExam}_pyq_prev_2`,
        title: hi
          ? `${safeExam} — पिछले वर्ष का प्रश्नपत्र सेट #2`
          : `${safeExam} — Previous Year Question Paper Set #2`,
        subtitle: hi
          ? `${spec.qCount} प्रश्न • ${spec.mins} मिनट • विस्तृत व्याख्या`
          : `${spec.qCount} Qs • ${spec.mins} Mins • Detailed Explanation`,
        sectionTag: "PYQs",
        isFree: true,
        questionCount: spec.qCount,
        durationMins: spec.mins,
      },
      {
        id: `${safeExam}_pyq_prev_3`,
        title: hi
          ? `${safeExam} — पिछले वर्ष का प्रश्नपत्र सेट #3`
          : `${safeExam} — Previous Year Question Paper Set #3`,
        subtitle: hi
          ? `${spec.qCount} प्रश्न • ${spec.mins} मिनट • 100% निःशुल्क`
          : `${spec.qCount} Qs • ${spec.mins} Mins • 100% Free`,
        sectionTag: "PYQs",
        isFree: true,
        questionCount: spec.qCount,
        durationMins: spec.mins,
      },
      {
        id: `${safeExam}_pyq_prev_4`,
        title: hi
          ? `${safeExam} — विगत वर्षों के महत्वपूर्ण प्रश्न संग्रह`
          : `${safeExam} — Past Years High-Yield PYQ Compilation`,
        subtitle: hi
          ? `100 प्रश्न • 60 मिनट • 100% निःशुल्क`
          : `100 Qs • 60 Mins • 100% Free`,
        sectionTag: "PYQs",
        isFree: true,
        questionCount: 100,
        durationMins: 60,
      },
    ],
  });
  if (isBank) {
    subjects.push(
      {
        id: "quant_aptitude",
        name: hi ? "संख्यात्मक अभियोग्यता (Quant)" : "Quantitative Aptitude",
        tests: buildSubjectTests(safeExam, hi ? "गणित" : "Quant", [
          { hi: "सरलीकरण, सन्निकटन एवं संख्या श्रृंखला", en: "Simplification, Approximation & Number Series" },
          { hi: "द्विघात समीकरण एवं असमानताएं", en: "Quadratic Equations & Inequalities" },
          { hi: "डेटा इंटरप्रिटेशन (Bar, Line, Pie & Caselet DI)", en: "Data Interpretation (Bar, Line, Pie & Caselet DI)" },
          { hi: "प्रतिशत, लाभ-हानि एवं बट्टा", en: "Percentage, Profit-Loss & Discount" },
          { hi: "अनुपात, औसत, मिश्रण एवं साझेदारी", en: "Ratio, Average, Mixture & Partnership" },
          { hi: "समय एवं कार्य, नल एवं टंकी", en: "Time & Work, Pipes & Cisterns" },
          { hi: "चाल, समय, दूरी, नाव एवं रेलगाड़ी", en: "Time, Speed, Distance, Boats & Trains" },
          { hi: "साधारण एवं चक्रवृद्धि ब्याज, क्षेत्रमिति", en: "Simple & Compound Interest, Mensuration" },
        ], spec, lang),
      },
      {
        id: "reasoning_ability",
        name: hi ? "तर्कशक्ति (Reasoning)" : "Reasoning Ability",
        tests: buildSubjectTests(safeExam, hi ? "तर्कशक्ति" : "Reasoning", [
          { hi: "बैठक व्यवस्था (रेखीय, वृत्ताकार एवं वर्गाकार)", en: "Seating Arrangement (Linear, Circular & Square)" },
          { hi: "फ्लोर, बॉक्स एवं शेड्यूलिंग पज़ल्स", en: "Floor, Box & Scheduling Puzzles" },
          { hi: "न्याय निगमन (Syllogism) एवं कोडेड असमानता", en: "Syllogism & Coded Inequalities" },
          { hi: "रक्त संबंध, दिशा एवं क्रम-रैंकिंग", en: "Blood Relations, Direction & Order-Ranking" },
          { hi: "अल्फ़ान्यूमेरिक सीरीज़ एवं कोडिंग-डिकोडिंग", en: "Alphanumeric Series & Coding-Decoding" },
          { hi: "डेटा पर्याप्तता एवं तार्किक तर्कशक्ति", en: "Data Sufficiency & Logical Reasoning" },
        ], spec, lang),
      },
      {
        id: "english_lang",
        name: hi ? "अंग्रेजी भाषा (English)" : "English Language",
        tests: buildSubjectTests(safeExam, "English", [
          { hi: "अपठित गद्यांश (Reading Comprehension) एवं शब्दावली", en: "Reading Comprehension & Vocabulary" },
          { hi: "क्लोज़ टेस्ट एवं रिक्त स्थान पूर्ति", en: "Cloze Test & Fillers" },
          { hi: "त्रुटि सुधार (Error Spotting & Sentence Improvement)", en: "Error Spotting & Sentence Improvement" },
          { hi: "वाक्य पुनर्व्यवस्था (Para Jumbles)", en: "Para Jumbles & Sentence Rearrangement" },
          { hi: "मुहावरे एवं शब्द प्रतिस्थापन (Idioms & Word Swap)", en: "Idioms, Phrases & Word Swap" },
        ], spec, lang),
      },
      {
        id: "banking_awareness",
        name: hi ? "बैंकिंग एवं वित्तीय जागरूकता" : "Banking & Financial GK",
        tests: buildSubjectTests(safeExam, hi ? "बैंकिंग GK" : "Banking GK", [
          { hi: "RBI की संरचना, कार्य एवं मौद्रिक नीति", en: "RBI Structure, Functions & Monetary Policy" },
          { hi: "बैंकिंग इतिहास, बैंकों के प्रकार एवं खाते", en: "Banking History, Types of Banks & Accounts" },
          { hi: "डिजिटल बैंकिंग, UPI, NEFT, RTGS एवं NPCI", en: "Digital Banking, UPI, NEFT, RTGS & NPCI" },
          { hi: "वित्तीय बाजार, मुद्रा बाजार एवं पूंजी बाजार", en: "Financial Markets, Money Market & Capital Market" },
          { hi: "केंद्रीय बजट, आर्थिक सर्वेक्षण एवं सरकारी योजनाएं", en: "Union Budget, Economic Survey & Govt Schemes" },
          { hi: "स्टैटिक बैंकिंग एवं अंतर्राष्ट्रीय वित्तीय संस्थाएं", en: "Static Banking & International Financial Bodies" },
        ], spec, lang),
      },
      {
        id: "current_affairs",
        name: hi ? "करंट अफेयर्स (12 माह)" : "Current Affairs (12M)",
        tests: buildSubjectTests(safeExam, hi ? "करंट अफेयर्स" : "Current Affairs", MONTHS_12_BILINGUAL, spec, lang, "Current Affairs"),
      }
    );
    return subjects;
  }

  if (isTET || isTeacher) {
    subjects.push({
      id: "cdp_pedagogy",
      name: hi ? "बाल विकास एवं शिक्षाशास्त्र" : "CDP & Pedagogy",
      tests: buildSubjectTests(safeExam, hi ? "शिक्षाशास्त्र" : "Pedagogy", [
        { hi: "बाल विकास के सिद्धांत एवं अवस्थाएं", en: "Principles & Stages of Child Development" },
        { hi: "पियाजे, कोहलबर्ग एवं वायगोत्स्की के सिद्धांत", en: "Theories of Piaget, Kohlberg & Vygotsky" },
        { hi: "समावेशी शिक्षा एवं विशेष आवश्यकता वाले बालक", en: "Inclusive Education & Children with Special Needs" },
        { hi: "अधिगम, अभिप्रेरणा एवं शिक्षण विधियाँ", en: "Learning, Motivation & Teaching Methodologies" },
        { hi: "NEP 2020 एवं NCF राष्ट्रीय पाठ्यचर्या रूपरेखा", en: "NEP 2020 & National Curriculum Framework (NCF)" },
        { hi: "मूल्यांकन, सतत एवं व्यापक आकलन (CCE)", en: "Assessment, Evaluation (CCE) & Teaching Skills" },
      ], spec, lang),
    });
  }

  if (isBihar) {
    subjects.push({
      id: "bihar_special",
      name: hi ? "बिहार विशेष (Bihar Special)" : "Bihar Special",
      tests: buildSubjectTests(safeExam, hi ? "बिहार विशेष" : "Bihar Special", [
        { hi: "प्राचीन एवं मध्यकालीन बिहार का इतिहास", en: "Ancient & Medieval History of Bihar" },
        { hi: "आधुनिक बिहार एवं स्वतंत्रता आंदोलन में बिहार", en: "Modern Bihar & Role in Freedom Movement" },
        { hi: "बिहार का भौतिक भूगोल, नदियाँ एवं मिट्टी", en: "Physical Geography, Rivers & Soils of Bihar" },
        { hi: "बिहार की राजव्यवस्था, प्रशासन एवं पंचायती राज", en: "Polity, Administration & Panchayati Raj in Bihar" },
        { hi: "बिहार की अर्थव्यवस्था, कृषि एवं उद्योग", en: "Economy, Agriculture & Industries of Bihar" },
        { hi: "बिहार बजट एवं आर्थिक सर्वेक्षण विशेष", en: "Bihar Budget & Economic Survey Special" },
        { hi: "बिहार की प्रमुख योजनाएं, कला एवं संस्कृति", en: "Major Schemes, Art & Culture of Bihar" },
        { hi: "बिहार जनगणना एवं विविध सामान्य ज्ञान", en: "Bihar Census & Miscellaneous General Knowledge" },
      ], spec, lang),
    });
  }
  
  subjects.push(
    {
      id: "history",
      name: hi ? (isUPSC ? "इतिहास एवं कला-संस्कृति" : "इतिहास (History)") : isUPSC ? "History & Art Culture" : "History",
      tests: buildSubjectTests(safeExam, hi ? "इतिहास" : "History", [
        { hi: "सिंधु घाटी सभ्यता एवं वैदिक काल", en: "Indus Valley Civilization & Vedic Period" },
        { hi: "बौद्ध धर्म, जैन धर्म एवं महाजनपद काल", en: "Buddhism, Jainism & Mahajanapada Period" },
        { hi: "मौर्य साम्राज्य एवं गुप्त काल", en: "Mauryan Empire & Gupta Period" },
        { hi: "दिल्ली सल्तनत एवं भक्ति-सूफी आंदोलन", en: "Delhi Sultanate & Bhakti-Sufi Movements" },
        { hi: "मुगल साम्राज्य एवं क्षेत्रीय शक्तियाँ", en: "Mughal Empire & Regional Powers" },
        { hi: "1857 की क्रांति एवं ब्रिटिश शासन का प्रभाव", en: "Revolt of 1857 & Impact of British Rule" },
        { hi: "भारतीय राष्ट्रीय आंदोलन (1885–1919)", en: "Indian National Movement (1885–1919)" },
        { hi: "गांधी युग, सविनय अवज्ञा एवं भारत छोड़ो आंदोलन", en: "Gandhian Era, Civil Disobedience & Quit India" },
        { hi: "भारतीय कला, संस्कृति एवं विरासत", en: "Indian Art, Culture & Heritage" },
      ], spec, lang),
    },
    {
      id: "geography",
      name: hi ? (isUPSC ? "भूगोल एवं पर्यावरण" : "भूगोल (Geography)") : isUPSC ? "Geography & Environment" : "Geography",
      tests: buildSubjectTests(safeExam, hi ? "भूगोल" : "Geography", [
        { hi: "सौरमंडल, पृथ्वी की गतियाँ एवं स्थलमंडल", en: "Solar System, Earth Motions & Lithosphere" },
        { hi: "वायुमंडल, जलवायु एवं महासागरीय धाराएं", en: "Atmosphere, Climate & Ocean Currents" },
        { hi: "भारत का भौतिक स्वरूप एवं पर्वत श्रृंखलाएं", en: "Physiography & Mountain Ranges of India" },
        { hi: "भारत की नदियाँ, अपवाह तंत्र एवं झीलें", en: "Rivers, Drainage System & Lakes of India" },
        { hi: "भारतीय मानसून, मृदा एवं प्राकृतिक वनस्पति", en: "Indian Monsoon, Soils & Natural Vegetation" },
        { hi: "भारत के खनिज, ऊर्जा संसाधन एवं उद्योग", en: "Minerals, Energy Resources & Industries of India" },
        { hi: "भारत की कृषि, सिंचाई एवं परिवहन तंत्र", en: "Agriculture, Irrigation & Transport in India" },
        { hi: "पर्यावरण, जैव विविधता, जलवायु परिवर्तन एवं विश्व भूगोल", en: "Environment, Biodiversity, Climate Change & World Geography" },
      ], spec, lang),
    },
    {
      id: "polity",
      name: hi ? "भारतीय राजव्यवस्था (Polity)" : "Indian Polity",
      tests: buildSubjectTests(safeExam, hi ? "राजव्यवस्था" : "Polity", [
        { hi: "संविधान निर्माण, प्रस्तावना एवं विशेषताएं", en: "Making of Constitution, Preamble & Features" },
        { hi: "मौलिक अधिकार, नीति निदेशक तत्व एवं मूल कर्तव्य", en: "Fundamental Rights, DPSP & Fundamental Duties" },
        { hi: "राष्ट्रपति, उपराष्ट्रपति एवं मंत्रिपरिषद", en: "President, Vice-President & Council of Ministers" },
        { hi: "संसद, लोकसभा, राज्यसभा एवं विधायी प्रक्रिया", en: "Parliament, Lok Sabha, Rajya Sabha & Bills" },
        { hi: "राज्यपाल, मुख्यमंत्री एवं राज्य विधानमंडल", en: "Governor, Chief Minister & State Legislature" },
        { hi: "सर्वोच्च न्यायालय, उच्च न्यायालय एवं न्यायिक समीक्षा", en: "Supreme Court, High Courts & Judicial Review" },
        { hi: "पंचायती राज एवं नगर निकाय (73वां-74वां संशोधन)", en: "Panchayati Raj & Municipalities (73rd-74th Amendments)" },
        { hi: "संवैधानिक एवं गैर-संवैधानिक आयोग", en: "Constitutional & Non-Constitutional Bodies" },
      ], spec, lang),
    },
    {
      id: "economy",
      name: hi ? "अर्थव्यवस्था (Economy)" : "Economy",
      tests: buildSubjectTests(safeExam, hi ? "अर्थव्यवस्था" : "Economy", [
        { hi: "राष्ट्रीय आय, GDP एवं आर्थिक संवृद्धि", en: "National Income, GDP & Economic Growth" },
        { hi: "मुद्रा, बैंकिंग प्रणाली एवं RBI की मौद्रिक नीति", en: "Money, Banking System & RBI Monetary Policy" },
        { hi: "राजकोषीय नीति, केंद्रीय बजट एवं कर प्रणाली (GST)", en: "Fiscal Policy, Union Budget & Taxation (GST)" },
        { hi: "पंचवर्षीय योजनाएं, नीति आयोग एवं गरीबी-बेरोजगारी", en: "Five-Year Plans, NITI Aayog, Poverty & Unemployment" },
        { hi: "भारतीय कृषि, खाद्य सुरक्षा एवं औद्योगिक नीति", en: "Indian Agriculture, Food Security & Industrial Policy" },
        { hi: "विदेशी व्यापार, भुगतान संतुलन एवं अंतर्राष्ट्रीय संगठन", en: "Foreign Trade, Balance of Payments & Global Bodies" },
      ], spec, lang),
    },
    {
      id: "science",
      name: hi ? (isUPSC ? "विज्ञान एवं प्रौद्योगिकी" : "सामान्य विज्ञान (Science)") : isUPSC ? "Science & Tech" : "General Science",
      tests: buildSubjectTests(safeExam, hi ? "विज्ञान" : "Science", [
        { hi: "भौतिकी: मात्रक, गति, बल एवं कार्य-ऊर्जा", en: "Physics: Units, Motion, Force, Work & Energy" },
        { hi: "भौतिकी: प्रकाश, ध्वनि, ऊष्मा एवं विद्युत-चुंबकत्व", en: "Physics: Light, Sound, Heat & Electromagnetism" },
        { hi: "रसायन: परमाणु संरचना, अम्ल-क्षार एवं धातु-अधातु", en: "Chemistry: Atomic Structure, Acids-Bases & Metals" },
        { hi: "रसायन: कार्बनिक रसायन, ईंधन एवं दैनिक जीवन विज्ञान", en: "Chemistry: Organic Chemistry, Fuels & Everyday Science" },
        { hi: "जीव विज्ञान: कोशिका, ऊतक एवं पादप जगत", en: "Biology: Cell, Tissues & Plant Kingdom" },
        { hi: "जीव विज्ञान: मानव शरीर तंत्र (पाचन, श्वसन, रक्त)", en: "Biology: Human Body Systems (Digestion, Respiration, Blood)" },
        { hi: "जीव विज्ञान: पोषण, विटामिन, रोग एवं टीकाकरण", en: "Biology: Nutrition, Vitamins, Diseases & Immunization" },
        { hi: "अंतरिक्ष, रक्षा, जैव प्रौद्योगिकी एवं पर्यावरण विज्ञान", en: "Space, Defence, Biotechnology & Environmental Science" },
      ], spec, lang),
    },
    {
      id: "current_affairs",
      name: hi ? "करंट अफेयर्स (12 माह)" : "Current Affairs (12M)",
      tests: buildSubjectTests(safeExam, hi ? "करंट अफेयर्स" : "Current Affairs", MONTHS_12_BILINGUAL, spec, lang, "Current Affairs"),
    },
    {
      id: "maths_reasoning",
      name: hi
        ? isUPSC ? "CSAT एवं तर्कशक्ति" : "गणित एवं तर्कशक्ति"
        : isUPSC ? "CSAT & Reasoning" : "Maths & Reasoning",
      tests: buildSubjectTests(safeExam, hi ? "गणित-रीजनिंग" : "Maths & Reasoning", [
        { hi: "संख्या पद्धति, प्रतिशत एवं लाभ-हानि", en: "Number System, Percentage & Profit-Loss" },
        { hi: "अनुपात, औसत, समय-कार्य एवं चाल-दूरी", en: "Ratio, Average, Time-Work & Speed-Distance" },
        { hi: "साधारण एवं चक्रवृद्धि ब्याज, बीजगणित एवं ज्यामिति", en: "Simple & Compound Interest, Algebra & Geometry" },
        { hi: "डेटा इंटरप्रिटेशन (DI) एवं सांख्यिकी", en: "Data Interpretation (DI) & Statistics" },
        { hi: "कोडिंग-डिकोडिंग, श्रृंखला एवं दिशा ज्ञान", en: "Coding-Decoding, Series & Direction Sense" },
        { hi: "रक्त संबंध, न्याय निगमन (Syllogism) एवं तार्किक पहेली", en: "Blood Relations, Syllogism & Logical Puzzles" },
      ], spec, lang),
    }
  );

  if (isSSC || isDefence || isTeacher || isTET) {
    subjects.push({
      id: "language_english_hindi",
      name: hi
        ? isSSC || isDefence ? "अंग्रेजी भाषा (English)" : "हिंदी एवं अंग्रेजी भाषा"
        : isSSC || isDefence ? "English Comprehension" : "Hindi & English Language",
      tests: buildSubjectTests(safeExam, hi ? "भाषा" : "Language", [
        { hi: "अपठित गद्यांश (Reading Comprehension)", en: "Reading Comprehension & Unseen Passage" },
        { hi: "व्याकरण: काल, वाच्य एवं नरेशन (Grammar)", en: "Grammar, Tense, Voice & Narration" },
        { hi: "शब्दावली, पर्यायवाची, विलोम एवं मुहावरे", en: "Vocabulary, Synonyms, Antonyms & Idioms" },
        { hi: "वाक्य शुद्धि एवं त्रुटि पहचान", en: "Error Spotting & Sentence Correction" },
        { hi: "हिंदी व्याकरण: संधि, समास, उपसर्ग-प्रत्यय एवं रस-छंद", en: "Hindi Grammar: Sandhi, Samas & Sentence Usage" },
      ], spec, lang),
    });
  }

  return subjects;
}

const WEAK_GROWTH_STORAGE_KEY = "crackbpsc_weak_growth_tracker_v1";

export interface AttemptPoint {
  label: string;
  correct: number;
  total: number;
  pct: number;
  date: string;
}

export interface WeakSubjectRecord {
  subject: string;
  examName: string;
  lastTestTitle: string;
  chapters: string[];
  wrongTypes: { statement: number; match: number; factual: number };
  history: AttemptPoint[];
  latestPct: number;
  isMastered: boolean;
}

export function detectQuestionType(qText: string): "statement" | "match" | "factual" {
  const t = (qText || "").toLowerCase();
  if (t.includes("सुमेलित") || t.includes("सूची-i") || t.includes("list-i") || t.includes("match") || t.includes("कूट")) {
    return "match";
  }
  if (t.includes("कथन") || t.includes("कारण") || t.includes("assertion") || t.includes("statement") || t.includes("विचार करें")) {
    return "statement";
  }
  return "factual";
}

export function getWeakGrowthRecords(): WeakSubjectRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(WEAK_GROWTH_STORAGE_KEY);
    const list: WeakSubjectRecord[] = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function recordTestWeaknessAndGrowth(params: {
  examName: string;
  testTitle: string;
  questions: any[];
  answers: Record<string, any>;
}): { newlyMastered: string[] } {
  if (typeof window === "undefined" || !Array.isArray(params.questions) || params.questions.length === 0) {
    return { newlyMastered: [] };
  }

  const bySub: Record<
    string,
    {
      correct: number;
      total: number;
      chapters: Set<string>;
      wrongTypes: { statement: number; match: number; factual: number };
    }
  > = {};

  params.questions.forEach((q, idx) => {
    const subj = String(q?.subject || q?.topic || "General Studies").trim();
    if (!bySub[subj]) {
      bySub[subj] = { correct: 0, total: 0, chapters: new Set(), wrongTypes: { statement: 0, match: 0, factual: 0 } };
    }
    bySub[subj].total += 1;
    const userAns = params.answers?.[q?.id ?? idx];
    const correctAns = q?.correctAnswer ?? q?.answer ?? q?.correct;
    const isCorrect = userAns !== undefined && userAns !== null && String(userAns) === String(correctAns);

    if (isCorrect) {
      bySub[subj].correct += 1;
    } else {
      const ch = String(q?.chapter || q?.subTopic || q?.topic || subj).trim();
      if (ch) bySub[subj].chapters.add(ch);
      const qType = detectQuestionType(String(q?.question || q?.qHi || q?.qEn || ""));
      bySub[subj].wrongTypes[qType] += 1;
    }
  });

  const existing = getWeakGrowthRecords();
  const map = new Map<string, WeakSubjectRecord>(existing.map((r) => [r.subject, r]));
  const newlyMastered: string[] = [];
  const todayStr = new Date().toLocaleDateString("hi-IN", { day: "2-digit", month: "short" });

  Object.entries(bySub).forEach(([subj, stats]) => {
    if (stats.total === 0) return;
    const pct = Math.round((stats.correct / stats.total) * 100);
    const prev = map.get(subj);
    const point: AttemptPoint = {
      label: prev ? `Rev ${prev.history.length}` : "Test 1",
      correct: stats.correct,
      total: stats.total,
      pct,
      date: todayStr,
    };

    if (prev) {
      const updatedHistory = [...prev.history.slice(-5), point];
      const masteredNow = pct >= 60;
      if (masteredNow && !prev.isMastered) {
        newlyMastered.push(`${subj} (${prev.latestPct}% → ${pct}%)`);
      }
      map.set(subj, {
        ...prev,
        examName: params.examName,
        lastTestTitle: params.testTitle,
        chapters: stats.chapters.size > 0 ? Array.from(stats.chapters).slice(0, 3) : prev.chapters,
        wrongTypes: stats.chapters.size > 0 ? stats.wrongTypes : prev.wrongTypes,
        history: updatedHistory,
        latestPct: pct,
        isMastered: masteredNow,
      });
    } else if (pct < 60) {
      map.set(subj, {
        subject: subj,
        examName: params.examName,
        lastTestTitle: params.testTitle,
        chapters: Array.from(stats.chapters).slice(0, 3),
        wrongTypes: stats.wrongTypes,
        history: [point],
        latestPct: pct,
        isMastered: false,
      });
    }
  });

  const finalArr = Array.from(map.values()).sort((a, b) => a.latestPct - b.latestPct);
  try {
    localStorage.setItem(WEAK_GROWTH_STORAGE_KEY, JSON.stringify(finalArr));
    window.dispatchEvent(new Event("crackbpsc_weak_updated"));
  } catch {}

  return { newlyMastered };
}
