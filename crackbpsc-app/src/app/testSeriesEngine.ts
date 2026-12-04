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
  position: "TOP" | "BOTTOM" | "BOTH" | "NONE";
}

const ADMIN_PASS_BANNER_KEY = "crackbpsc_admin_pass_banner_v1";

export function getAdminPassBannerConfig(): AdminPassBannerConfig {
  if (typeof window === "undefined") {
    return {
      text: "CrackBPSC Pass लें — सभी PRO टेस्ट सीरीज़ और PYQs अनलॉक करें!",
      position: "BOTH",
    };
  }
  try {
    const raw = localStorage.getItem(ADMIN_PASS_BANNER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        text: parsed.text || "CrackBPSC Pass लें — सभी PRO टेस्ट सीरीज़ और PYQs अनलॉक करें!",
        position: parsed.position || "BOTH",
      };
    }
  } catch {}
  return {
    text: "CrackBPSC Pass लें — सभी PRO टेस्ट सीरीज़ और PYQs अनलॉक करें!",
    position: "BOTH",
  };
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
  const matched = Array.isArray(questions)
    ? questions.filter((q) => {
        const sub = String(q?.subExam || q?.exam || "").toLowerCase();
        return (sub && safeExam.toLowerCase().includes(sub)) || sub.includes(safeExam.toLowerCase());
      })
    : [];

  const liveCount = matched.length;
  const liveTag = liveCount > 0 ? `Live Admin Bank (${liveCount} Qs)` : "150 Qs • 120 Mins • Bilingual";

  return [
    {
      id: `${safeExam}_free_mock_1`,
      title: `${safeExam} — Full Length Mock Test #1`,
      subtitle: liveTag,
      sectionTag: "Practice Test",
      isFree: true,
      questionCount: liveCount > 0 ? liveCount : 150,
      durationMins: 120,
    },
    {
      id: `${safeExam}_free_pyq_1`,
      title: `${safeExam} — Official Previous Year Paper (Solved)`,
      subtitle: "100 Qs • 90 Mins • Detailed Explanation",
      sectionTag: "PYQs",
      isFree: true,
      questionCount: 100,
      durationMins: 90,
    },
    {
      id: `${safeExam}_pro_mock_2`,
      title: `${safeExam} — All-India Ranker Mock Test #2`,
      subtitle: "150 Qs • 120 Mins • Negative Marking",
      sectionTag: "Practice Test",
      isFree: false,
      questionCount: 150,
      durationMins: 120,
    },
    {
      id: `${safeExam}_pro_mock_3`,
      title: `${safeExam} — Special Topic & Bihar GK Booster`,
      subtitle: "100 Qs • 60 Mins • High-Yield Questions",
      sectionTag: "Practice Test",
      isFree: false,
      questionCount: 100,
      durationMins: 60,
    },
    {
      id: `${safeExam}_pro_ca_1`,
      title: `${safeExam} — Monthly Current Affairs Marathon`,
      subtitle: "75 Qs • 45 Mins • National + Bihar CA",
      sectionTag: "Current Affairs",
      isFree: false,
      questionCount: 75,
      durationMins: 45,
    },
  ];
}

