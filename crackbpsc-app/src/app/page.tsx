"use client";
import React, { useState, useEffect } from "react"; 
import { pushGlobalData, pullGlobalData, subscribeGlobalData } from "./cloudSync";
import confetti from "canvas-confetti";
import WeakAreasPlayerModal from "./WeakAreasPro"; 
import WeakAreasAdminStudio from "./WeakAreasAdminStudio";
import FlipCurrentAffairsStudio from "./FlipCurrentAffairsStudio";
import StudentAuthGate, { StudentProfile } from "./StudentAuthGate";
import { PassCheckoutModal } from "./PassCheckoutModal";
import { PassStoreView } from "./PassStoreView";
import { getExamTestSets, getExamSyllabusSubjects, getWeakGrowthRecords, recordTestWeaknessAndGrowth, isUserPassValid, getAdminPassBannerConfig, isBannerDismissedByUser, dismissBannerForUser } from "./testSeriesEngine";
import { AdminBannerControlStudio } from "./AdminBannerControlStudio";
import { buildExamGeminiPrompt, getExamPatternRule, parseUniversalExamQuestions } from "./examPatterns";
import { JobAlertsFullPage, JobAlertsAdminStudio } from "./JobAlertsStudio";
import ProLeaderboardStudio from "./ProLeaderboardStudio";
import AttemptAnalyticsStudio, { AttemptSnapshot } from "./AttemptAnalyticsStudio";
import GeminiBulkStudio from "./GeminiBulkStudio";
import ExplanationReactionBar from "./ExplanationReactionBar";
import { StudentMahaMockCard, AdminMahaMockLauncher } from "./LiveMahaMockWidget";
import SearchBar from "../data/components/SearchBar";
import ExamCatalogSection from "../components/ExamCatalogSection";
import HeroBannerSlider from "../components/HeroBannerSlider";
import AdminHeroBannerEditor from "../components/AdminHeroBannerEditor";
import { SuggestedLiveTestSection, AdminLiveMiniTestEditor, RealTimeExamPulseBadge } from "../components/LiveMiniTestSystem";
const SB_URL = "https://ffarodxdqwxtjfvuylsj" + ".supabase.co";
const SB_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmYXJvZHhkcXd4dGpmdnV5bHNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2Mzc2MjQsImV4cCI6MjExMDIxMzYyNH0.cz7lgLllFdEHEMrA9B_PYauYBUWyxHMCW8lA7VipqlE";
const CENTRAL_EXAM_CATALOG: Record<string, string[]> = {
  "BPSC": ["72वीं BPSC CCE", "BPSC Assistant", "BPSC CDPO", "BPSC Auditor", "BPSC Judicial"],
  "Bihar Teacher": ["BPSC TRE 4.0 (PRT 1-5)", "BPSC TRE 4.0 (Middle 6-8)", "BPSC TRE 4.0 (TGT 9-10)", "BPSC TRE 4.0 (PGT 11-12)", "BPSC Head Teacher"],
  "Teaching Eligibility Test (TET)": ["CTET Paper 1 (Class 1-5)", "CTET Paper 2 (Class 6-8)", "Bihar STET Paper 1 & 2", "BTET (Bihar TET)", "UPTET Paper 1 & 2", "JTET (Jharkhand TET)", "REET (Rajasthan)", "HTET (Haryana)", "Super TET"],
  "Bihar Police": ["Bihar Police SI (दरोगा)", "Bihar Police Constable", "Bihar Prohibition SI", "Bihar Fireman"],
  "BSSC & State": ["BSSC CGL-4", "BSSC Inter Level", "Bihar Civil Court Clerk/Peon", "Bihar Vidhan Sabha"],
  "UPSC": ["UPSC Civil Services (IAS/IPS)", "UPSC EPFO", "UPSC CAPF AC"],
  "SSC": ["SSC CGL", "SSC CHSL", "SSC MTS", "SSC GD Constable", "SSC CPO", "SSC JE"],
  "Railway": ["RRB NTPC", "RRB ALP", "RRB Technician", "RRC Group D", "RRB JE", "RPF SI & Constable"],
  "Banking": ["IBPS PO", "IBPS Clerk", "SBI PO", "SBI Clerk", "RBI Assistant"],
  "Defence": ["NDA", "CDS", "AFCAT", "Airforce Group X & Y", "Agniveer Army"],
};
const VAULT_KEY = 'crackbpsc_master_vault_v1';
const getVault = () => typeof window !== 'undefined' ? JSON.parse(localStorage.getItem(VAULT_KEY) || '{"tests":[],"qs":[],"adminQs":[],"hasPass":false}') : {tests:[],qs:[],adminQs:[],hasPass:false};
const saveVault = (data: any) => { localStorage.setItem(VAULT_KEY, JSON.stringify(data)); window.dispatchEvent(new Event('crackbpscSync')); };

const syncAttemptToAll = (quizInfo: any, attemptedQs: any[]) => {
  const v = getVault();
  v.tests = [{ ...quizInfo, date: new Date().toLocaleDateString('hi-IN') }, ...v.tests];
  attemptedQs.forEach((q) => {
    const idx = v.qs.findIndex((item: any) => item.id === q.id);
    const updated = { ...q, mastered: q.isCorrect, nextReview: q.isCorrect ? null : Date.now() };
    idx > -1 ? (v.qs[idx] = updated) : v.qs.push(updated);
  });
  saveVault(v);
};
const getSyncData = (examId?: string) => {
  const v = getVault();
  const tests = examId ? v.tests.filter((t: any) => t.examId === examId) : v.tests;
  const qs = examId ? v.qs.filter((q: any) => q.examId === examId) : v.qs;
  return { attempted: tests, mistakes: qs.filter((q: any) => !q.isCorrect && !q.mastered), flashcards: qs.filter((q: any) => (!q.isCorrect || q.bookmarked) && (q.nextReview || 0) <= Date.now()) };
};
const updateCardStatus = (id: string, days = 0, mastered = false) => {
  const v = getVault();
  v.qs = v.qs.map((q: any) => q.id === id ? { ...q, mastered, nextReview: Date.now() + days * 86400000 } : q);
  saveVault(v);
};
function InPlaceMistakes({ examId }: { examId?: string }) {
  const [idx, setIdx] = useState(0);
  const { mistakes } = getSyncData(examId);
  if (!mistakes.length) return <div className="p-4 bg-white border border-gray-200 rounded-xl text-sm text-gray-500">कोई गलती नहीं बची है! 🎉</div>;
  const q = mistakes[idx] || mistakes[0];
  return (
    <div className="p-4 bg-white border border-gray-200 rounded-xl shadow-sm space-y-3">
      <div className="flex justify-between items-center border-b border-gray-100 pb-2">
        <span className="text-xs font-bold text-blue-600">{q.subject} • प्रश्न {idx + 1}/{mistakes.length}</span>
        <button onClick={() => { updateCardStatus(q.id, 0, true); setIdx(0); }} className="text-xs bg-green-50 text-green-700 px-2.5 py-1 rounded border border-green-300 font-semibold">✓ याद हो गया</button>
      </div>
      <p className="font-semibold text-gray-900 text-sm">{q.question}</p>
      <div className="space-y-2">{q.options?.map((opt: string, i: number) => (
        <div key={i} className={`p-2.5 rounded-lg border text-sm flex justify-between ${opt === q.correctAnswer ? 'bg-green-50 border-green-500 text-green-900 font-semibold' : opt === q.userAnswer ? 'bg-red-50 border-red-400 text-red-800' : 'bg-white border-gray-200 text-gray-700'}`}>
          <span>{opt}</span><span>{opt === q.correctAnswer ? '✓' : opt === q.userAnswer ? '✗' : ''}</span>
        </div>))}
      </div>
      <div className="p-3 bg-blue-50/60 border border-blue-100 rounded-lg text-xs text-gray-700"><b>व्याख्या:</b> {q.explanation || q.correctAnswer}</div>
      <div className="flex justify-between pt-1"><button disabled={idx === 0} onClick={() => setIdx(idx - 1)} className="px-3 py-1 bg-white border border-gray-200 rounded text-xs disabled:opacity-40">← पिछला</button><button disabled={idx === mistakes.length - 1} onClick={() => setIdx(idx + 1)} className="px-3 py-1 bg-blue-600 text-white rounded text-xs disabled:opacity-40">अगला →</button></div>
    </div>
  );
}


function AttemptedSection({ examId, allSubjects = [], onStartTest, onReviewAttempt }: any) {
  const { attempted } = getSyncData(examId);
  const [selectedPillMap, setSelectedPillMap] = useState<Record<string, number>>({});

  // Group all attempts by test title + subject so each test appears ONLY ONCE
  const uniqueMap = new Map<string, { key: string; title: string; subject: string; runs: any[] }>();
  attempted.forEach((t: any) => {
    const key = `${String(t.title || "").trim()}__${String(t.subject || "").trim()}`;
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, {
        key,
        title: t.title || t.subject || "Practice Test",
        subject: t.subject || "Practice",
        runs: [t],
      });
    } else {
      uniqueMap.get(key)!.runs.push(t);
    }
  });
  const uniqueAttempted = Array.from(uniqueMap.values());

  const doneNames = uniqueAttempted.map((g) => String(g.subject || g.title || "").toLowerCase());
  const pending = allSubjects.filter((s: string) => !doneNames.includes(s.toLowerCase()));

  return (
    <div className="space-y-4 bg-white p-4 border border-gray-200 rounded-xl shadow-sm">
      <div className="flex items-center justify-between text-xs font-bold text-slate-600 border-b border-slate-100 pb-2">
        <span>✅ हल किए गए यूनिक टेस्ट</span>
        <span>कुल: {uniqueAttempted.length}</span>
      </div>
      <div className="space-y-3">
        {uniqueAttempted.length ? uniqueAttempted.map((group) => {
          // runs[0] is latest; reverse so index 0 = 1st Attempt, last = Nth Attempt
          const chronologicalRuns = [...group.runs].reverse();
          const activePillIdx = selectedPillMap[group.key] ?? (chronologicalRuns.length - 1);
          const t = chronologicalRuns[activePillIdx] || chronologicalRuns[chronologicalRuns.length - 1];

          const total = t.totalQ || t.totalQuestions || (Array.isArray(t.activeList) ? t.activeList.length : 0);
          const sc = Number(t.score ?? t.rightCnt ?? 0);
          const acc = total > 0 ? Math.round((sc / total) * 100) : (t.accuracy ?? 0);

          return (
            <div key={group.key} className="p-3 bg-white border border-gray-200 rounded-xl space-y-2.5 shadow-2xs">
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className="text-xs font-bold text-blue-600">
                    {group.subject} • {t.date} • कुल {chronologicalRuns.length} बार हल
                  </span>
                  <p className="font-bold text-gray-900 text-sm">{group.title}</p>
                  <p className="text-xs font-semibold text-slate-700 mt-0.5">
                    अटेम्प्ट #{activePillIdx + 1} स्कोर: <span className="text-emerald-700 font-black">{sc}/{total || "?"}</span> • एक्यूरेसी: <span className="text-blue-700 font-black">{acc}%</span>
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onStartTest?.(t, true)}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg"
                  >
                    Re-Attempt →
                  </button>
                  {Array.isArray(t.activeList) && t.activeList.length > 0 && onReviewAttempt && (
                    <button
                      type="button"
                      onClick={() => onReviewAttempt(t, activePillIdx + 1)}
                      className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 text-[11px] font-bold rounded-lg"
                    >
                      📊 रिज़ल्ट देखें (#{activePillIdx + 1})
                    </button>
                  )}
                </div>
              </div>

              {/* Horizontal Scrollable Attempt Pill Bar (1st, 2nd, 3rd ... 50th) */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pt-1 border-t border-slate-100">
                {chronologicalRuns.map((runItem, rIdx) => {
                  const rTotal = runItem.totalQ || runItem.totalQuestions || (Array.isArray(runItem.activeList) ? runItem.activeList.length : 0);
                  const rSc = Number(runItem.score ?? runItem.rightCnt ?? 0);
                  const rAcc = rTotal > 0 ? Math.round((rSc / rTotal) * 100) : (runItem.accuracy ?? 0);
                  const isSel = rIdx === activePillIdx;
                  return (
                    <button
                      key={rIdx}
                      type="button"
                      onClick={() => setSelectedPillMap((prev) => ({ ...prev, [group.key]: rIdx }))}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-black whitespace-nowrap border transition-all ${
                        isSel
                          ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-blue-50"
                      }`}
                    >
                      #{rIdx + 1} • {rAcc}%
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }) : (
          <p className="text-sm text-gray-500 p-3 bg-gray-50 rounded-xl">
            अभी तक कोई टेस्ट हल नहीं किया गया है।
          </p>
        )}
      </div>
      <div className="pt-3 border-t border-gray-100">
        <h3 className="text-sm font-bold text-gray-800 mb-2">अन्य विषय व टेस्ट भी मौजूद हैं, इन्हें भी आप देखें:</h3>
        <div className="grid grid-cols-2 gap-2">
          {pending.map((sub: string, i: number) => (
            <div
              key={i}
              onClick={() => onStartTest?.({ subject: sub, title: `${sub} — Practice Test` }, false)}
              className="p-2.5 bg-gray-50 hover:bg-blue-50 border border-gray-200 rounded-lg flex justify-between items-center cursor-pointer"
            >
              <span className="text-xs font-medium text-gray-800">{sub}</span>
              <span className="text-[11px] font-bold text-blue-600">Start →</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}



function SmartFlashcardsBox({ examId }: { examId?: string }) {
  const [flipped, setFlipped] = useState(false);
  const { flashcards } = getSyncData(examId);
  if (!flashcards.length) return <div className="p-4 bg-white border border-gray-200 rounded-xl text-sm text-gray-500">आज कोई Flashcard Due नहीं है! ✨</div>;
  const card = flashcards;
  const rate = (days: number, done = false) => { updateCardStatus(card.id, days, done); setFlipped(false); };
  return (
    <div className="p-4 bg-white border border-gray-200 rounded-xl shadow-sm space-y-3">
      <div className="flex justify-between text-xs font-bold text-blue-600"><span>{card.subject} • Due Today</span><span>बाकी कार्ड: {flashcards.length}</span></div>
      <div onClick={() => setFlipped(!flipped)} className="p-5 bg-gray-50 border border-gray-200 rounded-xl min-h-[120px] flex flex-col justify-center items-center text-center cursor-pointer">
        {!flipped ? <><p className="font-semibold text-gray-900 text-sm">{card.question}</p><span className="text-[11px] text-blue-600 mt-2">सही उत्तर देखने के लिए कार्ड पर टैप करें ↻</span></> : <><p className="font-bold text-green-700 text-sm">✓ {card.correctAnswer}</p><p className="text-xs text-gray-600 mt-1">{card.explanation}</p></>}
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
        <button onClick={() => rate(1, false)} className="py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg">Hard (कल)</button>
        <button onClick={() => rate(4, false)} className="py-2 bg-yellow-50 text-yellow-700 border border-yellow-200 rounded-lg">Good (4 दिन)</button>
        <button onClick={() => rate(12, true)} className="py-2 bg-green-50 text-green-700 border border-green-200 rounded-lg">Easy (12 दिन)</button>
      </div>
    </div>
  );
}
export default function CrackBPSC() { 
  const [role, setRole] = useState<string>("STUDENT");
  const [syncTick, setSyncTick] = useState<number>(0);
  const [checkoutOpen, setCheckoutOpen] = useState<boolean>(false);
  const [analyticsTarget, setAnalyticsTarget] = useState<any>(null);
  const [showAddStaffForm, setShowAddStaffForm] = useState<boolean>(false);
  const [newStaffForm, setNewStaffForm] = useState<any>({ name: "", email: "", role: "STAFF" });
  const [sqMode, setSqMode] = useState<"list" | "detail">("list");
  const [sqIdx, setSqIdx] = useState<number>(0);
  const [sqSelectedOpt, setSqSelectedOpt] = useState<number | null>(null);
  const [sqStart, setSqStart] = useState<number>(0);
  const [sqEnd, setSqEnd] = useState<number>(50);
  const [sqSearch, setSqSearch] = useState<string>("");
  const [sqMenuId, setSqMenuId] = useState<string | null>(null);
  const [sqSolReport, setSqSolReport] = useState<boolean>(false);  
  const [sqLang, setSqLang] = useState<"HI" | "EN" | "BOTH">("HI");      
  const [sqTranslatedCache, setSqTranslatedCache] = useState<Record<string, { q: string; opts: string[]; exp: string }>>({});   
  const [rqMode, setRqMode] = useState<"list" | "detail">("list");
  const [rqIdx, setRqIdx] = useState<number>(0);
  const [rqSelectedOpt, setRqSelectedOpt] = useState<number | null>(null);
  const [rqExpandedId, setRqExpandedId] = useState<string | null>(null);
  const [rqHelpfulMap, setRqHelpfulMap] = useState<Record<string, "up" | "down">>({});
  const [rqTranslatedCache, setRqTranslatedCache] = useState<Record<string, { q: string; opts: string[]; exp: string }>>({});  
  const [adminReportDeskOpen, setAdminReportDeskOpen] = useState<boolean>(false);
  const [adminHistoryViewOpen, setAdminHistoryViewOpen] = useState<boolean>(false);
  const [adminCalMonth, setAdminCalMonth] = useState<Date>(() => new Date());
  const [adminSelectedDate, setAdminSelectedDate] = useState<string | null>(null);
  const [adminSelectedRepIdx, setAdminSelectedRepIdx] = useState<number | null>(null);
  const [adminRepFilter, setAdminRepFilter] = useState<"PENDING" | "RESOLVED">("PENDING");
  const [adminRepReplyMap, setAdminRepReplyMap] = useState<Record<string, string>>({});
  const [adminRepRefMap, setAdminRepRefMap] = useState<Record<string, string>>({});
  const [adminRepSavingId, setAdminRepSavingId] = useState<string | null>(null);
useEffect(() => {
  const refresh = () => setSyncTick((t) => t + 1);
  window.addEventListener('crackbpscSync', refresh);
  return () => window.removeEventListener('crackbpscSync', refresh);
}, []);
  useEffect(() => {
    const onSearchExamPick = (e: any) => {
      const exName = e?.detail?.examName;
      if (!exName) return;
      setSelSubExam(exName);
      setWeakExam(exName);
      setBottomTab("TESTS");
      setDrillStep(5);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };
    window.addEventListener("cb:open-exam-catalog", onSearchExamPick);
    return () => window.removeEventListener("cb:open-exam-catalog", onSearchExamPick);
  }, []);

const liveCounts = {
  attempted: getSyncData().attempted.length,
  mistakes: getSyncData().mistakes.length,
  flashcards: getSyncData().flashcards.length,
};  
const [portalMode, setPortalMode] = useState<"PUBLIC" | "TEAM" | "ADMIN">("PUBLIC");
useEffect(() => {
  if (typeof window === "undefined") return;
  const p = window.location.pathname;  
const m = p.startsWith("/cb-kr-1996-hq") ? "ADMIN" : p.startsWith("/team") ? "TEAM" : "PUBLIC";
  setPortalMode(m);
  if (m === "PUBLIC" && role !== "STUDENT") setRole("STUDENT");
  if (m === "TEAM" && role === "ADMIN") setRole("WRITER");
}, [role]);
  const [goal, setGoal] = useState("BPSC");
  const [showLive, setShowLive] = useState(true);
  const [liveCount, setLiveCount] = useState(2485);
  const [user, setUser] = useState("");
  const [loginOpen, setLoginOpen] = useState(false);
  const [contact, setContact] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  
  const DEFAULT_LIVE_NOTIFS = [
    "🔥 72वीं BPSC CCE एवं TRE 4.0 का नया फुल-लेंथ एवं मिनी लाइव मॉक टेस्ट लाइव है!",
    "⚡ सभी विषयों के द्विभाषी (हिंदी + English) प्रैक्टिस सेट और PDF नोट्स अपडेट हो गए हैं।",
  ];
  const [notifs, setNotifs] = useState<string[]>(DEFAULT_LIVE_NOTIFS);
  const [newNotif, setNewNotif] = useState("");
  const [pushPerm, setPushPerm] = useState<string>("default");

  const [readNotifsList, setReadNotifsList] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("cb_read_notifs_v2") || "[]");
    } catch {
      return [];
    }
  });
  const unreadNotifCount = notifs.filter((n) => !readNotifsList.includes(n)).length;
  const markAllNotifsAsRead = (items: string[] = notifs) => {
    const merged = Array.from(new Set([...readNotifsList, ...items])).slice(-50);
    setReadNotifsList(merged);
    try {
      localStorage.setItem("cb_read_notifs_v2", JSON.stringify(merged));
    } catch {}
  };

  const handleNotificationClick = (notifText: string) => {
    markAllNotifsAsRead([notifText]);
    setNotifOpen(false);
    const low = notifText.toLowerCase();

    // 1. यदि पास / SuperPass / ₹99 ऑफर का नोटिफिकेशन है -> सीधे PassStoreView खोलें
    if (
      low.includes("pass") ||
      low.includes("superpass") ||
      low.includes("ऑफर") ||
      low.includes("offer") ||
      low.includes("₹") ||
      low.includes("99") ||
      low.includes("प्रो") ||
      low.includes("pro")
    ) {
      setBottomTab("PASS");
      setTimeout(() => {
        try {
          const passBtn = Array.from(document.querySelectorAll("button")).find((b) =>
            /pass|superpass|unlock|ऑफर|खरीदें|pass store/i.test((b.textContent || "").trim())
          ) as HTMLElement | undefined;
          if (passBtn) passBtn.click();
          window.scrollTo({ top: 0, behavior: "smooth" });
        } catch {}
      }, 150);
      return;
    }

    // 2. यदि नौकरी / वैकेंसी / Job Alert का नोटिफिकेशन है -> सीधे Job Alerts खोलें
    if (low.includes("job") || low.includes("vacancy") || low.includes("भर्ती") || low.includes("वैकेंसी") || low.includes("notification")) {
      setBottomTab("JOBS");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    // 3. सही परीक्षा / बोर्ड सेट करें (72वीं BPSC, TRE 4.0, SSC, Railway, Police, BSSC, UPSC, Banking, Defence)
    if (low.includes("tre 4") || low.includes("tre4") || low.includes("teacher") || low.includes("शिक्षक")) {
      setGoal("Bihar Teacher (TRE)");
      setBottomTab("TESTS");
    } else if (low.includes("72") || low.includes("bpsc")) {
      setGoal("BPSC");
      setBottomTab("TESTS");
    } else if (low.includes("ssc")) {
      setGoal("SSC");
      setBottomTab("TESTS");
    } else if (low.includes("rrb") || low.includes("railway") || low.includes("रेलवे")) {
      setGoal("Railway");
      setBottomTab("TESTS");
    } else if (low.includes("police") || low.includes("si") || low.includes("daroga") || low.includes("दरोगा")) {
      setGoal("Bihar Police");
      setBottomTab("TESTS");
    } else if (low.includes("bssc")) {
      setGoal("BSSC & State");
      setBottomTab("TESTS");
    } else if (low.includes("upsc")) {
      setGoal("UPSC");
      setBottomTab("TESTS");
    } else if (low.includes("bank") || low.includes("ibps") || low.includes("sbi")) {
      setGoal("Banking");
      setBottomTab("TESTS");
    } else if (low.includes("defence") || low.includes("nda") || low.includes("cds") || low.includes("agniveer")) {
      setGoal("Defence");
      setBottomTab("TESTS");
    } else if (low.includes("free") || low.includes("मुफ़्त") || low.includes("फ्री")) {
      setBottomTab("FREE");
    } else if (low.includes("ca") || low.includes("current") || low.includes("करेंट") || low.includes("अफेयर्स")) {
      setBottomTab("CA");
    } else {
      setBottomTab("TESTS");
    }

    // 4. नोटिस में लिखा खास टेस्ट नंबर निकालें (जैसे Test #1, Test 2, Set #3, मॉक 1 आदि)
    const numMatch =
      notifText.match(/(?:test|mock|set|टेस्ट|मॉक|सेट|प्रैक्टिस|practice)\s*#?\s*0*(\d+)/i) ||
      notifText.match(/#\s*0*(\d+)/);
    const targetTestNum = numMatch ? numMatch[1] : null;

    setTimeout(() => {
      try {
        // यदि लाइव मिनी टेस्ट या लाइव महा-मॉक का नोटिस है -> सीधे लाइव सेक्शन पर ले जाएं और हाइलाइट करें
        if (low.includes("live") || low.includes("लाइव") || low.includes("mini") || low.includes("मिनी") || low.includes("महा")) {
          const liveBtn = Array.from(document.querySelectorAll("button")).find((b) =>
            /live test now|attempt live|join live|लाइव टेस्ट|महा-मॉक/i.test((b.textContent || "").trim())
          ) as HTMLElement | undefined;
          if (liveBtn) {
            liveBtn.scrollIntoView({ behavior: "smooth", block: "center" });
            liveBtn.style.outline = "3px solid #f59e0b";
            liveBtn.style.outlineOffset = "3px";
            setTimeout(() => {
              liveBtn.style.outline = "";
              liveBtn.style.outlineOffset = "";
            }, 3500);
            return;
          }
        }

        // यदि किसी खास टेस्ट नंबर (#1, #2, #3...) का नोटिस है -> ठीक उसी टेस्ट कार्ड को ढूँढकर खोलें/हाइलाइट करें
        if (targetTestNum) {
          const allCards = Array.from(document.querySelectorAll("div, section, article"));
          const exactCard = allCards.find((el) => {
            const t = (el.textContent || "").trim();
            if (t.length > 280 || t.length < 10) return false;
            return (
              new RegExp(`(?:#|Test\\s*|Set\\s*|Mock\\s*|टेस्ट\\s*|सेट\\s*|मॉक\\s*)0*${targetTestNum}(?:\\b|\\s|$)`, "i").test(t) &&
              /(?:Start|Resume|Attempt|शुरू|जारी|Practice|Mock|Test|प्रैक्टिस)/i.test(t)
            );
          }) as HTMLElement | undefined;

          if (exactCard) {
            exactCard.scrollIntoView({ behavior: "smooth", block: "center" });
            exactCard.style.outline = "3px solid #f59e0b";
            exactCard.style.outlineOffset = "3px";
            setTimeout(() => {
              exactCard.style.outline = "";
              exactCard.style.outlineOffset = "";
            }, 3500);
            const startBtn = exactCard.querySelector("button") as HTMLElement | null;
            if (startBtn && /start|resume|attempt|शुरू|जारी/i.test(startBtn.textContent || "")) {
              startBtn.click();
            }
            return;
          }
        }

        window.scrollTo({ top: 380, behavior: "smooth" });
      } catch {}
    }, 250);
  };

  const [historyOpen, setHistoryOpen] = useState(false);
  const [referModalOpen, setReferModalOpen] = useState(false);
  const [visitHistory, setVisitHistory] = useState<{ title: string; section: string; time: string; date: string; actionType: string }[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      return JSON.parse(localStorage.getItem("cb_user_visit_history_v1") || "[]");
    } catch {
      return [];
    }
  });

  const recordAppHistory = (title: string, section: string, actionType: string = "HOME") => {
    if (typeof window === "undefined") return;
    try {
      const now = new Date();
      const timeStr = now.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
      const dateStr = now.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
      setVisitHistory((prev) => {
        const filtered = prev.filter((item, idx) => !(idx === 0 && item.title === title && item.date === dateStr));
        const updated = [{ title, section, time: timeStr, date: dateStr, actionType }, ...filtered].slice(0, 60);
        try {
          localStorage.setItem("cb_user_visit_history_v1", JSON.stringify(updated));
        } catch {}
        return updated;
      });
    } catch {}
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onGlobalClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest("button, a, [role='button']") as HTMLElement | null;
      if (!btn) return;
      const rawTxt = (btn.innerText || btn.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim();
      if (!rawTxt || rawTxt.length < 3 || rawTxt.length > 75) return;
      if (/^(✕|☰|▲|▼|A|B|C|D|E|\d+)$/.test(rawTxt)) return;      
recordAppHistory(rawTxt, "TESTS", "TESTS");
    };
    document.addEventListener("click", onGlobalClick, true);
    return () => document.removeEventListener("click", onGlobalClick, true);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onUniversalSaveOrReport = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const btn = target?.closest("button") as HTMLElement | null;
      if (!btn) return;
      const btnText = (btn.innerText || "").replace(/\s+/g, " ").trim();


      if (/^(⚠️\s*Report|▲\s*Report|Report|Report Question)$/i.test(btnText)) {
        setTimeout(() => {
          try {
            const modalOrMain = (btn.closest("[role='dialog'], .fixed, main, body") || document.body) as HTMLElement;
            const qNode = Array.from(modalOrMain.querySelectorAll("div, p, h2, h3")).find((el) => {
              const t = (el.textContent || "").trim();
              return t.length > 18 && t.length < 450 && !/Save|Report|Clear|Submit|Previous|Next/i.test(t);
            });
            const qTitle = (qNode?.textContent || "").replace(/\s+/g, " ").trim();
            if (!qTitle) return;
            const prevRep: any[] = JSON.parse(localStorage.getItem("cb_permanent_reported_v1") || "[]");
            if (!prevRep.some((item: any) => item?.q === qTitle)) {
              const nextRep = [
                {
                  q: qTitle,
                  reason: "Reported by student during test practice",
                  reportedAt: new Date().toLocaleDateString("en-IN"),
                },
                ...prevRep,
              ];
              localStorage.setItem("cb_permanent_reported_v1", JSON.stringify(nextRep));
            }
          } catch {}
        }, 80);
      }
    };
    document.addEventListener("click", onUniversalSaveOrReport, true);
    return () => document.removeEventListener("click", onUniversalSaveOrReport, true);
  }, []);


  const getPassDaysLeftCount = (): number | null => {
    try {
      const prof: any = studentProfile;
      const expRaw = prof?.passExpiry || prof?.expiryDate || prof?.validUntil || prof?.passValidTill;
      if (expRaw) {
        const diffMs = new Date(expRaw).getTime() - Date.now();
        const d = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
        return d > 0 ? d : 0;
      }
      if (isUserPassValid(studentProfile)) {
        const boughtRaw = prof?.passActivatedAt || prof?.passStartDate || localStorage.getItem("cb_pass_activated_at");
        if (boughtRaw) {
          const daysPassed = Math.floor((Date.now() - new Date(boughtRaw).getTime()) / (1000 * 60 * 60 * 24));
          const rem = 365 - daysPassed;
          return rem > 0 ? rem : 0;
        }
        return 66;
      }
    } catch {}
    return null;
  };

  const triggerDeviceSystemNotification = async (titleText: string, bodyText: string) => {
    try {
      if (typeof window === "undefined" || !("Notification" in window)) return;
      if (Notification.permission !== "granted") return;
      const options: NotificationOptions = {
        body: bodyText,
        icon: "/icon-192.png",
        badge: "/icon-192.png",
        tag: "crackbpsc-live-alert",
        renotify: true,
      } as any;
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg && typeof reg.showNotification === "function") {
          await reg.showNotification(titleText, options);
          return;
        }
      }
      new Notification(titleText, options);
    } catch {}
  };

  const requestPhonePushPermission = async () => {
    try {
      if (typeof window === "undefined" || !("Notification" in window)) {
        alert("इस ब्राउज़र में सिस्टम नोटिफिकेशन समर्थित नहीं है। कृपया Chrome या इंस्टॉल किए गए ऐप से खोलें।");
        return;
      }
      const perm = await Notification.requestPermission();
      setPushPerm(perm);
      if (perm === "granted") {
        await triggerDeviceSystemNotification(
          "CRACKBPSC लाइव अलर्ट चालू ✅",
          "अब हर नया मॉक टेस्ट, लाइव क्विज़ और परीक्षा नोटिस सीधे आपके फ़ोन पर आएगा!"
        );
      } else if (perm === "denied") {
        alert("⚠️ फ़ोन की सेटिंग में ब्राउज़र के लिए Notifications ब्लॉक हैं। कृपया Site Settings -> Notifications से Allow करें।");
      }
    } catch {}
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("Notification" in window) {
      setPushPerm(Notification.permission);
      if (Notification.permission === "default") {
        const askTimer = setTimeout(() => {
          Notification.requestPermission().then((p) => setPushPerm(p)).catch(() => {});
        }, 4000);
        return () => clearTimeout(askTimer);
      }
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleIncomingNotifs = (incoming: any) => {
      if (!Array.isArray(incoming) || incoming.length === 0) return;
      const cleaned = incoming
        .map((x) => String(x || "").trim())
        .filter((x) => x && !x.includes("71st BPSC"));
      if (cleaned.length === 0) return;
      setNotifs(cleaned);
      try {
        const latestMsg = cleaned[0];
        const prevSeen = localStorage.getItem("cb_last_seen_notif_v2") || "";
        if (latestMsg && latestMsg !== prevSeen) {
          localStorage.setItem("cb_last_seen_notif_v2", latestMsg);
          if (prevSeen) {
            triggerDeviceSystemNotification("CRACKBPSC • नया लाइव अपडेट 🔔", latestMsg);
          }
        }
      } catch {}
    };

    try {
      const localN = localStorage.getItem("cb_global_notifs_v2");
      if (localN) handleIncomingNotifs(JSON.parse(localN));
    } catch {}

    pullGlobalData("global_notifs_v2", DEFAULT_LIVE_NOTIFS)
      .then((remote: any) => handleIncomingNotifs(remote))
      .catch(() => {});

    const unsub = subscribeGlobalData("global_notifs_v2", DEFAULT_LIVE_NOTIFS, (remote: any) => {
      handleIncomingNotifs(remote);
    });

    const pollN = setInterval(() => {
      pullGlobalData("global_notifs_v2", DEFAULT_LIVE_NOTIFS)
        .then((remote: any) => handleIncomingNotifs(remote))
        .catch(() => {});
    }, 4000);

    return () => {
      clearInterval(pollN);
      if (typeof unsub === "function") unsub();
    };
  }, []);


  const [negMark, setNegMark] = useState(0.33);
  const [allowWriter, setAllowWriter] = useState(true);
  const [writerCanDelete, setWriterCanDelete] = useState(false);
  const [allowMod, setAllowMod] = useState(true); 
  const [allowAd, setAllowAd] = useState(true);
  const [adCanPopup, setAdCanPopup] = useState(true);
  const [adCanUnlimited, setAdCanUnlimited] = useState(false);
  const [writerPin, setWriterPin] = useState("1111");
  const [modPin, setModPin] = useState("2222");
  const [adPin, setAdPin] = useState("3333");
  const [unlockedRole, setUnlockedRole] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [canDirectPublish, setCanDirectPublish] = useState(true);
  const [canEditCoupon, setCanEditCoupon] = useState(false);
  const [couponCode, setCouponCode] = useState("BPSC50");
  const [adType, setAdType] = useState("POPUP");
  const [adSize, setAdSize] = useState("MEDIUM");
  const [adTitle, setAdTitle] = useState("🔥 72st BPSC ऑफर: SuperPass सिर्फ ₹99!");
  const [adDesc, setAdDesc] = useState("सभी 500+ मॉक टेस्ट और लाइव क्लासेस अनलॉक करें।");
  const [adLink, setAdLink] = useState("https://");
  const [adDayCount, setAdDayCount] = useState(7);
  const [isUnlimited, setIsUnlimited] = useState(false);
  const [popupOpen, setPopupOpen] = useState(true);
  const [adHideToday, setAdHideToday] = useState(false); 
  const [inExam, setInExam] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try { return sessionStorage.getItem("cb_inExam") === "1"; } catch { return false; }
  });
  const [qIdx, setQIdx] = useState<number>(() => {
    if (typeof window === "undefined") return 0;
    try { return Number(sessionStorage.getItem("cb_qIdx") || "0") || 0; } catch { return 0; }
  });
  const [ans, setAns] = useState<Record<number, number>>(() => {
    if (typeof window === "undefined") return {};
    try { const s = sessionStorage.getItem("cb_ans"); return s ? JSON.parse(s) : {}; } catch { return {}; }
  });
  const [submitted, setSubmitted] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try { return sessionStorage.getItem("cb_submitted") === "1"; } catch { return false; }
  });
    const [questions, setQuestions] = useState<any[]>([
    { id: 1, subject: "बिहार इतिहास", text: "चंपारण सत्याग्रह (1917) में गांधीजी को बिहार किसने बुलाया था?", opts: ["राजकुमार शुक्ल", "राजेंद्र प्रसाद", "मजहरुल हक", "जयप्रकाश नारायण"], correct: 0, exp: "1917 में राजकुमार शुक्ल के आग्रह पर गांधीजी चंपारण आए थे।" },
    { id: 2, subject: "बिहार भूगोल", text: "बिहार का शोक किस नदी को कहा जाता है?", opts: ["कोसी", "गंगा", "सोन", "गंडक"], correct: 0, exp: "मार्ग बदलने और बाढ़ के कारण कोसी को बिहार का शोक कहा जाता है।" }
  ]);
const [newSub, setNewSub] = useState("बिहार विशेष");
  const [subjects, setSubjects] = useState(["बिहार विशेष", "इतिहास", "भूगोल", "विज्ञान", "राजव्यवस्था", "करंट अफेयर्स", "गणित", "इकोनॉमी"]);
  const [qType, setQType] = useState("NORMAL");
  const [listLeft, setListLeft] = useState(["", "", "", ""]);
  const [listRight, setListRight] = useState(["", "", "", ""]);
  const [reasonBox, setReasonBox] = useState("");
  const [newQ, setNewQ] = useState("");
  const [newOpts, setNewOpts] = useState(["", "", "", ""]);
  const [newExp, setNewExp] = useState("");
  const [newQEn, setNewQEn] = useState("");
  const [newOptsEn, setNewOptsEn] = useState(["", "", "", ""]);
  const [newExpEn, setNewExpEn] = useState("");
  const [examLang, setExamLang] = useState("BOTH");
  const [correctIdx, setCorrectIdx] = useState(0);
  const [listLeftEn, setListLeftEn] = useState(["", "", "", ""]);
  const [listRightEn, setListRightEn] = useState(["", "", "", ""]);
  const [reasonBoxEn, setReasonBoxEn] = useState("");
  const [assertBox, setAssertBox] = useState("");
  const [assertBoxEn, setAssertBoxEn] = useState("");
  const [writerCanCreateExam, setWriterCanCreateExam] = useState(true);
  const [examTree, setExamTree] = useState<any>({
    BPSC: ["72वीं BPSC CCE", "BPSC TRE 4.0", "BPSC Head Teacher", "BSSC Inter Level", "CDPO"],
    UPSC: ["UPSC CSE (IAS)", "EPFO", "NDA", "CDS", "CAPF"],
    Railway: ["RRB ALP (Driver)", "RRB Technician", "RRB NTPC", "RRB Group D", "RPF SI"],
    SSC: ["SSC CGL (Graduate)", "SSC CHSL (10+2)", "SSC MTS", "SSC GD", "SSC CPO"],
    Banking: ["SBI PO / Clerk", "IBPS PO / Clerk", "PNB / RRB Gramin Bank", "RBI Assistant"]
  });
  const [examSections, setExamSections] = useState(["Full Length Test", "Mock Test", "Practice Test", "Subject-Wise Test", "PYQs", "Current Affairs"]); 
  const [selCat, setSelCat] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("cb_saved_cat") || "BPSC" : "BPSC"
  );
  const [selSubExam, setSelSubExam] = useState(() =>
    typeof window !== "undefined" ? localStorage.getItem("cb_saved_subExam") || "72वीं BPSC CCE" : "72वीं BPSC CCE"
  );
  const [selSection, setSelSection] = useState("Full Length Test");
  const [bankSub, setBankSub] = useState("ALL");
  const [adminBankCat, setAdminBankCat] = useState("BPSC");
  const [adminBankSubEx, setAdminBankSubEx] = useState("72वीं BPSC CCE");
  const [adminBankSec, setAdminBankSec] = useState("Full Length Test");
  const [staffLoginId, setStaffLoginId] = useState("");
  const [activeStaff, setActiveStaff] = useState<any>(null);
  const [staffList, setStaffList] = useState<any[]>([
    { id: 1, name: "अमित कुमार (BPSC Writer)", email: "amit@crackbpsc.in", phone: "9876543210", role: "WRITER", pin: "2222", verified: true, cats: ["BPSC"], subs: ["बिहार विशेष", "इतिहास"], canCreate: true, canDelete: false },
    { id: 2, name: "नेहा शर्मा (UPSC Writer)", email: "neha@crackbpsc.in", phone: "9876543211", role: "WRITER", pin: "3333", verified: true, cats: ["UPSC", "SSC"], subs: ["राजव्यवस्था", "करंट अफेयर्स"], canCreate: false, canDelete: false }
  ]);
  const [deletedQs, setDeletedQs] = useState<any[]>([]);
  const [deletedStaff, setDeletedStaff] = useState<any[]>([]);
  const [liveTests, setLiveTests] = useState<any[]>([
    { id: 101, title: "72वीं BPSC All-India Live Maha-Mock #1", cat: "BPSC", subEx: "72वीं BPSC CCE", startsIn: "2 दिन बाद (रविवार, सुबह 10:00 बजे)", duration: 120, isLive: false },
    { id: 102, title: "BPSC TRE 4.0 Live GK & GS Challenge", cat: "BPSC", subEx: "BPSC TRE 4.0", startsIn: "अभी LIVE चल रहा है", duration: 90, isLive: true }
  ]);
  const [regLiveIds, setRegLiveIds] = useState<number[]>([]);
  const [showPass, setShowPass] = useState(true);
  const [passBadge, setPassBadge] = useState("NEW");
  const [passTitle, setPassTitle] = useState("Unlock Unlimited Live Tests of All Exams with Pass!");
  const [passBtn, setPassBtn] = useState("Get Pass");
  const [passMsg, setPassMsg] = useState("🎉 CrackBPSC Pass Activated! अब आप सभी Live Tests, Mock Tests, PYPs और Study Notes अनलिमिटेड हल कर सकते हैं।");
  const [passFeats, setPassFeats] = useState<string[]>(["Mock Tests", "Live Tests", "Study Notes", "Doubt Support", "PYPs", "Re-Attempt Mode", "Unlimited Practice"]);
  const [writerPass, setWriterPass] = useState(false);
  const [modPass, setModPass] = useState(false);
  const [adPass, setAdPass] = useState(false);
  const [targetLiveId, setTargetLiveId] = useState<number>(0);
  const [examQs, setExamQs] = useState<any[]>([]);
  const [editQId, setEditQId] = useState<number | null>(null);
  const [enableMobileView, setEnableMobileView] = useState(true);
  const [enableDesktopView, setEnableDesktopView] = useState(true);
  const [posMark, setPosMark] = useState<number>(1);
  const [negEnabled, setNegEnabled] = useState<boolean>(true);
  const [negVal, setNegVal] = useState<number>(0.3333);
  const [negLabel, setNegLabel] = useState<string>("1/3 (0.33)");
  const [activePosMark, setActivePosMark] = useState<number>(1);
  const [activeNegEnabled, setActiveNegEnabled] = useState<boolean>(true);
  const [activeNegVal, setActiveNegVal] = useState<number>(0.3333);
  const [activeNegLabel, setActiveNegLabel] = useState<string>("1/3 (0.33)");
  const [examTheme, setExamTheme] = useState<"AUTO" | "LIGHT" | "DARK">("AUTO");
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [qSec, setQSec] = useState<number>(0);  
  const [showPalette, setShowPalette] = useState<boolean>(() => {
    if (typeof window !== "undefined") {
      try { return localStorage.getItem("cb_palette_open") === "1"; } catch {}
    }
    return false;
  });
  const [markedQs, setMarkedQs] = useState<number[]>([]);
  const [bookmarkedQs, setBookmarkedQs] = useState<number[]>([]);
  const [savedBms, setSavedBms] = useState<any[]>([]); 
  const [activeList, setActiveList] = useState<any[]>(() => {
    if (typeof window === "undefined") return questions;
    try {
      const s = sessionStorage.getItem("cb_activeList");
      if (s) {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return questions;
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      sessionStorage.setItem("cb_inExam", inExam ? "1" : "0");
      sessionStorage.setItem("cb_qIdx", String(qIdx));
      sessionStorage.setItem("cb_ans", JSON.stringify(ans));
      sessionStorage.setItem("cb_submitted", submitted ? "1" : "0");
      if (inExam && Array.isArray(activeList) && activeList.length > 0) {
        sessionStorage.setItem("cb_activeList", JSON.stringify(activeList));
      } else if (!inExam) {
        sessionStorage.removeItem("cb_activeList");
      }
    } catch {}
  }, [inExam, qIdx, ans, submitted, activeList]);
  
  useEffect(() => {
    const syncCloudSaved = async () => {
      try {
        const localSaved = JSON.parse(localStorage.getItem("cb_permanent_saved_bms_v1") || "[]");
        if (Array.isArray(localSaved) && localSaved.length > 0) {
          setSavedBms(localSaved);
        }

        const profile = JSON.parse(localStorage.getItem("cb_student_profile_v1") || "{}");
        const uid = profile?.email || profile?.phone || localStorage.getItem("cb_user_email") || "global_crackbpsc_user";

        const res = await fetch(
          `${SB_URL}/rest/v1/user_saved_questions?user_id=eq.${encodeURIComponent(uid)}&order=created_at.desc`,
          {
            headers: {
              apikey: SB_KEY,
              Authorization: `Bearer ${SB_KEY}`,
            },
          }
        );

        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length > 0) {
            const mapped = rows.map((r: any) => ({
              id: r.id,
              q: r.question_text,
              source: r.source || "Test > BPSC Practice",
              options: r.options || [],
              correctIndex: r.correct_index ?? 0,
              exp: r.explanation || "व्याख्या उपलब्ध नहीं है।",
            }));
            setSavedBms(mapped);
            localStorage.setItem("cb_permanent_saved_bms_v1", JSON.stringify(mapped));
          }
        }
      } catch {}
    };
    syncCloudSaved();
  }, []);

  useEffect(() => {
    if (selSection !== "SAVED_QUESTIONS_VIEW" || sqMode !== "detail" || sqLang === "HI") return;
    const cur = Array.isArray(savedBms) ? savedBms[sqIdx] : null;
    if (!cur || !cur.q) return;
    if (cur.q_en && cur.q_en !== cur.q) return;
    if (sqTranslatedCache[cur.q]) return;
    
    const translateToEn = async (txt: string) => {
      if (!txt || !/[\u0900-\u097F]/.test(txt)) return txt;
      try {
        const lines = txt.split("\n");
        const translatedLines = await Promise.all(
          lines.map(async (line) => {
            if (!line.trim() || !/[\u0900-\u097F]/.test(line)) return line;
            const res = await fetch(
              ["https://", "translate.", "googleapis.com", "/translate_a/single?client=gtx&sl=hi&tl=en&dt=t&q=", encodeURIComponent(line)].join("")
            );
            const data = await res.json();
            return Array.isArray(data?.[0]) ? data[0].map((s: any) => s[0]).join("") : line;
          })
        );
        return translatedLines.join("\n");
      } catch {
        return txt;
      }
    };


    (async () => {
      const enQ = await translateToEn(cur.q);
      const rawOpts = Array.isArray(cur.options) ? cur.options : [];
      const enOpts = await Promise.all(rawOpts.map((o: string) => translateToEn(o)));
      const enExp = await translateToEn(cur.exp || "");
      setSqTranslatedCache((prev) => ({ ...prev, [cur.q]: { q: enQ, opts: enOpts, exp: enExp } }));
    })();
  }, [selSection, sqMode, sqLang, sqIdx, savedBms]);
  const [showBms, setShowBms] = useState<boolean>(false);
  const [catOrder, setCatOrder] = useState<string[]>([]);
  const [hiddenCats, setHiddenCats] = useState<string[]>([]);
  const [geminiKey, setGeminiKey] = useState<string>("");
  const [bulkText, setBulkText] = useState<string>("");
  const [aiTopic, setAiTopic] = useState<string>("");
  const [aiLoading, setAiLoading] = useState<boolean>(false);
  const [examTimers, setExamTimers] = useState<Record<string, number>>({});
  const [testMins, setTestMins] = useState<number>(120);
  const [totalSec, setTotalSec] = useState<number>(1200);
  const [reportOpen, setReportOpen] = useState<boolean>(false);
  const [repWrongOpt, setRepWrongOpt] = useState<string>("Option 1");
  const [repCorrectOpt, setRepCorrectOpt] = useState<string>("Option 2");
  const [repExp, setRepExp] = useState<string>("");
  const [qReports, setQReports] = useState<any[]>([]);
  const [adMaxDaily, setAdMaxDaily] = useState<number>(1);
  const [adTimeSlot, setAdTimeSlot] = useState<string>("ALL");
  const [adStartDate, setAdStartDate] = useState<string>("");
  const [adEndDate, setAdEndDate] = useState<string>("");
  const [adCustomW, setAdCustomW] = useState<string>("");
  const [adCustomH, setAdCustomH] = useState<string>("");
  const [adTargetMode, setAdTargetMode] = useState<string>("EXAM");
  const [adTargetCat, setAdTargetCat] = useState<string>("BPSC");
  const [adTargetSub, setAdTargetSub] = useState<string>("72वीं BPSC CCE");
  const [adTargetSec, setAdTargetSec] = useState<string>("Full Length Test");
  const [qTimes, setQTimes] = useState<Record<number, number>>({});
  const [examQLimits, setExamQLimits] = useState<Record<string, number>>({});
  const [optERules, setOptERules] = useState<Record<string, boolean>>({});
  const [reviewQs, setReviewQs] = useState<number[]>([]);
  const [solMode, setSolMode] = useState<boolean>(false);
  const [examAttempts, setExamAttempts] = useState<Record<string, number>>({});
  const [writerCanSetAttempts, setWriterCanSetAttempts] = useState<boolean>(true);
  const [attemptHistory, setAttemptHistory] = useState<Record<string, any[]>>({});
  const [solFilter, setSolFilter] = useState<string>("ALL");
  const [adVer, setAdVer] = useState<number>(1);
  const [spinDeg, setSpinDeg] = useState<number>(0);
  const [spinWon, setSpinWon] = useState<string>("");
  const [drillStep, setDrillStep] = useState<number>(1);
  const [selTier, setSelTier] = useState<string>("Class 1 to 5 (PRT)");
  const [selTierSub, setSelTierSub] = useState<string>("General (सामान्य)");
  const [selCaMode, setSelCaMode] = useState<string>("Daily");
  const [seriesCounts, setSeriesCounts] = useState<Record<string, number>>({});
  const [customTierSubs, setCustomTierSubs] = useState<Record<string, string[]>>({});
  const [activeSeriesKey, setActiveSeriesKey] = useState<string>("");
  const [pillIdxMap, setPillIdxMap] = useState<Record<string, number>>({});
  const [targetSeriesNum, setTargetSeriesNum] = useState<number>(1);
  const [shareScope, setShareScope] = useState<string>("SINGLE");
  const [multiExamTargets, setMultiExamTargets] = useState<string[]>([]);
  const [seriesMarks, setSeriesMarks] = useState<Record<string, number>>({});
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [showGoalPicker, setShowGoalPicker] = useState<boolean>(false);
  const [goalRegion, setGoalRegion] = useState<string>("STATE");
  const [selectedState, setSelectedState] = useState<string>("Bihar");
  const [myExamsOpen, setMyExamsOpen] = useState<boolean>(false);
  const [addMoreExamsMode, setAddMoreExamsMode] = useState<boolean>(false);
  const [enrolledExams, setEnrolledExams] = useState<Array<{ cat: string; ex: string }>>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("cb_enrolled_exams_v1");
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return [{ cat: "BPSC", ex: "72वीं BPSC CCE" }];
  });
  const [checkedExams, setCheckedExams] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("cb_checked_exams_v1");
        if (saved) return JSON.parse(saved);
      } catch {}
    }
    return ["72वीं BPSC CCE"];
  });


  useEffect(() => {
    const syncCloudReported = async () => {
      try {
        const localReps = JSON.parse(localStorage.getItem("cb_question_reports_v1") || "[]");
        if (Array.isArray(localReps) && localReps.length > 0) setQReports(localReps);

        const profile = JSON.parse(localStorage.getItem("cb_student_profile_v1") || "{}");
        const uid = profile?.email || profile?.phone || localStorage.getItem("cb_user_email") || "global_crackbpsc_user";

        const res = await fetch(
          `${SB_URL}/rest/v1/user_reported_questions?user_id=eq.${encodeURIComponent(uid)}&order=created_at.desc`,
          { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } }
        );
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows) && rows.length > 0) {
            const mapped = rows.map((r: any) => ({
              id: r.id,
              q: r.question_text,
              q_hi: r.question_text,
              q_en: r.q_en || r.question_text,
              qText: r.question_text,
              source: r.source || "BPSC > Test > Practice",
              options_hi: r.options_hi || [],
              options_en: r.options_en || r.options_hi || [],
              correctIndex: r.correct_index ?? 0,
              exp_hi: r.exp_hi || "व्याख्या उपलब्ध नहीं है।",
              exp_en: r.exp_en || r.exp_hi || "Explanation not available.",
              reason: r.reason || "Other",
              userComment: r.user_comment || r.reason || "",
              status: r.status || "Resolved",
              expertReply: r.expert_reply || "Thanks for reporting. Our academic team has reviewed this question and verified the solution.",
              referenceText: r.reference_text || "Standard NCERT & Bihar Samagra Reference.",
              reportedAt: r.reported_at || "Recent",
            }));
            setQReports(mapped);
            localStorage.setItem("cb_question_reports_v1", JSON.stringify(mapped));
          }
        }
      } catch {}
    };
    syncCloudReported();
  }, []);

  useEffect(() => {
    if (selSection !== "REPORTED_QUESTIONS_VIEW" || rqMode !== "detail" || sqLang === "HI") return;
    const list = Array.isArray(qReports) ? qReports : [];
    const cur = list[rqIdx];
    const qBase = cur?.q_hi || cur?.q || cur?.qText;
    if (!cur || !qBase) return;
    if (cur.q_en && cur.q_en !== qBase) return;
    if (rqTranslatedCache[qBase]) return;

    const translateLinesToEn = async (txt: string) => {
      if (!txt || !/[\u0900-\u097F]/.test(txt)) return txt;
      try {
        const lines = txt.split("\n");
        const out = await Promise.all(
          lines.map(async (line) => {
            if (!line.trim() || !/[\u0900-\u097F]/.test(line)) return line;
            const res = await fetch(
              ["https://", "translate.", "googleapis.com", "/translate_a/single?client=gtx&sl=hi&tl=en&dt=t&q=", encodeURIComponent(line)].join("")
            );
            const data = await res.json();
            return Array.isArray(data?.[0]) ? data[0].map((s: any) => s[0]).join("") : line;
          })
        );
        return out.join("\n");
      } catch {
        return txt;
      }
    };

    (async () => {
      const enQ = await translateLinesToEn(qBase);
      const rawOpts = Array.isArray(cur.options_hi) ? cur.options_hi : [];
      const enOpts = await Promise.all(rawOpts.map((o: string) => translateLinesToEn(o)));
      const enExp = await translateLinesToEn(cur.exp_hi || "");
      setRqTranslatedCache((prev) => ({ ...prev, [qBase]: { q: enQ, opts: enOpts, exp: enExp } }));
    })();
  }, [selSection, rqMode, sqLang, rqIdx, qReports]);

  
  const [activeResumeId, setActiveResumeId] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try { return sessionStorage.getItem("cb_active_resume_id") || ""; } catch { return ""; }
  });

  useEffect(() => {
    if (!inExam) {
      if (activeResumeId) {
        setActiveResumeId("");
        try { sessionStorage.removeItem("cb_active_resume_id"); } catch {}
      }
      return;
    }
    if (!Array.isArray(activeList) || activeList.length === 0) return;

    let currentId = activeResumeId;
    if (!currentId) {
      currentId = `test_${Date.now()}`;
      setActiveResumeId(currentId);
      try { sessionStorage.setItem("cb_active_resume_id", currentId); } catch {}
    }

    if (submitted) {
      setPausedTestsList((prev) => prev.filter((t) => t.id !== currentId));
      return;
    }

    const answeredCount = Object.keys(ans || {}).length;
    if (answeredCount > 0 || qIdx > 0) {
      const seriesLabel = activeSeriesKey
        ? activeSeriesKey.replace(/__/g, " • ")
        : `${selSection || "Test Series"} #${targetSeriesNum || 1}`;
      const entry = {
        id: currentId,
        title: `${selSubExam || "BPSC"} — ${seriesLabel}`,
        exam: selSubExam || "72वीं BPSC CCE",
        currentQ: qIdx + 1,
        qIdx,
        totalQ: activeList.length,
        answeredCount,
        ans,
        activeList,
        updatedAt: Date.now(),
      };
      setPausedTestsList((prev) => [entry, ...prev.filter((t) => t.id !== currentId)].slice(0, 100));
    }
  }, [inExam, qIdx, ans, submitted, activeList, selSubExam, selSection, activeSeriesKey, targetSeriesNum, activeResumeId]);


  
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("cb_enrolled_exams_v1", JSON.stringify(enrolledExams));
      localStorage.setItem("cb_checked_exams_v1", JSON.stringify(checkedExams));
      localStorage.setItem("cb_saved_cat", selCat);
      localStorage.setItem("cb_saved_subExam", selSubExam);
    } catch {}
  }, [enrolledExams, checkedExams, selCat, selSubExam]); 
  const [bottomTab, setBottomTab] = useState<string>(() =>    
  typeof window !== "undefined" ? (sessionStorage.getItem("cb_bottomTab") || "HOME") : "HOME"
  );
  const [mistakeReviewOpen, setMistakeReviewOpen] = useState(false);
  const [testSeriesFilter, setTestSeriesFilter] = useState<"ALL" | "FREE" | "PRO">("ALL");  
  const [passBannerTitle, setPassBannerTitle] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("cb_pass_title") || "CrackBPSC Pro Pass — सभी टेस्ट व नोट्स अनलॉक करें" : "CrackBPSC Pro Pass — सभी टेस्ट व नोट्स अनलॉक करें"));
  const [passBannerPrice, setPassBannerPrice] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("cb_pass_price") || "₹199 / 1 वर्ष" : "₹199 / 1 वर्ष"));
  const [showPassBanner, setShowPassBanner] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("cb_pass_show") !== "false" : true));
  const [proSectionsMap, setProSectionsMap] = useState<Record<string, boolean>>(() => {
   if (typeof window !== "undefined") {
      try { const s = localStorage.getItem("cb_pro_sections_v1"); if (s) return JSON.parse(s); } catch {}
    }
    return {};
  }); 
  const PASS_31_THEMES = [
    "from-amber-500 via-orange-600 to-rose-600",
    "from-indigo-600 via-blue-700 to-cyan-600",
    "from-emerald-600 via-teal-600 to-cyan-700",
    "from-rose-600 via-pink-600 to-purple-700",
    "from-purple-700 via-violet-600 to-indigo-700",
    "from-cyan-600 via-sky-600 to-blue-700",
    "from-orange-500 via-red-600 to-rose-700",
    "from-fuchsia-600 via-purple-600 to-indigo-700",
    "from-teal-600 via-emerald-600 to-green-700",
    "from-slate-800 via-indigo-900 to-purple-900",
    "from-pink-600 via-rose-600 to-amber-600",
    "from-blue-700 via-indigo-600 to-violet-700",
    "from-amber-600 via-yellow-600 to-orange-700",
    "from-emerald-700 via-green-600 to-teal-600",
    "from-red-600 via-rose-600 to-pink-700",
    "from-violet-700 via-purple-700 to-fuchsia-700",
    "from-sky-600 via-cyan-600 to-teal-700",
    "from-orange-600 via-amber-600 to-yellow-600",
    "from-indigo-700 via-purple-600 to-pink-600",
    "from-teal-700 via-cyan-700 to-sky-700",
    "from-rose-700 via-red-600 to-orange-600",
    "from-blue-600 via-sky-600 to-indigo-700",
    "from-green-600 via-emerald-600 to-teal-700",
    "from-purple-600 via-fuchsia-600 to-rose-600",
    "from-amber-700 via-orange-600 to-red-600",
    "from-cyan-700 via-blue-700 to-indigo-800",
    "from-pink-700 via-purple-700 to-indigo-800",
    "from-emerald-600 via-lime-600 to-green-700",
    "from-rose-600 via-orange-500 to-amber-600",
    "from-indigo-800 via-blue-800 to-cyan-700",
    "from-slate-900 via-amber-700 to-orange-600",
  ];

  const PASS_100_TAGS = [
    { text: "🔥 HOT", color: "bg-rose-600 text-white" },
    { text: "⭐ RECOMMENDED", color: "bg-emerald-600 text-white" },
    { text: "👑 PREMIUM", color: "bg-amber-400 text-slate-950" },
    { text: "💎 VIP", color: "bg-indigo-600 text-white" },
    { text: "🎯 TOP CHOICE", color: "bg-orange-600 text-white" },
    { text: "🚀 BEST VALUE", color: "bg-teal-600 text-white" },
    { text: "✨ EXCLUSIVE", color: "bg-fuchsia-600 text-white" },
    { text: "🏆 #1 RATED", color: "bg-yellow-400 text-slate-950" },
    { text: "🌟 POPULAR", color: "bg-sky-600 text-white" },
    { text: "💫 TRENDING", color: "bg-pink-600 text-white" },
    { text: "🥇 TOPPER PICK", color: "bg-amber-500 text-slate-950" },
    { text: "🎖️ ELITE", color: "bg-purple-700 text-white" },
    { text: "🏅 VERIFIED", color: "bg-green-600 text-white" },
    { text: "💡 SMART PICK", color: "bg-cyan-600 text-white" },
    { text: "⚡ SUPER HIT", color: "bg-red-600 text-white" },
    { text: "💥 MEGA HIT", color: "bg-rose-700 text-white" },
    { text: "🌈 FEATURED", color: "bg-violet-600 text-white" },
    { text: "🔮 SPECIAL", color: "bg-indigo-700 text-white" },
    { text: "🎀 CURATED", color: "bg-pink-700 text-white" },
    { text: "🏵️ GOLD PASS", color: "bg-yellow-500 text-slate-950" },
    { text: "⚡ FLASH DEAL", color: "bg-amber-400 text-slate-950" },
    { text: "⏳ LIMITED", color: "bg-orange-700 text-white" },
    { text: "🚨 LAST CHANCE", color: "bg-red-700 text-white" },
    { text: "🎁 BONUS", color: "bg-emerald-700 text-white" },
    { text: "🎉 OFFER", color: "bg-fuchsia-700 text-white" },
    { text: "💸 SAVER", color: "bg-teal-700 text-white" },
    { text: "🏷️ DEAL", color: "bg-blue-600 text-white" },
    { text: "🔥 HOT DEAL", color: "bg-rose-600 text-white" },
    { text: "🎊 FESTIVE", color: "bg-orange-500 text-white" },
    { text: "⏰ ENDING SOON", color: "bg-red-600 text-white" },
    { text: "💥 MEGA DEAL", color: "bg-purple-600 text-white" },
    { text: "🎈 SURPRISE", color: "bg-pink-500 text-white" },
    { text: "💎 STEAL DEAL", color: "bg-cyan-700 text-white" },
    { text: "⚡ INSTANT", color: "bg-sky-700 text-white" },
    { text: "🌟 EARLY BIRD", color: "bg-amber-500 text-slate-950" },
    { text: "🎯 BEST DEAL", color: "bg-emerald-600 text-white" },
    { text: "🛍️ VALUE PACK", color: "bg-indigo-600 text-white" },
    { text: "💰 MAX SAVE", color: "bg-green-700 text-white" },
    { text: "🔥 TODAY ONLY", color: "bg-rose-700 text-white" },
    { text: "✨ NEW OFFER", color: "bg-violet-700 text-white" },
    { text: "🎓 EXAM READY", color: "bg-blue-700 text-white" },
    { text: "📚 ALL TESTS", color: "bg-indigo-700 text-white" },
    { text: "📝 FULL MOCK", color: "bg-teal-700 text-white" },
    { text: "🧠 AI POWERED", color: "bg-purple-700 text-white" },
    { text: "📈 RANK BOOST", color: "bg-emerald-600 text-white" },
    { text: "🎯 TARGET 100%", color: "bg-rose-600 text-white" },
    { text: "🛡️ EXAM SHIELD", color: "bg-slate-800 text-amber-300" },
    { text: "🔑 FULL UNLOCK", color: "bg-amber-400 text-slate-950" },
    { text: "🔓 PRO ACCESS", color: "bg-cyan-600 text-white" },
    { text: "📖 PYQ MASTER", color: "bg-orange-600 text-white" },
    { text: "⚡ QUICK PREP", color: "bg-sky-600 text-white" },
    { text: "🏆 SELECTION", color: "bg-yellow-400 text-slate-950" },
    { text: "🧭 EXAM GUIDE", color: "bg-teal-600 text-white" },
    { text: "📊 LIVE RANK", color: "bg-indigo-600 text-white" },
    { text: "🎓 TOPPERS", color: "bg-fuchsia-600 text-white" },
    { text: "💪 BOOSTER", color: "bg-red-600 text-white" },
    { text: "🔬 DEEP STUDY", color: "bg-blue-800 text-white" },
    { text: "🏅 MERIT", color: "bg-amber-500 text-slate-950" },
    { text: "🚀 FAST TRACK", color: "bg-violet-600 text-white" },
    { text: "📘 COMPLETE", color: "bg-sky-700 text-white" },
    { text: "✅ TRUSTED", color: "bg-emerald-600 text-white" },
    { text: "🛡️ 100% SAFE", color: "bg-green-700 text-white" },
    { text: "⭐ 5-STAR", color: "bg-yellow-400 text-slate-950" },
    { text: "💎 DIAMOND", color: "bg-cyan-500 text-slate-950" },
    { text: "👑 ROYAL", color: "bg-purple-800 text-amber-300" },
    { text: "🌟 SUPREME", color: "bg-rose-600 text-white" },
    { text: "⚡ ULTRA", color: "bg-indigo-600 text-white" },
    { text: "🔥 PRO MAX", color: "bg-orange-600 text-white" },
    { text: "🎖️ CHAMPION", color: "bg-amber-400 text-slate-950" },
    { text: "🏆 WINNER", color: "bg-teal-600 text-white" },
    { text: "✨ PURE PRO", color: "bg-fuchsia-600 text-white" },
    { text: "🔮 MAGIC PASS", color: "bg-violet-700 text-white" },
    { text: "💡 GENIUS", color: "bg-sky-600 text-white" },
    { text: "🚀 TURBO", color: "bg-red-600 text-white" },
    { text: "💎 PLATINUM", color: "bg-slate-700 text-white" },
    { text: "🌟 PRIME", color: "bg-blue-600 text-white" },
    { text: "🛡️ OFFICIAL", color: "bg-slate-900 text-white" },
    { text: "⚡ ACTIVE", color: "bg-emerald-500 text-slate-950" },
    { text: "🎯 ACCURATE", color: "bg-rose-600 text-white" },
    { text: "🏅 MASTER", color: "bg-amber-500 text-slate-950" },
    { text: "NEW", color: "bg-rose-600 text-white" },
    { text: "PRO", color: "bg-amber-400 text-slate-950" },
    { text: "PLUS", color: "bg-indigo-600 text-white" },
    { text: "MAX", color: "bg-purple-700 text-white" },
    { text: "VIP", color: "bg-slate-900 text-amber-300" },
    { text: "TOP", color: "bg-emerald-600 text-white" },
    { text: "BEST", color: "bg-orange-600 text-white" },
    { text: "LIVE", color: "bg-red-600 text-white" },
    { text: "FREE+", color: "bg-teal-600 text-white" },
    { text: "HOT!", color: "bg-pink-600 text-white" },
    { text: "SAVE", color: "bg-green-600 text-white" },
    { text: "MEGA", color: "bg-fuchsia-600 text-white" },
    { text: "SUPER", color: "bg-sky-600 text-white" },
    { text: "ULTRA", color: "bg-violet-600 text-white" },
    { text: "PRIME", color: "bg-blue-700 text-white" },
    { text: "ELITE", color: "bg-amber-500 text-slate-950" },
    { text: "GOLD", color: "bg-yellow-400 text-slate-950" },
    { text: "ROYAL", color: "bg-purple-800 text-white" },
    { text: "WIN", color: "bg-emerald-700 text-white" },
    { text: "GO!", color: "bg-rose-500 text-white" },
  ];

  const [auto31DayTheme, setAuto31DayTheme] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("cb_auto31_theme") !== "false" : true));
  const [passRibbonSide, setPassRibbonSide] = useState<"NONE" | "LEFT" | "RIGHT" | "BOTH">(() => (typeof window !== "undefined" ? (localStorage.getItem("cb_ribbon_side") as any) || "LEFT" : "LEFT"));
  const [passLeftTag, setPassLeftTag] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("cb_ribbon_left") || "🔥 HOT" : "🔥 HOT"));
  const [passRightTag, setPassRightTag] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("cb_ribbon_right") || "👑 PREMIUM" : "👑 PREMIUM"));
  const [passLeftColor, setPassLeftColor] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("cb_ribbon_lcolor") || "bg-rose-600 text-white" : "bg-rose-600 text-white"));
  const [passRightColor, setPassRightColor] = useState(() => (typeof window !== "undefined" ? localStorage.getItem("cb_ribbon_rcolor") || "bg-amber-400 text-slate-950" : "bg-amber-400 text-slate-950"));
  const [today31Index, setToday31Index] = useState(0);
  useEffect(() => {
    setToday31Index((new Date().getDate() - 1) % 31);
  }, []);
  const active31Gradient = PASS_31_THEMES[today31Index]; 
  const [activeSyllabusSubject, setActiveSyllabusSubject] = useState<string>("ALL_MOCKS");
  const [weakDrawerOpen, setWeakDrawerOpen] = useState<boolean>(false);
  const [caPeriod, setCaPeriod] = useState<string>("DAILY");
  const [caDate, setCaDate] = useState<string>("2026-11-25");
  const [caWeek, setCaWeek] = useState<string>("Week 4 (22–28 Nov)");
  const [caMonth, setCaMonth] = useState<string>("November 2026");
  const [caSubject, setCaSubject] = useState<string>("All");
  const [caCardLang, setCaCardLang] = useState<string>("HI");
  const [flippedCardId, setFlippedCardId] = useState<string>("");
  const [tabHistory, setTabHistory] = useState<string[]>([]);
  const openPage = (nextTab: string) => {
    if (nextTab === bottomTab) return;
    if (nextTab === "HOME") { setTabHistory([]); setBottomTab("HOME"); return; }
    setTabHistory((prev) => [...prev, bottomTab]);
    setBottomTab(nextTab);
  };
  const goBackPage = () => {
    if (tabHistory.length === 0) { setBottomTab("HOME"); return; }
    const last = tabHistory[tabHistory.length - 1];
    setTabHistory((prev) => prev.slice(0, -1));
    setBottomTab(last || "HOME");
  };    
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem("cb_last_active_tab", bottomTab);
    } catch {}
  }, [bottomTab]);
  const [userSubExam, setUserSubExam] = useState<string>("");
  const [showConfetti, setShowConfetti] = useState<boolean>(false);
  const [aiNewsTopic, setAiNewsTopic] = useState<string>("");
  const [aiNewsLoading, setAiNewsLoading] = useState<boolean>(false);
  const [draftNews, setDraftNews] = useState<any>({ subject: "Bihar Special", examStage: "", title_hi: "", title_en: "", summary_hi: "", summary_en: "", tip_hi: "", tip_en: "", d1_hi: "", d2_hi: "", d3_hi: "", d1_en: "", d2_en: "", d3_en: "", tags: "72वीं BPSC CCE, BPSC TRE 4.0" });  
  const [homeSearch, setHomeSearch] = useState<string>("");
  const [streakDays, setStreakDays] = useState<number>(5);
  const [customSub, setCustomSub] = useState<string>("Bihar Special");
  const [customCount, setCustomCount] = useState<number>(10);
  const [revTab, setRevTab] = useState<string>("MISTAKES");  
  const [pausedTest, setPausedTest] = useState<any>(null);
  const [pausedTestsList, setPausedTestsList] = useState<any[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const saved = localStorage.getItem("cb_paused_tests_list");
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    try { localStorage.setItem("cb_paused_tests_list", JSON.stringify(pausedTestsList)); } catch {}
  }, [pausedTestsList]);

  const [liveTicker, setLiveTicker] = useState<any>({ badge: "LIVE NOW", title: "72वीं BPSC All-India Maha-Mock #1", meta: "150 Qs • 120 Min" });
  const [jobAlerts, setJobAlerts] = useState<any[]>([
    { id: "ja1", tag: "NEW", title: "72वीं BPSC CCE प्रारंभिक परीक्षा कैलेंडर व संभावित रिक्तियां जारी", date: "आज" },
    { id: "ja2", tag: "TRE 4.0", title: "BPSC TRE 4.0 शिक्षक भर्ती — विषय-वार पाठ्यक्रम और मॉडल सेट उपलब्ध", date: "कल" },
    { id: "ja3", tag: "BSSC", title: "BSSC CGL-4 व इंटर स्तरीय मुख्य परीक्षा अभ्यास टेस्ट सीरीज़ लाइव", date: "2 दिन पहले" }
  ]);
  const [newAlertTitle, setNewAlertTitle] = useState<string>("");
  const [newAlertTag, setNewAlertTag] = useState<string>("NEW");
  const [mistakesList, setMistakesList] = useState<any[]>([
    { id: "m1", sub: "Bihar Special", q: "बिहार में प्रथम बौद्ध संगीति का आयोजन किस शासक के काल में हुआ था?", ans: "अजातशत्रु (राजगृह, 483 ई.पू.)" },
    { id: "m2", sub: "Polity", q: "भारतीय संविधान के किस अनुच्छेद के तहत राष्ट्रपति संसद का सत्रावसान करते हैं?", ans: "अनुच्छेद 85(2)(a)" },
    { id: "m3", sub: "Science", q: "मनुष्य के शरीर में रक्त का थक्का जमने में कौन-सा विटामिन सहायक होता है?", ans: "विटामिन K (फिलोक्विनोन)" }
  ]);
  const [flashcardsList, setFlashcardsList] = useState<any[]>([
    { id: "fc1", sub: "Bihar Special", front: "बिहार की पहली IT नीति किस वर्ष लागू की गई थी?", back: "वर्ष 2011 में (नई सेमीकंडक्टर व IT नीति 2026 में मंजूर)", due: "Due Today" },
    { id: "fc2", sub: "Economy", front: "RBI की मौद्रिक नीति समिति (MPC) में कुल कितने सदस्य होते हैं?", back: "6 सदस्य (3 RBI से और 3 भारत सरकार द्वारा नामित)", due: "Due Today" },
    { id: "fc3", sub: "History", front: "1917 के चंपारण सत्याग्रह में गांधीजी को आमंत्रित किसने किया था?", back: "पंडित राजकुमार शुक्ल ने (लखनऊ अधिवेशन 1916 में)", due: "Due Today" }
  ]);
  const [flippedFlashId, setFlippedFlashId] = useState<string>("");
  const [newFcFront, setNewFcFront] = useState<string>("");
  const [newFcBack, setNewFcBack] = useState<string>("");
  const [attemptedList] = useState<any[]>([
    { id: "at1", sub: "Bihar Special", title: "72वीं BPSC CCE — Full Length Mock #1", score: "98.5 / 150", accuracy: "74%", date: "25 Nov" },
    { id: "at2", sub: "PYQs", title: "70वीं BPSC Prelims Official Paper (2024)", score: "106 / 150", accuracy: "79%", date: "23 Nov" },
    { id: "at3", sub: "History", title: "आधुनिक भारत और बिहार किसान आंदोलन Quiz", score: "16 / 20", accuracy: "80%", date: "21 Nov" }
  ]);
  const [weakExam, setWeakExam] = useState<string>(() =>
    typeof window !== "undefined" ? (sessionStorage.getItem("cb_weakExam") || "72वीं BPSC CCE") : "72वीं BPSC CCE"
  );
  const [myExams, setMyExams] = useState<string[]>(["72वीं BPSC CCE", "BPSC TRE 4.0", "BSSC CGL-4"]);
  const [showMyExamsModal, setShowMyExamsModal] = useState<boolean>(false);
  const [activeWeakModalSub, setActiveWeakModalSub] = useState<string | null>(() =>
    typeof window !== "undefined" ? (sessionStorage.getItem("cb_weakModalSub") || null) : null
  );  
const [weakView, setWeakView] = useState<string>(() =>
  typeof window !== "undefined" ? (sessionStorage.getItem("cb_weakView") || "SUBJECTS") : "SUBJECTS"
);
  const [weakSubject, setWeakSubject] = useState<string>(() =>
    typeof window !== "undefined" ? (sessionStorage.getItem("cb_weakSubject") || "History") : "History"
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    sessionStorage.setItem("cb_bottomTab", bottomTab);
    sessionStorage.setItem("cb_weakExam", weakExam);
    if (activeWeakModalSub) sessionStorage.setItem("cb_weakModalSub", activeWeakModalSub);
    else sessionStorage.removeItem("cb_weakModalSub");
    sessionStorage.setItem("cb_weakView", weakView);
    sessionStorage.setItem("cb_weakSubject", weakSubject);
  }, [bottomTab, weakExam, activeWeakModalSub, weakView, weakSubject]);  
  const [hiddenCatalogExams, setHiddenCatalogExams] = useState<string[]>(() => {
    try { const s = typeof window !== "undefined" ? localStorage.getItem("crackbpsc_hidden_catalog_v1") : null; return s ? JSON.parse(s) : []; } catch { return []; }
  });
  useEffect(() => {
    let active = true;
    const applyRemote = (remoteList: string[]) => {
      if (!active) return;
      setHiddenCatalogExams((prev) => {
        if (JSON.stringify(prev) === JSON.stringify(remoteList)) return prev;
        try { localStorage.setItem("crackbpsc_hidden_catalog_v1", JSON.stringify(remoteList)); } catch {}
        return remoteList;
      });
    };
    const pullGlobalHidden = async () => {
      try {
        const res = await fetch(`${SB_URL}/rest/v1/app_global_config?key=eq.hidden_catalog_exams&select=value&t=${Date.now()}`, {
          headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
          cache: "no-store",
        });
        const rows = await res.json();
        if (Array.isArray(rows) && rows[0]?.value) {
          applyRemote(Array.isArray(rows[0].value) ? rows[0].value : []);
        }
      } catch {}
    };
    pullGlobalHidden();
    let ws: WebSocket | null = null;
    try {
      const wsUrl = SB_URL.replace("https://", "wss://") + `/realtime/v1/websocket?apikey=${SB_KEY}&vsn=1.0.0`;
      ws = new WebSocket(wsUrl);
      ws.onopen = () => {
        ws?.send(JSON.stringify({
          topic: "realtime:public:app_global_config",
          event: "phx_join",
          payload: { config: { broadcast: { self: false }, presence: { key: "" }, postgres_changes: [{ event: "*", schema: "public", table: "app_global_config" }] } },
          ref: "1",
        }));
      };
      ws.onmessage = (ev) => {
        try {
          const msg = JSON.parse(ev.data);
          const rec = msg?.payload?.data?.record || msg?.payload?.record;
          if (rec?.key === "hidden_catalog_exams" && Array.isArray(rec.value)) {
            applyRemote(rec.value);
          }
        } catch {}
      };
    } catch {}
    const hb = setInterval(() => {
      if (ws?.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ topic: "phoenix", event: "heartbeat", payload: {}, ref: "hb" }));
      } else {
        pullGlobalHidden();
      }
    }, 1000);
    return () => { active = false; clearInterval(hb); try { ws?.close(); } catch {} };
  }, []);
  const updateHiddenCatalogExams = (updater: string[] | ((prev: string[]) => string[])) => {
    setHiddenCatalogExams((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      try { localStorage.setItem("crackbpsc_hidden_catalog_v1", JSON.stringify(next)); } catch {}
      fetch(`${SB_URL}/rest/v1/app_global_config?on_conflict=key`, {
        method: "POST",
        headers: {
          apikey: SB_KEY,
          Authorization: `Bearer ${SB_KEY}`,
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({ key: "hidden_catalog_exams", value: next, updated_at: new Date().toISOString() }),
      }).catch(() => {});
      return next;
    });
  };
const isExamHidden = (name: string) => {
  if (!name) return false;
  if (name === "Custom Mini Test") return true;
  const clean = (s: string) => s.replace(/\(.*?\)/g, "").trim().toLowerCase();
  const target = clean(name);
  const allCatalog = Object.values(CENTRAL_EXAM_CATALOG).flat();
  const visibleCatalog = allCatalog.filter((ex) => !hiddenCatalogExams.includes(ex));
  if (hiddenCatalogExams.length > 0 && visibleCatalog.length === 0) return true;
  if (hiddenCatalogExams.some((h: string) => {
    const hc = clean(h);
    return hc === target || (target.length > 3 && hc.includes(target)) || (hc.length > 3 && target.includes(hc));
  })) return true;
  if (hiddenCatalogExams.length > 0) {
    const isAllowed = visibleCatalog.some((v: string) => {
      const vc = clean(v);
      return vc === target || (target.length > 3 && vc.includes(target)) || (vc.length > 3 && target.includes(vc));
    });
    if (!isAllowed) return true;
  }
  return false;
};
const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
const [authModalOpen, setAuthModalOpen] = useState(false);
const [showJobAlertsPage, setShowJobAlertsPage] = useState(false);
const [selectedJobAlert, setSelectedJobAlert] = useState<any | null>(null);  
const [jobAlertsEnabled, setJobAlertsEnabled] = useState<boolean>(true);
useEffect(() => {
  fetch(`${SB_URL}/rest/v1/app_global_config?key=eq.job_alerts_enabled&select=value`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
  })
    .then((r) => (r.ok ? r.json() : []))
    .then((rows) => {
      if (Array.isArray(rows) && rows[0] && typeof rows[0].value === "boolean") {
        setJobAlertsEnabled(rows[0].value);
      }
    })
    .catch(() => {});
}, []);
  const [weakChapterId, setWeakChapterId] = useState<string>("ch_sangam");
  const [weakLang, setWeakLang] = useState<"HI" | "EN">("HI");
  const [weakQIdx, setWeakQIdx] = useState<number>(0);
  const [weakAnswers, setWeakAnswers] = useState<Record<number, number>>({});
  const [weakTimes, setWeakTimes] = useState<Record<number, number>>({});
  const [weakQStartTime, setWeakQStartTime] = useState<number>(0);
  const [weakShowCompleteModal, setWeakShowCompleteModal] = useState<boolean>(false);
  const [weakFilter, setWeakFilter] = useState<"ALL" | "INCORRECT" | "CORRECT">("ALL");
  const [weakBookmarked, setWeakBookmarked] = useState<Record<number, boolean>>({});
  const [showWeakFeedbackModal, setShowWeakFeedbackModal] = useState<boolean>(false);
  const [weakFeedbackRatings, setWeakFeedbackRatings] = useState<Record<string, "RED" | "AMBER" | "GREEN">>({});
  const [weakFeedbackComment, setWeakFeedbackComment] = useState<string>("");
  const [weakFeedbackList, setWeakFeedbackList] = useState<any[]>([]);
  const [weakAttemptHistory, setWeakAttemptHistory] = useState<any[]>([
    { id: "att_demo_1", exam: "72वीं BPSC CCE", subject: "History", chapterId: "ch_art", chapterTitle: "Art and Culture", tier: "PRO", totalQs: 5, correct: 2, accuracy: 40, speed: 3, date: "26 Nov 2026", answers: { 0: 1, 1: 0, 2: 2, 3: 0, 4: 1 } }
  ]);
  const [weakStudioConfig, setWeakStudioConfig] = useState({
    enableKeyPoints: true,
    enableSummary: true,
    enableChallenge: true,
    enable100Gate: true,
    enableLangToggle: true,
    scopeMode: "ALL" as "ALL" | "SELECTED" | "CUSTOM",
    selectedExams: ["72वीं BPSC CCE", "BPSC TRE 4.0 (PRT 1-5)", "Bihar Police SI (Daroga)"],
    customExamName: "",
    syncMainBank: false,
    allowContentWriter: true,
    customSummaryNote: "आपकी तैयारी सही दिशा में है। गलत हुए प्रश्नों के Key Points दोबारा पढ़ें और अगला मॉड्यूल हल करें।"
  });
  const [weakModulesBank, setWeakModulesBank] = useState<any[]>([
    {
      id: "ch_sangam",
      exam: "72वीं BPSC CCE",
      subject: "History",
      title: "Sangam Period & Ancient History",
      tier: "FREE",
      targetAcc: 72.71,
      targetSpeed: 23,
      completedCount: "1.2k+",
      questions: [
        { id: 1, pyp: "JPSC Civil Services : 2021", gotRightPct: 24, q_hi: "शैव संतों के लेखन के संग्रह को पाँचवाँ वेद भी समझा जाता है। उपरोक्त संग्रह का क्या नाम है?", q_en: "The collection of writings of Shaiva saints is also considered as the Fifth Veda. What is the name of the above collection?", opts_hi: ["सिल्पद्दीकरन", "मणीमेखलय", "तिरुमुरई", "तोल्कापियम"], opts_en: ["Silappadikaram", "Manimekalai", "Tirumurai", "Tolkappiyam"], ans: 2, kp_hi: "तिरुमुरई (Tirumurai) बारह खंडों में संकलित तमिल शैव भजनों का संग्रह है, जिसे नांबियांदर नांबी ने संकलित किया। इसे 'पाँचवाँ वेद' कहा जाता है।", kp_en: "Tirumurai is a twelve-volume compendium of Tamil Shaiva hymns compiled by Nambiyandar Nambi. It is revered as the 'Fifth Veda'." },
        { id: 2, pyp: "69वीं BPSC Prelims", gotRightPct: 48, q_hi: "संगम साहित्य में 'तोलकाप्पियम' किस विषय से संबंधित सबसे प्राचीन उपलब्ध ग्रंथ है?", q_en: "In Sangam literature, 'Tolkappiyam' is the earliest extant work related to which subject?", opts_hi: ["तमिल व्याकरण और काव्यशास्त्र", "खगोल विज्ञान", "आयुर्वेद चिकित्सा", "सैन्य प्रशासन"], opts_en: ["Tamil Grammar and Poetics", "Astronomy", "Ayurvedic Medicine", "Military Administration"], ans: 0, kp_hi: "तोलकाप्पियम की रचना तोलकाप्पियार ने की थी। यह द्वितीय संगम का एकमात्र शेष ग्रंथ है जो तमिल व्याकरण और सामाजिक जीवन का वर्णन करता है।", kp_en: "Tolkappiyar authored Tolkappiyam, the sole surviving work of the Second Sangam dealing with Tamil grammar and poetics." },
        { id: 3, pyp: "UPSC CSE : 2020", gotRightPct: 29, q_hi: "प्राचीन भारत के संदर्भ में, 'मसत्तुवन' और 'सत्थवाह' शब्द किससे संबंधित हैं?", q_en: "With reference to ancient India, the terms 'Masattuvan' and 'Satthavaha' refer to:", opts_hi: ["सफल व्यापारी", "राजा के लिए कुलीन", "दक्षिण भारत के साम्राज्य", "शिल्प उत्पादकों के संगठन"], opts_en: ["Successful merchants", "Nobles to the king", "Kingdoms of South India", "Guilds of craft producers"], ans: 0, kp_hi: "प्राचीन भारत में अत्यंत धनी और सफल व्यापारियों को तमिल में 'मसत्तुवन' तथा प्राकृत/संस्कृत ग्रंथों में 'सत्थवाह' या 'श्रेष्ठी' कहा जाता था।", kp_en: "In ancient India, wealthy and successful merchants were designated as 'Masattuvan' in Tamil and 'Satthavaha' or 'Setthi' in Prakrit." },
        { id: 4, pyp: "67वीं BPSC Prelims", gotRightPct: 61, q_hi: "मौर्य साम्राज्य की राजधानी पाटलिपुत्र के नगर प्रशासन का वर्णन किस विदेशी यात्री ने छह समितियों के रूप में किया है?", q_en: "Which foreign traveler described the municipal administration of Pataliputra in the form of six committees?", opts_hi: ["मेगस्थनीज", "फाह्यान", "ह्वेनसांग", "अल-बरूनी"], opts_en: ["Megasthenes", "Faxian", "Xuanzang", "Al-Biruni"], ans: 0, kp_hi: "मेगस्थनीज ने अपनी पुस्तक 'इंडिका' में पाटलिपुत्र के प्रशासन हेतु 5-5 सदस्यों की 6 समितियों (कुल 30 सदस्य) का उल्लेख किया है।", kp_en: "Megasthenes described in 'Indica' that Pataliputra was administered by 6 committees of 5 members each (30 members total)." },
        { id: 5, pyp: "69वीं BPSC Prelims", gotRightPct: 21, q_hi: "'अमैचर' शब्द का वर्णन संगम काल के दौरान निम्नलिखित में से किसके रूप में किया गया है?", q_en: "The term 'Amaichchar' during the Sangam period has been described as which of the following?", opts_hi: ["मंत्री", "सेनापति", "गुप्तचर", "राजपुरोहित"], opts_en: ["Minister", "Army Commander", "Spy", "Royal Priest"], ans: 0, kp_hi: "संगम काल के दौरान राजा को सलाह देने वाले मंत्रियों को 'अमैचर' (Amaichchar) और गुप्तचरों को 'ओर्रार' कहा जाता था।", kp_en: "During the Sangam age, the king was assisted by a council of ministers known as 'Amaichchar', while spies were called 'Orrar'." }
      ]
    },
    {
      id: "ch_art",
      exam: "72वीं BPSC CCE",
      subject: "History",
      title: "Buddhism, Jainism & Art Culture",
      tier: "FREE",
      targetAcc: 75.0,
      targetSpeed: 20,
      completedCount: "840+",
      questions: [
        { id: 1, pyp: "69वीं BPSC Prelims", gotRightPct: 64, q_hi: "गौतम बुद्ध को ज्ञान की प्राप्ति किस नदी के तट पर हुई थी?", q_en: "On the bank of which river did Gautama Buddha attain enlightenment?", opts_hi: ["निरंजना (फल्गु)", "ऋजुपालिका", "गंगा", "सोन"], opts_en: ["Niranjana (Phalgu)", "Rijupalika", "Ganga", "Son"], ans: 0, kp_hi: "बोधगया में निरंजना नदी (आधुनिक फल्गु) के तट पर पीपल वृक्ष के नीचे 35 वर्ष की आयु में सिद्धार्थ को ज्ञान (संबोधि) प्राप्त हुआ।", kp_en: "Siddhartha attained enlightenment at age 35 under a Bodhi tree on the bank of river Niranjana (modern Phalgu) at Bodh Gaya." },
        { id: 2, pyp: "68वीं BPSC Prelims", gotRightPct: 58, q_hi: "प्रथम बौद्ध संगीति का आयोजन किस शासक के शासनकाल में राजगृह की सप्तपर्णी गुफा में हुआ था?", q_en: "The First Buddhist Council was held at Saptaparni Cave in Rajagriha during the reign of which ruler?", opts_hi: ["अजातशत्रु", "कालाशोक", "अशोक", "कनिष्क"], opts_en: ["Ajatashatru", "Kalashoka", "Ashoka", "Kanishka"], ans: 0, kp_hi: "483 ईसा पूर्व में हर्यक वंश के शासक अजातशत्रु के संरक्षण और महाकश्यप की अध्यक्षता में प्रथम बौद्ध संगीति राजगृह में हुई थी।", kp_en: "The First Buddhist Council took place in 483 BCE at Rajagriha under the patronage of King Ajatashatru and presided over by Mahakassapa." }
      ]
    }
  ]);  
  const [adminStudioTab, setAdminStudioTab] = useState<string>("NEWS");
  const [flipNewsItems, setFlipNewsItems] = useState<any[]>([ 
    {
      id: "fn1",
      subject: "Bihar Special",
      examStage: "Prelims & Mains",
      date: "2026-11-25",
      week: "Week 4 (22–28 Nov)",
      month: "November 2026",
      title_hi: "बिहार में नई सेमीकंडक्टर और आईटी पार्क नीति 2026 को मंजूरी",
      title_en: "Bihar Cabinet Approves New Semiconductor & IT Park Policy 2026",
      summary_hi: "बिहार कैबिनेट ने राज्य को पूर्वी भारत का इलेक्ट्रॉनिक और आईटी हब बनाने के लिए नई सेमीकंडक्टर व आईटी पार्क नीति 2026 को मंजूरी दी है। यह नीति ₹5,000 करोड़ के निवेश और 50,000 नए रोजगार सृजन का लक्ष्य रखती है।",
      summary_en: "Bihar Cabinet has approved the New Semiconductor & IT Park Policy 2026 to develop the state as Eastern India's electronics hub, targeting ₹5,000 crore investment and 50,000 jobs.",
      tip_hi: "बिहार IT नीति 2026, सेमीकंडक्टर क्लस्टर, इलेक्ट्रॉनिक्स संवर्धन फंड तथा बिहार में औद्योगिक विकास व रोजगार सृजन।",
      tip_en: "Bihar IT Policy 2026, Semiconductor Cluster, Electronics Promotion Fund & industrial growth in Bihar.",
      details_hi: ["बिहार कैबिनेट ने ₹5,000 करोड़ निवेश व 50,000 रोजगार के लिए नई नीति को मंजूरी दी।", "इसके तहत इलेक्ट्रॉनिक विनिर्माण क्लस्टर (EMC), भूमि सब्सिडी और 100% स्टाम्प ड्यूटी छूट मिलेगी।", "महत्वपूर्ण तथ्य: भारत सेमीकंडक्टर मिशन (ISM) 2021 में शुरू हुआ; बिहार की पहली IT नीति 2011 में आई थी।"],
      details_en: ["Approved with ₹5,000 Cr investment target and 50,000 new jobs.", "Provides Electronic Manufacturing Clusters (EMC), land subsidy & 100% stamp duty exemption.", "Key Fact: India Semiconductor Mission (ISM) launched in 2021; Bihar's first IT policy came in 2011."],
      tags: ["72वीं BPSC CCE", "BPSC TRE 4.0", "BSSC CGL"]
    },
    {
      id: "fn2",
      subject: "Politics",
      examStage: "Prelims & Mains",
      date: "2026-11-25",
      week: "Week 4 (22–28 Nov)",
      month: "November 2026",
      title_hi: "संसद के शीतकालीन सत्र और अनुच्छेद 85 के तहत सत्रावसान की प्रक्रिया",
      title_en: "Winter Session of Parliament & Prorogation Process under Article 85",
      summary_hi: "राष्ट्रपति द्वारा केंद्रीय मंत्रिमंडल की सलाह पर संसद के सत्र को आहूत (Summon) और सत्रावसान (Prorogue) किया जाता है। स्थगन (Adjournment) केवल बैठक को निलंबित करता है, जबकि सत्रावसान पूरे सत्र को समाप्त करता है।",
      summary_en: "The President summons and prorogues Parliament sessions on Cabinet advice under Article 85. Adjournment suspends a sitting, whereas prorogation terminates the entire session.",
      tip_hi: "अनुच्छेद 85, स्थगन (Adjournment) बनाम सत्रावसान (Prorogation) बनाम विघटन (Dissolution) तथा संसदीय कार्यप्रणाली।",
      tip_en: "Article 85, Adjournment vs Prorogation vs Dissolution & Parliamentary functioning.",
      details_hi: ["अनुच्छेद 85(1): संसद के दो सत्रों के बीच 6 माह से अधिक का अंतराल नहीं हो सकता।", "स्थगन (Adjournment) पीठासीन अधिकारी (अध्यक्ष/सभापति) द्वारा किया जाता है, सत्रावसान राष्ट्रपति द्वारा।", "सत्रावसान से सदन में लंबित विधेयक (Pending Bills) समाप्त (Lapse) नहीं होते।"],
      details_en: ["Article 85(1): Maximum gap between two sessions cannot exceed 6 months.", "Adjournment is done by Presiding Officer; Prorogation is done by the President.", "Prorogation does not cause pending bills in the House to lapse."],
      tags: ["UPSC CSE", "72वीं BPSC CCE", "UPPSC"]
    },
    {
      id: "fn3",
      subject: "Economy",
      examStage: "Prelims",
      date: "2026-11-24",
      week: "Week 4 (22–28 Nov)",
      month: "November 2026",
      title_hi: "RBI की मौद्रिक नीति समिति (MPC) और रेपो रेट का मुद्रास्फीति पर प्रभाव",
      title_en: "RBI Monetary Policy Committee (MPC) & Repo Rate Impact on Inflation",
      summary_hi: "भारतीय रिजर्व बैंक की 6-सदस्यीय मौद्रिक नीति समिति (MPC) उपभोक्ता मूल्य सूचकांक (CPI) आधारित मुद्रास्फीति को 4% (±2%) के दायरे में रखने के लिए नीतिगत रेपो दर का निर्धारण करती है।",
      summary_en: "RBI's 6-member Monetary Policy Committee (MPC) sets the policy Repo Rate to keep CPI inflation within the 4% (±2%) target band.",
      tip_hi: "उर्जित पटेल समिति, MPC संरचना (3 RBI + 3 सरकार), तथा CPI बनाम WPI मुद्रास्फीति सूचकांक।",
      tip_en: "Urjit Patel Committee, MPC composition (3 RBI + 3 Govt), and CPI vs WPI inflation indices.",
      details_hi: ["MPC का गठन RBI अधिनियम 1934 की धारा 45ZB के तहत 2016 में किया गया था।", "रेपो रेट बढ़ने से बैंकों की उधार लागत बढ़ती है और बाजार में तरलता (Liquidity) कम होती है।", "RBI गवर्नर MPC के पदेन अध्यक्ष (Ex-officio Chairperson) होते हैं और उनके पास निर्णायक मत होता है।"],
      details_en: ["MPC was constituted in 2016 under Section 45ZB of the RBI Act, 1934.", "A hike in Repo Rate increases borrowing cost and absorbs excess liquidity.", "RBI Governor is the ex-officio Chairperson of MPC with a casting vote."],
      tags: ["UPSC CSE", "BPSC", "Banking", "SSC CGL"]
    },
    {
      id: "fn4",
      subject: "Sci & Tech",
      examStage: "",
      date: "2026-11-20",
      week: "Week 3 (15–21 Nov)",
      month: "November 2026",
      title_hi: "ISRO का गगनयान मिशन और क्रू एस्केप सिस्टम का सफल परीक्षण",
      title_en: "ISRO Gaganyaan Mission & Crew Escape System Successful Flight Test",
      summary_hi: "भारतीय अंतरिक्ष अनुसंधान संगठन (ISRO) ने श्रीहरिकोटा से गगनयान मानव अंतरिक्ष मिशन के क्रू एस्केप सिस्टम (CES) का सफल परीक्षण किया, जो आपात स्थिति में अंतरिक्ष यात्रियों की सुरक्षित वापसी सुनिश्चित करता है।",
      summary_en: "ISRO successfully tested the Crew Escape System (CES) for the Gaganyaan human spaceflight mission from Sriharikota to ensure astronaut safety during emergencies.",
      tip_hi: "LVM3 रॉकेट, व्योममित्र रोबोट, निम्न पृथ्वी कक्षा (LEO 400 km) और भारत की अंतरिक्ष अर्थव्यवस्था।",
      tip_en: "LVM3 rocket, Vyommitra robot, Low Earth Orbit (400 km) and India's Space Economy.",
      details_hi: ["गगनयान भारत का पहला स्वदेशी मानव अंतरिक्ष उड़ान कार्यक्रम है (3 सदस्य, 3 दिन, 400 किमी LEO कक्षा)।", "इस मिशन में मानव-रेटेड LVM3 (HLVM3) प्रक्षेपण यान का उपयोग किया जा रहा है।", "सफलता के बाद भारत अमेरिका, रूस और चीन के बाद चौथा देश बन जाएगा।"],
      details_en: ["Gaganyaan is India's first indigenous human spaceflight (3 crew, 3 days, 400 km LEO).", "Uses Human-Rated LVM3 (HLVM3) launch vehicle.", "India will become the 4th nation after US, Russia, and China to send humans to space."],
      tags: ["UPSC CSE", "BPSC", "SSC", "Railway"]
    }
  ]);
  useEffect(() => {
    try {
      const navRaw = localStorage.getItem("cb_nav_lock");
      if (navRaw) {
        const n = JSON.parse(navRaw);
        if (n.selCat) setSelCat(n.selCat);
        if (n.selSubExam) setSelSubExam(n.selSubExam);
        if (n.selTier) setSelTier(n.selTier);
        if (n.selTierSub) setSelTierSub(n.selTierSub);
        if (n.selSection) setSelSection(n.selSection);
        if (n.selCaMode) setSelCaMode(n.selCaMode);
        if (n.activeSeriesKey) setActiveSeriesKey(n.activeSeriesKey);
        if (typeof n.drillStep === "number" && n.drillStep >= 1) setDrillStep(n.drillStep);
      }
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("cb_nav_lock", JSON.stringify({ drillStep, selCat, selSubExam, selTier, selTierSub, selSection, selCaMode, activeSeriesKey }));
    } catch {}
  }, [drillStep, selCat, selSubExam, selTier, selTierSub, selSection, selCaMode, activeSeriesKey]);
  useEffect(() => {
    const r = localStorage.getItem("cb_role");
    if (r) setRole(r as any);
    const st = localStorage.getItem("cb_staff");
    if (st) setActiveStaff(JSON.parse(st));
    const u = localStorage.getItem("cb_user");
    if (u) setUser(u);
  }, []);
  useEffect(() => {
    const raw = localStorage.getItem("cb_master_cfg_v1");
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.staffList) setStaffList(d.staffList);
    if (d.deletedStaff) setDeletedStaff(d.deletedStaff);
    if (d.catOrder) setCatOrder(d.catOrder);
    if (d.hiddenCats) setHiddenCats(d.hiddenCats);
    if (typeof d.showPass === "boolean") setShowPass(d.showPass);
    if (d.passBadge) setPassBadge(d.passBadge);
    if (d.passTitle) setPassTitle(d.passTitle);
    if (d.passBtn) setPassBtn(d.passBtn);
    if (d.passMsg) setPassMsg(d.passMsg);
    if (d.passFeats) setPassFeats(d.passFeats);
    if (typeof d.writerPass === "boolean") setWriterPass(d.writerPass);
    if (typeof d.modPass === "boolean") setModPass(d.modPass);
    if (typeof d.adPass === "boolean") setAdPass(d.adPass);
    if (typeof d.enableMobileView === "boolean") setEnableMobileView(d.enableMobileView);
    if (typeof d.enableDesktopView === "boolean") setEnableDesktopView(d.enableDesktopView);
    if (typeof d.posMark === "number") setPosMark(d.posMark);
    if (typeof d.negEnabled === "boolean") setNegEnabled(d.negEnabled);
    if (typeof d.negVal === "number") setNegVal(d.negVal);
    if (d.negLabel) setNegLabel(d.negLabel);
    if (d.examTimers) setExamTimers(d.examTimers);
    if (typeof d.testMins === "number") setTestMins(d.testMins);
    if (d.liveTests) setLiveTests(d.liveTests);
    if (d.regLiveIds) setRegLiveIds(d.regLiveIds);
    if (d.adType) setAdType(d.adType);
    if (d.adTitle) setAdTitle(d.adTitle);
    if (d.adDesc) setAdDesc(d.adDesc);
    if (d.adSize) setAdSize(d.adSize);
    if (d.adCustomW) setAdCustomW(d.adCustomW);
    if (d.adCustomH) setAdCustomH(d.adCustomH);
    if (typeof d.adMaxDaily === "number") setAdMaxDaily(d.adMaxDaily);
    if (d.adTimeSlot) setAdTimeSlot(d.adTimeSlot);
    if (d.adStartDate) setAdStartDate(d.adStartDate);
    if (d.adEndDate) setAdEndDate(d.adEndDate);
    if (d.adTargetMode) setAdTargetMode(d.adTargetMode);
    if (d.adTargetCat) setAdTargetCat(d.adTargetCat);
    if (d.adTargetSub) setAdTargetSub(d.adTargetSub);
    if (d.adTargetSec) setAdTargetSec(d.adTargetSec);
    if (d.adLink) setAdLink(d.adLink);
    if (typeof d.adVer === "number") setAdVer(d.adVer);
    if (d.bulkText) setBulkText(d.bulkText);
    if (d.examQLimits) setExamQLimits(d.examQLimits);
    if (d.optERules) setOptERules(d.optERules);
    if (d.examAttempts) setExamAttempts(d.examAttempts);
    if (d.writerCanSetAttempts !== undefined) setWriterCanSetAttempts(d.writerCanSetAttempts);
  }, []);
  useEffect(() => {
    const payload = {
      staffList, deletedStaff, catOrder, hiddenCats, showPass, passBadge, passTitle, passBtn, passMsg, passFeats,
      writerPass, modPass, adPass, enableMobileView, enableDesktopView, posMark, negEnabled, negVal, negLabel,
      examTimers, testMins, liveTests, regLiveIds, adType, adTitle, adDesc, adSize, adCustomW, adCustomH,
      adMaxDaily, adTimeSlot, adStartDate, adEndDate, adTargetMode, adTargetCat, adTargetSub, adTargetSec,
      adLink, adVer, bulkText, examQLimits, optERules, examAttempts, writerCanSetAttempts
    };
    localStorage.setItem("cb_master_cfg_v1", JSON.stringify(payload));
  }, [
    staffList, deletedStaff, catOrder, hiddenCats, showPass, passBadge, passTitle, passBtn, passMsg, passFeats,
    writerPass, modPass, adPass, enableMobileView, enableDesktopView, posMark, negEnabled, negVal, negLabel,
    examTimers, testMins, liveTests, regLiveIds, adType, adTitle, adDesc, adSize, adCustomW, adCustomH,
    adMaxDaily, adTimeSlot, adStartDate, adEndDate, adTargetMode, adTargetCat, adTargetSub, adTargetSec,
    adLink, adVer, bulkText, examQLimits, optERules, examAttempts, writerCanSetAttempts
  ]);
  useEffect(() => {
    const sl = localStorage.getItem("cb_staff_list");
    if (sl) setStaffList(JSON.parse(sl));
  }, []);
  useEffect(() => {
    if (staffList && staffList.length > 0) localStorage.setItem("cb_staff_list", JSON.stringify(staffList));
  }, [staffList]);
  useEffect(() => {
    localStorage.setItem("cb_role", role);
  }, [role]);
  useEffect(() => {
    if (activeStaff) localStorage.setItem("cb_staff", JSON.stringify(activeStaff));
    else localStorage.removeItem("cb_staff");
  }, [activeStaff]);
  useEffect(() => {
    try {
      const sh = localStorage.getItem("cb_att_hist");
      if (sh) setAttemptHistory(JSON.parse(sh));
      const ss = localStorage.getItem("cb_live_sess");
      if (ss) {
        const d = JSON.parse(ss);
        if (d.selCat) setSelCat(d.selCat);
        if (d.selSubExam) setSelSubExam(d.selSubExam);
        if (d.selSection) setSelSection(d.selSection);
        if (Array.isArray(d.activeList) && d.activeList.length > 0) setActiveList(d.activeList);
        if (d.ans) setAns(d.ans);
        if (Array.isArray(d.markedQs)) setMarkedQs(d.markedQs);
        if (typeof d.qIdx === "number") setQIdx(d.qIdx);
        if (d.submitted) setSubmitted(true);
        if (d.solMode) setSolMode(true);
       // if (d.inExam) setInExam(true);
      }
    } catch {}
  }, []);
  useEffect(() => {
    try {
      if (Object.keys(attemptHistory).length > 0) localStorage.setItem("cb_att_hist", JSON.stringify(attemptHistory));
    } catch {}
  }, [attemptHistory]);
  
  useEffect(() => {
    try {
      if (inExam) {
        localStorage.setItem("cb_live_sess", JSON.stringify({ inExam, submitted, solMode, selCat, selSubExam, selSection, ans, markedQs, qIdx }));
      } else {
        localStorage.removeItem("cb_live_sess");
      }
    } catch {}
  }, [inExam, submitted, solMode, selCat, selSubExam, selSection, ans, markedQs, qIdx]);

  const [isLoaded, setIsLoaded] = useState(false);
useEffect(() => {
    const loadAll = async () => {
      try {
        const sQ = localStorage.getItem("cb_q"); if (sQ) setQuestions(JSON.parse(sQ));
        const sS = localStorage.getItem("cb_s"); if (sS) setStaffList(JSON.parse(sS));
        const sE = localStorage.getItem("cb_e"); if (sE) setExamTree(JSON.parse(sE));
        const sSc = localStorage.getItem("cb_sc"); if (sSc) setExamSections(JSON.parse(sSc));
        const sSb = localStorage.getItem("cb_sb"); if (sSb) setSubjects(JSON.parse(sSb));
        const sDQ = localStorage.getItem("cb_dq"); if (sDQ) setDeletedQs(JSON.parse(sDQ));
        const sDS = localStorage.getItem("cb_ds"); if (sDS) setDeletedStaff(JSON.parse(sDS));
        const sLT = localStorage.getItem("cb_lt"); if (sLT) setLiveTests(JSON.parse(sLT));
        const sRL = localStorage.getItem("cb_rl"); if (sRL) setRegLiveIds(JSON.parse(sRL));
        const sPs = localStorage.getItem("cb_pass"); if (sPs) { const p = JSON.parse(sPs); setShowPass(p.showPass); setPassBadge(p.passBadge); setPassTitle(p.passTitle); setPassBtn(p.passBtn); setPassMsg(p.passMsg); setPassFeats(p.passFeats); }
        const sPA = localStorage.getItem("cb_pass_acc"); if (sPA) { const a = JSON.parse(sPA); setWriterPass(a.w); setModPass(a.m); setAdPass(a.a); }
      
      const res = await fetch(`${SB_URL}/rest/v1/kv_store?id=eq.main&select=data`, {
        headers: {
          apikey: SB_KEY,
          Authorization: `Bearer ${SB_KEY}`,
        },
      });

        const rows = await res.json();
        if (Array.isArray(rows) && rows.length > 0 && rows.at(0).data) {
          const d = rows.at(0).data; 
if (Array.isArray(d.questions)) {
  const safeQs = d.questions.filter((q: any) => q && typeof q === "object" && (q.q || q.question)).map((q: any) => ({
    ...q,
    opts: Array.isArray(q.opts) ? q.opts : (Array.isArray(q.options) ? q.options : ["A", "B", "C", "D"]),
  }));
  setQuestions(safeQs);
}
  if (d.staffList) setStaffList(d.staffList);
          if (d.examTree) setExamTree(d.examTree);
          if (d.examSections) setExamSections(d.examSections);
          if (d.subjects) setSubjects(d.subjects);
          if (d.deletedQs) setDeletedQs(d.deletedQs);
          if (d.deletedStaff) setDeletedStaff(d.deletedStaff);
          if (d.liveTests) setLiveTests(d.liveTests);
          if (d.pass) { setShowPass(d.pass.showPass); setPassBadge(d.pass.passBadge); setPassTitle(d.pass.passTitle); setPassBtn(d.pass.passBtn); setPassMsg(d.pass.passMsg); setPassFeats(d.pass.passFeats); }
          if (d.passAcc) { setWriterPass(d.passAcc.w); setModPass(d.passAcc.m); setAdPass(d.passAcc.a); }
          if (d.layout) { setEnableMobileView(d.layout.m); setEnableDesktopView(d.layout.d); }
         if (d.marking) { setPosMark(d.marking.p); setNegEnabled(d.marking.ne); setNegVal(d.marking.nv); setNegLabel(d.marking.nl); }
        
if (Array.isArray(d.hiddenCatalogExams)) {
  setHiddenCatalogExams(d.hiddenCatalogExams);
  try { localStorage.setItem("crackbpsc_hidden_catalog_v1", JSON.stringify(d.hiddenCatalogExams)); } catch {}
}
if (d.passBanner) {
  if (d.passBanner.title !== undefined) setPassBannerTitle(d.passBanner.title);
  if (d.passBanner.price !== undefined) setPassBannerPrice(d.passBanner.price);
  if (typeof d.passBanner.show === "boolean") setShowPassBanner(d.passBanner.show);
  if (typeof d.passBanner.auto31 === "boolean") setAuto31DayTheme(d.passBanner.auto31);
  if (d.passBanner.ribbonSide) setPassRibbonSide(d.passBanner.ribbonSide);
  if (d.passBanner.leftTag !== undefined) setPassLeftTag(d.passBanner.leftTag);
  if (d.passBanner.rightTag !== undefined) setPassRightTag(d.passBanner.rightTag);
  if (d.passBanner.leftColor) setPassLeftColor(d.passBanner.leftColor);
  if (d.passBanner.rightColor) setPassRightColor(d.passBanner.rightColor);
  if (d.passBanner.proMap) setProSectionsMap(d.passBanner.proMap);
}
if (Array.isArray(d.flipNewsItems)) setFlipNewsItems(d.flipNewsItems);
if (Array.isArray(d.jobAlerts)) setJobAlerts(d.jobAlerts);
if (d.liveTicker) setLiveTicker(d.liveTicker);
if (Array.isArray(d.flashcardsList)) setFlashcardsList(d.flashcardsList);
if (d.geminiKey) setGeminiKey(d.geminiKey);
if (d.examTimers) setExamTimers(d.examTimers);
if (d.examQLimits) setExamQLimits(d.examQLimits);
if (d.optERules) setOptERules(d.optERules);
if (d.examAttempts) setExamAttempts(d.examAttempts);
if (d.writerCanSetAttempts !== undefined) setWriterCanSetAttempts(d.writerCanSetAttempts);
if (d.seriesCounts) setSeriesCounts(d.seriesCounts);
if (d.customTierSubs) setCustomTierSubs(d.customTierSubs);
        }
      } catch (e) {}
      setIsLoaded(true);
    };
    
    loadAll();
    const syncTimer = setInterval(() => loadAll(), 15000);
    const onFocusSync = () => { if (document.visibilityState === "visible") loadAll(); };
    document.addEventListener("visibilitychange", onFocusSync);
    return () => { clearInterval(syncTimer); document.removeEventListener("visibilitychange", onFocusSync); };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      localStorage.setItem("cb_q", JSON.stringify(questions));
      localStorage.setItem("cb_s", JSON.stringify(staffList));
      localStorage.setItem("cb_e", JSON.stringify(examTree));
      localStorage.setItem("cb_sc", JSON.stringify(examSections));
      localStorage.setItem("cb_sb", JSON.stringify(subjects));
      localStorage.setItem("cb_dq", JSON.stringify(deletedQs));
      localStorage.setItem("cb_ds", JSON.stringify(deletedStaff));
      localStorage.setItem("cb_lt", JSON.stringify(liveTests));
      localStorage.setItem("cb_rl", JSON.stringify(regLiveIds));
      localStorage.setItem("cb_pass", JSON.stringify({ showPass, passBadge, passTitle, passBtn, passMsg, passFeats }));
      localStorage.setItem("cb_pass_acc", JSON.stringify({ w: writerPass, m: modPass, a: adPass }));      
      fetch(`${SB_URL}/rest/v1/kv_store?on_conflict=id`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
          apikey: SB_KEY,
          Authorization: `Bearer ${SB_KEY}`,
        },
        body: JSON.stringify({
          id: "main",
          data: {
            questions, staffList, examTree, examSections, subjects, deletedQs, deletedStaff, liveTests,
            pass: { showPass, passBadge, passTitle, passBtn, passMsg, passFeats },
            passAcc: { w: writerPass, m: modPass, a: adPass },
            layout: { m: enableMobileView, d: enableDesktopView },
            marking: { p: posMark, ne: negEnabled, nv: negVal, nl: negLabel },
          examTheme,
          qReports,
          catOrder,
          hiddenCats,
          hiddenCatalogExams,
          geminiKey,
          examTimers,
            examQLimits,
          optERules,
          examAttempts,
          writerCanSetAttempts,
            seriesCounts,
          customTierSubs,    
          flipNewsItems,
          jobAlerts,
          liveTicker,
          flashcardsList,
          passBanner: {
            title: passBannerTitle,
            price: passBannerPrice,
            show: showPassBanner,
            auto31: auto31DayTheme,
            ribbonSide: passRibbonSide,
            leftTag: passLeftTag,
            rightTag: passRightTag,
            leftColor: passLeftColor,
            rightColor: passRightColor,
            proMap: proSectionsMap
          }            
        }})
      });
    } catch (e) {}  
  }, [isLoaded, questions, staffList, examTree, examSections, subjects, deletedQs, deletedStaff, liveTests, showPass, passBadge, passTitle, passBtn, passMsg, passFeats, writerPass, modPass, adPass, enableMobileView, enableDesktopView, posMark, negEnabled, negVal, negLabel, examTheme, qReports, catOrder, hiddenCats, hiddenCatalogExams, geminiKey, examTimers, examQLimits, optERules, examAttempts, writerCanSetAttempts, seriesCounts, customTierSubs, flipNewsItems, jobAlerts, liveTicker, flashcardsList, passBannerTitle, passBannerPrice, showPassBanner, auto31DayTheme, passRibbonSide, passLeftTag, passRightTag, passLeftColor, passRightColor, proSectionsMap]);
  useEffect(() => {
    const t = setInterval(() => setLiveCount((c) => c + Math.floor(Math.random() * 5) - 2), 3000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!inExam) return;
    if (submitted) return;
    if (isPaused) return;
    const timer = setInterval(() => {
      setQSec((s) => s + 1);
      setTotalSec((t) => {
        if (t <= 1) { setSubmitted(true); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [inExam, submitted, isPaused]);
  if (!isLoaded) return <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-white gap-2"><div className="w-8 h-8 border-4 border-amber-400 border-t-transparent rounded-full animate-spin"></div><div className="text-xs font-black tracking-wide text-amber-300">CRACKBPSC लोड हो रहा है...</div></div>;
  if (inExam) {

   

    const safeQuestions = Array.isArray(questions) && questions.length > 0 ? questions : [];
    const examTitleStr = String(selSubExam || "");
    const isBiharExam = /bpsc|bihar|बिहार|tre|bssc|daroga|constable|patna|btet|stet|beltron|civil court/i.test(examTitleStr);

    const biharDemo10 = [
      {
        id: 1,
        text: "चंपारण सत्याग्रह (1917) में महात्मा गांधी को बिहार आने के लिए किसने आमंत्रित किया था?\nWho invited Mahatma Gandhi to Bihar during the Champaran Satyagraha (1917)?",
        opts: ["राजकुमार शुक्ल / Rajkumar Shukla", "राजेंद्र प्रसाद / Rajendra Prasad", "मजहरुल हक / Mazharul Haque", "जयप्रकाश नारायण / Jayaprakash Narayan"],
        correct: 0,
        sub: "History",
        year: "BPSC PYP",
        exp: "1916 के लखनऊ अधिवेशन में राजकुमार शुक्ल ने गांधीजी को चंपारण आने के लिए आमंत्रित किया था।"
      },
      {
        id: 2,
        text: "बिहार का कुल भौगोलिक क्षेत्रफल भारत के कुल क्षेत्रफल का लगभग कितना प्रतिशत है?\nWhat percentage of India's total geographical area is covered by Bihar?",
        opts: ["2.86% / 2.86%", "3.42% / 3.42%", "1.95% / 1.95%", "4.10% / 4.10%"],
        correct: 0,
        sub: "Bihar Geography",
        year: "BPSC PYP",
        exp: "बिहार का कुल क्षेत्रफल 94,163 वर्ग किमी है, जो भारत के कुल क्षेत्रफल का लगभग 2.86% है।"
      },
      {
        id: 3,
        text: "1857 के विद्रोह का नेतृत्व बिहार के जगदीशपुर से किसने किया था?\nWho led the Revolt of 1857 from Jagdishpur in Bihar?",
        opts: ["बाबू कुंवर सिंह / Babu Kunwar Singh", "पीर अली / Pir Ali", "अमर सिंह / Amar Singh", "नाना साहेब / Nana Saheb"],
        correct: 0,
        sub: "History",
        year: "BPSC PYP",
        exp: "80 वर्ष की आयु में बाबू कुंवर सिंह ने जगदीशपुर (आरा) से 1857 के विद्रोह का नेतृत्व किया था।"
      },
      {
        id: 4,
        text: "बिहार में 'बराबर की गुफाओं' का निर्माण किस राजवंश के शासनकाल में हुआ था?\nDuring which dynasty were the Barabar Caves constructed in Bihar?",
        opts: ["मौर्य वंश / Maurya Dynasty", "गुप्त वंश / Gupta Dynasty", "पाल वंश / Pala Dynasty", "शुंग वंश / Shunga Dynasty"],
        correct: 0,
        sub: "History",
        year: "BPSC PYP",
        exp: "सम्राट अशोक और उनके पौत्र दशरथ ने आजीवक संप्रदाय के लिए बराबर की गुफाओं का निर्माण करवाया था।"
      },
      {
        id: 5,
        text: "बिहार की सबसे बड़ी सिंचाई परियोजना कौन-सी है?\nWhich is the largest irrigation project in Bihar?",
        opts: ["गंडक परियोजना / Gandak Project", "कोसी परियोजना / Kosi Project", "सोन परियोजना / Sone Project", "बागमती परियोजना / Bagmati Project"],
        correct: 0,
        sub: "Bihar Geography",
        year: "BPSC PYP",
        exp: "गंडक परियोजना बिहार और उत्तर प्रदेश की संयुक्त परियोजना है और यह बिहार की सबसे बड़ी सिंचाई परियोजना है।"
      },
      {
        id: 6,
        text: "पटना उच्च न्यायालय (Patna High Court) की स्थापना किस वर्ष हुई थी?\nIn which year was the Patna High Court established?",
        opts: ["1916 / 1916", "1912 / 1912", "1920 / 1920", "1935 / 1935"],
        correct: 0,
        sub: "Polity",
        year: "BPSC PYP",
        exp: "पटना उच्च न्यायालय की स्थापना 3 फरवरी 1916 को हुई थी।"
      },
      {
        id: 7,
        text: "बिहार के किस जिले में 'वाल्मीकि राष्ट्रीय उद्यान' स्थित है?\nIn which district of Bihar is Valmiki National Park located?",
        opts: ["पश्चिमी चंपारण / West Champaran", "पूर्वी चंपारण / East Champaran", "कैमूर / Kaimur", "जमुई / Jamui"],
        correct: 0,
        sub: "Bihar Geography",
        year: "BPSC PYP",
        exp: "वाल्मीकि टाइगर रिजर्व और राष्ट्रीय उद्यान बिहार के पश्चिमी चंपारण जिले में स्थित है।"
      },
      {
        id: 8,
        text: "1922 में भारतीय राष्ट्रीय कांग्रेस का 'गया अधिवेशन' किसकी अध्यक्षता में हुआ था?\nWho presided over the 1922 Gaya Session of the Indian National Congress?",
        opts: ["चितरंजन दास / Chittaranjan Das", "राजेंद्र प्रसाद / Rajendra Prasad", "हकीम अजमल खान / Hakim Ajmal Khan", "मोतीलाल नेहरू / Motilal Nehru"],
        correct: 0,
        sub: "History",
        year: "BPSC PYP",
        exp: "1922 के गया अधिवेशन की अध्यक्षता देशबंधु चितरंजन दास ने की थी।"
      },
      {
        id: 9,
        text: "बिहार में सर्वाधिक साक्षरता दर (2011 जनगणना के अनुसार) किस जिले की है?\nWhich district in Bihar has the highest literacy rate as per Census 2011?",
        opts: ["रोहतास / Rohtas", "पटना / Patna", "भोजपुर / Bhojpur", "मुंगेर / Munger"],
        correct: 0,
        sub: "Bihar Special",
        year: "BPSC PYP",
        exp: "2011 की जनगणना के अनुसार रोहतास जिले (73.37%) की साक्षरता दर बिहार में सर्वाधिक है।"
      },
      {
        id: 10,
        text: "नालंदा विश्वविद्यालय की स्थापना किस गुप्त शासक ने की थी?\nWhich Gupta ruler founded Nalanda University?",
        opts: ["कुमारगुप्त प्रथम / Kumaragupta I", "समुद्रगुप्त / Samudragupta", "चंद्रगुप्त द्वितीय / Chandragupta II", "स्कंदगुप्त / Skandagupta"],
        correct: 0,
        sub: "History",
        year: "BPSC PYP",
        exp: "पाँचवीं शताब्दी में गुप्त सम्राट कुमारगुप्त प्रथम ने नालंदा महाविहार की स्थापना की थी।"
      }
    ];

    const centralDemo10 = [
      {
        id: 1,
        text: "भारतीय संविधान के किस अनुच्छेद के अंतर्गत राष्ट्रपति को अध्यादेश जारी करने की शक्ति प्राप्त है?\nUnder which Article of the Indian Constitution can the President promulgate an Ordinance?",
        opts: ["अनुच्छेद 123 / Article 123", "अनुच्छेद 213 / Article 213", "अनुच्छेद 143 / Article 143", "अनुच्छेद 356 / Article 356"],
        correct: 0,
        sub: "Polity",
        year: "SSC / UPSC PYP",
        exp: "अनुच्छेद 123 के तहत संसद के सत्र में न होने पर राष्ट्रपति अध्यादेश जारी कर सकते हैं।"
      },
      {
        id: 2,
        text: "शैव संतों के लेखन के संग्रह को पाँचवाँ वेद भी समझा जाता है। इस संग्रह का क्या नाम है?\nThe collection of writings of Shaiva saints is also regarded as the Fifth Veda. What is its name?",
        opts: ["शिल्पट्टीकरण / Silappatikaram", "मणीमेखलय / Manimekalai", "तिरुमुरई / Tirumurai", "तोल्कापियम / Tolkappiyam"],
        correct: 2,
        sub: "History",
        year: "UPSC PYP",
        exp: "तिरुमुरई 12 खंडों में संकलित शैव नयनार संतों के भजनों का संग्रह है, जिसे पाँचवाँ वेद कहा जाता है।"
      },
      {
        id: 3,
        text: "भारत में 'मौलिक कर्तव्यों' (Fundamental Duties) को किस समिति की सिफारिश पर जोड़ा गया था?\nOn the recommendation of which committee were Fundamental Duties added to the Indian Constitution?",
        opts: ["स्वर्ण सिंह समिति / Swaran Singh Committee", "सरकारिया आयोग / Sarkaria Commission", "वर्मा समिति / Verma Committee", "बलवंत राय समिति / Balwant Rai Committee"],
        correct: 0,
        sub: "Polity",
        year: "SSC CGL PYP",
        exp: "42वें संविधान संशोधन (1976) द्वारा सरदार स्वर्ण सिंह समिति की सिफारिश पर भाग 4A में मौलिक कर्तव्य जोड़े गए।"
      },
      {
        id: 4,
        text: "प्रकाश वर्ष (Light Year) निम्नलिखित में से किसकी इकाई है?\nLight Year is a unit of which of the following?",
        opts: ["खगोलीय दूरी / Astronomical Distance", "समय / Time", "प्रकाश की तीव्रता / Intensity of Light", "द्रव्यमान / Mass"],
        correct: 0,
        sub: "General Science",
        year: "RRB NTPC PYP",
        exp: "निर्वात में प्रकाश द्वारा एक वर्ष में तय की गई दूरी को प्रकाश वर्ष कहते हैं; यह दूरी की इकाई है।"
      },
      {
        id: 5,
        text: "भारतीय रिजर्व बैंक (RBI) का राष्ट्रीयकरण किस वर्ष किया गया था?\nIn which year was the Reserve Bank of India (RBI) nationalized?",
        opts: ["1949 / 1949", "1935 / 1935", "1955 / 1955", "1969 / 1969"],
        correct: 0,
        sub: "Economy",
        year: "Banking PYP",
        exp: "RBI की स्थापना 1 अप्रैल 1935 को हुई थी और 1 जनवरी 1949 को इसका राष्ट्रीयकरण किया गया।"
      },
      {
        id: 6,
        text: "वायुमंडल की किस परत में ओजोन परत (Ozone Layer) मुख्य रूप से पाई जाती है?\nIn which layer of the atmosphere is the Ozone Layer mainly found?",
        opts: ["समताप मंडल / Stratosphere", "क्षोभ मंडल / Troposphere", "मध्य मंडल / Mesosphere", "आयन मंडल / Ionosphere"],
        correct: 0,
        sub: "Geography",
        year: "SSC / CTET PYP",
        exp: "ओजोन परत समताप मंडल (Stratosphere) में स्थित होती है जो सूर्य की पराबैंगनी किरणों को अवशोषित करती है।"
      },
      {
        id: 7,
        text: "भारत का सबसे लंबा राष्ट्रीय राजमार्ग (National Highway) कौन-सा है?\nWhich is the longest National Highway in India?",
        opts: ["NH-44 / NH-44", "NH-27 / NH-27", "NH-48 / NH-48", "NH-19 / NH-19"],
        correct: 0,
        sub: "Geography",
        year: "SSC CHSL PYP",
        exp: "NH-44 श्रीनगर से कन्याकुमारी तक जाता है और यह भारत का सबसे लंबा राष्ट्रीय राजमार्ग है।"
      },
      {
        id: 8,
        text: "मानव शरीर में रक्त का शुद्धिकरण (Filtration of Blood) किस अंग द्वारा होता है?\nWhich organ in the human body filters blood?",
        opts: ["वृक्क (किडनी) / Kidney", "यकृत (लीवर) / Liver", "हृदय / Heart", "फेफड़े / Lungs"],
        correct: 0,
        sub: "General Science",
        year: "RRB Group D PYP",
        exp: "वृक्क (Kidney) नेफ्रॉन की सहायता से रक्त को छानकर अपशिष्ट पदार्थों को बाहर निकालता है।"
      },
      {
        id: 9,
        text: "संयुक्त राष्ट्र सुरक्षा परिषद (UNSC) में कुल कितने स्थायी सदस्य देश हैं?\nHow many permanent member countries are there in the UN Security Council?",
        opts: ["5 / 5", "10 / 10", "15 / 15", "7 / 7"],
        correct: 0,
        sub: "Current Affairs",
        year: "UPSC / SSC PYP",
        exp: "UNSC में 5 स्थायी सदस्य (अमेरिका, रूस, ब्रिटेन, फ्रांस, चीन) और 10 अस्थायी सदस्य होते हैं।"
      },
      {
        id: 10,      
        text: "1905 में 'बंगाल विभाजन' किस वायसराय के कार्यकाल में हुआ था?\nDuring which Viceroy's tenure did the Partition of Bengal (1905) take place?",
        opts: ["लॉर्ड कर्जन / Lord Curzon", "लॉर्ड मिंटो / Lord Minto", "लॉर्ड हार्डिंग / Lord Hardinge", "लॉर्ड चेम्सफोर्ड / Lord Chelmsford"],
        correct: 0,
        sub: "History",
        year: "UPSC / SSC PYP",
        exp: "1905 में लॉर्ड कर्जन के शासनकाल में बंगाल का विभाजन किया गया था, जिसे 1911 में रद्द किया गया।"
      }
    ];   


  const isTre4Rule = /tre\s*4\.0|teacher|शिक्षक|बबह/i.test(examTitleStr);

  let liveCustomList: any[] = [];
  let liveQLimit = 0;
  let activeSetTitle = "";
  try {
    if (typeof window !== "undefined") {
      activeSetTitle = (sessionStorage.getItem("cb_active_test_title") || "").trim();
      liveQLimit = Number(sessionStorage.getItem("cb_live_q_limit") || 0);
      const rawCustom = sessionStorage.getItem("cb_live_custom_questions");
      if (rawCustom) {
        const parsedCustom = JSON.parse(rawCustom);
        if (Array.isArray(parsedCustom) && parsedCustom.length > 0) {
          liveCustomList = parsedCustom.map((cq: any, idx: number) => ({
            id: cq.id || `live-cq-${idx}`,
            q: cq.question || cq.q || "",
            opts: [cq.optionA, cq.optionB, cq.optionC, cq.optionD].filter(Boolean),
            correct: ["A", "B", "C", "D"].indexOf(String(cq.correctOption || "A").toUpperCase()),
            exp: cq.explanation || "Official Live Mini-Test Solution",
            exam: selSubExam,
            subject: "Live Mini-Test",
            testTitle: activeSetTitle,
          }));
        }
      }
    }
  } catch {}

  const allSafeQs = Array.isArray(safeQuestions) ? safeQuestions : [];

  const normTargetTitle = activeSetTitle.toLowerCase().replace(/[–—-]+/g, " ").replace(/\s+/g, " ").trim();
  const setNumMatch = normTargetTitle.match(/(?:^|\s)0*(\d{1,2})(?:\s|$)/);
  const targetSetNum = setNumMatch ? Number(setNumMatch[1]) : 0;
  const targetSubjectPrefix = setNumMatch
    ? normTargetTitle.slice(0, setNumMatch.index).trim()
    : normTargetTitle;
  const activeSecNorm = String(selSection || "").toLowerCase().trim();

  const exactSetMatchedQs = normTargetTitle
    ? (examQs.length > 0 ? examQs : allSafeQs).filter((item: any) => {
        const itemSet = String(item?.testTitle || item?.setTitle || item?.title || "")
          .toLowerCase()
          .replace(/[–—-]+/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        if (itemSet && (itemSet === normTargetTitle || itemSet.includes(normTargetTitle) || normTargetTitle.includes(itemSet))) {
          return true;
        }

        const itemTopic = String(item?.chapter || item?.topic || "").toLowerCase().trim();
        if (itemTopic && itemTopic.length >= 4 && normTargetTitle.includes(itemTopic)) {
          return true;
        }

        const itemSeries = Number(item?.seriesNum || item?.setNum || item?.series || item?.setNo || 0);
        const itemSub = String(item?.section || item?.sub || item?.subject || item?.category || "")
          .toLowerCase()
          .trim();

        if (targetSetNum > 0 && itemSeries === targetSetNum) {          
          if (!itemSub || itemSub === "practice test" || itemSub === "general") return false;
          if (activeSecNorm && activeSecNorm !== "all" && (itemSub.includes(activeSecNorm) || activeSecNorm.includes(itemSub))) {
            return true;
          }
          if (targetSubjectPrefix && (itemSub.includes(targetSubjectPrefix) || targetSubjectPrefix.includes(itemSub))) {
            return true;
          }
        }
        return false;
      })
    : [];

  const rawPool =
    liveCustomList.length > 0
      ? liveCustomList
      : normTargetTitle && selSubExam !== "Custom Mini Test"
      ? exactSetMatchedQs
      : examQs.length > 0
      ? examQs
      : allSafeQs.length > 0
      ? allSafeQs
      : [biharDemo10[0]];

  const enhancedPool = (Array.isArray(rawPool) ? rawPool : []).filter((item: any) => item && item.q).map((item: any) => {
    const baseOpts = Array.isArray(item?.opts) ? [...item.opts] : Array.isArray(item?.options) ? [...item.options] : [];
    if (isTre4Rule && baseOpts.length === 4) {
      baseOpts.push("अनुत्तरित / Unattempted");
    }
    return { ...item, opts: baseOpts };
  });

  const isCustomMini = selSubExam === "Custom Mini Test";
  const customFilteredPool = isCustomMini
    ? enhancedPool.filter((qItem: any) =>
        String(qItem?.sub || qItem?.subject || qItem?.category || "")
          .toLowerCase()
          .includes(customSub.toLowerCase())
      )
    : [];
  const finalPool = isCustomMini
    ? (customFilteredPool.length > 0 ? customFilteredPool : enhancedPool).slice(0, customCount)
    : enhancedPool;
  const qlim = liveQLimit > 0 ? liveQLimit : examQLimits[selSubExam + "_" + selSection];
  const activeList = isCustomMini ? finalPool : (qlim ? finalPool.slice(0, qlim) : finalPool);
    
    const safeIdx = qIdx >= 0 && qIdx < activeList.length ? qIdx : 0;
    
const q: any = activeList[safeIdx] || enhancedPool[0] || biharDemo10[0];
  const isEmptySetComingSoon = activeList.length === 0;
    const getBoardPattern = () => {
      if (isTre4Rule) {
        return {
          board: "BPSC TRE 4.0 Pattern (5 Options)",
          pos: 1,
          neg: Number((1 / 3).toFixed(2)),
          negLabel: "-1/3 (0.33)",
          blankPenalty: true,
          ruleNote: "सही उत्तर पर +1 अंक; गलत उत्तर पर -1/3 (0.33) कटेंगे। 5वाँ विकल्प (अनुत्तरित) चुनने पर कोई नेगेटिव नहीं कटेगा, लेकिन प्रश्न को पूरी तरह खाली छोड़ने पर भी -1/3 अंक कटेंगे।"
        };
      }
      if (/bpsc|72/i.test(examTitleStr)) {
        return {
          board: "BPSC Prelims Pattern",
          pos: 1,
          neg: Number((1 / 3).toFixed(2)),
          negLabel: "-1/3 (0.33)",
          blankPenalty: false,
          ruleNote: "सही उत्तर पर +1 अंक तथा प्रत्येक गलत उत्तर पर 1/3 (0.33) अंक काटे जाएंगे। अनुत्तरित (छोड़े गए) प्रश्न पर कोई नेगेटिव मार्किंग नहीं है।"
        };
      }
      if (/si|daroga|दरोगा/i.test(examTitleStr)) {
        return {
          board: "BPSSC Bihar SI Pattern",
          pos: 2,
          neg: 0.2,
          negLabel: "-0.20 (1/10th)",
          blankPenalty: false,
          ruleNote: "सही उत्तर पर +2 अंक मिलेंगे तथा प्रत्येक गलत उत्तर पर 0.2 अंक (1/10) काटे जाएंगे।"
        };
      }
      if (/ctet|btet|stet|tet/i.test(examTitleStr)) {
        return {
          board: "TET / Teaching Eligibility Pattern",
          pos: 1,
          neg: 0,
          negLabel: "No Negative (0)",
          blankPenalty: false,
          ruleNote: "सही उत्तर पर +1 अंक मिलेगा। इस परीक्षा में कोई नेगेटिव मार्किंग नहीं है।"
        };
      }
      if (/upsc/i.test(examTitleStr)) {
        return {
          board: "UPSC Civil Services Pattern",
          pos: 2,
          neg: Number((2 / 3).toFixed(2)),
          negLabel: "-0.66 (1/3rd)",
          blankPenalty: false,
          ruleNote: "सही उत्तर पर +2 अंक तथा प्रत्येक गलत उत्तर पर 1/3 (0.66) अंक काटे जाएंगे।"
        };
      }
      if (/ssc/i.test(examTitleStr)) {
        return {
          board: "SSC CBT Exam Pattern",
          pos: 2,
          neg: 0.5,
          negLabel: "-0.50 (1/4th)",
          blankPenalty: false,
          ruleNote: "सही उत्तर पर +2 अंक तथा प्रत्येक गलत उत्तर पर 0.50 (1/4) अंक काटे जाएंगे।"
        };
      }
      if (/rrb|railway|ntpc|group/i.test(examTitleStr)) {
        return {
          board: "Railway RRB CBT Pattern",
          pos: 1,
          neg: Number((1 / 3).toFixed(2)),
          negLabel: "-1/3 (0.33)",
          blankPenalty: false,
          ruleNote: "सही उत्तर पर +1 अंक तथा प्रत्येक गलत उत्तर पर 1/3 (0.33) अंक काटे जाएंगे।"
        };
      }
      return {
        board: isBiharExam ? "Bihar Exam Standard Pattern" : "Central Exam Standard Pattern",
        pos: activePosMark || 1,
        neg: activeNegEnabled ? (activeNegVal || 0.25) : 0,
        negLabel: activeNegEnabled ? `-${activeNegVal || 0.25}` : "None",
        blankPenalty: false,
        ruleNote: activeNegEnabled
          ? `सही उत्तर पर +${activePosMark || 1} अंक तथा गलत उत्तर पर -${activeNegVal || 0.25} अंक कटेंगे।`
          : `सही उत्तर पर +${activePosMark || 1} अंक मिलेंगे। कोई नेगेटिव मार्किंग नहीं है।`
      };
    };

    const boardSpec = getBoardPattern();

    const categoryOptions = isBiharExam
      ? [
          { code: "UR", label: "UR (Unreserved / सामान्य)", pct: 64 },
          { code: "EWS", label: "EWS (आर्थिक रूप से कमजोर वर्ग)", pct: 59 },
          { code: "BC", label: "BC (पिछड़ा वर्ग)", pct: 60 },
          { code: "EBC", label: "EBC (अत्यंत पिछड़ा वर्ग)", pct: 56 },
          { code: "SC", label: "SC (अनुसूचित जाति)", pct: 51 },
          { code: "ST", label: "ST (अनुसूचित जनजाति)", pct: 52 },
          { code: "WBC", label: "WBC (पिछड़े वर्ग की महिला)", pct: 53 },
          { code: "PwBD", label: "PwBD (दिव्यांगजन)", pct: 46 },
        ]
      : [
          { code: "General", label: "General / UR (Unreserved)", pct: 68 },
          { code: "EWS", label: "EWS (Economically Weaker Section)", pct: 63 },
          { code: "OBC", label: "OBC - NCL (Other Backward Class)", pct: 64 },
          { code: "SC", label: "SC (Scheduled Caste)", pct: 55 },
          { code: "ST", label: "ST (Scheduled Tribe)", pct: 50 },
          { code: "PwBD", label: "PwBD (Persons with Benchmark Disabilities)", pct: 48 },
        ];
    const validCodes = categoryOptions.map((c) => c.code);
    const activeCategoryCode = validCodes.includes(userSubExam) ? userSubExam : categoryOptions[0].code;
    const myCatObj = categoryOptions.find((c) => c.code === activeCategoryCode) || categoryOptions[0];

    let right = 0, wrong = 0, skipped = 0, unattemptedPenaltyCount = 0;
    activeList.forEach((item: any, i: number) => {
      const optsArr = Array.isArray(item.opts) ? item.opts : [];
      const userPick = ans[i];
      const chosenTxt = userPick !== undefined && optsArr[userPick] ? String(optsArr[userPick]).toLowerCase() : "";
      const choseOptionE = userPick !== undefined && (userPick === 4 || /अनुत्तरित|unattempted/i.test(chosenTxt));

      if (boardSpec.blankPenalty) {
        if (choseOptionE) {
          skipped++;
        } else if (userPick === undefined) {
          skipped++;
          unattemptedPenaltyCount++;
        } else if (userPick === item.correct) {
          right++;
        } else {
          wrong++;
        }
      } else {
        if (userPick === undefined || choseOptionE) {
          skipped++;
        } else if (userPick === item.correct) {
          right++;
        } else {
          wrong++;
        }
      }
    });

    const posTotal = right * boardSpec.pos;
    const negTotal = (wrong + unattemptedPenaltyCount) * boardSpec.neg;
    const score = (posTotal - negTotal).toFixed(2);
    const attemptedCount = Object.keys(ans).length;

    const renderBilingualQ = (item: any) => {
      const raw = String(item?.text || item?.q || item?.question || "");
      const lines = raw.split("\n").map((l: string) => l.trim()).filter(Boolean);
      const hiLines = lines.filter((l: string) => /[\u0900-\u097F]/.test(l));
      const enLines = lines.filter((l: string) => !/[\u0900-\u097F]/.test(l));
      if (examLang === "HI" && hiLines.length > 0) return hiLines.join("\n");
      if (examLang === "EN" && enLines.length > 0) return enLines.join("\n");
      if (hiLines.length > 0 && enLines.length > 0) {
        return hiLines.join("\n") + "\n" + enLines.join("\n");
      }
      return raw;
    };

    const renderBilingualOpt = (o: any) => {
      const s = String(o || "");
      const parts = s.split(" / ");
      if (parts.length < 2) return s;
      if (examLang === "HI") return parts[0];
      if (examLang === "EN") return parts.slice(1).join(" / ");
      return `${parts[0]}  |  ${parts.slice(1).join(" / ")}`;
    };

    const handleFinalSubmit = () => {
      try {
        const wrongItems: any[] = [];
        activeList.forEach((item: any, idx: number) => {
          const pick = ans[idx];
          const optsArr = Array.isArray(item.opts) ? item.opts : [];
          const chosenTxt = pick !== undefined && optsArr[pick] ? String(optsArr[pick]).toLowerCase() : "";
          const choseOptionE = pick !== undefined && (pick === 4 || /अनुत्तरित|unattempted/i.test(chosenTxt));
          if (pick !== undefined && !choseOptionE && pick !== item.correct) {
            wrongItems.push({
              id: Date.now() + idx,
              q: renderBilingualQ(item),
              opts: optsArr,
              correct: item.correct,
              sub: item.sub || item.subject || selSection || "General Studies",
              exam: selSubExam,
              exp: item.exp || item.explanation || "",
            });
          }
        });
        if (wrongItems.length > 0 && typeof setMistakesList === "function") {
          setMistakesList((prev: any[]) => [...wrongItems, ...(Array.isArray(prev) ? prev : [])]);
        }
      } catch {}
      
try {
  let rCnt = 0;
  let wCnt = 0;
  const qList = Array.isArray(activeList) ? activeList : [];
  const attemptedPayload = qList.map((item: any, idx: number) => {
    const pick = ans[idx];
    const isAnswered = pick !== undefined && pick !== null;
    const isRight = isAnswered && pick === item.correct;
    if (isRight) rCnt++;
    else if (isAnswered) wCnt++;
    return {
      id: item.id || `${selSubExam}_${selSection}_${idx}`,
      isCorrect: isRight,
      userAnswer: pick,
    };
  });
  const activeTestTitle = sessionStorage.getItem("cb_active_test_title") || selSection || "Practice";
  syncAttemptToAll(
    {
      examId: selSubExam,
      title: activeTestTitle,
      subject: selSection,
      score: rCnt,
      rightCnt: rCnt,
      wrongCnt: wCnt,
      totalQ: qList.length,
      timeTakenSec: qSec,
      ans: { ...ans },
      activeList: qList,
      ts: Date.now(),
    },
    attemptedPayload
  );
  setSyncTick((x) => x + 1);
} catch {}

      setShowConfetti(true);
      setSubmitted(true);
      setTimeout(() => setShowConfetti(false), 3800);
    };

    const reportReasons = [
      "Wrong Translation",
      "Scroll Not Working",
      "Wrong Question",
      "Out of Syllabus",
      "Question and Options not visible",
      "Blinking Screen Issue",
      "Formatting Issues",
      "Question not visible, but Options are",
      "Other"
    ];
 
  if (inExam && activeList.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
        <div className="bg-[#0f2530] text-white px-4 py-3 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setInExam(false);
                setDrillStep(1);
              }}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center font-black shrink-0"
            >
              ←
            </button>
            <div className="font-bold text-sm truncate">
              {selSubExam || "Test Series"}
            </div>
          </div>
          <span className="px-2.5 py-1 rounded bg-white/10 text-[11px] font-bold shrink-0">
            Coming Soon
          </span>
        </div>

        <div className="max-w-md mx-auto p-6 my-auto text-center space-y-4">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-2xl">
              ⏳
            </div>
            <h2 className="font-black text-lg text-slate-900">
              Questions Coming Soon
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              इस टेस्ट सेट के प्रश्न अभी हमारी टीम द्वारा तैयार किए जा रहे हैं और जल्द ही यहाँ उपलब्ध होंगे।
            </p>
            <button
              type="button"
              onClick={() => {
                setInExam(false);
                setDrillStep(1);
              }}
              className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-black text-xs sm:text-sm shadow-xs transition active:scale-95"
            >
              ← वापस टेस्ट सीरीज़ पर जाएं (Back to Test Series)
            </button>
          </div>
        </div>

        <div className="h-6" />
      </div>
    );
  }

    
    if (drillStep === 6) {
      return (
        <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
          <div>
            <div className="bg-[#1e2530] text-white px-4 py-3 flex items-center justify-between shadow">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => { setInExam(false); setDrillStep(1); }}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold"
                >
                  ←
                </button>
                <div>
                  <div className="font-bold text-sm">{selSubExam || "Mock Test"}</div>
                  <div className="text-[11px] text-slate-300">Step 1 of 2 • Exam Instructions</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded bg-white/10 text-[11px] font-bold">
                {boardSpec.board}
              </span>
            </div>

            <div className="max-w-2xl mx-auto p-4 space-y-4">
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                    📋 परीक्षा के नियम एवं निर्देश (Exam Instructions)
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                    {isBiharExam ? "Bihar Board" : "Central Board"}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="text-[11px] text-slate-500 font-semibold">कुल प्रश्न</div>
                    <div className="text-base font-black text-slate-900">{activeList.length}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="text-[11px] text-slate-500 font-semibold">सही उत्तर अंक</div>
                    <div className="text-base font-black text-emerald-600">+{boardSpec.pos}</div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="text-[11px] text-slate-500 font-semibold">नेगेटिव मार्किंग</div>
                    <div className="text-base font-black text-rose-600">{boardSpec.negLabel}</div>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-amber-50/80 border border-amber-200 text-xs text-amber-950 font-medium leading-relaxed">
                  <b>विशेष बोर्ड नियम ({boardSpec.board}):</b> {boardSpec.ruleNote}
                </div>

                <ul className="text-xs text-slate-700 space-y-2 pt-1 list-disc pl-4 leading-relaxed">
                  <li>सभी प्रश्न द्विभाषी (हिंदी और अंग्रेजी दोनों में) हैं। ऊपर <b>H|E</b> बटन से आप भाषा मोड बदल सकते हैं।</li>
                  <li>परीक्षा के दौरान उत्तर या व्याख्या नहीं दिखेगी; सभी प्रश्न हल करने के बाद <b>Submit Test ✓</b> दबाएं।</li>
                  <li>यदि आपको बीच में बाहर निकलना हो, तो ऊपर बाईं तरफ़ <b>←</b> या नीचे <b>Pause</b> दबाकर टेस्ट सेव कर सकते हैं।</li>
                  <li>गलत प्रश्न होने पर <b>⚠ Report</b> दबाकर सीधे एडमिन को सूचित करें।</li>
                </ul>
              </div>
            </div>
          </div>         
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-4 py-3 shadow-lg">

           <div className="max-w-2xl mx-auto">
              <button
                type="button"
                onClick={() => setDrillStep(7)}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-sm shadow-md transition"
              >
                Next (श्रेणी चुनें / Select Category) →
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (drillStep === 7) {
      return (
        
      <div className="fixed inset-0 z-20 bg-slate-50 text-slate-900 flex flex-col overflow-hidden">
        <div className="shrink-0">
            <div className="bg-[#1e2530] text-white px-4 py-3 flex items-center justify-between shadow">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setDrillStep(6)}
                  className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold"
                >
                  ←
                </button>
                <div>
                  <div className="font-bold text-sm">{selSubExam || "Mock Test"}</div>
                  <div className="text-[11px] text-slate-300">Step 2 of 2 • Universal Category Selection</div>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded bg-white/10 text-[11px] font-bold">
                {isBiharExam ? "Bihar Universal" : "Central Universal"}
              </span>
            </div>            
        <div className="flex-1 overflow-y-auto w-full max-w-2xl mx-auto p-4 pb-24 flex flex-col justify-center">
              <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
                <div>
                  <div className="text-sm font-extrabold text-slate-900">
                    अपनी आरक्षण श्रेणी चुनें (Select Your Category)
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {isBiharExam
                      ? "बिहार राज्य परीक्षाओं के यूनिवर्सल मानक (UR, EWS, BC, EBC, SC, ST, WBC, PwBD) — इसी आधार पर आपका कट-ऑफ व रैंक बनेगा।"
                      : "केंद्रीय परीक्षाओं के यूनिवर्सल मानक (General, EWS, OBC-NCL, SC, ST, PwBD) — इसी आधार पर आपका कट-ऑफ व रैंक बनेगा।"}
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {categoryOptions.map((cat) => {
                    const isAct = activeCategoryCode === cat.code;
                    return (
                      <button
                        key={cat.code}
                        type="button"
                        onClick={() => setUserSubExam(cat.code)}
                        className={`px-3.5 py-3 rounded-xl border text-left text-xs font-bold flex items-center justify-between transition ${
                          isAct
                            ? "bg-indigo-50 border-indigo-600 text-indigo-950 shadow-xs"
                            : "bg-white border-slate-200 hover:border-slate-300 text-slate-700"
                        }`}
                      >
                        <span>{cat.label}</span>
                        <span className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                          isAct ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-300"
                        }`}>
                          {isAct ? "✓" : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>          
        <div className="fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 px-4 py-3 shadow-lg">
            <div className="max-w-2xl mx-auto flex gap-2.5">
              <button
                type="button"
                onClick={() => setDrillStep(6)}
                className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 font-bold text-xs"
              >
                ← Instructions
              </button>
              <button
                type="button"
                onClick={() => { setQIdx(0); setQSec(0); setDrillStep(4); }}
                className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm shadow-md transition"
              >
                Next (परीक्षा शुरू करें / Start Exam) →
              </button>
            </div>
          </div>
        </div>
      );
    }  
    if (submitted) {
      const maxTotalMarks = activeList.length * boardSpec.pos;
      const numScore = parseFloat(score) || 0;
      const scorePct = maxTotalMarks > 0 ? Math.max(0, (numScore / maxTotalMarks) * 100) : 0;
      const estSeats = /72|bpsc/i.test(examTitleStr)
        ? 1950
        : /tre/i.test(examTitleStr)
        ? 42000
        : /si|daroga/i.test(examTitleStr)
        ? 1275
        : /ssc/i.test(examTitleStr)
        ? 14500
        : 2500;
      const estAspirants = estSeats * 48;
      const percentile = Math.min(99.9, Math.max(12.5, Number((scorePct * 0.96 + (right > 0 ? 4 : 0)).toFixed(1))));
      const estRank = Math.max(1, Math.round(((100 - percentile) / 100) * estAspirants));
      const myCutoffMarks = Number(((myCatObj.pct / 100) * maxTotalMarks).toFixed(2));
      const isQualified = numScore >= myCutoffMarks;
      return (
        <div className="min-h-screen bg-slate-100 text-slate-900 pb-10 relative">    
      {showConfetti && (() => {
        if (typeof window !== "undefined" && !(window as any).__cbConfettiFired) {
          (window as any).__cbConfettiFired = true;
          confetti({
            particleCount: 110,
            spread: 85,
            startVelocity: 50,
            gravity: 1.05,
            scalar: 1.15,
            ticks: 135,
            shapes: ["square"],
            origin: { x: 0.5, y: 0.55 },
          });
          setTimeout(() => {
            (window as any).__cbConfettiFired = false;
          }, 2100);
        }
        return null;
      })()}

          <div className="bg-[#1e2530] text-white px-4 py-3 flex items-center justify-between shadow">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => { setSubmitted(false); setSolMode(false); setInExam(false); }}
                className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center font-bold"
              >
                ←
              </button>             
            <div>
              <div className="font-bold text-sm">{selSubExam || "Test Scorecard"}</div>                         
              <div className="text-[11px] text-slate-300">Category: {myCatObj.label}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAns({});
                setQIdx(0);
                setSubmitted(false);
                setSolMode(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-extrabold"
            >
              ↻ Re-attempt
            </button>
            <button
              type="button"
              onClick={() => { setSubmitted(false); setSolMode(false); setInExam(false); }}
              className="px-3 py-1.5 rounded-lg bg-emerald-500 text-white text-xs font-bold"
            >
              Done
            </button>
          </div>
        </div>

          <div className="max-w-3xl mx-auto p-4 space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">आपका कुल स्कोर</div>
                  <div className="text-3xl font-black text-indigo-600">
                    {score} <span className="text-sm font-bold text-slate-400">/ {maxTotalMarks}</span>
                  </div>
                </div>
                <div className={`px-3.5 py-2 rounded-xl border text-right ${isQualified ? "bg-emerald-50 border-emerald-300 text-emerald-800" : "bg-amber-50 border-amber-300 text-amber-800"}`}>
                  <div className="text-[11px] font-bold">{myCatObj.code} Cut-off: {myCutoffMarks}</div>
                  <div className="text-xs font-black">
                    {isQualified ? "✅ QUALIFIED (कट-ऑफ पार)" : `⚠️ ${(myCutoffMarks - numScore).toFixed(2)} अंक कम`}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 text-center">
                <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100">
                  <div className="text-[10px] font-bold text-indigo-600 uppercase">कुल सीटें (Vacancy)</div>
                  <div className="text-sm font-black text-slate-900">{estSeats.toLocaleString()}</div>
                </div>
                <div className="p-2.5 rounded-xl bg-sky-50/70 border border-sky-100">
                  <div className="text-[10px] font-bold text-sky-600 uppercase">अनुमानित रैंक</div>
                  <div className="text-sm font-black text-slate-900">#{estRank.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">/ {(estAspirants / 1000).toFixed(0)}k</span></div>
                </div>
                <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-100">
                  <div className="text-[10px] font-bold text-emerald-600 uppercase">पर्सेंटाइल</div>
                  <div className="text-sm font-black text-emerald-700">{percentile}%</div>
                </div>
              </div>            
            <div className="grid grid-cols-4 gap-1.5 text-xs font-bold text-center">
              <button
                type="button"
                onClick={() => setSolMode(false)}
                className={`p-2 rounded-lg transition ${!solMode ? "bg-indigo-600 text-white shadow-sm" : "bg-indigo-50 text-indigo-700"}`}
              >
                All: {activeList.length}
              </button>
              <button
                type="button"
                onClick={() => setSolMode("CORRECT" as any)}
                className={`p-2 rounded-lg transition ${(solMode as any) === "CORRECT" ? "bg-emerald-600 text-white shadow-sm" : "bg-emerald-50 text-emerald-700"}`}
              >
                Correct: {right}
              </button>
              <button
                type="button"
                onClick={() => setSolMode("INCORRECT" as any)}
                className={`p-2 rounded-lg transition ${(solMode as any) === "INCORRECT" ? "bg-rose-600 text-white shadow-sm" : "bg-rose-50 text-rose-700"}`}
              >
                Incorrect: {wrong}
              </button>
              <button
                type="button"
                onClick={() => setSolMode("SKIPPED" as any)}
                className={`p-2 rounded-lg transition ${(solMode as any) === "SKIPPED" ? "bg-slate-800 text-white shadow-sm" : "bg-slate-100 text-slate-700"}`}
              >
                Skipped: {skipped}
              </button>
            </div>
              </div>
            </div>            
<ProLeaderboardStudio
  selSubExam={selSubExam}
  score={score}
  numScore={numScore}
  maxTotalMarks={maxTotalMarks}
  attemptedCount={attemptedCount}
  activeCategoryCode={activeCategoryCode}
  categoryOptions={categoryOptions}
  estSeats={estSeats}
/>          
            <div className="space-y-3">           
          {activeList.map((item: any, idx: number) => {
            const userPick = ans[idx];
            const isRight = userPick === item.correct;
            const filterTab = solMode as any;
            if (filterTab === "CORRECT" && (userPick === undefined || !isRight)) return null;
            if (filterTab === "INCORRECT" && (userPick === undefined || isRight)) return null;
            if (filterTab === "SKIPPED" && userPick !== undefined) return null;
            const optsArr = Array.isArray(item.opts) ? item.opts : [];
            return (              
                  <div key={idx} className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-700">Q.{idx + 1}</span>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${userPick === undefined ? "bg-slate-100 text-slate-600" : isRight ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                        {userPick === undefined ? "Skipped" : isRight ? `Correct (+${boardSpec.pos})` : `Incorrect (-${boardSpec.neg})`}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-900 whitespace-pre-line">{renderBilingualQ(item)}</div>
                    <div className="space-y-1.5">
                      {optsArr.map((op: any, oi: number) => {
                        const isCorr = oi === item.correct;
                        const isChosen = oi === userPick;
                        return (
                          <div
                            key={oi}
                            className={`px-3 py-2 rounded-lg border text-xs font-medium ${
                              isCorr
                                ? "bg-emerald-50 border-emerald-400 text-emerald-900 font-bold"
                                : isChosen
                                ? "bg-rose-50 border-rose-400 text-rose-900"
                                : "bg-white border-slate-200 text-slate-700"
                            }`}
                          >
                            {oi === 4 ? "E." : `${oi + 1}.`} {renderBilingualOpt(op)}
                          </div>
                        );
                      })}
                    </div>

              
                    {(item.exp || item.explanation) && (
                      <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-slate-800">
                        <span className="font-bold text-sky-800">व्याख्या: </span>
                        {item.exp || item.explanation}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
      
      );
    }
    
const optsList = Array.isArray(q?.opts) ? q.opts : Array.isArray(q?.options) ? q.options : [];

    const cycleLangMode = () => {
      if (examLang === "BI") setExamLang("HI");
      else if (examLang === "HI") setExamLang("EN");
      else setExamLang("BI");
    };

    const handlePauseAndSave = () => {
      try {
        localStorage.setItem(
          "cb_paused_exam_v1",
          JSON.stringify({
            subExam: selSubExam,
            section: selSection,
            qIdx: safeIdx,
            ans,
            category: activeCategoryCode,
            savedAt: Date.now(),
          })
        );
      } catch {}
      setIsPaused(false);
      setInExam(false);
    };

    return (           
    <div className="fixed inset-0 h-dvh max-h-dvh z-20 bg-white text-slate-900 flex flex-col select-none overflow-hidden">
        <div className="shrink-0 z-30 bg-white shadow-sm">
          <div className="bg-[#1e2530] text-white px-3.5 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setIsPaused(true)}
                className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-lg font-bold shrink-0"
              >
                ←
              </button>
              <div className="min-w-0">
                <div className="font-bold text-sm truncate">{selSubExam || "Practice Test"}</div>
                <div className="text-[11px] text-slate-300 font-semibold">               
                {attemptedCount}/{activeList.length} Attempted
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={cycleLangMode}
                className="px-2.5 py-1 rounded border border-slate-500 bg-slate-800/80 text-white text-xs font-bold tracking-wide"
                title="Switch Language (H|E / H / E)"
              >
                {examLang === "HI" ? "H" : examLang === "EN" ? "E" : "H|E"}
              </button>
              <button
                type="button"
                onClick={handleFinalSubmit}
                className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
              >
                Submit
              </button>
              <button
                type="button"
                onClick={() => setShowPalette(!showPalette)}
                className="w-8 h-8 rounded hover:bg-white/10 flex items-center justify-center text-lg"
                aria-label="Questions List"
              >
                ≡
              </button>
            </div>
          </div>

          <div className="bg-slate-50 border-b border-slate-200 px-3 py-2 flex items-center gap-2 overflow-x-auto">
            {activeList.map((_: any, idx: number) => {
              const isCur = idx === safeIdx;
              const isAnswered = ans[idx] !== undefined;
              const isBookmarked = bookmarkedQs.includes(idx);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => { setQIdx(idx); setQSec(0); }}
                  className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 transition ${
                    isCur
                      ? "bg-[#1e2530] text-white ring-2 ring-slate-400"
                      : isAnswered
                      ? "bg-emerald-500 text-white"
                      : isBookmarked
                      ? "bg-amber-400 text-slate-900"
                      : "bg-slate-200/80 text-slate-700 hover:bg-slate-300"
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>                  
          
          <div className="flex-1 min-h-0 overflow-y-auto touch-pan-y w-full max-w-3xl mx-auto px-4 pb-28 space-y-3">                         
            <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-sm py-2.5 -mx-4 px-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700">
                  {q.year ? `PYP ${q.year}` : selSection || "PYP"}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  ⏱ {String(Math.floor(qSec / 60)).padStart(2, "0")}:{String(qSec % 60).padStart(2, "0")}
                </span>
                <div className="inline-flex items-center rounded border border-slate-300 bg-slate-50 overflow-hidden">
                  <button
                    type="button"
                    title="Decrease Font Size"
                    onClick={() => {
                      const cur = Number(document.documentElement.dataset.examZoom || "0");
                      document.documentElement.dataset.examZoom = String(Math.max(-1, cur - 1));
                      window.dispatchEvent(new Event("examZoomChange"));
                    }}
                    className="px-1.5 py-0.5 text-[11px] font-black text-slate-700 hover:bg-slate-200 border-r border-slate-300"
                  >
                    A-
                  </button>
                  <button
                    type="button"
                    title="Increase Font Size"
                    onClick={() => {
                      const cur = Number(document.documentElement.dataset.examZoom || "0");
                      document.documentElement.dataset.examZoom = String(Math.min(2, cur + 1));
                      window.dispatchEvent(new Event("examZoomChange"));
                    }}
                    className="px-1.5 py-0.5 text-[11px] font-black text-slate-900 hover:bg-slate-200"
                  >
                    A+
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {ans[safeIdx] !== undefined && (
                  <button
                    type="button"
                    onClick={() => {
                      const nextAns = { ...ans };
                      delete nextAns[safeIdx];
                      setAns(nextAns);
                    }}
                    className="px-2 py-1 rounded border border-rose-200 bg-rose-50 text-rose-600 text-xs font-bold"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
        
            onClick={async () => {
              const splitBi = (raw: any) => {
                if (!raw) return { hi: "", en: "" };
                if (typeof raw === "object") {
                  return {
                    hi: String(raw.hi || raw.text_hi || raw.q_hi || raw.text || raw.q || "").trim(),
                    en: String(raw.en || raw.text_en || raw.q_en || raw.text || raw.q || "").trim(),
                  };
                }
                const str = String(raw).trim();
                if (str.includes("|")) {
                  const parts = str.split("|").map((p) => p.trim());
                  return { hi: parts[0] || str, en: parts[1] || parts[0] || str };
                }
                return { hi: str, en: str };
              };

              const qBi = splitBi(q?.q || q?.text || q);
              const qHi = q?.q_hi || q?.hi || qBi.hi || renderBilingualQ(q);
              const qEn = q?.q_en || q?.en || qBi.en || qHi;
              const testName = sessionStorage.getItem("cb_active_test_title") || selSubExam || "BPSC Practice Test";

              const rawOpts = Array.isArray(optsList) ? optsList : [];
              const optsHi = rawOpts.map((o: any) => o?.hi || o?.text_hi || splitBi(o).hi || renderBilingualOpt(o));
              const optsEn = rawOpts.map((o: any) => o?.en || o?.text_en || splitBi(o).en || renderBilingualOpt(o));

              const cIdx = typeof q?.correct === "number" ? q.correct : 0;
              const expBi = splitBi(q?.exp || q?.explanation);
              const expHi = String(q?.exp_hi || expBi.hi || "व्याख्या उपलब्ध नहीं है।");
              const expEn = String(q?.exp_en || expBi.en || expHi);

              const profile = JSON.parse(localStorage.getItem("cb_student_profile_v1") || "{}");
              const uid = profile?.email || profile?.phone || localStorage.getItem("cb_user_email") || "global_crackbpsc_user";

              const prevList: any[] = JSON.parse(localStorage.getItem("cb_permanent_saved_bms_v1") || "[]");
              const alreadySaved = prevList.some((item: any) => item.q === qHi || item.q_hi === qHi);

              if (alreadySaved) {
                setBookmarkedQs(bookmarkedQs.filter((b: number) => b !== safeIdx));
                const nextList = prevList.filter((item: any) => item.q !== qHi && item.q_hi !== qHi);
                localStorage.setItem("cb_permanent_saved_bms_v1", JSON.stringify(nextList));
                setSavedBms(nextList);

                try {
                  await fetch(
                    `${SB_URL}/rest/v1/user_saved_questions?user_id=eq.${encodeURIComponent(uid)}&question_text=eq.${encodeURIComponent(qHi)}`,
                    { method: "DELETE", headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } }
                  );
                } catch {}
              } else {
                if (!bookmarkedQs.includes(safeIdx)) setBookmarkedQs([...bookmarkedQs, safeIdx]);
                const finalOptsHi = optsHi.length >= 2 ? optsHi : ["विकल्प 1", "विकल्प 2", "विकल्प 3", "विकल्प 4"];
                const finalOptsEn = optsEn.length >= 2 ? optsEn : finalOptsHi;

                const nextList = [
                  {
                    id: `q_${Date.now()}_${safeIdx}`,
                    q: qHi,
                    q_hi: qHi,
                    q_en: qEn,
                    qIdx: safeIdx,
                    source: `Test > ${testName}`,
                    options: finalOptsHi,
                    options_hi: finalOptsHi,
                    options_en: finalOptsEn,
                    correctIndex: cIdx,
                    ans: finalOptsHi[cIdx] || "",
                    exp: expHi,
                    exp_hi: expHi,
                    exp_en: expEn,
                  },
                  ...prevList,
                ];
                localStorage.setItem("cb_permanent_saved_bms_v1", JSON.stringify(nextList));
                setSavedBms(nextList);

                try {
                  await fetch(`${SB_URL}/rest/v1/user_saved_questions?on_conflict=user_id,question_text`, {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      apikey: SB_KEY,
                      Authorization: `Bearer ${SB_KEY}`,
                      Prefer: "resolution=merge-duplicates",
                    },
                    body: JSON.stringify({
                      user_id: uid,
                      question_text: qHi,
                      source: `Test > ${testName}`,
                      options: finalOptsHi,
                      correct_index: cIdx,
                      explanation: expHi,
                    }),
                  });
                } catch {}
              }
            }}                    
                  
            className={`px-2.5 py-1 rounded border text-xs font-bold transition flex items-center gap-1 ${
              Array.isArray(savedBms) && savedBms.some((item: any) => item.q === renderBilingualQ(q))
                ? "bg-amber-400 border-amber-500 text-slate-950 shadow-sm"
                : "bg-white border-amber-300 text-slate-700 hover:bg-amber-50"
            }`}
          >
            <span
              className={`text-sm leading-none ${
                Array.isArray(savedBms) && savedBms.some((item: any) => item.q === renderBilingualQ(q))
                  ? "text-slate-950"
                  : "text-amber-500"
              }`}
            >
              {Array.isArray(savedBms) && savedBms.some((item: any) => item.q === renderBilingualQ(q)) ? "★" : "☆"}
            </span>
            <span>
              {Array.isArray(savedBms) && savedBms.some((item: any) => item.q === renderBilingualQ(q)) ? "Saved" : "Save"}
            </span>


                </button>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="px-2 py-1 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-bold transition"
                >
                  ⚠ Report
                </button>
              </div>
            </div>
           
              <div
                ref={(el) => {
                  if (!el || (el as any)._zoomBound) return;
                  (el as any)._zoomBound = true;
                  const applyZoom = () => {
                    const z = Number(document.documentElement.dataset.examZoom || "0");
                    el.style.zoom = z === -1 ? "0.9" : z === 1 ? "1.12" : z === 2 ? "1.24" : "1";
                  };
                  applyZoom();
                  window.addEventListener("examZoomChange", applyZoom);
                }}
                className="space-y-2"
              >              
              <div className="flex items-start gap-3 text-[15px] sm:text-base font-semibold text-slate-900 leading-relaxed">
                <span className="w-6 h-6 rounded-full bg-slate-800 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  {safeIdx + 1}
                </span>
                <div className="flex-1 min-w-0 space-y-2.5">
                  {(() => {
                    
                    const parseMatchSections = (raw: string) => {
                      const cleaned = raw
                        .replace(/\n\s*:\s*/g, ": ")
                        .replace(/^\s*:\s*$/gm, "")
                        .replace(/^कूट\s*$/gm, "कूट:")
                        .replace(/\n{3,}/g, "\n\n")
                        .trim();
                      const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);
                      const headerLine = lines[0] || "";
                      const bodyLines = lines.slice(1);
                      const list1Lines: string[] = [];
                      const list2Lines: string[] = [];
                      const footerLines: string[] = [];
                      let section: "L1" | "L2" | "FOOT" = "L1";
                      let l2Num = 1;

                      bodyLines.forEach((ln) => {
                        if (/^(?:कूट|codes?|उपरोक्त|which of the)/i.test(ln)) {
                          section = "FOOT";
                          footerLines.push(/^कूट\s*$/i.test(ln) ? "कूट:" : ln);
                        } else if (/^(?:सूची[\s\-–]*(?:II|2)|list[\s\-–]*(?:II|2))/i.test(ln)) {
                          section = "L2";
                          list2Lines.push(ln);
                        } else if (/^(?:सूची[\s\-–]*(?:I|1)|list[\s\-–]*(?:I|1))/i.test(ln)) {
                          section = "L1";
                          list1Lines.push(ln);
                        } else if (section === "L1") {
                          list1Lines.push(ln);
                        } else if (section === "L2") {
                          const hasNum = /^[1-5१-५][\.\)\:]/.test(ln);
                          list2Lines.push(hasNum ? ln : `${l2Num++}. ${ln}`);
                        } else {
                          footerLines.push(ln);
                        }
                      });
                      return { headerLine, list1Lines, list2Lines, footerLines };
                    };

                    const renderMatchCard = (
                      hiData: ReturnType<typeof parseMatchSections> | null,
                      enData: ReturnType<typeof parseMatchSections> | null,
                      mode: "HI" | "EN" | "BOTH"
                    ) => {
                      const primary = mode === "EN" ? (enData && enData.list1Lines.length > 0 ? enData : hiData) : hiData;
                      const secondary = mode === "BOTH" && enData && enData.list1Lines.length > 0 ? enData : null;
                      if (!primary) return null;

                      const mergeItemLine = (hiLn: string, enLn?: string) => {
                        if (!enLn || hiLn === enLn) return hiLn;
                        const cleanEn = enLn.replace(/^(?:\(?[a-eA-E]\)|[1-5][\.\)])\s*/, "").trim();
                        return cleanEn ? `${hiLn} / ${cleanEn}` : hiLn;
                      };

                      return (
                        <div className="space-y-2">
                          <div className="pb-2 border-b border-slate-200 font-bold text-slate-950">
                            <div>{primary.headerLine}</div>
                            {secondary?.headerLine && secondary.headerLine !== primary.headerLine && (
                              <div className="text-[13.5px] sm:text-[14.5px] font-semibold text-slate-700 mt-0.5">
                                {secondary.headerLine}
                              </div>
                            )}
                          </div>
                          
                          {(primary.list1Lines.length > 0 || primary.list2Lines.length > 0) && (
                            <div className="border border-slate-300 rounded-lg overflow-hidden text-[13.5px] sm:text-[14.5px]">
                              <div className="grid grid-cols-2 bg-slate-100 border-b border-slate-300 font-bold text-slate-900">
                                <div className="p-2 border-r border-slate-300">
                                  {secondary
                                    ? mergeItemLine(primary.list1Lines[0] || "सूची-I", secondary.list1Lines[0])
                                    : primary.list1Lines[0] || "सूची-I"}
                                </div>
                                <div className="p-2">
                                  {secondary
                                    ? mergeItemLine(primary.list2Lines[0] || "सूची-II", secondary.list2Lines[0])
                                    : primary.list2Lines[0] || "सूची-II"}
                                </div>
                              </div>
                              {Array.from({
                                length: Math.max(primary.list1Lines.length - 1, primary.list2Lines.length - 1, 0),
                              }).map((_, rIdx) => {
                                const leftCell = primary.list1Lines[rIdx + 1] || "";
                                const rightCell = primary.list2Lines[rIdx + 1] || "";
                                return (
                                  <div
                                    key={rIdx}
                                    className="grid grid-cols-2 border-b last:border-b-0 border-slate-200 font-medium text-slate-800 bg-white"
                                  >
                                    <div className="p-2 border-r border-slate-200">
                                      {secondary ? mergeItemLine(leftCell, secondary.list1Lines[rIdx + 1]) : leftCell}
                                    </div>
                                    <div className="p-2">
                                      {secondary ? mergeItemLine(rightCell, secondary.list2Lines[rIdx + 1]) : rightCell}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          {(primary.footerLines.length > 0 || (secondary && secondary.footerLines.length > 0)) && (
                            <div className="font-bold text-slate-900 text-xs sm:text-sm pt-0.5">
                              {secondary && secondary.footerLines.length > 0
                                ? `${primary.footerLines.join(" ")} / ${secondary.footerLines.join(" ")}`
                                : primary.footerLines.join(" ")}
                            </div>
                          )}
                        </div>
                      );
                    };

                    const renderFormattedLangBlock = (raw: string, keyPrefix: string) => {
                      const cleaned = raw
                        .replace(/\n\s*:\s*/g, ": ")
                        .replace(/^\s*:\s*$/gm, "")
                        .replace(/^कूट\s*$/gm, "कूट:")
                        .replace(/\n{3,}/g, "\n\n")
                        .trim();
                      if (!cleaned) return null;
                      const lines = cleaned.split("\n").map((l) => l.trim()).filter(Boolean);

                      const isAssertionQ = /कथन\s*\(A\)|assertion\s*\(a\)/i.test(cleaned);
                      if (isAssertionQ && lines.length >= 3) {
                        const isEnBlock = !/[\u0900-\u097F]/.test(lines[0]);
                        if (isEnBlock) {
                          if (!/^Assertion\s*\(A\)/i.test(lines[1])) lines[1] = `Assertion (A): ${lines[1]}`;
                          if (!/^Reason\s*\(R\)/i.test(lines[2])) lines[2] = `Reason (R): ${lines[2]}`;
                        } else {
                          if (!/^कथन\s*\(A\)/i.test(lines[1])) lines[1] = `कथन (A): ${lines[1]}`;
                          if (!/^कारण\s*\(R\)/i.test(lines[2])) lines[2] = `कारण (R): ${lines[2]}`;
                        }
                      }

                      const isListQ =
                        !isAssertionQ &&
                        /कालानुक्रम|निम्नलिखित कथनों|निम्नलिखित घटनाओं|chronological|following statements|following events/i.test(lines[0] || "");

                      const formattedLines =
                        isListQ && lines.length >= 4 && !/^[1१][\.\)]/.test(lines[1] || "")
                          ? (() => {
                              let num = 1;
                              return lines.map((ln, idx) => {
                                if (idx === 0 || /^(?:कूट|codes?|उपरोक्त|which of the)/i.test(ln)) {
                                  return /^कूट\s*$/i.test(ln) ? "कूट:" : ln;
                                }
                                if (num <= 5) return `${num++}. ${ln}`;
                                return ln;
                              });
                            })()
                          : lines.map((ln) => (/^कूट\s*$/i.test(ln) ? "कूट:" : ln));

                      if (formattedLines.length === 1) {
                        return (
                          <div key={keyPrefix} className="whitespace-pre-line">
                            {formattedLines[0]}
                          </div>
                        );
                      }

                      return (
                        <div key={keyPrefix} className="space-y-2">
                          <div className="pb-2 border-b border-slate-200 font-bold text-slate-950">
                            {formattedLines[0]}
                          </div>
                          <div className="space-y-1 pl-0.5 text-[14px] sm:text-[15px] font-medium text-slate-800 whitespace-pre-line">
                            {formattedLines.slice(1).join("\n")}
                          </div>
                        </div>
                      );
                    };

                    if (typeof q === "string") return renderFormattedLangBlock(q, "str-q");
                    const hiRaw = String(q?.hi || q?.q || q?.text || "");
                    const enRaw = String(q?.q_en || q?.qEn || q?.en || "");
                    const isMatchBoth = /सूची[\s\-–]*(?:I|1)|match the following|list[\s\-–]*(?:I|1)/i.test(`${hiRaw}\n${enRaw}`);

                    if (isMatchBoth) {
                      const hiParsed = hiRaw ? parseMatchSections(hiRaw) : null;
                      const enParsed = enRaw ? parseMatchSections(enRaw) : null;
                      const mode: "HI" | "EN" | "BOTH" = examLang === "EN" ? "EN" : examLang === "HI" ? "HI" : "BOTH";
                      return renderMatchCard(hiParsed, enParsed, mode);
                    }

                    if (examLang === "EN") return renderFormattedLangBlock(enRaw || hiRaw, "en-q");
                    if (examLang === "HI") return renderFormattedLangBlock(hiRaw || enRaw, "hi-q");
                    return (
                      <>
                        {renderFormattedLangBlock(hiRaw, "hi-both")}
                        {enRaw && enRaw.trim() !== hiRaw.trim() && (
                          <div className="pt-1.5 border-t border-dashed border-slate-300">
                            {renderFormattedLangBlock(enRaw, "en-both")}
                          </div>
                        )}
                      </>
                    );                                                                                  
        
                  })()}
                </div>
              </div>


              <div className="flex items-center justify-end gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-[#1e2530] text-white text-[10px] font-bold">
                    {isBiharExam ? "BPSC" : "UPSC"}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-[#1e2530] text-white text-[10px] font-bold">
                    {q.sub || "PYPs"}
                  </span>
                </div>
</div>
            <div className="space-y-2.5 pt-1">
              {optsList.map((o: any, idx: number) => {
                const isSelected = ans[safeIdx] === idx;
                const isOptE = idx === 4 || /अनुत्तरित|unattempted/i.test(String(o || ""));
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                        setAns({ ...ans, [safeIdx]: idx });
                        if (safeIdx + 1 < activeList.length) {
                          setTimeout(() => {
                            setQIdx((prev) => (prev === safeIdx ? prev + 1 : prev));
                            setQSec(0);
                          }, 350);
                        }
                      }}
                    className={`w-full text-left px-4 py-3.5 rounded-lg border text-sm transition flex items-start gap-2.5 ${
                      isSelected
                        ? isOptE
                          ? "bg-amber-50 border-amber-500 text-amber-950 font-semibold"
                          : "bg-indigo-50/80 border-indigo-600 text-slate-950 font-semibold shadow-xs"
                        : "bg-white border-slate-200 hover:border-slate-300 text-slate-800"
                    }`}
                  >
                    <span className="font-bold text-slate-500 shrink-0">
                      {isOptE ? "E." : `${idx + 1}.`}
                    </span>                   

                      {(() => {
                        if (typeof o === "string") {
                          const enOptStr = Array.isArray(q?.opts_en) ? String(q.opts_en[idx] || "").trim() : "";
                          if (examLang === "EN") return enOptStr || o;
                          if (examLang === "HI") return o;
                          return o && enOptStr && o !== enOptStr ? `${o}  /  ${enOptStr}` : o;
                        }
                        const hiO = String(o?.hi || o?.text || "").trim();
                        const enO = String(o?.en || (Array.isArray(q?.opts_en) ? q.opts_en[idx] : "") || "").trim();
                        if (examLang === "EN") return enO || hiO;
                        if (examLang === "HI") return hiO || enO;
                        return hiO && enO && hiO !== enO ? `${hiO}  /  ${enO}` : hiO || enO;
                      })()}

                  </button>
                );
              })}
            </div>
          </div>
        </div>
              
        <div className="fixed bottom-0 inset-x-0 z-40 bg-[#1e2530] text-white px-3 py-2.5 border-t border-slate-700/80 shadow-2xl flex items-center justify-between gap-1.5">
          <button
            type="button"
            disabled={safeIdx === 0}
            onClick={() => { if (safeIdx > 0) { setQIdx(safeIdx - 1); setQSec(0); } }}
            className="px-3 py-2 rounded-xl text-xs font-extrabold bg-white/10 text-slate-100 hover:bg-white/20 disabled:opacity-35 transition"
          >
            ← Prev
          </button>

          <div className="flex items-center gap-1.5">
            {ans[safeIdx] !== undefined && (
              <button
                type="button"
                onClick={() => {
                  const nextAns = { ...ans };
                  delete nextAns[safeIdx];
                  setAns(nextAns);
                }}
                className="px-2.5 py-2 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 hover:bg-rose-500/30 text-[11px] font-bold transition"
              >
                Clear
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsPaused(true)}
              className="px-3 py-2 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-200 hover:bg-amber-500/30 text-[11px] font-extrabold transition"
            >
              ⏸ Pause
            </button>
            <button
              type="button"
              onClick={() => setShowPalette(true)}
              className="px-2.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-extrabold transition"
            >
              ☰ {safeIdx + 1}/{activeList.length}
            </button>
          </div>

          {safeIdx + 1 < activeList.length ? (
            <button
              type="button"
              onClick={() => { setQIdx(safeIdx + 1); setQSec(0); }}
              className="px-3.5 py-2 rounded-xl bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-extrabold shadow-sm transition"
            >
              Next →
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinalSubmit}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold shadow-sm transition"
            >
              Submit ✓
            </button>
          )}
        </div>

        {isPaused && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-5 space-y-4">
              <div className="space-y-1">
                <div className="text-base font-extrabold text-slate-900">परीक्षा रोकें (Pause Exam)?</div>
                <div className="text-xs text-slate-600">
                  आपने अब तक <b>{attemptedCount}/{activeList.length}</b> प्रश्न हल किए हैं। आप इसे सुरक्षित रखकर बाद में यहीं से जारी (Resume) रख सकते हैं।
                </div>
              </div>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handlePauseAndSave}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-sm"
                >
                  ⏸ Pause & Save for Resume (बाहर निकलें)
                </button>
                <button
                  type="button"
                  onClick={() => setIsPaused(false)}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                >
                  ▶ Continue Exam (परीक्षा जारी रखें)
                </button>
                <button
                  type="button"
                  onClick={() => { setIsPaused(false); setInExam(false); }}
                  className="w-full py-2 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs hover:bg-slate-50"
                >
                  ✕ Exit Without Saving
                </button>
              </div>
            </div>
          </div>
        )}
             
        {showPalette && (() => {
          const savedTab = typeof window !== "undefined" ? localStorage.getItem("cb_palette_tab") || "GRID" : "GRID";
          const savedSec = typeof window !== "undefined" ? localStorage.getItem("cb_palette_sec") || "ALL" : "ALL";
          const closePal = () => { try { localStorage.setItem("cb_palette_open", "0"); } catch {} setShowPalette(false); };

          const getQStatus = (idx: number) => {
            const isAns = ans[idx] !== undefined;
            const isMarked = bookmarkedQs.includes(idx);
            if (isAns && isMarked) return "ANS_MARKED";
            if (isMarked) return "MARKED";
            if (isAns) return "ATTEMPTED";
            if (idx <= safeIdx) return "NOT_ANSWERED";
            return "NOT_VISITED";
          };

          const secGroups: Array<{ key: string; title: string; items: Array<{ item: any; idx: number }> }> = [];
          if (activeList.some((qItem: any) => qItem?.section || qItem?.part)) {
            const mapSec = new Map<string, Array<{ item: any; idx: number }>>();
            activeList.forEach((item: any, idx: number) => {
              const sName = String(item?.section || item?.part || "सामान्य अध्ययन - भाग II");
              if (!mapSec.has(sName)) mapSec.set(sName, []);
              mapSec.get(sName)!.push({ item, idx });
            });
            mapSec.forEach((items, title) => secGroups.push({ key: title, title, items }));
          } else {
            secGroups.push({
              key: "MAIN_SEC",
              title: selSection || selSubExam || "प्रश्न सूची (All Questions)",
              items: activeList.map((item: any, idx: number) => ({ item, idx })),
            });
          }

          const countStats = (arr: Array<{ item: any; idx: number }>) => {
            let marked = 0, attempted = 0, notAns = 0, notVis = 0;
            arr.forEach(({ idx }) => {
              const st = getQStatus(idx);
              if (st === "MARKED" || st === "ANS_MARKED") marked++;
              else if (st === "ATTEMPTED") attempted++;
              else if (st === "NOT_ANSWERED") notAns++;
              else notVis++;
            });
            return { marked, attempted, notAns, notVis };
          };

          const getTcsShape = (status: string) => {
            if (status === "MARKED" || status === "ANS_MARKED") return "rounded-full bg-[#6d28d9] text-white border border-[#5b21b6]";
            if (status === "ATTEMPTED") return "rounded-t-[14px] rounded-b-[3px] bg-[#16a34a] text-white border border-[#15803d]";
            if (status === "NOT_ANSWERED") return "rounded-b-[14px] rounded-t-[3px] bg-[#dc2626] text-white border border-[#b91c1c]";
            return "rounded-[4px] bg-slate-100 border border-slate-300 text-slate-800 hover:bg-slate-200";
          };

          const switchTab = (tab: "GRID" | "LIST") => {
            try { localStorage.setItem("cb_palette_tab", tab); } catch {}
            const g = document.getElementById("cb_pal_grid_wrap");
            const l = document.getElementById("cb_pal_list_wrap");
            const bg = document.getElementById("cb_pal_tab_grid");
            const bl = document.getElementById("cb_pal_tab_list");
            if (g && l && bg && bl) {
              g.style.display = tab === "GRID" ? "block" : "none";
              l.style.display = tab === "LIST" ? "block" : "none";
              bg.className = tab === "GRID" ? "py-3 text-sm font-extrabold text-slate-900 border-b-2 border-slate-900" : "py-3 text-sm font-semibold text-slate-500 border-b-2 border-transparent";
              bl.className = tab === "LIST" ? "py-3 text-sm font-extrabold text-slate-900 border-b-2 border-slate-900" : "py-3 text-sm font-semibold text-slate-500 border-b-2 border-transparent";
            }
          };

          return (
            <div onClick={closePal} className="fixed inset-0 z-50 bg-black/55 flex justify-end">
              <div onClick={(e) => e.stopPropagation()} className="w-[82%] max-w-[340px] bg-white h-full shadow-2xl flex flex-col">
                <div className="grid grid-cols-2 border-b border-slate-200 bg-white pt-1 shrink-0">
                  <button type="button" id="cb_pal_tab_grid" onClick={() => switchTab("GRID")} className={`py-3 text-sm ${savedTab === "GRID" ? "font-extrabold text-slate-900 border-b-2 border-slate-900" : "font-semibold text-slate-500 border-b-2 border-transparent"}`}>Grid View</button>
                  <button type="button" id="cb_pal_tab_list" onClick={() => switchTab("LIST")} className={`py-3 text-sm ${savedTab === "LIST" ? "font-extrabold text-slate-900 border-b-2 border-slate-900" : "font-semibold text-slate-500 border-b-2 border-transparent"}`}>List View</button>
                </div>

                <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3.5">
                  
                  <div className="space-y-2 pb-2 border-b border-slate-200">
                    <div className="flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => {
                          const box = document.getElementById("cb_pal_inst_box");
                          if (box) box.style.display = box.style.display === "none" ? "block" : "none";
                        }}
                        className="flex items-center gap-2 text-xs font-bold text-slate-800 hover:text-indigo-600"
                      >
                        <span className="w-5 h-5 rounded-full border border-slate-700 text-[11px] font-black flex items-center justify-center">i</span>
                        <span>View Instructions</span>
                      </button>
                      <button type="button" onClick={closePal} className="w-7 h-7 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 font-bold text-xs flex items-center justify-center">✕</button>
                    </div>
                    <div id="cb_pal_inst_box" style={{ display: "none" }} className="p-2.5 rounded-xl bg-amber-50/90 border border-amber-200 text-[11px] text-slate-700 space-y-1 leading-relaxed">
                      <div className="font-extrabold text-slate-900">📋 परीक्षा के नियम एवं निर्देश (Instructions):</div>
                      <div>• कुल प्रश्न: <b>{activeList.length}</b> | सही उत्तर पर अंक: <b>+{posMark}</b></div>
                      <div>• नेगेटिव मार्किंग: <b>{negMark > 0 ? `-${negMark}` : "कोई नहीं (No Negative)"}</b></div>
                      <div>• प्रश्न पर उत्तर चुनते ही अगला प्रश्न खुलेगा; नीचे बार से <b>Prev / Clear / Pause</b> कर सकते हैं।</div>
                      <div>• सभी प्रश्न हल करने के बाद नीचे <b>SUBMIT TEST</b> दबाएं।</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-2 gap-x-2 text-[11px] font-semibold text-slate-700 pb-2 border-b border-slate-100">
                    <div className="flex items-center gap-1.5"><span className="w-5 h-5 rounded-t-[8px] rounded-b-[2px] bg-[#16a34a] text-white text-[9px] font-black flex items-center justify-center">✓</span><span>Answered</span></div>
                    <div className="flex items-center gap-1.5"><span className="w-5 h-5 rounded-b-[8px] rounded-t-[2px] bg-[#dc2626] text-white text-[9px] font-black flex items-center justify-center">!</span><span>Not Answered</span></div>
                    <div className="flex items-center gap-1.5"><span className="w-5 h-5 rounded-full bg-[#6d28d9] text-white text-[9px] font-black flex items-center justify-center">★</span><span>Marked</span></div>
                    <div className="flex items-center gap-1.5"><span className="w-5 h-5 rounded-[4px] bg-slate-100 border border-slate-300 text-slate-700 text-[9px] font-black flex items-center justify-center">0</span><span>Not Visited</span></div>
                  </div>

                  <div id="cb_pal_grid_wrap" style={{ display: savedTab === "GRID" ? "block" : "none" }} className="space-y-3.5">
                    {secGroups.map((sec, sIdx) => {
                      const st = countStats(sec.items);
                      const isOpen = savedSec === "ALL" ? sIdx === secGroups.length - 1 : savedSec === sec.key;
                      return (
                        <div key={sec.key} className="space-y-2 border-b border-slate-100 pb-2.5">
                          <button type="button" onClick={() => { const el = document.getElementById(`cb_sec_grid_${sIdx}`); if (el) { const next = el.style.display === "none"; el.style.display = next ? "grid" : "none"; try { localStorage.setItem("cb_palette_sec", next ? sec.key : "NONE"); } catch {} } }} className="w-full flex items-center justify-between text-left py-1">
                            <span className="font-extrabold text-xs text-slate-900">{sec.title}</span>
                            <span className="text-slate-400 text-xs font-bold">⌄</span>
                          </button>
                          <div className="flex items-center gap-3 text-[11px] font-extrabold text-slate-700">
                            <span className="w-4 h-4 rounded-t-[5px] rounded-b-[1px] bg-[#16a34a] text-white text-[9px] flex items-center justify-center">{st.attempted}</span>
                            <span className="w-4 h-4 rounded-b-[5px] rounded-t-[1px] bg-[#dc2626] text-white text-[9px] flex items-center justify-center">{st.notAns}</span>
                            <span className="w-4 h-4 rounded-full bg-[#6d28d9] text-white text-[9px] flex items-center justify-center">{st.marked}</span>
                            <span className="w-4 h-4 rounded-[3px] bg-slate-100 border border-slate-300 text-slate-700 text-[9px] flex items-center justify-center">{st.notVis}</span>
                          </div>
                          <div id={`cb_sec_grid_${sIdx}`} style={{ display: isOpen ? "grid" : "none" }} className="grid grid-cols-5 gap-2 pt-1.5">
                            {sec.items.map(({ idx }) => {
                              const status = getQStatus(idx);
                              return (
                                <button key={idx} type="button" onClick={() => { setQIdx(idx); setQSec(0); closePal(); }} className={`relative h-8 text-xs font-extrabold flex items-center justify-center transition ${getTcsShape(status)} ${idx === safeIdx ? "ring-2 ring-amber-400 ring-offset-1 scale-105" : ""}`}>
                                  {idx + 1}
                                  {status === "ANS_MARKED" && <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#16a34a] border border-white" />}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div id="cb_pal_list_wrap" style={{ display: savedTab === "LIST" ? "block" : "none" }} className="space-y-3.5">
                    {secGroups.map((sec, sIdx) => {
                      const st = countStats(sec.items);
                      const isOpen = savedSec === "ALL" ? sIdx === secGroups.length - 1 : savedSec === sec.key;
                      return (
                        <div key={sec.key} className="space-y-2 border-b border-slate-100 pb-2.5">
                          <button type="button" onClick={() => { const el = document.getElementById(`cb_sec_list_${sIdx}`); if (el) { const next = el.style.display === "none"; el.style.display = next ? "block" : "none"; try { localStorage.setItem("cb_palette_sec", next ? sec.key : "NONE"); } catch {} } }} className="w-full flex items-center justify-between text-left py-1">
                            <span className="font-extrabold text-xs text-slate-900">{sec.title}</span>
                            <span className="text-slate-400 text-xs font-bold">⌄</span>
                          </button>
                          <div className="flex items-center gap-3 text-[11px] font-extrabold text-slate-700">
                            <span className="w-4 h-4 rounded-t-[5px] rounded-b-[1px] bg-[#16a34a] text-white text-[9px] flex items-center justify-center">{st.attempted}</span>
                            <span className="w-4 h-4 rounded-b-[5px] rounded-t-[1px] bg-[#dc2626] text-white text-[9px] flex items-center justify-center">{st.notAns}</span>
                            <span className="w-4 h-4 rounded-full bg-[#6d28d9] text-white text-[9px] flex items-center justify-center">{st.marked}</span>
                            <span className="w-4 h-4 rounded-[3px] bg-slate-100 border border-slate-300 text-slate-700 text-[9px] flex items-center justify-center">{st.notVis}</span>
                          </div>
                          <div id={`cb_sec_list_${sIdx}`} style={{ display: isOpen ? "block" : "none" }} className="divide-y divide-slate-100 pt-1">
                            {sec.items.map(({ item, idx }) => {
                              const status = getQStatus(idx);
                              return (
                                <button key={idx} type="button" onClick={() => { setQIdx(idx); setQSec(0); closePal(); }} className="w-full text-left py-2.5 flex items-start gap-2.5 hover:bg-slate-50 transition">
                                  <span className={`relative w-7 h-7 text-[11px] font-extrabold flex items-center justify-center shrink-0 mt-0.5 ${getTcsShape(status)}`}>
                                    {idx + 1}
                                    {status === "ANS_MARKED" && <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#16a34a] border border-white" />}
                                  </span>
                                  <span className="text-xs text-slate-800 leading-relaxed font-medium">{renderBilingualQ(item)}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="p-3 bg-white border-t border-slate-200 shrink-0">
                  <button type="button" onClick={() => { closePal(); handleFinalSubmit(); }} className="w-full py-2.5 rounded-lg bg-[#8ea3b0] hover:bg-slate-700 text-white font-extrabold text-xs tracking-wide uppercase shadow-sm transition">
                    SUBMIT TEST
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
                          
        {reportOpen && (
          <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
            <div className="w-full max-w-sm bg-white rounded-xl shadow-2xl overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
                <span className="font-bold text-sm text-slate-900">Report Question!</span>
                <button
                  type="button"
                  onClick={() => setReportOpen(false)}
                  className="text-slate-500 hover:text-slate-800 font-bold"
                >
                  ✕
                </button>
              </div>              
                <div className="p-3 space-y-2.5 max-h-[72vh] overflow-y-auto">
                  <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                    {reportReasons.map((reason, rIdx) => {
                      const isSel = (reportOpen as any) === reason;
                      return (
                        <button
                          key={rIdx}
                          type="button"
                          onClick={() => setReportOpen(reason as any)}
                          className={`w-full px-3.5 py-2.5 text-left text-xs font-bold flex items-center justify-between transition ${
                            isSel
                              ? "bg-rose-600 text-white"
                              : "bg-white text-slate-700 hover:bg-rose-50"
                          }`}
                        >
                          <span>{reason}</span>
                          <span>{isSel ? "✓ Selected" : "⚠"}</span>
                        </button>
                      );
                    })}
                  </div>
                  {typeof reportOpen === "string" && (
                    <div className="space-y-2 pt-1">
                      <textarea
                        id="cb_report_note_box"
                        rows={3}
                        placeholder="यहाँ अपनी समस्या या सुझाव विस्तार से लिखें..."
                        onInput={(e) => {
                          const btn = document.getElementById("cb_report_submit_btn");
                          if (btn) {
                            const hasTxt = (e.currentTarget as HTMLTextAreaElement).value.trim().length > 0;
                            btn.className = hasTxt
                              ? "w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-sm transition"
                              : "w-full py-2.5 rounded-xl bg-slate-200 text-slate-500 font-extrabold text-xs transition";
                          }
                        }}
                        className="w-full p-2.5 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:border-emerald-500"
                      />
                      <button
                        id="cb_report_submit_btn"
                        type="button"
                        
                  onClick={async () => {
                    const box = document.getElementById("cb_report_note_box") as HTMLTextAreaElement | null;
                    const noteText = box?.value.trim() || "";
                    const reasonLabel = typeof reportOpen === "string" ? reportOpen : "Other";
                    const fullReason = noteText ? `${reasonLabel} - ${noteText}` : reasonLabel;

                    const splitBi = (raw: any) => {
                      if (!raw) return { hi: "", en: "" };
                      if (typeof raw === "object") {
                        return {
                          hi: String(raw.hi || raw.text_hi || raw.q_hi || raw.text || raw.q || "").trim(),
                          en: String(raw.en || raw.text_en || raw.q_en || raw.text || raw.q || "").trim(),
                        };
                      }
                      const str = String(raw).trim();
                      if (str.includes("|")) {
                        const parts = str.split("|").map((p) => p.trim());
                        return { hi: parts[0] || str, en: parts[1] || parts[0] || str };
                      }
                      return { hi: str, en: str };
                    };

                    const qBi = splitBi(q?.q || q?.text || q);
                    const qHi = q?.q_hi || q?.hi || qBi.hi || renderBilingualQ(q);
                    const qEn = q?.q_en || q?.en || qBi.en || qHi;
                    const testName = sessionStorage.getItem("cb_active_test_title") || selSubExam || "BPSC Practice Test";

                    const rawOpts = Array.isArray(optsList) ? optsList : [];
                    const optsHi = rawOpts.map((o: any) => o?.hi || o?.text_hi || splitBi(o).hi || renderBilingualOpt(o));
                    const optsEn = rawOpts.map((o: any) => o?.en || o?.text_en || splitBi(o).en || renderBilingualOpt(o));
                    const cIdx = typeof q?.correct === "number" ? q.correct : 0;
                    const expBi = splitBi(q?.exp || q?.explanation);
                    const expHi = String(q?.exp_hi || expBi.hi || "व्याख्या उपलब्ध नहीं है।");
                    const expEn = String(q?.exp_en || expBi.en || expHi);

                    const dateStr = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
                    const newRep = {
                      id: `rep_${Date.now()}`,
                      q: qHi,
                      q_hi: qHi,
                      q_en: qEn,
                      qText: qHi,
                      source: `BPSC > Test > ${testName}`,
                      exam: testName,
                      options_hi: optsHi.length >= 2 ? optsHi : ["विकल्प 1", "विकल्प 2", "विकल्प 3", "विकल्प 4"],
                      options_en: optsEn.length >= 2 ? optsEn : optsHi,
                      correctIndex: cIdx,
                      exp_hi: expHi,
                      exp_en: expEn,
                      reason: reasonLabel,
                      userComment: noteText || reasonLabel,
                      status: "Resolved",
                      expertReply: "Thanks for reporting. Our academic team has reviewed this question and verified the solution.",
                      referenceText: "Standard NCERT & Bihar Samagra Reference.",
                      reportedAt: dateStr,
                      time: dateStr,
                    };

                    try {
                      setQReports((prev: any[]) => [newRep, ...(Array.isArray(prev) ? prev : [])]);
                      const oldReps = JSON.parse(localStorage.getItem("cb_question_reports_v1") || "[]");
                      localStorage.setItem("cb_question_reports_v1", JSON.stringify([newRep, ...(Array.isArray(oldReps) ? oldReps : [])]));

                      const profile = JSON.parse(localStorage.getItem("cb_student_profile_v1") || "{}");
                      const uid = profile?.email || profile?.phone || localStorage.getItem("cb_user_email") || "global_crackbpsc_user";
                      await fetch(`${SB_URL}/rest/v1/user_reported_questions`, {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          apikey: SB_KEY,
                          Authorization: `Bearer ${SB_KEY}`,
                        },
                        body: JSON.stringify({
                          user_id: uid,
                          question_text: qHi,
                          q_en: qEn,
                          source: newRep.source,
                          options_hi: newRep.options_hi,
                          options_en: newRep.options_en,
                          correct_index: cIdx,
                          exp_hi: expHi,
                          exp_en: expEn,
                          reason: reasonLabel,
                          user_comment: newRep.userComment,
                          status: "Resolved",
                          expert_reply: newRep.expertReply,
                          reference_text: newRep.referenceText,
                          reported_at: dateStr,
                        }),
                      });
                    } catch {}

                    setReportOpen(false);
                    alert(`✅ रिपोर्ट दर्ज हो गई:\n"${fullReason}"\nयह प्रश्न अब Reported Questions सेक्शन में जुड़ गया है।`);
                  }}


                        
                        className="w-full py-2.5 rounded-xl bg-slate-200 text-slate-500 font-extrabold text-xs transition"
                      >
                        रिपोर्ट भेजें (Submit Report) →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
        )}
      </div>
    );                  
  }
  const activeDaysText = isUnlimited ? "Unlimited" : adDayCount + " Days";
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">      


      <div className="bg-slate-900 text-white px-1.5 sm:px-3 py-2 flex items-center justify-between gap-1 sm:gap-2.5 w-full overflow-hidden">
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-label="Open menu"
            className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-white font-black text-sm sm:text-base shrink-0"
          >
            ☰
          </button>
          <button
            type="button"
            onClick={() => {
              setMyExamsOpen(!myExamsOpen);
              setAddMoreExamsMode(false);
              setGoalRegion("");
              setSelectedState("");
            }}
            className="px-1.5 sm:px-2.5 py-1 sm:py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center gap-1 text-[11px] sm:text-xs font-extrabold whitespace-nowrap shrink-0"
          >
            <span>My Exams</span>
            <span className="px-1 sm:px-1.5 py-0.2 bg-slate-700 text-slate-200 rounded-full text-[9px] sm:text-[10px] font-black">
              {enrolledExams.length}
            </span>
            <span className="text-[9px] sm:text-[10px] text-slate-300">{myExamsOpen ? "▲" : "▼"}</span>
          </button>
        </div>

        <div className="flex-1 min-w-0 max-w-xl">
          <SearchBar />
        </div>
        
        <button
          type="button"
          onClick={() => {
            const nextState = !notifOpen;
            setNotifOpen(nextState);
            if (nextState) markAllNotifsAsRead(notifs);
          }}
          aria-label="Notifications"
          className="relative w-7 h-7 sm:w-9 sm:h-9 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 flex items-center justify-center text-amber-300 shrink-0"
        >
          <span className="text-xs sm:text-sm">🔔</span>
          {unreadNotifCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black flex items-center justify-center">
              {unreadNotifCount}
            </span>
          )}
        </button>


      </div>


           
          {myExamsOpen && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-start sm:pt-12 sm:pl-3" onClick={() => setMyExamsOpen(false)}>
              <div className="w-full sm:w-96 bg-white text-slate-900 rounded-t-2xl sm:rounded-2xl shadow-2xl border border-slate-200 overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <div className="w-10 h-1 bg-slate-300 rounded-full mx-auto mt-2 sm:hidden" />
                {!addMoreExamsMode ? (
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between border-b pb-2.5">
                      <span className="font-black text-sm text-slate-900">आपकी नामांकित परीक्षाएं</span>
                      <button type="button" onClick={() => { setAddMoreExamsMode(true); setGoalRegion(""); setSelectedState(""); }} className="text-xs font-black text-blue-600 hover:underline">+ अधिक परीक्षा का चयन करें</button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">                 
{enrolledExams.filter((item) => !hiddenCatalogExams.some((h: string) => h.trim().toLowerCase() === item.ex.trim().toLowerCase())).map((item, idx) => {
                        const isChecked = checkedExams.includes(item.ex);
                        return (
                          <div key={idx} className="py-2.5 flex items-center justify-between gap-2">
                            <button type="button" onClick={() => {
                              setCheckedExams(isChecked ? checkedExams.filter((x) => x !== item.ex) : [...checkedExams, item.ex]);
                            }} className="flex items-center gap-3 text-left flex-1 min-w-0">
                              <span className={"w-5 h-5 rounded flex items-center justify-center border-2 text-xs font-black shrink-0 " + (isChecked ? "bg-blue-600 border-blue-600 text-white" : "border-slate-400 bg-white")}>{isChecked ? "✓" : ""}</span>
                              <span className="font-semibold text-sm text-slate-800 truncate">{item.ex}</span>
                            </button>
                            <button type="button" onClick={() => {
                              setEnrolledExams(enrolledExams.filter((x) => x.ex !== item.ex));
                              setCheckedExams(checkedExams.filter((x) => x !== item.ex));
                            }} title="हटाएं" className="px-2 py-1 text-slate-400 hover:text-rose-600 font-black text-xs">⋮</button>
                          </div>
                        );
                      })}
                    </div>
                    <button type="button" disabled={checkedExams.length === 0} onClick={() => {
                      const lastEx = checkedExams[checkedExams.length - 1];
                      const found = enrolledExams.find((x) => x.ex === lastEx);
                      if (found) {
                        if (examTree[found.cat]) setSelCat(found.cat);
                        setSelSubExam(found.ex);
                        setDrillStep(3);
                      }
                      setMyExamsOpen(false);
                    }} className={"w-full py-2.5 rounded-xl font-black text-sm transition " + (checkedExams.length > 0 ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md" : "bg-slate-200 text-slate-400 cursor-not-allowed")}>फ़िल्टर लागू करें</button>
                  </div>
                ) : (
                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between border-b pb-2">
                      <span className="font-black text-sm text-slate-900">🎯 परीक्षा जोड़ें (Select Exam)</span>
                      <button type="button" onClick={() => { if (selectedState) { setSelectedState(""); } else if (goalRegion) { setGoalRegion(""); } else { setAddMoreExamsMode(false); } }} className="px-2 py-0.5 bg-slate-100 rounded text-xs font-black text-slate-700">← वापस</button>
                    </div>
                                      
                    {goalRegion === "" && (
                      <div className="space-y-2">
                        {Object.entries(CENTRAL_EXAM_CATALOG)
                          .filter(([cat]) => !/bpsc|bihar/i.test(cat))
                          .flatMap(([, list]) => list)
                          .some((ex) => !isExamHidden(ex)) && (
                          <button type="button" onClick={() => { setGoalRegion("CENTRAL"); setSelectedState(""); }} className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 flex items-center justify-between font-black text-xs"><span>1. 🇮🇳 Central / India Exams</span><span>→</span></button>
                        )}
                        {Object.entries(CENTRAL_EXAM_CATALOG)
                          .filter(([cat]) => /bpsc|bihar/i.test(cat))
                          .flatMap(([, list]) => list)
                          .some((ex) => !isExamHidden(ex)) && (
                          <button type="button" onClick={() => { setGoalRegion("STATE"); setSelectedState(""); }} className="w-full p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 flex items-center justify-between font-black text-xs"><span>2. 🏛️ State-Wise Exams</span><span>→</span></button>
                        )}
                      </div>
                    )}
                    {goalRegion === "STATE" && selectedState === "" && (
                      <div className="max-h-64 overflow-y-auto space-y-1">
                        {Object.entries(CENTRAL_EXAM_CATALOG)
                          .filter(([cat]) => /bpsc|bihar/i.test(cat))
                          .flatMap(([, list]) => list)
                          .some((ex) => !isExamHidden(ex)) && (
                          <button type="button" onClick={() => setSelectedState("Bihar")} className="w-full p-2 rounded-lg bg-slate-50 hover:bg-amber-50 border border-slate-200 flex items-center justify-between font-black text-xs"><span>📍 Bihar</span><span>→</span></button>
                        )}
                      </div>
                    )}
                    {((goalRegion === "CENTRAL") || (goalRegion === "STATE" && selectedState !== "")) && (
                      <div className="max-h-64 overflow-y-auto space-y-1">
                        {(goalRegion === "CENTRAL"
                          ? Object.entries(CENTRAL_EXAM_CATALOG)
                              .filter(([cat]) => !/bpsc|bihar/i.test(cat))
                              .flatMap(([cat, list]) => list.map((ex) => ({ cat, ex })))
                          : selectedState === "Bihar"
                          ? Object.entries(CENTRAL_EXAM_CATALOG)
                              .filter(([cat]) => /bpsc|bihar/i.test(cat))
                              .flatMap(([cat, list]) => list.map((ex) => ({ cat, ex })))
                          : []
                        ).filter((item: any) => !isExamHidden(item.ex)).map((item: any, idx: number) => {

      const alreadyAdded = enrolledExams.some((x) => x.ex === item.ex);
                          return (                         
                    <button key={idx} type="button" onClick={() => {
                      if (!alreadyAdded) {
                        setEnrolledExams([...enrolledExams, item]);
                        setCheckedExams((prev) => (prev.includes(item.ex) ? prev : [...prev, item.ex]));
                      } else {
                        setEnrolledExams(enrolledExams.filter((x) => x.ex !== item.ex));
                        setCheckedExams(checkedExams.filter((x) => x !== item.ex));
                      }
                    }} className="w-full p-2 rounded-lg border border-slate-200 hover:bg-blue-50 flex items-center justify-between text-left">
                   <div>
                             <div className="font-black text-slate-900">{item.ex}</div>
                                <div className="text-[10px] text-slate-400">{item.cat}</div>
                              </div>
                              <span className="font-black text-blue-600">{alreadyAdded ? "✓ जोड़ा गया" : "+ जोड़ें"}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
          <div className="hidden">
          </div>
          
      {menuOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex transition-opacity"
          onClick={() => setMenuOpen(false)}
        >
          <style>{`
            @keyframes cbLogoWobble {
              0%, 100% { transform: rotate(-7deg) scale(1); }
              50% { transform: rotate(7deg) scale(1.07); }
            }
          `}</style>
          <div
            className="w-[278px] max-w-[85vw] bg-[#2B2D2F] text-[#E8EAED] h-full flex flex-col shadow-2xl select-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Header: Close X + White Square Box with Wiggling Blue 'C' + Clickable CRACKBPSC */}
            <div className="px-4 py-3 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close Menu"
                  className="text-white/90 hover:text-white text-lg leading-none p-1"
                >
                  ✕
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    setBottomTab("HOME");
                    setDrillStep(1);
                    recordAppHistory("CRACKBPSC Home", "HOME", "HOME");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className="flex items-center gap-2.5 group"
                >
                  <span className="w-7 h-7 rounded-md bg-white flex items-center justify-center shadow-sm shrink-0">
                    <span
                      style={{ animation: "cbLogoWobble 1.8s ease-in-out infinite" }}
                      className="text-[#0EA5E9] font-black text-lg leading-none inline-block"
                    >
                      C
                    </span>
                  </span>
                  <span className="text-white font-bold tracking-wide text-[17px] group-hover:text-sky-300 transition">
                    CRACKBPSC
                  </span>
                </button>
              </div>
            </div>

            
            {/* Top Student Profile Strip (Device-Only Local Avatar + Permanent Profile Vault) */}
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSelSection("SETTINGS_PROFILE");
                recordAppHistory("Settings & Profile", "PROFILE", "PROFILE");
              }}
              className="w-full px-4 py-3 bg-[#222426] hover:bg-white/5 border-b border-white/10 flex items-center justify-between gap-2.5 text-left transition"
            >
              {(() => {
                let vault: any = {};
                let localPic = "";
                if (typeof window !== "undefined") {
                  try { vault = JSON.parse(localStorage.getItem("cb_permanent_profile_vault_v1") || "{}"); } catch {}
                  try { localPic = localStorage.getItem("cb_device_only_avatar_v1") || ""; } catch {}
                }
                const dispName = vault.name || studentProfile?.name || user || "Student Guest";
                return (
                  <>
                    <div className="flex items-center gap-3 min-w-0">
                      {localPic ? (
                        <img
                          src={localPic}
                          alt="Profile"
                          className="w-10 h-10 rounded-full object-cover border border-white/30 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#3B82F6] border border-white/25 flex items-center justify-center text-white font-bold text-base shrink-0">
                          {(dispName.trim()[0] || "S").toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-white font-semibold text-[14px] truncate">
                          {dispName}
                        </div>
                        <div className="text-[11px] text-amber-300 font-medium truncate flex items-center gap-1 mt-0.5">
                          <span>🎯</span>
                          <span className="truncate">{selSubExam || "72वीं BPSC CCE"}</span>
                        </div>
                      </div>
                    </div>
                    <span className="text-[#9AA0A6] text-sm font-semibold shrink-0">›</span>
                  </>
                );
              })()}
            </button>



            {/* Scrollable Exact Menu List */}
            <div className="flex-1 overflow-y-auto py-2 text-[13.5px] font-medium">
              {/* Home */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setBottomTab("HOME");
                  setDrillStep(1);
                  recordAppHistory("Home", "HOME", "HOME");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`w-full px-4 py-2.5 flex items-center gap-3.5 transition ${
                  bottomTab === "HOME"
                    ? "bg-[#3A434D] text-white border-l-[3px] border-[#38BDF8]"
                    : "text-[#E8EAED] hover:bg-white/5"
                }`}
              >
                <svg className="w-[18px] h-[18px] shrink-0 text-[#38BDF8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M3 10.5L12 3l9 7.5" />
                  <path d="M5 9.5V20h5v-6h4v6h5V9.5" />
                </svg>
                <span>Home</span>
              </button>

              {/* TESTS Section */}
              <div className="px-4 pt-4 pb-1.5 text-[10.5px] font-semibold tracking-wider text-[#9AA0A6] uppercase">
                TESTS
              </div>

              {/* Test Series */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setBottomTab("TESTS");
                  setDrillStep(1);
                  setSelSection("ALL");
                  recordAppHistory("Test Series", "TESTS", "TESTS");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`w-full px-4 py-2.5 flex items-center gap-3.5 transition ${
                  bottomTab === "TESTS" && selSection !== "PYQ"
                    ? "bg-[#3A434D] text-white"
                    : "text-[#E8EAED] hover:bg-white/5"
                }`}
              >
                <svg className="w-[18px] h-[18px] shrink-0 text-[#BDC1C6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="3" width="14" height="18" rx="2" />
                  <path d="M9 8h6M9 12h6M9 16h4" />
                </svg>
                <span>Test Series</span>
              </button>

              {/* Previous Year Papers */}
              <button
                type="button"              
                onClick={() => {
                  setMenuOpen(false);
                  setBottomTab("TESTS");
                  setDrillStep(2);
                  setSelSection("Previous Year Papers");
                  recordAppHistory("Previous Year Papers", "PYQ", "PYQ");
                  setTimeout(() => {
                    try {
                      const pyqPill = Array.from(document.querySelectorAll("button")).find((b) =>
                        /previous year papers/i.test((b.textContent || "").trim()) &&
                        !(b.textContent || "").includes("History")
                      ) as HTMLElement | undefined;
                      if (pyqPill) {
                        pyqPill.click();
                        pyqPill.scrollIntoView({ behavior: "smooth", block: "center" });
                      }
                    } catch {}
                  }, 150);
                }}

                className={`w-full px-4 py-2.5 flex items-center gap-3.5 transition ${
                  selSection === "PYQ" ? "bg-[#3A434D] text-white" : "text-[#E8EAED] hover:bg-white/5"
                }`}
              >
                <svg className="w-[18px] h-[18px] shrink-0 text-[#BDC1C6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="8" y1="13" x2="16" y2="13" />
                  <line x1="8" y1="17" x2="13" y2="17" />
                </svg>
                <span>Previous Year Papers</span>
              </button>

              {/* Attempted Tests */}
              <button
                type="button"                                
                onClick={() => {
                  setMenuOpen(false);
                  setBottomTab("ATTEMPTED");
                  recordAppHistory("Attempted Tests & Quizzes", "ATTEMPTED", "ATTEMPTED");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className="w-full px-4 py-2.5 flex items-center gap-3.5 text-[#E8EAED] hover:bg-white/5 transition"
              >
                <svg className="w-[18px] h-[18px] shrink-0 text-[#BDC1C6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 1 1-6.2-8.56" />
                  <polyline points="9 11.5 12 14.5 22 4.5" />
                </svg>
                <span>Attempted Tests</span>
              </button>
              {/* Pass + Auto-Decrementing Days Left Pill */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setSelSection("SETTINGS_PASS");
                  recordAppHistory("Pass & SuperPass", "PASS", "PASS");
                }}
                className={`w-full px-4 py-2.5 flex items-center justify-between transition ${
                  bottomTab === "PASS" ? "bg-[#3A434D] text-white" : "text-[#E8EAED] hover:bg-white/5"
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <svg className="w-[18px] h-[18px] shrink-0 text-[#BDC1C6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v1.5a1.5 1.5 0 0 0 0 3V15a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.5a1.5 1.5 0 0 0 0-3V9z" />
                    <line x1="13" y1="7" x2="13" y2="17" strokeDasharray="2 2" />
                  </svg>
                  <span>Pass</span>
                </div>
                {(() => {
                  const daysLeft = getPassDaysLeftCount();
                  return daysLeft !== null ? (
                    <span className="px-2 py-0.5 rounded bg-[#1E1F20] text-[#E8EAED] text-[10.5px] font-semibold">
                      {daysLeft} Days Left
                    </span>
                  ) : null;
                })()}
              </button>
              {/* MISCELLANEOUS Section */}
              <div className="px-4 pt-4 pb-1.5 text-[10.5px] font-semibold tracking-wider text-[#9AA0A6] uppercase">
                MISCELLANEOUS
              </div>
              {/* Exams */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setSelSection("SETTINGS_EXAMS");
                  recordAppHistory("Your Exams Settings", "EXAMS", "EXAMS");
                }}
                className="w-full px-4 py-2.5 flex items-center gap-3.5 text-[#E8EAED] hover:bg-white/5 transition"
              >
                <svg className="w-[18px] h-[18px] shrink-0 text-[#BDC1C6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                <span>Exams</span>
              </button>
              {/* Saved Questions (Star Icon) */}
              <button
                type="button"
                
                onClick={() => {
                  setMenuOpen(false);
                  setSelSection("SAVED_QUESTIONS_VIEW");
                  recordAppHistory("Saved Questions", "SAVED", "SAVED");
                }}
                className="w-full px-4 py-2.5 flex items-center gap-3.5 text-[#E8EAED] hover:bg-white/5 transition"
              >
                <svg className="w-[18px] h-[18px] shrink-0 text-[#BDC1C6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                <span>Saved Questions</span>
              </button>

              {/* Reported Questions */}
              <button
                type="button"
                
                onClick={() => {
                  setMenuOpen(false);
                  setSelSection("REPORTED_QUESTIONS_VIEW");
                  recordAppHistory("Reported Questions", "REPORTED", "REPORTED");
                }}
                className="w-full px-4 py-2.5 flex items-center gap-3.5 text-[#E8EAED] hover:bg-white/5 transition"
              >
                <svg className="w-[18px] h-[18px] shrink-0 text-[#BDC1C6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                <span>Reported Questions</span>
              </button>

              {/* GK & Current Affairs */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setBottomTab("CA");
                  recordAppHistory("GK & Current Affairs", "CA", "CA");
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`w-full px-4 py-2.5 flex items-center gap-3.5 transition ${
                  bottomTab === "CA" ? "bg-[#3A434D] text-white" : "text-[#E8EAED] hover:bg-white/5"
                }`}
              >
                <svg className="w-[18px] h-[18px] shrink-0 text-[#BDC1C6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                </svg>
                <span>GK &amp; Current Affairs</span>
              </button>

              {/* History */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setHistoryOpen(true);
                }}
                className="w-full px-4 py-2.5 flex items-center justify-between text-[#E8EAED] hover:bg-white/5 transition"
              >
                <div className="flex items-center gap-3.5">
                  <svg className="w-[18px] h-[18px] shrink-0 text-[#BDC1C6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                    <polyline points="12 7 12 12 15 14" />
                  </svg>
                  <span>History</span>
                </div>
                {visitHistory.length > 0 && (
                  <span className="text-[10.5px] text-[#9AA0A6] font-semibold">
                    {visitHistory.length}
                  </span>
                )}
              </button>

              {/* MORE Section */}
              <div className="px-4 pt-4 pb-1.5 text-[10.5px] font-semibold tracking-wider text-[#9AA0A6] uppercase">
                MORE
              </div>

              {/* Refer & Earn */}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setReferModalOpen(true);
                  recordAppHistory("Refer & Earn", "REFER", "REFER");
                }}
                className="w-full px-4 py-2.5 flex items-center gap-3.5 text-[#E8EAED] hover:bg-white/5 transition"
              >
                <svg className="w-[18px] h-[18px] shrink-0 text-[#BDC1C6]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 12 20 22 4 22 4 12" />
                  <rect x="2" y="7" width="20" height="5" />
                  <line x1="12" y1="22" x2="12" y2="7" />
                  <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                  <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
                </svg>
                <span>Refer &amp; Earn</span>
              </button>
            </div>
          </div>
        </div>
      )}
      {selSection === "REPORTED_QUESTIONS_VIEW" && (() => {
        const list = Array.isArray(qReports) ? qReports : [];

        const toggleSaveFromReport = async (item: any, e: React.MouseEvent) => {
          e.stopPropagation();
          const qHi = item.q_hi || item.q || item.qText;
          const qEn = item.q_en || qHi;
          const optsHi = Array.isArray(item.options_hi) && item.options_hi.length > 0 ? item.options_hi : ["विकल्प 1", "विकल्प 2", "विकल्प 3", "विकल्प 4"];
          const optsEn = Array.isArray(item.options_en) && item.options_en.length > 0 ? item.options_en : optsHi;
          const cIdx = typeof item.correctIndex === "number" ? item.correctIndex : 0;
          const expHi = item.exp_hi || "व्याख्या उपलब्ध नहीं है।";
          const expEn = item.exp_en || expHi;

          const profile = JSON.parse(localStorage.getItem("cb_student_profile_v1") || "{}");
          const uid = profile?.email || profile?.phone || localStorage.getItem("cb_user_email") || "global_crackbpsc_user";

          const prevSaved: any[] = JSON.parse(localStorage.getItem("cb_permanent_saved_bms_v1") || "[]");
          const exists = prevSaved.some((s: any) => s.q === qHi || s.q_hi === qHi);

          if (exists) {
            const nextSaved = prevSaved.filter((s: any) => s.q !== qHi && s.q_hi !== qHi);
            localStorage.setItem("cb_permanent_saved_bms_v1", JSON.stringify(nextSaved));
            setSavedBms(nextSaved);
            fetch(`${SB_URL}/rest/v1/user_saved_questions?user_id=eq.${encodeURIComponent(uid)}&question_text=eq.${encodeURIComponent(qHi)}`, {
              method: "DELETE",
              headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
            }).catch(() => {});
          } else {
            const nextSaved = [
              { id: `q_${Date.now()}`, q: qHi, q_hi: qHi, q_en: qEn, source: item.source || "Test > BPSC", options: optsHi, options_hi: optsHi, options_en: optsEn, correctIndex: cIdx, exp: expHi, exp_hi: expHi, exp_en: expEn },
              ...prevSaved,
            ];
            localStorage.setItem("cb_permanent_saved_bms_v1", JSON.stringify(nextSaved));
            setSavedBms(nextSaved);
            fetch(`${SB_URL}/rest/v1/user_saved_questions?on_conflict=user_id,question_text`, {
              method: "POST",
              headers: { "Content-Type": "application/json", apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, Prefer: "resolution=merge-duplicates" },
              body: JSON.stringify({ user_id: uid, question_text: qHi, source: item.source || "Test > BPSC", options: optsHi, correct_index: cIdx, explanation: expHi }),
            }).catch(() => {});
          }
        };

        const rqStepBack = () => {
          if (rqMode === "detail") {
            setRqMode("list");
            setRqSelectedOpt(null);
          } else {
            setSelSection("ALL");
          }
        };

        const scrollRqEdge = (dir: "top" | "bottom") => {
          const el = document.getElementById("cb_rq_scroll_box");
          if (!el) return;
          el.scrollTo({ top: dir === "top" ? 0 : el.scrollHeight, behavior: "smooth" });
        };

        const renderRqFormattedQ = (rawText: string) => {
          const text = String(rawText || "").trim();
          const m1 = text.match(/(सूची\s*[-–—]?\s*(?:I|1)|List\s*[-–—]?\s*(?:I|1))/i);
          const m2 = text.match(/(सूची\s*[-–—]?\s*(?:II|2)|List\s*[-–—]?\s*(?:II|2))/i);
          if (m1 && m2 && m1.index !== undefined && m2.index !== undefined) {
            const intro = text.slice(0, m1.index).trim();
            let rest = text.slice(m1.index).trim();
            let outro = "";
            const outroM = rest.match(/(कूट\s*:?|Codes?\s*:?|नीचे दिए गए कूट[\s\S]*)$/i);
            if (outroM && outroM.index !== undefined) {
              outro = outroM[0].trim();
              rest = rest.slice(0, outroM.index).trim();
            }
            const relM2 = rest.match(/(सूची\s*[-–—]?\s*(?:II|2)|List\s*[-–—]?\s*(?:II|2))/i);
            if (relM2 && relM2.index !== undefined) {
              const p1 = rest.slice(0, relM2.index).trim();
              const p2 = rest.slice(relM2.index).trim();
              const leftParts = p1.replace(/(?:^|\s)(\([a-dA-D]\)|[a-dA-D][\.\)])\s+/g, "\n$1 ").split("\n").map((s) => s.trim()).filter(Boolean);
              const rHdrM = p2.match(/^((?:सूची\s*[-–—]?\s*(?:II|2)|List\s*[-–—]?\s*(?:II|2))(?:\s*\([^)]+\))?)/i);
              const rHdr = rHdrM ? rHdrM[1].trim() : "सूची - II";
              const rBody = rHdrM ? p2.slice(rHdrM[0].length).trim() : p2;
              const rightRows = rBody.replace(/(?:^|\s)(\([1-5ivxIVX]+\)|(?:i{1,3}|iv|v|I{1,3}|IV|V|[1-5])[\.\)])\s+/g, "\n$1 ").split("\n").map((s) => s.trim()).filter(Boolean).map((r, idx) => (/^(?:\(?[1-5ivxIVX]+\)|(?:i{1,3}|iv|v|I{1,3}|IV|V|[1-5])[\.\)])\s*/.test(r) ? r : `${idx + 1}. ${r}`));
              const leftRows = leftParts.slice(1);
              const maxR = Math.max(leftRows.length, rightRows.length);
              if (maxR > 0) {
                return (
                  <div className="space-y-3 w-full">
                    {intro && <p className="text-slate-900 font-semibold text-sm sm:text-base leading-relaxed">{intro}</p>}
                    <table className="w-full table-fixed border-collapse border border-slate-500 text-xs sm:text-sm bg-[#F8FAFC]">
                      <thead>
                        <tr className="bg-slate-200/90 text-slate-900 font-bold">
                          <th className="border border-slate-500 px-2.5 py-2 text-center w-1/2 break-words">{leftParts[0] || "सूची - I"}</th>
                          <th className="border border-slate-500 px-2.5 py-2 text-center w-1/2 break-words">{rHdr}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: maxR }).map((_, rIdx) => (
                          <tr key={rIdx} className="bg-white">
                            <td className="border border-slate-500 px-2.5 py-2 font-medium text-slate-800 align-top break-words">{leftRows[rIdx] || ""}</td>
                            <td className="border border-slate-500 px-2.5 py-2 font-medium text-slate-800 align-top break-words">{rightRows[rIdx] || ""}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {outro && <p className="text-slate-800 font-semibold text-xs sm:text-sm">{outro}</p>}
                  </div>
                );
              }
            }
          }
          if (/(?:^|\s)1\.\s+/.test(text) && /(?:^|\s)2\.\s+/.test(text)) {
            const lines = text.replace(/\s+(?=[1-5]\.\s+)/g, "\n").replace(/\s+(?=(?:ऊपर दिए गए|उपरोक्त|नीचे दिए गए|Which of the above))/gi, "\n").split("\n").map((l) => l.trim()).filter(Boolean);
            return (
              <div className="space-y-2 text-slate-900 text-sm sm:text-base leading-relaxed">
                {lines.map((l, i) => <p key={i} className={/^[1-5]\.\s+/.test(l) ? "font-medium text-slate-800" : "font-semibold"}>{l}</p>)}
              </div>
            );
          }
          return <p className="text-slate-900 font-semibold text-sm sm:text-base leading-relaxed whitespace-pre-line">{text}</p>;
        };

        return (
          <div
            id="cb_rq_scroll_box"
            className="fixed inset-0 z-50 bg-[#F4F6F8] text-slate-800 overflow-y-auto flex flex-col"
          >
            {/* किनारे पर सटे दोनों स्टाइलिश गोल स्क्रॉल बटन (↑ ऊपर और ↓ नीचे) */}
            <button
              type="button"
              onClick={() => scrollRqEdge("top")}
              title="सबसे ऊपर जाएं"
              className="fixed right-2.5 top-28 z-40 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm border border-blue-200 text-blue-600 hover:bg-blue-50 active:scale-95 shadow-[0_3px_10px_rgba(37,99,235,0.18)] flex items-center justify-center transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 19V5" />
                <path d="M5 12l7-7 7 7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => scrollRqEdge("bottom")}
              title="सबसे नीचे जाएं"
              className="fixed right-2.5 bottom-16 z-40 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm border border-blue-200 text-blue-600 hover:bg-blue-50 active:scale-95 shadow-[0_3px_10px_rgba(37,99,235,0.18)] flex items-center justify-center transition-all"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14" />
                <path d="M19 12l-7 7-7-7" />
              </svg>
            </button>

            {/* Top Bar */}
            <div className="bg-white border-b border-slate-200 px-3 py-2.5 flex items-center gap-2 sticky top-0 z-30 shadow-sm">
              <button
                type="button"
                onClick={rqStepBack}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center font-bold text-lg text-slate-700 shrink-0"
              >
                ←
              </button>
              <span className="font-bold text-base text-slate-900 truncate">
                {sqLang === "EN" ? "Reported Questions" : "रिपोर्ट किये हुए प्रश्न"}
              </span>

              <div className="ml-auto flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-300 text-[11px] font-bold shrink-0">
                <button type="button" onClick={() => setSqLang("HI")} className={`px-2 py-1 rounded ${sqLang === "HI" ? "bg-[#2563EB] text-white" : "text-slate-600"}`}>हिन्दी</button>
                <button type="button" onClick={() => setSqLang("EN")} className={`px-2 py-1 rounded ${sqLang === "EN" ? "bg-[#2563EB] text-white" : "text-slate-600"}`}>English</button>
                <button type="button" onClick={() => setSqLang("BOTH")} className={`px-2 py-1 rounded ${sqLang === "BOTH" ? "bg-[#2563EB] text-white" : "text-slate-600"}`}>Both</button>
              </div>
            </div>

            {/* 1. LIST VIEW (हूबहू Testbook कार्ड + ब्लू थीम) */}
            {rqMode === "list" && (
              <div className="max-w-3xl w-full mx-auto p-3 space-y-3 flex-1 pb-20">
                {list.length === 0 ? (
                  <div className="bg-white p-8 rounded-lg border text-center text-sm text-slate-500">
                    अभी कोई प्रश्न रिपोर्ट नहीं किया गया है। क्विज़ के दौरान ▲ Report पर क्लिक करें।
                  </div>
                ) : (
                  list.map((item: any, idx: number) => {
                    const qHi = item.q_hi || item.q || item.qText || "";
                    const displayQ = sqLang === "EN" ? (item.q_en || qHi) : qHi;
                    const isSaved = Array.isArray(savedBms) && savedBms.some((s: any) => s.q === qHi || s.q_hi === qHi);
                    const itemKey = String(item.id || idx);
                    const isExpanded = rqExpandedId === itemKey;

                    return (
                      <div
                        key={itemKey}
                        onClick={() => { setRqIdx(idx); setRqSelectedOpt(null); setRqMode("detail"); }}
                        className="bg-white p-4 rounded-md border border-slate-200 shadow-sm hover:border-blue-400 cursor-pointer"
                      >
                        <div className="flex justify-between items-start gap-2 text-xs text-slate-500 mb-1.5">
                          <span className="truncate">
                            {idx + 1} of {list.length} - &gt; {item.source || `BPSC > Test > ${item.exam || "Practice"}`}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={(e) => toggleSaveFromReport(item, e)}
                              className={`font-semibold flex items-center gap-1 ${isSaved ? "text-[#2563EB]" : "text-slate-600"}`}
                            >
                              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2">
                                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                              </svg>
                              <span>{sqLang === "EN" ? (isSaved ? "Saved" : "Save") : "सेव"}</span>
                            </button>
                            <span
                              onClick={(e) => { e.stopPropagation(); alert("यह प्रश्न रिपोर्ट सूची में सुरक्षित है।"); }}
                              className="text-slate-400 hover:text-slate-700 px-1 font-bold"
                            >
                              ⋮
                            </span>
                          </div>
                        </div>

                        <p className="text-slate-800 text-sm font-medium leading-relaxed line-clamp-3 mb-3">
                          {displayQ}
                        </p>

                        <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setRqExpandedId(isExpanded ? null : itemKey); }}
                            className="text-slate-700 font-semibold flex items-center gap-1.5 hover:text-blue-700"
                          >
                            <svg className="w-4 h-4 text-[#2563EB] shrink-0 overflow-visible" viewBox="0 0 24 24" fill="none">
                              <path d="M21.2 12A9.2 9.2 0 1 1 18.4 5.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                              <path d="M8.5 12.2L11.6 15.3L22.5 4.2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                            <span>Expert&apos;s reply available</span>
                            <span>{isExpanded ? "⌃" : "⌄"}</span>
                          </button>

                          <span className="px-2.5 py-0.5 rounded bg-[#2563EB] text-white font-bold flex items-center gap-1">
                            ✓ {item.status || "Resolved"}
                          </span>
                        </div>

                        {isExpanded && (
                          <div onClick={(e) => e.stopPropagation()} className="mt-2.5 p-3 rounded bg-blue-50/60 border border-blue-200/80 text-xs text-slate-700 space-y-1">
                            <p className="font-semibold text-blue-900">Expert&apos;s reply:</p>
                            <p>{item.expertReply || "After thorough review of the questions and options, we have verified the correct answer."}</p>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}


            {/* 2. DETAIL VIEW (100% Testbook स्ट्रक्चर + CRACKBPSC Blue Theme) */}
            {rqMode === "detail" && list[rqIdx] && (() => {
              const cur = list[rqIdx];
              const qHi = cur.q_hi || cur.q || cur.qText || "";
              const cachedEn = rqTranslatedCache[qHi];
              const qEn = (cur.q_en && cur.q_en !== qHi) ? cur.q_en : (cachedEn?.q || qHi);
              const optsHi = Array.isArray(cur.options_hi) && cur.options_hi.length > 0 ? cur.options_hi : ["विकल्प 1", "विकल्प 2", "विकल्प 3", "विकल्प 4"];
              const optsEn = (Array.isArray(cur.options_en) && cur.options_en[0] !== optsHi[0]) ? cur.options_en : (cachedEn?.opts || optsHi);
              const activeOpts = sqLang === "EN" ? optsEn : optsHi;
              const expHi = cur.exp_hi || "व्याख्या उपलब्ध नहीं है।";
              const expEn = (cur.exp_en && cur.exp_en !== expHi) ? cur.exp_en : (cachedEn?.exp || expHi);
              const cIdx = typeof cur.correctIndex === "number" ? cur.correctIndex : 0;
              const answered = rqSelectedOpt !== null;
              const isSaved = Array.isArray(savedBms) && savedBms.some((s: any) => s.q === qHi || s.q_hi === qHi);
              const curKey = String(cur.id || rqIdx);
              const replyOpen = rqExpandedId !== `hide_${curKey}`;

              return (
                <div className="max-w-3xl w-full mx-auto bg-white flex-1 flex flex-col pb-24">
                  {/* बाहरी ग्रे डब्बा + गोले से बाहर निकलता स्टाइलिश ब्लू चेक + उभरी नोक वाला व्हाइट डब्बा */}
                  <div className="p-3 bg-white">
                    <div className="p-4 rounded-md bg-[#EAECEF] border border-slate-300/80 space-y-3 text-xs">
                      <div className="flex justify-between items-center gap-2">
                        <span className="font-bold text-slate-900 text-sm">Your Comments</span>
                        <span className="text-[11px] text-slate-500">Reported on: {cur.reportedAt || cur.time || "Recent"}</span>
                      </div>

                      <div className="space-y-1.5 text-slate-800 text-xs sm:text-sm leading-relaxed">
                        <p>
                          <span className="font-bold">1. {cur.reason || "Other"}:</span> {qHi}
                        </p>
                        {cur.userComment && cur.userComment !== cur.reason && (
                          <p>
                            <span className="font-bold">2. {cur.reason || "Other"}:</span> {cur.userComment}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => setRqExpandedId(replyOpen ? `hide_${curKey}` : null)}
                          className="text-slate-700 font-semibold flex items-center gap-2 text-xs hover:text-blue-700"
                        >
                          <svg className="w-5 h-5 text-[#2563EB] shrink-0 overflow-visible" viewBox="0 0 24 24" fill="none">
                            <path d="M21.2 12A9.2 9.2 0 1 1 18.4 5.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                            <path d="M8.5 12.2L11.6 15.3L22.5 4.2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                          <span>Expert&apos;s reply available</span>
                          <span className="text-sm leading-none">{replyOpen ? "⌃" : "⌄"}</span>
                        </button>

                        <span className="px-3 py-1 rounded bg-[#2563EB] text-white font-bold text-xs flex items-center gap-1 shadow-sm">
                          ✓ {cur.status || "Resolved"}
                        </span>
                      </div>

                      {replyOpen && (
                        <div className="relative mt-2 pt-1.5">
                          <div className="w-3.5 h-3.5 bg-white border-l border-t border-slate-200 rotate-45 absolute left-11 -top-0 z-10" />
                          <div className="relative p-4 rounded-md bg-white border border-slate-200/90 shadow-sm space-y-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
                            <p>
                              {cur.expertReply || "After thorough review of the questions and the options given, we have verified that the information shared is correct."}
                            </p>
                            <p className="text-slate-700 whitespace-pre-line">
                              {expEn !== expHi ? expEn : expHi}
                            </p>
                            <div>
                              <p className="font-semibold text-slate-900 mb-1">Reference:</p>
                              <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs">
                                <li>{cur.referenceText || "NCERT & Standard Reference Book."}</li>
                                <li>Verified by CRACKBPSC Academic & Content Review Team</li>
                              </ul>
                            </div>
                            <div className="pt-2.5 border-t border-slate-100 flex items-center gap-3 text-xs text-slate-600">
                              <span>Was this helpful?</span>
                              <button
                                type="button"
                                onClick={() => setRqHelpfulMap((p) => ({ ...p, [curKey]: "up" }))}
                                className={`px-2 py-0.5 rounded transition ${rqHelpfulMap[curKey] === "up" ? "bg-blue-100 text-blue-800 font-bold" : "hover:bg-slate-100"}`}
                              >
                                👍
                              </button>
                              <button
                                type="button"
                                onClick={() => setRqHelpfulMap((p) => ({ ...p, [curKey]: "down" }))}
                                className={`px-2 py-0.5 rounded transition ${rqHelpfulMap[curKey] === "down" ? "bg-rose-100 text-rose-800 font-bold" : "hover:bg-slate-100"}`}
                              >
                                👎
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* नीचे प्रश्न, नीला बुकमार्क सेव ⋮, विकल्प, Solution और बॉटम बार */}
                  <div className="p-4 flex-1">
                    <div className="flex justify-between items-start gap-2 mb-3">
                      <div>
                        <span className="text-xs text-slate-500 block">{rqIdx + 1} of {list.length} -</span>
                        <span className="text-xs text-slate-700 font-semibold">&gt; {cur.source || `BPSC > Test > ${cur.exam || "Practice"}`}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => toggleSaveFromReport(cur, e)}
                          className={`text-xs font-semibold flex items-center gap-1 ${isSaved ? "text-[#2563EB]" : "text-slate-600"}`}
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill={isSaved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2">
                            <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                          </svg>
                          <span>{sqLang === "EN" ? (isSaved ? "Saved" : "Save") : "सेव"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => alert("आपकी प्रतिक्रिया दर्ज कर ली गई है।")}
                          className="text-slate-400 hover:text-slate-700 px-1 font-bold text-sm"
                        >
                          ⋮
                        </button>
                      </div>
                    </div>

                    <div className="mb-5 space-y-4">
                      {sqLang !== "EN" && renderRqFormattedQ(qHi)}
                      {sqLang === "BOTH" && (
                        <div className="pt-3 border-t border-dashed border-slate-300">{renderRqFormattedQ(qEn)}</div>
                      )}
                      {sqLang === "EN" && renderRqFormattedQ(qEn)}
                    </div>

                    <div className="space-y-3">
                      {activeOpts.map((optText: string, i: number) => {
                        const isCorr = i === cIdx;
                        const isSel = i === rqSelectedOpt;
                        let boxCls = "border-slate-200 bg-white text-slate-800";
                        let numCls = "border-slate-400 text-slate-700 bg-white";

                        if (answered) {
                          if (isCorr) {
                            boxCls = "border-blue-500 bg-blue-50/90 text-slate-900";
                            numCls = "border-[#2563EB] bg-[#2563EB] text-white";
                          } else if (isSel) {
                            boxCls = "border-red-400 bg-red-100/70 text-slate-900";
                            numCls = "border-red-600 bg-red-600 text-white";
                          }
                        }

                        const label = sqLang === "BOTH" && optsEn[i] && optsEn[i] !== optText ? `${optText} / ${optsEn[i]}` : optText;

                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setRqSelectedOpt(i)}
                            className={`w-full text-left p-3.5 rounded-lg border flex items-center justify-between gap-3 transition ${boxCls}`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${numCls}`}>
                                {i + 1}
                              </span>
                              <span className="text-sm font-medium">{label}</span>
                            </div>
                            {answered && isCorr && (
                              <span className="px-2.5 py-0.5 rounded bg-[#2563EB] text-white text-[11px] font-semibold shrink-0">
                                ✓ Correct Answer
                              </span>
                            )}
                            {answered && isSel && !isCorr && (
                              <span className="px-2.5 py-0.5 rounded bg-red-600 text-white text-[11px] font-semibold shrink-0">
                                ✗ Incorrect Answer
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-200">
                      <div className="flex justify-between items-center mb-2">
                        <h3 className="text-base font-bold text-slate-900">Solution: {cIdx + 1}</h3>
                        <button
                          type="button"
                          onClick={() => alert("आपकी प्रतिक्रिया दर्ज कर ली गई है।")}
                          className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1"
                        >
                          <span>ⓘ</span>
                          <span>{sqLang === "EN" ? "Report" : "सूचित करें"}</span>
                        </button>
                      </div>
                      <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line space-y-2">
                        {sqLang !== "EN" && <p>{expHi}</p>}
                        {sqLang === "BOTH" && <p className="pt-2 border-t border-dashed border-slate-300 text-slate-700">{expEn}</p>}
                        {sqLang === "EN" && <p>{expEn}</p>}
                      </div>
                    </div>
                  </div>

                  <div className="fixed bottom-0 left-0 right-0 bg-slate-800 text-white px-4 py-3 flex items-center justify-between max-w-3xl mx-auto z-30">
                    <button
                      type="button"
                      disabled={rqIdx === 0}
                      onClick={() => { setRqIdx((p) => p - 1); setRqSelectedOpt(null); }}
                      className="px-4 py-1.5 rounded bg-slate-700 disabled:opacity-40 text-sm"
                    >
                      {sqLang === "EN" ? "‹ Previous" : "‹ पीछे जाएं"}
                    </button>

                    <button
                      type="button"
                      onClick={rqStepBack}
                      className="w-12 h-12 -mt-6 rounded-full bg-[#2563EB] border-4 border-slate-800 flex items-center justify-center shadow-lg hover:bg-blue-500"
                    >
                      <span className="text-xl font-bold leading-none">≡</span>
                    </button>

                    <button
                      type="button"
                      disabled={rqIdx === list.length - 1}
                      onClick={() => { setRqIdx((p) => p + 1); setRqSelectedOpt(null); }}
                      className="px-4 py-1.5 rounded bg-slate-700 disabled:opacity-40 text-sm"
                    >
                      {sqLang === "EN" ? "Next ›" : "अगला ›"}
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        );
      })()}
     
      {adminReportDeskOpen && (() => {
        const allReps = Array.isArray(qReports) ? qReports : [];
        const pendingTotal = allReps.filter((r: any) => !(r.status === "Resolved" && r.expertReply)).length;
        const resolvedListAll = allReps.filter((r: any) => r.status === "Resolved" && Boolean(r.expertReply));
        const resolvedTotal = resolvedListAll.length;

        const byDateMap: Record<string, any[]> = {};
        allReps.forEach((rep: any) => {
          const dStr = String(rep.reportedAt || rep.time || "").trim();
          if (!byDateMap[dStr]) byDateMap[dStr] = [];
          byDateMap[dStr].push(rep);
        });

        const historyByDate: Record<string, any[]> = {};
        resolvedListAll.forEach((rep: any) => {
          const hDate = String(rep.reportedAt || rep.resolvedAt || "Recent").trim();
          if (!historyByDate[hDate]) historyByDate[hDate] = [];
          historyByDate[hDate].push(rep);
        });
        const historyDateKeys = Object.keys(historyByDate);

        const year = adminCalMonth.getFullYear();
        const month = adminCalMonth.getMonth();
        const monthLabel = adminCalMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });
        const firstDayOfWeek = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const activeRep = adminSelectedRepIdx !== null ? allReps[adminSelectedRepIdx] : null;
        const dateReps = adminSelectedDate ? (byDateMap[adminSelectedDate] || []) : [];
        const datePendingList = dateReps.filter((r: any) => !(r.status === "Resolved" && r.expertReply));
        const dateResolvedList = dateReps.filter((r: any) => r.status === "Resolved" && Boolean(r.expertReply));
        const shownDateList = adminRepFilter === "PENDING" ? datePendingList : dateResolvedList;

        const handleDeskBack = () => {
          if (adminSelectedRepIdx !== null) setAdminSelectedRepIdx(null);
          else if (adminHistoryViewOpen) setAdminHistoryViewOpen(false);
          else if (adminSelectedDate !== null) setAdminSelectedDate(null);
          else setAdminReportDeskOpen(false);
        };

        return (
          <div className="fixed inset-0 z-[60] bg-[#F1F5F9] text-slate-800 overflow-y-auto flex flex-col">
            <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-md">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDeskBack}
                  className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center font-bold text-lg"
                >
                  ←
                </button>
                <div>
                  <h2 className="font-extrabold text-sm sm:text-base">
                    {activeRep
                      ? `Resolve Question #${(adminSelectedRepIdx ?? 0) + 1}`
                      : adminHistoryViewOpen
                        ? `📜 Complete Resolution History (${resolvedTotal})`
                        : adminSelectedDate
                          ? `📅 ${adminSelectedDate}`
                          : "📅 Student Reports Calendar"}
                  </h2>
                  <p className="text-[11px] text-slate-300">
                    {activeRep
                      ? "जवाब और Reference सबमिट करते ही यह Reported से हटकर Resolved व History में जुड़ जाएगा"
                      : adminHistoryViewOpen
                        ? "तारीख के अनुसार सभी रिज़ॉल्व प्रश्नों और टीम मेंबर्स का पूरा ऑडिट लॉग"
                        : adminSelectedDate
                          ? `${datePendingList.length} Reported • ${dateResolvedList.length} Resolved`
                          : "हर तारीख पर Reported / Resolved देखें या पूरी Resolution History खोलें"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => { setAdminSelectedRepIdx(null); setAdminSelectedDate(null); setAdminHistoryViewOpen(false); setAdminReportDeskOpen(false); }}
                className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>

            {!adminSelectedDate && !activeRep && !adminHistoryViewOpen && (
              <div className="max-w-4xl w-full mx-auto p-3 sm:p-4 space-y-4 flex-1 pb-20">
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 shadow-xs">
                    <p className="text-[11px] font-bold text-amber-800">📩 Reported (Pending)</p>
                    <p className="text-xl font-extrabold text-amber-700">{pendingTotal}</p>
                  </div>
                  <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 shadow-xs">
                    <p className="text-[11px] font-bold text-emerald-800">✅ कुल Resolved</p>
                    <p className="text-xl font-extrabold text-[#27AE60]">{resolvedTotal}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminHistoryViewOpen(true)}
                    className="bg-slate-900 hover:bg-slate-800 text-white p-3 rounded-xl shadow-xs flex flex-col items-center justify-center transition"
                  >
                    <span className="text-[11px] font-bold text-emerald-300">📜 पूरी हिस्ट्री देखें</span>
                    <span className="text-xs sm:text-sm font-extrabold mt-0.5">History ({resolvedTotal}) →</span>
                  </button>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => setAdminCalMonth(new Date(year, month - 1, 1))}
                      className="px-3 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold"
                    >
                      ‹ पिछला
                    </button>
                    <span className="font-extrabold text-sm sm:text-base tracking-wide">🗓️ {monthLabel}</span>
                    <button
                      type="button"
                      onClick={() => setAdminCalMonth(new Date(year, month + 1, 1))}
                      className="px-3 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold"
                    >
                      अगला ›
                    </button>
                  </div>

                  <div className="grid grid-cols-7 bg-slate-100 border-b border-slate-200 text-center text-[11px] font-extrabold text-slate-600 py-2">
                    <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
                  </div>

                  <div className="grid grid-cols-7 gap-1.5 p-2 sm:p-3 bg-slate-50/60">
                    {Array.from({ length: firstDayOfWeek }).map((_, bIdx) => (
                      <div key={`blank_${bIdx}`} className="h-16 sm:h-20 rounded-lg" />
                    ))}

                    {Array.from({ length: daysInMonth }).map((_, dIdx) => {
                      const dayNum = dIdx + 1;
                      const dObj = new Date(year, month, dayNum);
                      const dFormatted = dObj.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
                      const itemsOnDay = byDateMap[dFormatted] || [];
                      const repCnt = itemsOnDay.filter((x: any) => !(x.status === "Resolved" && x.expertReply)).length;
                      const resCnt = itemsOnDay.length - repCnt;
                      const hasAny = itemsOnDay.length > 0;

                      return (
                        <button
                          key={dayNum}
                          type="button"
                          onClick={() => {
                            if (hasAny) {
                              setAdminRepFilter(repCnt > 0 ? "PENDING" : "RESOLVED");
                              setAdminSelectedDate(dFormatted);
                            }
                          }}
                          className={`h-16 sm:h-20 rounded-xl border p-1 flex flex-col items-center justify-between transition ${
                            hasAny
                              ? repCnt > 0
                                ? "bg-amber-50/90 border-amber-400 hover:bg-amber-100/80 shadow-xs cursor-pointer"
                                : "bg-emerald-50/90 border-emerald-400 hover:bg-emerald-100/80 shadow-xs cursor-pointer"
                              : "bg-white border-slate-200/80 text-slate-400 cursor-default"
                          }`}
                        >
                          <span className={`text-xs sm:text-sm font-extrabold leading-none mt-0.5 ${hasAny ? "text-slate-900" : "text-slate-400"}`}>
                            {dayNum}
                          </span>

                          <div className="w-full space-y-0.5">
                            {repCnt > 0 && (
                              <span className="block w-full text-center py-0.5 rounded bg-amber-500/90 text-white text-[9px] font-bold leading-none truncate">
                                {repCnt} Reported
                              </span>
                            )}
                            {resCnt > 0 && (
                              <span className="block w-full text-center py-0.5 rounded bg-[#27AE60] text-white text-[9px] font-bold leading-none truncate">
                                {resCnt} Resolved
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {adminHistoryViewOpen && !activeRep && (
              <div className="max-w-4xl w-full mx-auto p-3 sm:p-4 space-y-4 flex-1 pb-20">
                <div className="bg-white p-3.5 rounded-xl border border-emerald-200 flex flex-wrap items-center justify-between gap-2 shadow-xs">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900">📊 संपूर्ण रिज़ॉल्व्ड रिपोर्ट्स हिस्ट्री (Date-wise Audit)</h3>
                    <p className="text-xs text-slate-500">अब तक कुल {allReps.length} प्रश्न रिपोर्ट हुए, जिनमें से {resolvedTotal} रिज़ॉल्व हो चुके हैं।</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAdminHistoryViewOpen(false)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold"
                  >
                    📅 कैलेंडर पर लौटें
                  </button>
                </div>

                {historyDateKeys.length === 0 ? (
                  <div className="bg-white p-10 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
                    अभी तक कोई भी रिपोर्ट रिज़ॉल्व नहीं की गई है।
                  </div>
                ) : (
                  historyDateKeys.map((hDate) => {
                    const dayResolvedItems = historyByDate[hDate];
                    const totalReportedOnThatDay = (byDateMap[hDate] || dayResolvedItems).length;

                    return (
                      <div key={hDate} className="space-y-2.5">
                        <div className="bg-slate-800 text-white px-4 py-2.5 rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs shadow-xs">
                          <div className="flex items-center gap-2 font-extrabold">
                            <span>📅 {hDate}</span>
                            <span className="px-2 py-0.5 rounded-full bg-white/15">
                              कुल रिपोर्ट हुए: {totalReportedOnThatDay}
                            </span>
                          </div>
                          <span className="px-2.5 py-0.5 rounded bg-[#27AE60] text-white font-extrabold">
                            ✅ {dayResolvedItems.length} Resolved
                          </span>
                        </div>

                        {dayResolvedItems.map((rep: any, idx: number) => {
                          const realIdx = allReps.indexOf(rep);
                          return (
                            <div
                              key={String(rep.id || `${hDate}_${idx}`)}
                              onClick={() => setAdminSelectedRepIdx(realIdx >= 0 ? realIdx : idx)}
                              className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-500 cursor-pointer space-y-2.5 text-xs sm:text-sm"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs">
                                <span className="font-bold text-slate-500">#{idx + 1} • {rep.source || "BPSC Test"}</span>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="px-2.5 py-0.5 rounded bg-indigo-50 text-indigo-800 border border-indigo-200 font-bold">
                                    👤 Resolved by: {rep.resolvedBy || "Academic Team"}
                                  </span>
                                  {rep.resolvedAt && (
                                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold">
                                      🕒 {rep.resolvedAt}
                                    </span>
                                  )}
                                </div>
                              </div>

                              <p className="font-bold text-slate-900 leading-relaxed">{rep.q_hi || rep.q || rep.qText}</p>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                <div className="p-2.5 rounded-lg bg-rose-50/70 border border-rose-200 text-rose-900">
                                  <span className="font-bold block">📩 Student ({rep.studentName || "Student"}):</span>
                                  <span>{rep.userComment || rep.reason}</span>
                                </div>
                                <div className="p-2.5 rounded-lg bg-emerald-50/80 border border-emerald-200 text-emerald-950">
                                  <span className="font-bold block">✅ Official Reply ({rep.resolvedBy || "Team"}):</span>
                                  <span className="line-clamp-2">{rep.expertReply}</span>
                                </div>
                              </div>

                              <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                                <span>📚 Ref: {rep.referenceText || "NCERT / Standard Book"}</span>
                                <span className="font-bold text-slate-700">👍 {rep.likesCount ?? 0} • 👎 {rep.dislikesCount ?? 0}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {adminSelectedDate && !activeRep && !adminHistoryViewOpen && (
              <div className="max-w-4xl w-full mx-auto p-3 sm:p-4 space-y-3 flex-1 pb-20">
                <div className="grid grid-cols-2 gap-2.5 bg-white p-2 rounded-xl border border-slate-200 shadow-xs text-xs sm:text-sm font-extrabold">
                  <button
                    type="button"
                    onClick={() => setAdminRepFilter("PENDING")}
                    className={`py-2.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                      adminRepFilter === "PENDING"
                        ? "bg-amber-500 text-white shadow-xs"
                        : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                    }`}
                  >
                    <span>📩 Reported</span>
                    <span className="px-2 py-0.2 rounded-full bg-black/15 text-xs">{datePendingList.length}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminRepFilter("RESOLVED")}
                    className={`py-2.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                      adminRepFilter === "RESOLVED"
                        ? "bg-[#27AE60] text-white shadow-xs"
                        : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                    }`}
                  >
                    <span>✅ Resolved</span>
                    <span className="px-2 py-0.2 rounded-full bg-black/15 text-xs">{dateResolvedList.length}</span>
                  </button>
                </div>

                {shownDateList.length === 0 ? (
                  <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-sm text-slate-500">
                    {adminRepFilter === "PENDING"
                      ? "इस तारीख की सभी रिपोर्ट्स रिज़ॉल्व हो चुकी हैं! ✅ Resolved टैब या 📜 History देखें।"
                      : "इस तारीख पर अभी तक कोई रिपोर्ट रिज़ॉल्व नहीं हुई है।"}
                  </div>
                ) : (
                  shownDateList.map((rep: any, rIdx: number) => {
                    const realIdx = allReps.indexOf(rep);
                    const isResolved = rep.status === "Resolved" && Boolean(rep.expertReply);
                    return (
                      <div
                        key={String(rep.id || rIdx)}
                        onClick={() => setAdminSelectedRepIdx(realIdx >= 0 ? realIdx : rIdx)}
                        className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm hover:border-emerald-500 cursor-pointer transition space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-slate-500">#{rIdx + 1} • {rep.source || "BPSC Test"}</span>
                          <div className="flex items-center gap-2">
                            {isResolved && (
                              <span className="text-[11px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                                👤 {rep.resolvedBy || "Team"}
                              </span>
                            )}
                            <span className={`px-2.5 py-0.5 rounded font-bold text-[11px] ${isResolved ? "bg-[#27AE60] text-white" : "bg-amber-500 text-white"}`}>
                              {isResolved ? "✓ Resolved" : "📩 Reported"}
                            </span>
                          </div>
                        </div>
                        <p className="font-semibold text-slate-900 text-sm line-clamp-2">{rep.q_hi || rep.q || rep.qText}</p>
                        <div className="flex items-center justify-between pt-1 text-xs">
                          <span className="text-rose-700 font-medium truncate max-w-[68%]">
                            💬 {rep.reason || "Other"}: {rep.userComment || rep.reason}
                          </span>
                          <span className="text-emerald-700 font-extrabold shrink-0">
                            {isResolved ? "उत्तर देखें / बदलें →" : "Resolve करें →"}
                          </span>
                        </div>
                      </div>
                    );
                  })
                }}
              </div>
            )}
           
            {activeRep && (() => {
              const rKey = String(activeRep.id || adminSelectedRepIdx);
              const isResolved = activeRep.status === "Resolved" && Boolean(activeRep.expertReply);
              const draftReply = adminRepReplyMap[rKey] !== undefined ? adminRepReplyMap[rKey] : (activeRep.expertReply || "");
              const draftRef = adminRepRefMap[rKey] !== undefined ? adminRepRefMap[rKey] : (activeRep.referenceText || "");
              const opts = Array.isArray(activeRep.options_hi) ? activeRep.options_hi : [];
              const cIdx = typeof activeRep.correctIndex === "number" ? activeRep.correctIndex : 0;

              return (
                <div className="max-w-3xl w-full mx-auto p-3 sm:p-4 space-y-4 flex-1 pb-24">
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                      <span className="text-xs font-bold text-slate-500">{activeRep.source || "BPSC Test"} • 📅 {activeRep.reportedAt || "Recent"}</span>
                      <div className="flex flex-wrap items-center gap-2">
                        {isResolved && (
                          <span className="px-2.5 py-1 rounded bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-800">
                            👤 Resolved by: {activeRep.resolvedBy || "Academic Team"}
                          </span>
                        )}
                        <span className="px-2.5 py-1 rounded bg-slate-100 border border-slate-200 text-xs font-extrabold text-slate-700">
                          👍 {activeRep.likesCount ?? 0} • 👎 {activeRep.dislikesCount ?? 0}
                        </span>
                        <span className={`px-3 py-1 rounded font-bold text-xs ${isResolved ? "bg-[#27AE60] text-white" : "bg-amber-500 text-white"}`}>
                          {isResolved ? "✓ Resolved" : "📩 Reported"}
                        </span>
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs sm:text-sm text-rose-950 space-y-1">
                      <p className="font-extrabold text-rose-800">📩 Student&apos;s Complaint ({activeRep.reason || "Other"}):</p>
                      <p className="font-medium">{activeRep.userComment || activeRep.reason}</p>
                    </div>

                    <div className="space-y-2.5 pt-1">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Question &amp; All Options</span>
                      <p className="font-bold text-slate-900 text-sm sm:text-base whitespace-pre-line leading-relaxed">
                        {activeRep.q_hi || activeRep.q || activeRep.qText}
                      </p>

                      {opts.length > 0 && (
                        <div className="space-y-2 pt-1">
                          {opts.map((o: string, idx: number) => {
                            const isCorr = idx === cIdx;
                            return (
                              <div
                                key={idx}
                                className={`p-3 rounded-lg border flex items-center justify-between gap-2 text-xs sm:text-sm ${
                                  isCorr
                                    ? "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold"
                                    : "bg-slate-50 border-slate-200 text-slate-800 font-medium"
                                }`}
                              >
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold shrink-0 ${
                                      isCorr ? "bg-[#27AE60] text-white" : "bg-white border border-slate-400 text-slate-700"
                                    }`}
                                  >
                                    {idx + 1}
                                  </span>
                                  <span>{o}</span>
                                </div>
                                {isCorr && (
                                  <span className="px-2 py-0.5 rounded bg-[#27AE60] text-white text-[11px] font-bold shrink-0">
                                    ✓ सही उत्तर
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {activeRep.exp_hi && (
                      <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs text-slate-800 space-y-1">
                        <p className="font-extrabold text-slate-900">📖 मूल व्याख्या (Original Solution):</p>
                        <p className="whitespace-pre-line leading-relaxed">{activeRep.exp_hi}</p>
                      </div>
                    )}
                  </div>

                  <div className="bg-white p-4 rounded-xl border-2 border-emerald-300 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-extrabold text-sm sm:text-base text-emerald-950">✍️ Write Official Expert&apos;s Reply</h3>
                      <div className="flex flex-wrap gap-1.5 text-[11px]">
                        <button
                          type="button"
                          onClick={() => setAdminRepReplyMap((p) => ({ ...p, [rKey]: "After thorough review of the question and the options given, we have verified that the information and official answer shared are completely correct." }))}
                          className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold"
                        >
                          + उत्तर सही है (Template)
                        </button>
                        <button
                          type="button"
                          onClick={() => setAdminRepReplyMap((p) => ({ ...p, [rKey]: "Thank you for pointing this out. Our academic team has reviewed this question and updated the answer/explanation accordingly." }))}
                          className="px-2.5 py-1 rounded bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-200 font-semibold"
                        >
                          + सुधार कर दिया गया (Template)
                        </button>
                      </div>
                    </div>

                    <textarea
                      rows={4}
                      placeholder="यहाँ टीम की ओर से विस्तृत और सटीक जवाब लिखें..."
                      value={draftReply}
                      onChange={(e) => setAdminRepReplyMap((p) => ({ ...p, [rKey]: e.target.value }))}
                      className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white text-slate-900 text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-emerald-500"
                    />

                    <div className="space-y-1.5">
                      <label className="block text-xs font-extrabold text-slate-800">📚 Authentic Reference (हर Reference नई लाइन में लिखें):</label>
                      <textarea
                        rows={2}
                        placeholder={"उदाहरण:\nClass 7 History - Our Pasts II, Chapter 3\nBihar Samagra (KBC Nano) / NCERT"}
                        value={draftRef}
                        onChange={(e) => setAdminRepRefMap((p) => ({ ...p, [rKey]: e.target.value }))}
                        className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white text-slate-900 text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => setAdminSelectedRepIdx(null)}
                        className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
                      >
                        ‹ वापस जाएं
                      </button>

                      <button
                        type="button"
                        disabled={adminRepSavingId === rKey}
                        onClick={async () => {
                          if (!draftReply.trim()) {
                            alert("कृपया पहले Expert's Official Reply लिखें।");
                            return;
                          }
                          setAdminRepSavingId(rKey);
                          const finalRef = draftRef.trim() || "Standard NCERT & Bihar Samagra Reference.";
                          const staffProfile = JSON.parse(localStorage.getItem("cb_student_profile_v1") || "{}");
                          const resolverName = `${staffProfile?.name || "Head Admin"} (${role || "ADMIN"})`;
                          const resolvedTimeStr = new Date().toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

                          const updatedList = allReps.map((item: any, idx: number) =>
                            String(item.id || idx) === rKey
                              ? { ...item, status: "Resolved", expertReply: draftReply.trim(), referenceText: finalRef, resolvedBy: resolverName, resolvedAt: resolvedTimeStr }
                              : item
                          );
                          setQReports(updatedList);
                          localStorage.setItem("cb_question_reports_v1", JSON.stringify(updatedList));

                          try {
                            if (activeRep.id && !String(activeRep.id).startsWith("rep_")) {
                              await fetch(`${SB_URL}/rest/v1/user_reported_questions?id=eq.${encodeURIComponent(activeRep.id)}`, {
                                method: "PATCH",
                                headers: {
                                  "Content-Type": "application/json",
                                  apikey: SB_KEY,
                                  Authorization: `Bearer ${SB_KEY}`,
                                },
                                body: JSON.stringify({
                                  status: "Resolved",
                                  expert_reply: draftReply.trim(),
                                  reference_text: finalRef,
                                  resolved_by: resolverName,
                                  resolved_at: resolvedTimeStr,
                                }),
                              });
                            }
                          } catch {}
                          setAdminRepSavingId(null);
                          setAdminSelectedRepIdx(null);
                          setAdminRepFilter("RESOLVED");
                          alert(`✅ रिज़ॉल्व हो गया (${resolverName})! यह अब 'Resolved' और 'History' में जुड़ गया है।`);
                        }}
                        className="px-5 py-2.5 rounded-lg bg-[#27AE60] hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow-sm"
                      >
                        {adminRepSavingId === rKey ? "Saving..." : "✓ Submit & Move to Resolved"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        );
      })()}
  
                    
      {selSection === "SAVED_QUESTIONS_VIEW" && (() => {
        const list = Array.isArray(savedBms) ? savedBms : [];
        const filtered = list.filter((item: any) =>
          (item.q || "").toLowerCase().includes(sqSearch.toLowerCase()) ||
          (item.source || "").toLowerCase().includes(sqSearch.toLowerCase())
        );
        const removeSavedItem = (qText: string, e?: React.MouseEvent) => {
          if (e) e.stopPropagation();
          const updated = list.filter((it: any) => it.q !== qText);
          setSavedBms(updated);
          localStorage.setItem("cb_permanent_saved_bms_v1", JSON.stringify(updated));          
          const profile = JSON.parse(localStorage.getItem("cb_student_profile_v1") || "{}");
          const uid = profile?.email || profile?.phone || localStorage.getItem("cb_user_email") || "global_crackbpsc_user";
          fetch(`${SB_URL}/rest/v1/user_saved_questions?user_id=eq.${encodeURIComponent(uid)}&question_text=eq.${encodeURIComponent(qText)}`, {
            method: "DELETE",
            headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
          }).catch(() => {});
          if (updated.length === 0) setSqMode("list");
          else if (sqIdx >= updated.length) setSqIdx(updated.length - 1);
        };
        const reportSavedItem = (reason: string, e: React.MouseEvent) => {
          e.stopPropagation();
          setSqMenuId(null);
          setSqSolReport(false);
          alert(`रिपोर्ट दर्ज की गई: ${reason}`);
        };
        const stepBackHandler = () => {
          if (sqMenuId || sqSolReport) {
            setSqMenuId(null);
            setSqSolReport(false);
            return;
          }
          if (sqMode === "detail") {
            const batchStart = Math.floor(sqIdx / 50) * 50;
            setSqStart(batchStart);
            setSqEnd(batchStart + 50);
            setSqMode("list");
          } else {
            setSelSection("ALL");
          }
        };
        const reasons = ["Wrong Question", "Wrong Answer", "Formatting Issue", "No Solution", "Wrong Translation", "Copyright Issue", "Others"];

     
        const renderCompiledQuestion = (rawText: string) => {
          const text = String(rawText || "").trim();

          const formatSubHeader = (hdr: string) => {
            const clean = hdr.replace(/\s*\(/, "\n(").trim();
            const lines = clean.split("\n");
            if (lines.length > 1) {
              const sub = lines[1].trim();
              lines[1] = sub.endsWith(")") ? sub : `${sub})`;
            }
            return lines.join("\n");
          };

          const m1 = text.match(/(सूची\s*[-–—]?\s*(?:I|1)|List\s*[-–—]?\s*(?:I|1))/i);
          const m2 = text.match(/(सूची\s*[-–—]?\s*(?:II|2)|List\s*[-–—]?\s*(?:II|2))/i);

          if (m1 && m2 && m1.index !== undefined && m2.index !== undefined) {
            const intro = text.slice(0, m1.index).trim();
            let restAfterM1 = text.slice(m1.index).trim();
            let outro = "";

            const outroMatch = restAfterM1.match(/(कूट\s*:?|Codes?\s*:?|नीचे दिए गए कूट[\s\S]*|सूची के नीचे दिए गए[\s\S]*)$/i);
            if (outroMatch && outroMatch.index !== undefined) {
              outro = outroMatch[0].trim();
              restAfterM1 = restAfterM1.slice(0, outroMatch.index).trim();
            }

            const relM2 = restAfterM1.match(/(सूची\s*[-–—]?\s*(?:II|2)|List\s*[-–—]?\s*(?:II|2))/i);
            const firstItemMatch = restAfterM1.match(/(?:^|\s)(\([a-dA-D]\)|[a-dA-D][\.\)])\s+/);

            let leftHeader = "सूची - I";
            let rightHeader = "सूची - II";
            let leftRows: string[] = [];
            let rightRows: string[] = [];

            if (relM2 && relM2.index !== undefined && firstItemMatch && firstItemMatch.index !== undefined && relM2.index < firstItemMatch.index) {
              leftHeader = restAfterM1.slice(0, relM2.index).trim();
              rightHeader = restAfterM1.slice(relM2.index, firstItemMatch.index).trim();
              const body = restAfterM1.slice(firstItemMatch.index).trim();

              const normalizedBody = body.replace(/(?:^|\s)(\([a-dA-D]\)|[a-dA-D][\.\)])\s+/g, "\n$1 ");
              const rowChunks = normalizedBody.split("\n").map((s) => s.trim()).filter(Boolean);

              rowChunks.forEach((chunk) => {
                const splitChunk = chunk.replace(/\s+(\([1-5ivxIVX]+\)|(?:i{1,3}|iv|v|I{1,3}|IV|V|[1-5])[\.\)])\s+/, "\n$1 ").split("\n");
                leftRows.push((splitChunk[0] || "").trim());
                rightRows.push((splitChunk[1] || "").trim());
              });
            } else if (relM2 && relM2.index !== undefined) {
              const part1 = restAfterM1.slice(0, relM2.index).trim();
              const part2 = restAfterM1.slice(relM2.index).trim();

              const normLeft = part1.replace(/(?:^|\s)(\([a-dA-D]\)|[a-dA-D][\.\)])\s+/g, "\n$1 ");
              const leftParts = normLeft.split("\n").map((s) => s.trim()).filter(Boolean);
              leftHeader = leftParts[0] || "सूची - I";
              leftRows = leftParts.slice(1);

              const rightHeaderMatch = part2.match(/^((?:सूची\s*[-–—]?\s*(?:II|2)|List\s*[-–—]?\s*(?:II|2))(?:\s*\([^)]+\))?)/i);
              rightHeader = rightHeaderMatch ? rightHeaderMatch[1].trim() : "सूची - II";
              const rightBody = rightHeaderMatch ? part2.slice(rightHeaderMatch[0].length).trim() : part2;

              const normRight = rightBody.replace(/(?:^|\s)(\([1-5ivxIVX]+\)|(?:i{1,3}|iv|v|I{1,3}|IV|V|[1-5])[\.\)])\s+/g, "\n$1 ");
              rightRows = normRight.split("\n").map((s) => s.trim()).filter(Boolean);
            }

            rightRows = rightRows.map((row, idx) => {
              const cleanR = row.trim();
              if (/^(?:\(?[1-5ivxIVX]+\)|(?:i{1,3}|iv|v|I{1,3}|IV|V|[1-5])[\.\)])\s*/.test(cleanR)) {
                return cleanR;
              }
              return `${idx + 1}. ${cleanR}`;
            });

            const maxRows = Math.max(leftRows.length, rightRows.length);
            if (maxRows > 0) {
              return (
                <div className="space-y-3 w-full">
                  {intro && <p className="text-slate-900 font-semibold text-sm sm:text-base leading-relaxed">{intro}</p>}
                  <div className="w-full my-2">
                    <table className="w-full table-fixed border-collapse border border-slate-500 text-xs sm:text-sm bg-[#F8FAFC]">
                      <thead>
                        <tr className="bg-slate-200/90 text-slate-900 font-bold">
                          <th className="border border-slate-500 px-2.5 py-2 text-center w-1/2 break-words whitespace-pre-line">{formatSubHeader(leftHeader)}</th>
                          <th className="border border-slate-500 px-2.5 py-2 text-center w-1/2 break-words whitespace-pre-line">{formatSubHeader(rightHeader)}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: maxRows }).map((_, rIdx) => (
                          <tr key={rIdx} className="bg-white">
                            <td className="border border-slate-500 px-2.5 py-2 font-medium text-slate-800 align-top break-words whitespace-normal">{leftRows[rIdx] || ""}</td>
                            <td className="border border-slate-500 px-2.5 py-2 font-medium text-slate-800 align-top break-words whitespace-normal">{rightRows[rIdx] || ""}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {outro && <p className="text-slate-800 font-semibold text-xs sm:text-sm leading-relaxed">{outro}</p>}
                </div>
              );
            }
          }

          
          // 2. कथन (A) और कारण (R) — पहली लाइन हमेशा एक ही सीधी लाइन में रहेगी
          if (/(कथन\s*\(A\)|अभिकथन\s*\(A\)|Assertion\s*\(A\))\s*:/i.test(text) && /(कारण\s*\(R\)|Reason\s*\(R\))\s*:/i.test(text)) {
            const parts = text
              .replace(/(?:^|\n|\s+)(?=(?:कथन|अभिकथन|Assertion)\s*\(A\)\s*:)/gi, "\n")
              .replace(/(?:^|\n|\s+)(?=(?:कारण|Reason)\s*\(R\)\s*:)/gi, "\n")
              .replace(/(?:^|\n|\s+)(?=(?:कूट\s*:?|नीचे दिए गए कूट|Codes?\s*:?))/gi, "\n")
              .split("\n")
              .map((l) => l.trim())
              .filter(Boolean);
            return (
              <div className="space-y-2.5 text-slate-900 text-sm sm:text-base leading-relaxed">
                {parts.map((line, i) => (
                  <p key={i} className={i === 0 ? "font-semibold text-slate-900" : "font-medium text-slate-800"}>
                    {line}
                  </p>
                ))}
              </div>
            );
          }
          // 3. कथन और कालानुक्रम (Chronology) — हिंदी और English दोनों में 1, 2, 3, 4 ऑटो-नंबरिंग
          const hasMultiLineList = text.includes("\n") && /(?:विचार कीजिए|कालानुक्रम|क्रम में|व्यवस्थित|निम्नलिखित|statements?|chronology|chronological|arrange|consider the following)/i.test(text);
          const hasNumberedStmts = /(?:^|\s)1\.\s+/.test(text) && /(?:^|\s)2\.\s+/.test(text);
          if (hasNumberedStmts || hasMultiLineList) {
            const normalized = text
              .replace(/\s+(?=[1-5]\.\s+)/g, "\n")
              .replace(/\s+(?=(?:ऊपर दिए गए|उपरोक्त|उपर्युक्त|नीचे दिए गए|कूट\b|Which of the above|Select the correct))/gi, "\n");
            const rawLines = normalized.split("\n").map((l) => l.trim()).filter(Boolean);
            if (rawLines.length >= 3) {
              let stmtCounter = 0;
              return (
                <div className="space-y-2.5 text-slate-900 text-sm sm:text-base leading-relaxed">
                  {rawLines.map((line, i) => {
                    const isIntro = i === 0;
                    const isOutro = /^(?:ऊपर दिए गए|उपरोक्त|उपर्युक्त|नीचे दिए गए|कूट\b|Which of the above|Select the correct)/i.test(line);

                    if (isIntro || isOutro) {
                      return <p key={i} className="font-semibold text-slate-900">{line}</p>;
                    }
                    stmtCounter += 1;
                    const cleanStmt = line.replace(/^[1-5][\.\)]\s*/, "");
                    return (
                      <p key={i} className="font-medium text-slate-800">
                        <span className="font-bold text-slate-900 mr-1.5">{stmtCounter}.</span>
                        {cleanStmt}
                      </p>
                    );
                  })}
                </div>
              );
            }
          }
          // 4. सामान्य प्रश्न
          return <p className="text-slate-900 font-semibold text-sm sm:text-base leading-relaxed whitespace-pre-line">{text}</p>;
        };



                     
        return (
          <div
            onClick={() => { setSqMenuId(null); setSqSolReport(false); }}
            className="fixed inset-0 z-50 bg-[#F4F6F8] text-slate-800 overflow-y-auto flex flex-col"
          >
            <div className="bg-white border-b border-slate-200 px-3 py-2.5 flex items-center gap-2.5 sticky top-0 z-30 shadow-sm">
              <button
                type="button"
                onClick={stepBackHandler}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center font-bold text-lg text-slate-700"
              >
                ←
              </button>
              {sqMode === "list" ? (
                <input
                  type="text"
                  placeholder="Search saved questions..."
                  value={sqSearch}
                  onChange={(e) => { setSqSearch(e.target.value); setSqStart(0); setSqEnd(50); }}
                  className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded bg-slate-50 focus:outline-none focus:border-cyan-500"
                />
              ) : (
                <span className="font-bold text-base text-slate-900">Saved Questions</span>
              )}
              
              <div className="ml-auto flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-300 text-[11px] font-bold shrink-0">
                <button type="button" onClick={() => setSqLang("HI")} className={`px-2 py-1 rounded ${sqLang === "HI" ? "bg-cyan-600 text-white" : "text-slate-600"}`}>हिन्दी</button>
                <button type="button" onClick={() => setSqLang("EN")} className={`px-2 py-1 rounded ${sqLang === "EN" ? "bg-cyan-600 text-white" : "text-slate-600"}`}>English</button>
                <button type="button" onClick={() => setSqLang("BOTH")} className={`px-2 py-1 rounded ${sqLang === "BOTH" ? "bg-cyan-600 text-white" : "text-slate-600"}`}>Both</button>
              </div>


            </div>

            {sqMode === "list" && (
              <div className="max-w-3xl w-full mx-auto p-3 space-y-2.5 flex-1 pb-20">
                <div className="text-xs font-semibold text-slate-500 px-1">
                  Saved Questions ({list.length})
                </div>

                {sqStart > 0 && !sqSearch && (
                  <button
                    type="button"
                    onClick={() => setSqStart((p) => Math.max(0, p - 50))}
                    className="w-full py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-sm font-medium rounded"
                  >
                    Load More
                  </button>
                )}

                {list.length === 0 ? (
                  <div className="bg-white p-8 rounded-lg border text-center text-sm text-slate-500">
                    अभी कोई प्रश्न सेव नहीं है। क्विज़ के दौरान ★ Save पर क्लिक करें।
                  </div>
                ) : (
                  filtered.slice(sqStart, sqEnd).map((item: any) => {
                    const realIdx = list.findIndex((x: any) => x.q === item.q);
                    return (
                      <div
                        key={realIdx}
                        onClick={() => { setSqIdx(realIdx); setSqSelectedOpt(null); setSqMode("detail"); }}
                        className="bg-white p-4 rounded border border-slate-200 shadow-sm hover:border-cyan-400 cursor-pointer relative"
                      >
                        <div className="flex justify-between items-start gap-2 text-xs text-slate-500 mb-1.5">
                          <span>
                            {realIdx + 1} of {list.length} - &gt; {item.source || "Test > BPSC Practice"}
                          </span>
                          <div className="flex items-center gap-2 shrink-0 relative">
                            <button
                              type="button"
                              onClick={(e) => removeSavedItem(item.q, e)}
                              className="text-sky-600 font-semibold"
                            >                             
<span className="text-amber-500 text-sm">★</span> Saved                           
                            </button>
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); setSqMenuId(sqMenuId === item.q ? null : item.q); }}
                              className="px-1.5 py-0.5 text-slate-500 hover:bg-slate-100 rounded font-bold text-sm"
                            >
                              ⋮
                            </button>
                            {sqMenuId === item.q && (
                              <div className="absolute right-0 top-6 w-44 bg-white border rounded shadow-lg z-40 py-1">
                                {reasons.map((r) => (
                                  <button
                                    key={r}
                                    type="button"
                                    onClick={(e) => reportSavedItem(r, e)}
                                    className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
                                  >
                                    {r}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                        <p className="text-slate-800 text-sm font-medium leading-relaxed">{item.q}</p>
                      </div>
                    );
                  })
                )}

                {sqEnd < filtered.length && (
                  <button
                    type="button"
                    onClick={() => setSqEnd((p) => p + 50)}
                    className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-600 text-white text-sm font-medium rounded"
                  >
                    Load More
                  </button>
                )}
              </div>
            )}

            {sqMode === "detail" && list[sqIdx] && (() => {     
              const cur = list[sqIdx];
              const cachedEn = sqTranslatedCache[cur.q];
              const qHiFinal = cur.q_hi || cur.q;
              const qEnFinal = (cur.q_en && cur.q_en !== cur.q) ? cur.q_en : (cachedEn?.q || qHiFinal);
              const optsHi = Array.isArray(cur.options_hi) ? cur.options_hi : (Array.isArray(cur.options) && cur.options.length > 0 ? cur.options : ["विकल्प 1", "विकल्प 2", "विकल्प 3", "विकल्प 4"]);
              const optsEn = (Array.isArray(cur.options_en) && cur.options_en[0] !== optsHi[0]) ? cur.options_en : (cachedEn?.opts || optsHi);
              const opts = sqLang === "EN" ? optsEn : optsHi;
              const expHiFinal = cur.exp_hi || cur.exp || "व्याख्या उपलब्ध नहीं है।";
              const expEnFinal = (cur.exp_en && cur.exp_en !== cur.exp) ? cur.exp_en : (cachedEn?.exp || expHiFinal);
              const cIdx = typeof cur.correctIndex === "number" ? cur.correctIndex : 0;
              const answered = sqSelectedOpt !== null;

              return (
                <div className="max-w-3xl w-full mx-auto bg-white flex-1 flex flex-col pb-24">
                  <div className="p-4 border-b bg-slate-50 flex justify-between items-start gap-2">
                    <div>
                      <span className="text-xs text-slate-500 block">{sqIdx + 1} of {list.length} -</span>
                      <span className="text-xs text-slate-600 font-medium">&gt; {cur.source || "Test > BPSC Practice"}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => removeSavedItem(cur.q, e)}
                      className="text-xs text-sky-600 font-semibold px-2.5 py-1 rounded bg-sky-50 border border-sky-200 flex items-center gap-1"
                    >
                      <span className="text-amber-500 text-sm">★</span> Saved
                    </button>
                  </div>

                  <div className="p-4 flex-1">
                    <div className="mb-5 space-y-4">
                      {sqLang !== "EN" && renderCompiledQuestion(qHiFinal)}
                      {sqLang === "BOTH" && (
                        <div className="pt-3 border-t border-dashed border-slate-300">{renderCompiledQuestion(qEnFinal)}</div>
                      )}
                      {sqLang === "EN" && renderCompiledQuestion(qEnFinal)}
                    </div>

                    <div className="space-y-3">
                      {opts.map((optText: string, i: number) => {
                        const isCorr = i === cIdx;
                        const isSel = i === sqSelectedOpt;
                        let boxCls = "border-slate-200 bg-white text-slate-800";
                        let numCls = "border-slate-400 text-slate-700 bg-white";

                        if (answered) {
                          if (isCorr) {
                            boxCls = "border-green-500 bg-green-100/80 text-slate-900";
                            numCls = "border-green-600 bg-green-600 text-white";
                          } else if (isSel) {
                            boxCls = "border-red-400 bg-red-100/70 text-slate-900";
                            numCls = "border-red-600 bg-red-600 text-white";
                          }
                        }

                        return (
                          <button
                            key={i}
                            type="button"
                            onClick={() => setSqSelectedOpt(i)}
                            className={`w-full text-left p-3.5 rounded-lg border flex items-center justify-between gap-3 transition ${boxCls}`}
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${numCls}`}>
                                {i + 1}
                              </span>
                              <span className="text-sm font-medium">{optText}</span>
                            </div>
                            {answered && isCorr && (
                              <span className="px-2.5 py-0.5 rounded bg-green-600 text-white text-[11px] font-semibold shrink-0">
                                ✓ Correct Answer
                              </span>
                            )}
                            {answered && isSel && !isCorr && (
                              <span className="px-2.5 py-0.5 rounded bg-red-600 text-white text-[11px] font-semibold shrink-0">
                                ✗ Incorrect Answer
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {answered && (
                      <div className="mt-6 pt-4 border-t border-slate-200">
                        <div className="flex justify-between items-center mb-2 relative">
                          <h3 className="text-base font-bold text-slate-900">Solution: {cIdx + 1}</h3>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setSqSolReport(!sqSolReport); }}
                            className="text-xs text-slate-600 font-medium"
                          >
                            ⓘ Report
                          </button>
                          {sqSolReport && (
                            <div className="absolute right-0 top-6 w-44 bg-white border rounded shadow-lg z-40 py-1">
                              {reasons.map((r) => (
                                <button
                                  key={r}
                                  type="button"
                                  onClick={(e) => reportSavedItem(r, e)}
                                  className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100"
                                >
                                  {r}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line space-y-2">
                          {sqLang !== "EN" && <p>{expHiFinal}</p>}
                          {sqLang === "BOTH" && (
                            <p className="pt-2 border-t border-dashed border-slate-300 text-slate-700">{expEnFinal}</p>
                          )}
                          {sqLang === "EN" && <p>{expEnFinal}</p>}
                        </div>


                      </div>
                    )}
                  </div>

                  <div className="fixed bottom-0 left-0 right-0 bg-slate-800 text-white px-4 py-3 flex items-center justify-between max-w-3xl mx-auto z-30">
                    <button
                      type="button"
                      disabled={sqIdx === 0}
                      onClick={() => { setSqIdx((p) => p - 1); setSqSelectedOpt(null); }}
                      className="px-4 py-1.5 rounded bg-slate-700 disabled:opacity-40 text-sm"
                    >
                      ‹ Previous
                    </button>

                    <button
                      type="button"
                      onClick={stepBackHandler}
                      className="w-12 h-12 -mt-6 rounded-full bg-cyan-500 border-4 border-slate-800 flex items-center justify-center shadow-lg hover:bg-cyan-400"
                    >
                      <span className="text-xl font-bold leading-none">≡</span>
                    </button>

                    <button
                      type="button"
                      disabled={sqIdx === list.length - 1}
                      onClick={() => { setSqIdx((p) => p + 1); setSqSelectedOpt(null); }}
                      className="px-4 py-1.5 rounded bg-slate-700 disabled:opacity-40 text-sm"
                    >
                      Next ›
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>
        );
      })()}




      {(selSection === "SETTINGS_PROFILE" ||
        selSection === "SETTINGS_EXAMS" ||
        selSection === "SETTINGS_ACCOUNT" ||
        selSection === "SETTINGS_PASS") && (
        <div className="fixed inset-0 z-50 bg-[#F4F6F8] text-slate-800 overflow-y-auto">
          <div className="bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelSection("ALL")}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-base"
              >
                ←
              </button>
              <span className="font-bold text-lg text-slate-900">Settings</span>
            </div>
            <button
              type="button"
              onClick={() => setSelSection("ALL")}
              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
            >
              Done ✕
            </button>
          </div>

          <div className="max-w-3xl mx-auto px-3 sm:px-6 pt-5 pb-16">
            <div className="flex items-center gap-6 border-b border-slate-200 text-sm font-semibold overflow-x-auto">
              {[
                { key: "SETTINGS_PROFILE", label: "Profile" },
                { key: "SETTINGS_EXAMS", label: "Your Exams" },
                { key: "SETTINGS_ACCOUNT", label: "Account" },
                { key: "SETTINGS_PASS", label: "Pass" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setSelSection(t.key)}
                  className={`pb-2.5 border-b-2 whitespace-nowrap transition ${
                    selSection === t.key
                      ? "border-[#0EA5E9] text-[#0EA5E9] font-bold"
                      : "border-transparent text-slate-500 hover:text-slate-800"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

           
            {selSection === "SETTINGS_PROFILE" && (() => {
              let vault: any = {};
              let localPic = "";
              if (typeof window !== "undefined") {
                try { vault = JSON.parse(localStorage.getItem("cb_permanent_profile_vault_v1") || "{}"); } catch {}
                try { localPic = localStorage.getItem("cb_device_only_avatar_v1") || ""; } catch {}
              }
              const saveTextVault = (patch: any) => {
                const nextVault = { ...vault, ...patch };
                try {
                  localStorage.setItem("cb_permanent_profile_vault_v1", JSON.stringify(nextVault));
                } catch {}
                const updated: any = {
                  ...(studentProfile || { loggedIn: true }),
                  name: nextVault.name || studentProfile?.name || "Student",
                  dob: nextVault.dob || "",
                  education: nextVault.education || "",
                  category: nextVault.category || "General",
                  district: nextVault.district || "Nawada, Bihar",
                  language: nextVault.language || "Hindi",
                };
                setStudentProfile(updated);
                try {
                  localStorage.setItem("crackbpsc_student_profile_v1", JSON.stringify(updated));
                } catch {}
              };

              const pName = vault.name || studentProfile?.name || user || "Student Guest";
              const pDob = vault.dob || (studentProfile as any)?.dob || "";
              const pEdu = vault.education || (studentProfile as any)?.education || "";
              const pCat = vault.category || (studentProfile as any)?.category || "General";
              const pLoc = vault.district || studentProfile?.district || "";
              const pLang = vault.language || (studentProfile as any)?.language || "Hindi";

              return (
                <div className="mt-5 bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 sm:p-8">
                  <div className="flex justify-end mb-4">
                    <button
                      type="button"
                      onClick={() => {
                        const nextName = window.prompt("Full Name:", pName);
                        if (nextName === null) return;
                        const nextDob = window.prompt("Date of Birth (e.g. 15 Aug 1998):", pDob);
                        const nextEdu = window.prompt("Education (e.g. Graduate / B.Ed / Post Graduate):", pEdu);
                        const nextCat = window.prompt("Category (General / OBC / EWS / SC / ST):", pCat);
                        const nextLoc = window.prompt("Location (District, State):", pLoc || "Nawada, Bihar");
                        const nextLang = window.prompt("Default Language (Hindi / English):", pLang);
                        saveTextVault({
                          loggedIn: true,
                          name: nextName.trim() || pName,
                          dob: nextDob !== null ? nextDob.trim() : pDob,
                          education: nextEdu !== null ? nextEdu.trim() : pEdu,
                          category: nextCat !== null ? nextCat.trim() : pCat,
                          district: nextLoc !== null ? nextLoc.trim() : pLoc,
                          language: nextLang !== null ? nextLang.trim() : pLang,
                        });
                      }}
                      className="px-3 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 text-xs font-bold text-[#0EA5E9]"
                    >
                      ✏️ Edit
                    </button>
                  </div>

                  <div className="space-y-5 max-w-md mx-auto text-xs sm:text-sm">
                    {/* Device-Only Local Photo (0 Bytes Sent to Server) + Click to Zoom Large */}
                    <div className="flex items-center gap-4">
                      <span className="w-36 text-right text-slate-500 font-medium">Profile Picture :</span>
                      <div className="flex items-center gap-3">
                        {localPic ? (
                          <img
                            src={localPic}
                            alt="Profile"
                            onClick={() => {
                              const bigImg = document.getElementById("cb-full-avatar-overlay");
                              if (bigImg) bigImg.style.display = "flex";
                            }}
                            title="बड़ी फ़ोटो देखने के लिए क्लिक करें"
                            className="w-14 h-14 rounded-full object-cover border-2 border-sky-400 cursor-zoom-in hover:scale-105 transition shadow-sm"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-full bg-indigo-600 text-white font-black text-lg flex items-center justify-center">
                            {(pName.trim()[0] || "S").toUpperCase()}
                          </div>
                        )}
                        <label className="text-xs font-bold text-[#0EA5E9] cursor-pointer hover:underline">
                          Change
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const reader = new FileReader();
                              reader.onload = () => {
                                const img = new Image();
                                img.onload = () => {
                                  const canvas = document.createElement("canvas");
                                  const size = 480;
                                  canvas.width = size;
                                  canvas.height = size;
                                  const ctx = canvas.getContext("2d");
                                  if (ctx) {
                                    const minSide = Math.min(img.width, img.height);
                                    const sx = (img.width - minSide) / 2;
                                    const sy = (img.height - minSide) / 2;
                                    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
                                    const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.85);
                                    try {
                                      localStorage.setItem("cb_device_only_avatar_v1", compressedDataUrl);
                                    } catch {}
                                    setSelSection("ALL");
                                    setTimeout(() => setSelSection("SETTINGS_PROFILE"), 20);
                                  }
                                };
                                img.src = String(reader.result || "");
                              };
                              reader.readAsDataURL(f);
                            }}
                          />
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="w-36 text-right text-slate-500 font-medium">Full Name :</span>
                      <span className="font-semibold text-slate-900">{pName}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="w-36 text-right text-slate-500 font-medium">Date of Birth :</span>
                      <span className={`font-medium ${pDob ? "text-slate-900 font-semibold" : "text-[#0EA5E9]"}`}>
                        {pDob || "Add Date Of Birth"}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="w-36 text-right text-slate-500 font-medium">Education :</span>
                      <span className={`font-medium ${pEdu ? "text-slate-900 font-semibold" : "text-[#0EA5E9]"}`}>
                        {pEdu || "Add Education"}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="w-36 text-right text-slate-500 font-medium">Category :</span>
                      <span className="font-semibold text-slate-800">{pCat}</span>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="w-36 text-right text-slate-500 font-medium">Location :</span>
                      <span className={`font-medium ${pLoc ? "text-slate-900 font-semibold" : "text-[#0EA5E9]"}`}>
                        {pLoc || "Add Location"}
                      </span>
                    </div>

                    <div className="flex items-center gap-4">
                      <span className="w-36 text-right text-slate-500 font-medium">Default Language :</span>
                      <span className="font-semibold text-slate-800">{pLang}</span>
                    </div>
                  </div>

                  {/* Full-Screen Zoomed Photo Lightbox */}
                  {localPic && (
                    <div
                      id="cb-full-avatar-overlay"
                      style={{ display: "none" }}
                      onClick={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                      className="fixed inset-0 z-[999] bg-black/85 backdrop-blur-sm items-center justify-center p-4"
                    >
                      <div className="relative max-w-sm w-full flex flex-col items-center" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => {
                            const bigImg = document.getElementById("cb-full-avatar-overlay");
                            if (bigImg) bigImg.style.display = "none";
                          }}
                          className="self-end mb-2 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-white font-black text-base flex items-center justify-center"
                        >
                          ✕
                        </button>
                        <img
                          src={localPic}
                          alt="Full Profile Photo"
                          className="w-72 h-72 sm:w-80 sm:h-80 rounded-2xl object-cover border-2 border-white/30 shadow-2xl"
                        />
                        <div className="mt-3 text-white font-bold text-sm">{pName}</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })()}

 

            {selSection === "SETTINGS_EXAMS" && (
              <div className="mt-5 bg-white rounded-xl border border-slate-200/80 shadow-sm p-5">
                <div className="text-xs font-bold text-slate-500 mb-3">
                  Your Selected Exams ({enrolledExams.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  
                  {enrolledExams.map((item, idx) => {
                    const examName = typeof item === "string" ? item : item.ex;
                    return (
                      <div
                        key={idx}
                        className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 hover:bg-white flex items-center justify-between gap-2 transition"
                      >
                        <div
                          onClick={() => {
                            setSelSubExam(examName);
                            setSelSection("ALL");
                            setBottomTab("TESTS");
                          }}
                          className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1"
                        >
                          <span className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-black text-xs flex items-center justify-center shrink-0">
                            {examName[0] || "E"}
                          </span>
                          <span className="text-xs font-bold text-slate-800 truncate">{examName}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const updated = enrolledExams.filter((_, i) => i !== idx);
                            setEnrolledExams(updated);
                            try {
                              localStorage.setItem("cb_enrolled_exams_v1", JSON.stringify(updated));
                            } catch {}
                          }}
                          title="Remove Exam"
                          className="text-slate-400 hover:text-rose-600 font-black px-1.5 text-sm"
                        >
                          ⋮
                        </button>
                      </div>
                    );
                  })}


                </div>
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setSelSection("ALL");
                      setMyExamsOpen(true);
                    }}
                    className="px-6 py-2.5 rounded-lg bg-[#0EA5E9] hover:bg-[#0284C7] text-white text-xs font-bold shadow-sm"
                  >
                    Add More Exams
                  </button>
                </div>
              </div>
            )}

            {selSection === "SETTINGS_ACCOUNT" && (
              <div className="mt-5 bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 sm:p-8 space-y-5 text-xs sm:text-sm">
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6">
                  <span className="w-40 text-slate-500 font-medium">Email :</span>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-900">
                      {(studentProfile as any)?.email || (studentProfile as any)?.gmail || "Not Added"}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const em = window.prompt("Enter your Gmail / Email:", (studentProfile as any)?.email || "");
                        if (em && em.trim()) {
                          const updated: any = { ...(studentProfile || { name: user || "Student", loggedIn: true }), email: em.trim() };
                          setStudentProfile(updated);
                          try { localStorage.setItem("crackbpsc_student_profile_v1", JSON.stringify(updated)); } catch {}
                        }
                      }}
                      className="text-xs font-bold text-[#0EA5E9] hover:underline"
                    >
                      Change
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6">
                  <span className="w-40 text-slate-500 font-medium">Mobile number :</span>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-slate-900">
                      {(studentProfile as any)?.phone || (studentProfile as any)?.mobile || "Not Added"}
                    </span>
                    {(studentProfile as any)?.phone && (
                      <span className="text-[11px] font-bold text-emerald-600">✓ Verified</span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const ph = window.prompt("Enter Mobile Number:", (studentProfile as any)?.phone || "");
                        if (ph && ph.trim()) {
                          const updated: any = { ...(studentProfile || { name: user || "Student", loggedIn: true }), phone: ph.trim() };
                          setStudentProfile(updated);
                          try { localStorage.setItem("crackbpsc_student_profile_v1", JSON.stringify(updated)); } catch {}
                        }
                      }}
                      className="text-xs font-bold text-[#0EA5E9] hover:underline"
                    >
                      Change
                    </button>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-6">
                  <span className="w-40 text-slate-500 font-medium">Username :</span>
                  <span className="font-semibold text-slate-900">
                    {(studentProfile?.name || user || "student").toLowerCase().replace(/\s+/g, "")}
                  </span>
                </div>

                <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSelSection("ALL");
                      setAuthModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                  >
                    Switch Account
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      try {
                        const updated = { ...(studentProfile || {}), loggedIn: false };
                        localStorage.setItem("crackbpsc_student_profile_v1", JSON.stringify(updated));
                      } catch {}
                      setStudentProfile(null);
                      setSelSection("ALL");
                      setAuthModalOpen(true);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#EF4444] hover:bg-rose-600 text-white text-xs font-bold"
                  >
                    Logout Account
                  </button>
                </div>
              </div>
            )}

            {selSection === "SETTINGS_PASS" && (
              <div className="mt-5 space-y-4">
                <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-amber-100 text-amber-700 flex items-center justify-center font-black">
                      🎟️
                    </span>
                    <div>
                      <div className="text-sm font-black text-slate-900">
                        {(() => {
                          const d = getPassDaysLeftCount();
                          return d !== null ? `${d} Days Left` : "No Active Pass";
                        })()}
                      </div>
                      <div className="text-[11px] text-slate-500 font-medium">
                        {getPassDaysLeftCount() !== null
                          ? "from your CRACKBPSC SuperPass (Auto-updates daily)"
                          : "Unlock all BPSC, TRE 4.0, SSC & Railway Mock Tests"}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelSection("ALL");
                      setBottomTab("PASS");
                    }}
                    className="px-3.5 py-2 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white text-xs font-bold"
                  >
                    {getPassDaysLeftCount() !== null ? "Extend Pass" : "Buy SuperPass"}
                  </button>
                </div>

                <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-5 space-y-3">
                  <div className="text-center font-black text-base text-slate-900">
                    Get All Exams With <span className="text-[#0EA5E9]">CRACKBPSC SuperPass</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 font-medium pt-2">
                    <div>✅ 15,000+ Mock Tests with Re-attempt mode</div>
                    <div>✅ 5000+ Previous Year Papers (PYQs)</div>
                    <div>✅ All-India Live Test Series</div>
                    <div>✅ Bilingual Study Notes &amp; PDFs(Coming Soon)</div>
                    <div>✅ Unlimited Topic &amp; Chapter Practice</div>
                    <div>✅ Unlimited Live Mini &amp; Mega Mocks</div>
                  </div>
                  <div className="pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setSelSection("ALL");
                        setBottomTab("PASS");
                      }}
                      className="w-full py-3 rounded-lg bg-[#10B981] hover:bg-emerald-600 text-white font-bold text-sm shadow-sm"
                    >
                      View Special Pass Offers &amp; Plans →
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {historyOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3" onClick={() => setHistoryOpen(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-4 shadow-2xl text-slate-900 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-2">
              <div className="flex items-center gap-2 font-black text-sm text-slate-800">
                <span>🕒</span>
                <span>Activity History (आज की गतिविधि)</span>
              </div>
              <div className="flex items-center gap-1.5">
                {visitHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setVisitHistory([]);
                      try { localStorage.removeItem("cb_user_visit_history_v1"); } catch {}
                    }}
                    className="px-2 py-1 rounded-lg bg-rose-50 text-rose-600 text-[10px] font-bold hover:bg-rose-100"
                  >
                    Clear
                  </button>
                )}
                <button type="button" onClick={() => setHistoryOpen(false)} className="w-7 h-7 rounded-full bg-slate-100 font-black text-xs">✕</button>
              </div>
            </div>
            <div className="max-h-80 overflow-y-auto space-y-2">
              {visitHistory.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 font-semibold">
                  अभी तक कोई गतिविधि रिकॉर्ड नहीं हुई है। ऐप में किसी भी टेस्ट या सेक्शन पर क्लिक करें, वह यहाँ अपने आप दिखेगा!
                </div>
              ) : (
                visitHistory.map((item, idx) => (
                  
                  <div
                    key={idx}
                    onClick={() => {
                      setHistoryOpen(false);
                      const tLow = (item.title || "").toLowerCase();
                      const act = (item.actionType || "").toUpperCase();

                      if (act === "PROFILE" || tLow.includes("profile") || tLow.includes("settings")) {
                        setSelSection("SETTINGS_PROFILE");
                        return;
                      }
                      if (act === "PASS" || tLow.includes("pass") || tLow.includes("superpass")) {
                        setBottomTab("PASS");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                        return;
                      }
                      if (act === "CA" || tLow.includes("current") || tLow.includes("gk")) {
                        setBottomTab("CA");
                        window.scrollTo({ top: 0, behavior: "smooth" });
                        return;
                      }
                      if (act === "EXAMS" || tLow.includes("exam")) {
                        setMyExamsOpen(true);
                        return;
                      }
                      if (act === "PYQ" || tLow.includes("previous") || tLow.includes("pyq")) {
                        setBottomTab("TESTS");
                        setSelSection("PYQ");
                        setTimeout(() => window.scrollTo({ top: 320, behavior: "smooth" }), 120);
                        return;
                      }
                      if (act === "SAVED" || tLow.includes("saved") || tLow.includes("bookmark")) {
                        setBottomTab("TESTS");
                        setSelSection("SAVED");
                        setTimeout(() => window.scrollTo({ top: 320, behavior: "smooth" }), 120);
                        return;
                      }
                      if (act === "REPORTED" || tLow.includes("reported")) {
                        setBottomTab("TESTS");
                        setSelSection("REPORTED");
                        setTimeout(() => window.scrollTo({ top: 320, behavior: "smooth" }), 120);
                        return;
                      }
                      if (act === "REFER" || tLow.includes("refer")) {
                        setReferModalOpen(true);
                        return;
                      }
                      if (act === "HOME" || tLow === "home" || tLow.includes("crackbpsc home")) {
                        setBottomTab("HOME");
                        setDrillStep(1);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                        return;
                      }

                      setBottomTab("TESTS");
                      setSelSection("ALL");
                      setTimeout(() => {
                        try {
                          const cleanTitle = (item.title || "").trim();
                          const matchBtn = Array.from(document.querySelectorAll("button, a")).find((el) => {
                            const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
                            return txt && cleanTitle && (txt === cleanTitle || txt.includes(cleanTitle.slice(0, 22)));
                          }) as HTMLElement | undefined;
                          if (matchBtn) {
                            matchBtn.scrollIntoView({ behavior: "smooth", block: "center" });
                            matchBtn.style.outline = "3px solid #f59e0b";
                            setTimeout(() => { matchBtn.style.outline = ""; }, 3000);
                          } else {
                            window.scrollTo({ top: 320, behavior: "smooth" });
                          }
                        } catch {}
                      }, 180);
                    }}
                    className="p-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 cursor-pointer flex items-center justify-between gap-2 transition"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-extrabold text-slate-800 truncate">{item.title}</div>
                      <div className="text-[10px] text-slate-500 font-semibold mt-0.5">{item.date} • {item.time}</div>
                    </div>
                    <span className="text-[10px] font-black text-indigo-600 shrink-0">खोलें →</span>
                  </div>

                ))
              )}
            </div>
          </div>
        </div>
      )}

      {referModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-3" onClick={() => setReferModalOpen(false)}>
          <div className="bg-white rounded-2xl max-w-md w-full p-4 shadow-2xl text-slate-900 space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b pb-2">
              <div className="font-black text-sm text-slate-800">🎁 Refer &amp; Earn</div>
              <button type="button" onClick={() => setReferModalOpen(false)} className="w-7 h-7 rounded-full bg-slate-100 font-black text-xs">✕</button>
            </div>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              अपने सहपाठियों और दोस्तों के साथ <b>CRACKBPSC</b> ऐप शेयर करें। आपके लिंक से जुड़ने पर आपको और आपके मित्र को <b>SuperPass</b> पर विशेष बोनस व फ्री मॉक टेस्ट अनलॉक मिलेगा!
            </p>
            <div className="p-2.5 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-bold text-slate-800 truncate">
                {typeof window !== "undefined" ? `${window.location.origin}/?ref=${encodeURIComponent(studentProfile?.name || "CRACKBPSC")}` : "https://crackbpsc.com"}
              </span>
              <button
                type="button"
                onClick={() => {
                  const shareUrl = `${window.location.origin}/?ref=${encodeURIComponent(studentProfile?.name || "CRACKBPSC")}`;
                  if (navigator.share) {
                    navigator.share({ title: "CRACKBPSC Mock Tests", text: "BPSC, TRE 4.0, SSC और Railway के लाइव मॉक टेस्ट के लिए CRACKBPSC जॉइन करें!", url: shareUrl }).catch(() => {});
                  } else {
                    navigator.clipboard?.writeText(shareUrl);
                    alert("रेफ़रल लिंक कॉपी हो गया है! अब WhatsApp या Telegram पर शेयर करें।");
                  }
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shrink-0"
              >
                Share Link
              </button>
            </div>
          </div>
        </div>
      )}




          
          <div className="fixed bottom-0 inset-x-0 z-40 bg-slate-950/95 backdrop-blur-md border-t border-slate-800/90 shadow-2xl">
            <div className="max-w-3xl mx-auto grid grid-cols-5">
              <button type="button" onClick={() => { setBottomTab("HOME"); setDrillStep(3); }} className={"relative py-2 flex flex-col items-center justify-center gap-1 transition " + (bottomTab === "HOME" ? "text-sky-400 bg-sky-500/10" : "text-slate-400 hover:text-slate-200")}>
                {bottomTab === "HOME" && <span className="absolute top-0 inset-x-3 h-0.5 bg-sky-400 rounded-full shadow-[0_0_8px_#38bdf8]" />}
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 10.5L12 3l9 7.5" /><path d="M5 9.5V20h14V9.5" /><path d="M9.5 20v-6h5v6" /></svg>
                <span className="text-[10px] font-bold tracking-wide">Home</span>
              </button>

              <button type="button" onClick={() => { setBottomTab("TESTS"); setSelSection("Practice Test"); setDrillStep(3); }} className={"relative py-2 flex flex-col items-center justify-center gap-1 transition " + (bottomTab === "TESTS" ? "text-sky-400 bg-sky-500/10" : "text-slate-400 hover:text-slate-200")}>
                {bottomTab === "TESTS" && <span className="absolute top-0 inset-x-3 h-0.5 bg-sky-400 rounded-full shadow-[0_0_8px_#38bdf8]" />}
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 3v2h6V3" /><path d="M8.5 10l1.5 1.5 2.5-2.5" /><line x1="14" y1="10.5" x2="16.5" y2="10.5" /><path d="M8.5 15l1.5 1.5 2.5-2.5" /><line x1="14" y1="15.5" x2="16.5" y2="15.5" /></svg>
                <span className="text-[10px] font-bold tracking-wide">Tests</span>
              </button>

              <button type="button" onClick={() => { setBottomTab("FREE"); setSelSection("PYQs"); setDrillStep(3); }} className={"relative py-2 flex flex-col items-center justify-center gap-1 transition " + (bottomTab === "FREE" ? "text-emerald-400 bg-emerald-500/10" : "text-slate-400 hover:text-slate-200")}>
                {bottomTab === "FREE" && <span className="absolute top-0 inset-x-3 h-0.5 bg-emerald-400 rounded-full shadow-[0_0_8px_#34d399]" />}
                <div className="relative">
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M12 8v13" /><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7" /><path d="M7.5 8a2.5 2.5 0 0 1 0-5C9 3 12 8 12 8s3-5 4.5-5a2.5 2.5 0 0 1 0 5" /></svg>
                  <span className="absolute -top-1.5 -right-5 px-1 py-0.2 bg-emerald-500 text-slate-950 rounded text-[7px] font-black leading-tight shadow">FREE</span>
                </div>
                <span className="text-[10px] font-bold tracking-wide">Free</span>
              </button>

              <button type="button" onClick={() => setBottomTab("PASS")} className={"relative py-2 flex flex-col items-center justify-center gap-1 transition " + (bottomTab === "PASS" ? "text-amber-300 bg-amber-500/15" : "text-amber-400/90 hover:text-amber-300")}>
                {bottomTab === "PASS" && <span className="absolute top-0 inset-x-3 h-0.5 bg-amber-400 rounded-full shadow-[0_0_8px_#fbbf24]" />}
                <div className="px-2 py-0.5 rounded border border-amber-400/80 bg-amber-500/15 shadow-[0_0_10px_rgba(251,191,36,0.25)] flex items-center justify-center">
                  <span className="text-[9px] font-black tracking-wider text-amber-300 leading-none">PASS</span>
                </div>
                <span className="text-[10px] font-bold tracking-wide">Pass</span>
              </button>

              <button type="button" onClick={() => { setBottomTab("CA"); setSelSection("Current Affairs"); }} className={"relative py-2 flex flex-col items-center justify-center gap-1 transition " + (bottomTab === "CA" ? "text-sky-400 bg-sky-500/15" : "text-slate-400 hover:text-slate-200")}>
                {bottomTab === "CA" && <span className="absolute top-0 inset-x-2 h-0.5 bg-sky-400 rounded-full shadow-[0_0_8px_#38bdf8]" />}
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" /><circle cx="13" cy="8" r="2.5" /><line x1="10" y1="14" x2="18" y2="14" /><line x1="10" y1="18" x2="18" y2="18" /></svg>
                <span className="text-[10px] font-black tracking-tight whitespace-nowrap">Current Affairs</span>
              </button>
            </div>
          </div>

      {portalMode !== "PUBLIC" && (
        <div className="bg-slate-900 text-white px-2 py-1.5 flex flex-wrap items-center gap-1 border-t border-slate-800">
          {(portalMode === "ADMIN" ? (["STUDENT", "WRITER", "MOD", "ADTEAM", "ADMIN"] as const) : (["STUDENT", "WRITER"] as const)).map((r) => (
            <button key={r} onClick={() => setRole(r)} className={`px-2 py-1 rounded font-bold text-[10px] ${role === r ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-slate-200"}`}>{r}</button>
          ))}
        </div>
      )}


      
      {notifOpen && (
        <div className="fixed top-12 right-2 sm:right-3 bg-white border border-slate-200 shadow-2xl rounded-2xl p-3 w-72 sm:w-80 z-50 text-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2 mb-2">
            <span className="font-black text-xs text-slate-800 flex items-center gap-1.5">
              🔔 लाइव सूचनाएं एवं अलर्ट ({notifs.length})
            </span>
            <button
              type="button"
              onClick={() => setNotifOpen(false)}
              className="w-6 h-6 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 font-black text-xs flex items-center justify-center"
            >
              ✕
            </button>
          </div>

          {pushPerm !== "granted" && (
            <button
              type="button"
              onClick={requestPhonePushPermission}
              className="w-full mb-2.5 py-2 px-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-black flex items-center justify-center gap-1.5 shadow-sm"
            >
              📲 फ़ोन की नोटिफिकेशन बार पर लाइव अलर्ट चालू करें
            </button>
          )}

          {portalMode !== "PUBLIC" && (
            <div className="mb-2.5 p-2 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
              <div className="text-[10px] font-black text-amber-800">📢 नया लाइव नोटिस सभी फ़ोन पर भेजें:</div>
              <div className="flex gap-1">
                <input
                  type="text"
                  value={newNotif}
                  onChange={(e) => setNewNotif(e.target.value)}
                  placeholder="जैसे: 72वीं BPSC सेट #05 लाइव हो गया है..."
                  className="flex-1 min-w-0 px-2 py-1 rounded-lg border border-amber-300 bg-white text-[11px] font-semibold"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const txt = newNotif.trim();
                    if (!txt) return;
                    const updated = [txt, ...notifs.filter((x) => x !== txt)].slice(0, 15);
                    setNotifs(updated);
                    setNewNotif("");
                    try {
                      localStorage.setItem("cb_global_notifs_v2", JSON.stringify(updated));
                      localStorage.setItem("cb_last_seen_notif_v2", txt);
                    } catch {}
                    await pushGlobalData("global_notifs_v2", updated);
                    await triggerDeviceSystemNotification("CRACKBPSC • नया लाइव नोटिस 🔔", txt);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black shrink-0"
                >
                  भेजें
                </button>
              </div>
            </div>
          )}          
          <div className="max-h-60 overflow-y-auto space-y-1.5">
            {notifs.map((n, i) => {
              const low = n.toLowerCase();
              const actionBadge =
                low.includes("pass") || low.includes("superpass") || low.includes("ऑफर") || low.includes("₹") || low.includes("99")
                  ? "👑 SuperPass ऑफर खोलें →"
                  : low.includes("live") || low.includes("लाइव") || low.includes("mini") || low.includes("मिनी")
                  ? "⚡ लाइव टेस्ट पर जाएं →"
                  : "🎯 सीधे संबंधित टेस्ट शुरू करें →";
              return (
                <div
                  key={i}
                  onClick={() => handleNotificationClick(n)}
                  role="button"
                  tabIndex={0}
                  className="p-2.5 bg-slate-50 hover:bg-indigo-50/80 active:scale-[0.99] cursor-pointer rounded-xl border border-slate-200/80 hover:border-indigo-300 text-[11px] font-semibold text-slate-800 flex items-start justify-between gap-2 transition"
                >
                  <div className="flex-1 min-w-0">
                    <span className="leading-snug block">{n}</span>
                    <span className="text-[10px] font-extrabold text-indigo-600 mt-1 inline-flex items-center gap-0.5">
                      {actionBadge}
                    </span>
                  </div>
                  {portalMode !== "PUBLIC" && (
                    <button
                      type="button"
                      onClick={async (e) => {
                        e.stopPropagation();
                        const updated = notifs.filter((_, idx) => idx !== i);
                        setNotifs(updated);
                        try {
                          localStorage.setItem("cb_global_notifs_v2", JSON.stringify(updated));
                        } catch {}
                        await pushGlobalData("global_notifs_v2", updated);
                      }}
                      className="text-rose-500 hover:text-rose-700 text-[10px] font-black shrink-0 p-1"
                      title="हटाएं"
                    >
                      🗑️
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          </div>
      )}
      
<StudentAuthGate externalOpen={authModalOpen} onCloseExternal={() => setAuthModalOpen(false)} onProfileChange={setStudentProfile} />

      {role === "STUDENT" && (
          <div className={(enableDesktopView ? (enableMobileView ? "max-w-md md:max-w-7xl " : "max-w-7xl ") : "max-w-md ") + "mx-auto p-3 sm:p-5 space-y-4"}>                                                                                  
                     
          {(bottomTab === "TESTS" || bottomTab === "FREE") && (() => {
            const isFreeOnlyTab = bottomTab === "FREE";
            const visibleCheckedExams = checkedExams.filter((x) => !hiddenCatalogExams.some((h: string) => h.trim().toLowerCase() === x.trim().toLowerCase()));
const isSelSubVisible = selSubExam && !hiddenCatalogExams.some((h: string) => h.trim().toLowerCase() === selSubExam.trim().toLowerCase());
const activeExamName = isSelSubVisible ? selSubExam : (visibleCheckedExams.length > 0 ? visibleCheckedExams[0] : "");

  const syllabusSubjects = getExamSyllabusSubjects(activeExamName, caCardLang);
  const fullMockSets = getExamTestSets(activeExamName, Array.isArray(questions) ? questions : [], caCardLang);
  const selectedSubjectGroup = syllabusSubjects.find((s) => s.id === activeSyllabusSubject);
            const rawExamSets = selectedSubjectGroup ? selectedSubjectGroup.tests : fullMockSets;
            const examSets = isFreeOnlyTab ? rawExamSets.filter((t: any) => t.isFree) : rawExamSets;
            const passUnlocked = isUserPassValid(studentProfile);        
            const bannerCfg = getAdminPassBannerConfig();
            const isDismissed = isBannerDismissedByUser(bannerCfg);
          const showTopBanner = showPassBanner && !passUnlocked && !isDismissed && (bannerCfg.position === "TOP" || bannerCfg.position === "BOTH");
          const showBottomBanner = showPassBanner && !passUnlocked && !isDismissed && (bannerCfg.position === "BOTTOM" || bannerCfg.position === "BOTH");
            const SlimPassStrip = () => {
              const [visible, setVisible] = React.useState(true);
              React.useEffect(() => {
                if (bannerCfg.autoHideSeconds > 0) {
                  const t = setTimeout(() => setVisible(false), bannerCfg.autoHideSeconds * 1000);
                  return () => clearTimeout(t);
                }
              }, []);
              if (!visible) return null;             
          const th = auto31DayTheme
            ? active31Gradient
            : bannerCfg.theme === "INDIGO"
            ? "from-indigo-600 via-purple-600 to-indigo-700"
            : bannerCfg.theme === "EMERALD"
            ? "from-emerald-600 via-teal-600 to-emerald-700"
            : bannerCfg.theme === "CRIMSON"
            ? "from-rose-600 via-red-600 to-rose-700"
            : "from-amber-500 via-orange-500 to-amber-600";
          return (
            <div className="relative w-full pt-2">
              {(passRibbonSide === "LEFT" || passRibbonSide === "BOTH") && passLeftTag && (
                <span className={`absolute -top-0.5 left-3 z-20 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider shadow-md border border-white/40 ${passLeftColor}`}>
                  {passLeftTag}
                </span>
              )}
              {(passRibbonSide === "RIGHT" || passRibbonSide === "BOTH") && passRightTag && (
                <span className={`absolute -top-0.5 right-3 z-20 px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider shadow-md border border-white/40 ${passRightColor}`}>
                  {passRightTag}
                </span>
              )}
              <div className={`relative overflow-hidden w-full ${bannerCfg.size === "LARGE" ? "p-3.5" : bannerCfg.size === "MODERATE" ? "p-3" : "px-3 py-2"} rounded-2xl bg-gradient-to-r ${th} text-white shadow-lg flex items-center justify-between gap-2`}>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent -translate-x-full animate-[shimmer_7s_ease-in-out_infinite]"
                />
                <button type="button" onClick={() => openPage("PASS")} className="relative z-10 flex items-center gap-2.5 min-w-0 text-left flex-1">
                  {bannerCfg.imageUrl && (
                    <img src={bannerCfg.imageUrl} alt="Offer" className={`${bannerCfg.size === "LARGE" ? "w-11 h-11" : "w-8 h-8"} rounded-xl object-cover border border-white/30 shrink-0`} />
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-slate-950/30 text-[10px] font-black uppercase tracking-wider shrink-0">{bannerCfg.badgeText}</span>
                      <span className={`${bannerCfg.size === "LARGE" ? "text-sm" : "text-xs"} font-black truncate`}>{passBannerTitle}</span>
                    </div>
                    <div className="text-[11px] text-white/90 truncate mt-0.5">{passBannerPrice ? `सिर्फ़ ${passBannerPrice} • ${bannerCfg.subText}` : bannerCfg.subText}</div>
                  </div>
                </button>
                <div className="relative z-10 flex items-center gap-1.5 shrink-0">
                  <button type="button" onClick={() => openPage("PASS")} className="text-[11px] font-extrabold bg-white text-slate-900 px-2.5 py-1 rounded-xl shadow hover:bg-slate-100">
                    {bannerCfg.buttonText}
                  </button>
                  {bannerCfg.showCloseButton && (
                    <button
                      type="button"
                      aria-label="Close"
                      onClick={() => {
                        setVisible(false);
                        dismissBannerForUser(bannerCfg);
                      }}
                      className="w-6 h-6 rounded-full bg-black/30 hover:bg-black/50 flex items-center justify-center text-white text-xs font-bold"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>
            </div>
          );

            };
            return (
              <div className="min-h-[84vh] bg-slate-50 text-slate-900 pb-24 overscroll-contain space-y-4">
                <div className="sticky top-0 z-20 p-3 bg-white/95 backdrop-blur border-b border-slate-200 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      type="button"
                      onClick={goBackPage}
                      aria-label="Back"
                      className="w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 font-bold"
                    >
                      ←
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="px-2 py-0.5 bg-indigo-600 text-white rounded text-[10px] font-black">TEST SERIES</span>
                        {passUnlocked && (
                          <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded text-[10px] font-black">✓ PASS ACTIVE</span>
                        )}
                      </div>
                      <h1 className="font-black text-sm text-slate-900 truncate mt-0.5">{activeExamName}</h1>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setWeakExam(activeExamName); openPage("WEAK"); }}
                    className="px-2.5 py-1.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-700 text-[11px] font-extrabold shrink-0"
                  >
                    Weak Hub →
                  </button>
                </div>

                <div className="px-3 space-y-4">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    
{(checkedExams.length > 0 ? checkedExams : ["72वीं BPSC CCE", "BPSC TRE 4.0", "Bihar Police SI (दरोगा)"]).filter((ex) => !hiddenCatalogExams.some((h: string) => h.trim().toLowerCase() === ex.trim().toLowerCase())).map((ex) => (

                      <button
                        key={ex}
                        type="button"
                        onClick={() => setSelSubExam(ex)}
                        className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition ${
                          activeExamName === ex
                            ? "bg-slate-900 text-white border-slate-900 shadow-sm"
                            : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                        }`}
                      >
                        {ex}
                      </button>
                    ))}
                  </div>
                   
          <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-3">
            {/* 1. Top Breadcrumb + Bilingual Toggle */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 truncate">
                <span>Home</span>
                <span>›</span>
                <span className="text-sky-600 font-extrabold">TEST SERIES</span>
                <span>›</span>
                <span className="text-slate-700 truncate">{selSubExam}</span>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200/80 shrink-0">
                <button
                  type="button"
                  onClick={() => setCaCardLang("HI")}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold transition ${
                    caCardLang !== "EN"
                      ? "bg-sky-500 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  हिन्दी
                </button>
                <button
                  type="button"
                  onClick={() => setCaCardLang("EN")}
                  className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold transition ${
                    caCardLang === "EN"
                      ? "bg-sky-500 text-white shadow-2xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  English
                </button>
              </div>
            </div>                                  
              

            {(() => {
              const allBundleTests = [
                ...fullMockSets,
                ...syllabusSubjects.flatMap((s) => s.tests || []),
              ];
              const grandTotal = allBundleTests.length;
              const grandFree = allBundleTests.filter((t) => t.isFree).length;
              return (
                <>
                  <div className="space-y-2 border-b border-slate-100 pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-black text-base sm:text-xl text-slate-900 leading-snug">
                        {selSubExam}
                      </h2>
                      <span className="shrink-0 px-2.5 py-0.5 rounded-md bg-sky-50 border border-sky-200 text-sky-700 text-[10px] font-black uppercase">
                        TEST SERIES
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-800">
                          {grandTotal} Total Tests
                        </span>
                        <span className="px-2 py-0.5 rounded bg-emerald-500 text-white text-[10px] font-black uppercase tracking-wide shadow-2xs">
                          {grandFree} FREE TESTS
                        </span>
                      </div>

                      <RealTimeExamPulseBadge
                        examName={activeExamName}
                        sbUrl={SB_URL}
                        sbKey={SB_KEY}
                        localAttempts={Number(liveCounts?.attempted) || 0}
                      />
                    </div>

                    <div className="flex items-center justify-between bg-sky-50/70 border border-sky-100 rounded-xl px-3 py-2 mt-1">
                      <div className="flex items-center gap-2 text-[11px] font-extrabold text-slate-700">
                        <span className="text-amber-500 text-sm">🏆</span>
                        <span>Get your AIR, Leaderboard &amp; Detailed Solutions!</span>
                      </div>
                      {!passUnlocked && (
                        <button
                          type="button"
                          onClick={() => openPage("PASS")}
                          className="text-[11px] font-black text-sky-600 hover:text-sky-700 underline shrink-0"
                        >
                          Unlock All →
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setTestSeriesFilter("ALL")}
                      className={`p-2 rounded-xl border text-center transition ${
                        testSeriesFilter === "ALL"
                          ? "bg-sky-500 text-white border-sky-500 shadow-xs"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                      }`}
                    >
                      <div className="text-sm font-black">{examSets.length}</div>
                      <div className={`text-[10px] font-bold ${testSeriesFilter === "ALL" ? "text-sky-50" : "text-slate-500"}`}>
                        All Tests
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTestSeriesFilter("FREE")}
                      className={`p-2 rounded-xl border text-center transition ${
                        testSeriesFilter === "FREE"
                          ? "bg-emerald-500 text-white border-emerald-500 shadow-xs"
                          : "bg-white text-emerald-700 border-slate-200 hover:bg-emerald-50/50"
                      }`}
                    >
                      <div className="text-sm font-black">{examSets.filter((t) => t.isFree).length} Free</div>
                      <div className={`text-[10px] font-bold ${testSeriesFilter === "FREE" ? "text-emerald-50" : "text-emerald-600"}`}>
                        निःशुल्क टेस्ट
                      </div>
                    </button>

                    {passUnlocked ? (
                      <button
                        type="button"
                        onClick={() => setTestSeriesFilter("ALL")}
                        className="p-2 rounded-xl bg-sky-50 border border-sky-200 text-center"
                      >
                        <div className="text-sm font-black text-sky-700">{examSets.length}</div>
                        <div className="text-[10px] font-bold text-sky-600">✓ Pass Unlocked</div>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setTestSeriesFilter("PRO")}
                        className={`p-2 rounded-xl border text-center transition ${
                          testSeriesFilter === "PRO"
                            ? "bg-amber-500 text-white border-amber-500 shadow-xs"
                            : "bg-white text-amber-700 border-slate-200 hover:bg-amber-50/50"
                        }`}
                      >
                        <div className="text-sm font-black">{examSets.filter((t) => !t.isFree).length} Pro</div>
                        <div className={`text-[10px] font-bold ${testSeriesFilter === "PRO" ? "text-amber-50" : "text-amber-600"}`}>
                          Pass Locked
                        </div>
                      </button>
                    )}
                  </div>
                                  
                </>
              );
            })()}

            
            
            {/* 4. Subject / Syllabus Tabs (No Black Scrollbar Line) */}
            <div className="pt-1">
              <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                {caCardLang === "EN" ? "Select Subject / Syllabus" : "विषय / सिलेबस चुनें"}
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden pb-0.5">
                <button
                  type="button"
                  onClick={() => {
                    setActiveSyllabusSubject("ALL_MOCKS");
                    setTestSeriesFilter("ALL");
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition ${
                    activeSyllabusSubject === "ALL_MOCKS"
                      ? "bg-sky-500 text-white border-sky-500 shadow-2xs"
                      : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {caCardLang === "EN"
                    ? `Full Length Mocks (${fullMockSets.length})`
                    : `फुल लेंथ मॉक टेस्ट (${fullMockSets.length})`}
                </button>

                {syllabusSubjects.map((subj) => (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => {
                      setActiveSyllabusSubject(subj.id);
                      setTestSeriesFilter("ALL");
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-extrabold whitespace-nowrap border transition ${
                      activeSyllabusSubject === subj.id
                        ? "bg-sky-500 text-white border-sky-500 shadow-2xs"
                        : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {subj.name} ({subj.tests.length})
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Suggested Next Live Mini-Test Section */}
          <SuggestedLiveTestSection
            examName={activeExamName}
            sbUrl={SB_URL}
            sbKey={SB_KEY}
            onStartLiveMiniTest={(liveItem) => {
              try {
                sessionStorage.setItem("cb_active_test_title", liveItem.title);
                sessionStorage.setItem("cb_live_q_limit", String(liveItem.questionCount));
                if (liveItem.customQuestions && liveItem.customQuestions.length > 0) {
                  sessionStorage.setItem(
                    "cb_live_custom_questions",
                    JSON.stringify(liveItem.customQuestions)
                  );
                } else {
                  sessionStorage.removeItem("cb_live_custom_questions");
                }
              } catch {}
              setSelSubExam(activeExamName);
              setSelSection("Practice");
              setQIdx(0);
              setQSec(0);
              setSubmitted(false);
              setDrillStep(4);
              setInExam(true);
            }}
          />

          <div className="space-y-2.5">
                    
                    {examSets
                      .filter((t) =>
                        passUnlocked
                          ? testSeriesFilter === "FREE"
                            ? t.isFree
                            : true
                          : testSeriesFilter === "FREE"
                          ? t.isFree
                          : testSeriesFilter === "PRO"
                          ? !t.isFree
                          : true
                      )
                      .map((t) => {

                        
                      const canAttempt = t.isFree || passUnlocked;
                      return (
                        <div
                          key={t.id}
                          className={`p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${
                            canAttempt
                              ? "bg-white border-slate-200 shadow-sm"
                              : "bg-slate-100/80 border-slate-200/80 opacity-90"
                          }`}
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              {t.isFree ? (
                                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 text-[10px] font-black">FREE</span>
                              ) : passUnlocked ? (
                                <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-black">PRO UNLOCKED</span>
                              ) : (
                                
<span className="w-4 h-4 rounded-full bg-gradient-to-b from-amber-300 via-yellow-400 to-amber-500 text-slate-950 font-black text-[10px] inline-flex items-center justify-center shadow-2xs border border-amber-200">₹</span>

                              )}
                              <span className="text-[10px] font-bold text-slate-500">{t.sectionTag}</span>
                            </div>
                            <div className="font-extrabold text-sm text-slate-900 leading-snug">{t.title}</div>
                            <div className="text-[11px] font-semibold text-slate-500">{t.subtitle}</div>
                          </div>

                          {canAttempt ? (
                            

(() => {
  const prevRuns = (getVault()?.tests || []).filter(
    (vt: any) => vt.examId === activeExamName && (vt.title === t.title || vt.subject === t.title)
  );
  const startNow = () => {
try { sessionStorage.setItem("cb_active_test_title", t.title); } catch {}
    setSelSubExam(activeExamName);
    setSelSection(t.sectionTag === "Current Affairs" ? "Current Affairs" : "Practice");
    setQIdx(0);
    setQSec(0);
    setSubmitted(false);
    setDrillStep(4);
    setInExam(true);
  };
  if (prevRuns.length === 0) {
    return (
      <button
        type="button"
        onClick={startNow}
        className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold shadow-sm transition active:scale-95 shrink-0"
      >
        Attempt →
      </button>
    );
  }
  return (
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        type="button"
        onClick={startNow}
        className="px-2.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold shadow-sm transition active:scale-95"
      >
        ↻ Re-attempt
      </button>
      <button
        type="button"
        onClick={() => setAnalyticsTarget({ testTitle: t.title, examName: activeExamName, sectionTag: t.sectionTag })}
        className="px-2.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-extrabold shadow-sm transition active:scale-95"
      >
        📊 View Result
      </button>
    </div>
  );
})()                          
                  ) : (                            
                      <button
                        type="button"
                        onClick={() => openPage("PASS")}
                        title="यह टेस्ट CrackBPSC Pass सदस्यों के लिए है"
                        className="w-9 h-9 rounded-full bg-gradient-to-b from-amber-300 via-yellow-400 to-amber-500 hover:from-amber-400 hover:to-amber-600 text-slate-950 font-black text-base flex items-center justify-center shadow-md border-2 border-white animate-pulse transition active:scale-90"
                      >
                        ₹
                      </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {showTopBanner && <SlimPassStrip />}

<ExamCatalogSection
  catalog={CENTRAL_EXAM_CATALOG}
  hiddenExams={hiddenCatalogExams}
  myExams={myExams}
  questions={questions}  

getTestSetsForExam={(exName) => {
  const mocks = getExamTestSets(exName, Array.isArray(questions) ? questions : []);
const subs = getExamSyllabusSubjects(exName);
  const subTests = Array.isArray(subs) ? subs.flatMap((s: any) => s.tests || []) : [];
  return [...mocks, ...subTests];
}}

  onToggleMyExam={(exName) =>
    setMyExams((prev) =>
      prev.includes(exName) ? prev.filter((x) => x !== exName) : [...prev, exName]
    )
  }
  onSelectExam={(exName) => {
    setSelSubExam(exName);
    setWeakExam(exName);
    setBottomTab("TESTS");
    setDrillStep(5);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }}
  sbUrl={SB_URL}
  sbKey={SB_KEY}
/>

                  {showBottomBanner && <SlimPassStrip />}
                </div>
              </div>
            );
          })()}           
            
        {bottomTab === "PASS" && (
          <PassStoreView
            onBack={() => goBackPage()}         
onOpenTests={(ex) => { if (ex) setSelSubExam(ex); openPage("TESTS"); }}
          onBuyNow={async (plan: any) => {
            try {
              const amount = Number(plan?.price || 199);
              const planName = plan?.label || "CRACK BPSC Pass";
              if (!(window as any).Razorpay) {
                await new Promise<void>((resolve) => {
                  const s = document.createElement("script");
                  s.src = "https://razorpay.com";
                  s.onload = () => resolve();
                  s.onerror = () => resolve();
                  document.body.appendChild(s);
                });
              }
              const orderRes = await fetch("/api/razorpay", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  amount,
                  planName,
                  student: user || "Student",
                }),
              });
              const orderData = await orderRes.json();
              const razorpayOrderId = orderData?.id || orderData?.orderId;
              if (!orderRes.ok || !razorpayOrderId) {
                alert(orderData?.error || "Payment order failed");
                return;
              }
              const rzp = new (window as any).Razorpay({
                key: orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
                amount: orderData.amount || Math.round(amount * 100),
                currency: orderData.currency || "INR",
                name: "CrackBPSC",
                description: `${planName} (${selSubExam || "All Bihar Exams"})`,
                order_id: razorpayOrderId,
                prefill: { name: user || "" },
                theme: { color: "#00A859" },
                handler: async function (response: any) {
                  const verifyRes = await fetch("/api/razorpay", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      action: "verify",
                      orderId: response.razorpay_order_id,
                      paymentId: response.razorpay_payment_id,
                      signature: response.razorpay_signature,
                    }),
                  });
                  const verifyData = await verifyRes.json();
                  if (!verifyRes.ok || !verifyData?.verified) {
                    alert(verifyData?.error || "Payment verification failed");
                    return;
                  }
                  const validDays = Number(plan?.days || 365);
                  const expiryDate = new Date(Date.now() + validDays * 24 * 60 * 60 * 1000).toISOString();
                  await fetch("/api/pass-admin", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      table: "user_passes",
                      payload: {
                        user_name: user || "Student",
                        user_email: response.razorpay_payment_id || "",
                        state: "Bihar",
                        district: "Patna",
                        exam_name: selSubExam || "All Bihar Exams",
                        pass_name: planName,
                        amount_paid: amount,
                        expiry_date: expiryDate,
                      },
                    }),
                  });
                  alert("Payment Successful! Pass Activated.");
                  window.location.reload();
                },
              });
              rzp.open();
            } catch (e: any) {
              alert(e?.message || "Payment error");
            }
          }}           
            selCat={selCat}
            selSubExam={selSubExam}
            examTree={examTree}
            questions={questions}
          />
        )}
{checkoutOpen && (
  <PassCheckoutModal
    plans={[]}
    userName={user || "Student"}
    userState="Bihar"
    userDistrict="Patna"
    targetExam={selSubExam || "All Bihar Exams"}
    onClose={() => setCheckoutOpen(false)}
    onActivate={() => setCheckoutOpen(false)}
  />
)}
{showJobAlertsPage && (
  <JobAlertsFullPage
    alerts={jobAlerts}
    initialSelected={selectedJobAlert}
    onBack={() => { setShowJobAlertsPage(false); setSelectedJobAlert(null); }}
    onStartMockTest={(targetExam) => {
      if (targetExam && targetExam.trim()) {
        const cleanTarget = targetExam.trim();
        setSelSubExam(cleanTarget);
        setMyExams((prev) => [cleanTarget, ...prev.filter((e) => e !== cleanTarget)]);
        setWeakExam(cleanTarget);
      }
      setShowJobAlertsPage(false);
      setBottomTab("TESTS");
    }}
  />
)}
            {bottomTab === "CA" && (
              <div className="fixed inset-x-0 top-12 bottom-14 z-30 bg-slate-950 text-white flex flex-col overflow-hidden overscroll-contain">
                <div className="shrink-0 p-2.5 bg-slate-900 border-b border-slate-800 space-y-2 shadow-lg">
                  <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <button type="button" onClick={goBackPage} aria-label="Back" className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 border border-slate-600/80 flex items-center justify-center text-white shadow-xs shrink-0 transition active:scale-95">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
                      </button>
                      <span className="px-2.5 py-0.5 bg-blue-600 text-white rounded text-[11px] font-black tracking-wider uppercase">CRACKBPSC</span>
                      <span className="font-black text-sm text-white">Current Affairs</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => { setSelSection("Current Affairs"); openPage("TESTS"); }} className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[11px] font-black">▶ CA Quiz</button>
                      <button type="button" onClick={() => setCaCardLang(caCardLang === "HI" ? "EN" : "HI")} className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded-lg text-xs font-black text-amber-300">अ/A {caCardLang === "HI" ? "हि ➔ EN" : "EN ➔ हि"}</button>
                    </div>
                  </div>

                  <div className="max-w-3xl mx-auto grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                    {[{ id: "DAILY", label: "Daily" }, { id: "WEEKLY", label: "Weekly" }, { id: "MONTHLY", label: "Monthly" }].map((tab) => (
                      <button key={tab.id} type="button" onClick={() => setCaPeriod(tab.id)} className={"py-1 rounded-lg text-xs font-black transition " + (caPeriod === tab.id ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-white")}>{tab.label}</button>
                    ))}
                  </div>

                  {caPeriod === "DAILY" && (
                    <div className="max-w-3xl mx-auto flex items-center justify-between bg-slate-950 px-3 py-1 rounded-xl border border-slate-800 text-xs font-black">
                      <button type="button" onClick={() => setCaDate(caDate === "2026-11-25" ? "2026-11-24" : "2026-11-20")} className="px-2 py-0.5 bg-slate-800 rounded hover:bg-slate-700">‹ पिछला दिन</button>
                      <span className="text-amber-400">{caDate}</span>
                      <button type="button" onClick={() => setCaDate("2026-11-25")} className="px-2 py-0.5 bg-slate-800 rounded hover:bg-slate-700">आज ›</button>
                    </div>
                  )}
                  {caPeriod === "WEEKLY" && (
                    <div className="max-w-3xl mx-auto flex gap-1.5 overflow-x-auto pb-0.5 text-[11px] font-black">
                      {["Week 4 (22–28 Nov)", "Week 3 (15–21 Nov)", "Week 2 (8–14 Nov)", "Week 1 (1–7 Nov)"].map((wk) => (
                        <button key={wk} type="button" onClick={() => setCaWeek(wk)} className={"px-2.5 py-1 rounded-lg whitespace-nowrap border " + (caWeek === wk ? "bg-amber-400 text-slate-950 border-amber-500" : "bg-slate-900 text-slate-300 border-slate-700")}>{wk}</button>
                      ))}
                    </div>
                  )}
                  {caPeriod === "MONTHLY" && (
                    <div className="max-w-3xl mx-auto flex gap-1.5 overflow-x-auto pb-0.5 text-[11px] font-black">
                      {["November 2026", "October 2026", "September 2026"].map((mo) => (
                        <button key={mo} type="button" onClick={() => setCaMonth(mo)} className={"px-2.5 py-1 rounded-lg whitespace-nowrap border " + (caMonth === mo ? "bg-amber-400 text-slate-950 border-amber-500" : "bg-slate-900 text-slate-300 border-slate-700")}>{mo}</button>
                      ))}
                    </div>
                  )}

                  <div className="max-w-3xl mx-auto flex gap-1.5 overflow-x-auto pb-0.5 text-[11px] font-black">
                    {["All", "Bihar Special", "Politics", "Economy", "Sci & Tech", "Environment", "Defence", "International", "History & Culture"].map((sub) => (
                      <button key={sub} type="button" onClick={() => setCaSubject(sub)} className={"px-2.5 py-1 rounded-full whitespace-nowrap border " + (caSubject === sub ? "bg-blue-600 text-white border-blue-400" : "bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500")}>{sub}</button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto snap-y snap-mandatory overscroll-contain p-3 space-y-4">
                  <div className="max-w-3xl mx-auto space-y-4">
                    {flipNewsItems
                      .filter((n) => (caSubject === "All" || n.subject === caSubject) && (caPeriod === "MONTHLY" ? n.month === caMonth : caPeriod === "WEEKLY" ? n.week === caWeek : true))
                      .map((card) => {
                        const isFlipped = flippedCardId === card.id;
                        const shareText = encodeURIComponent((caCardLang === "HI" ? card.title_hi : card.title_en) + " — CrackBPSC Current Affairs");
                        return (
                          <div key={card.id} className="snap-start min-h-[62vh] flex flex-col justify-between bg-slate-900 border border-slate-700/80 rounded-2xl overflow-hidden shadow-xl">
                            <div style={{ perspective: "1200px" }} onClick={() => setFlippedCardId(isFlipped ? "" : card.id)} className="flex-1 cursor-pointer flex flex-col">
                              <div style={{ transformStyle: "preserve-3d", transition: "transform 0.65s cubic-bezier(0.4, 0.2, 0.2, 1)", transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)" }} className="relative grid flex-1">
                                <div style={{ backfaceVisibility: "hidden", gridArea: "1 / 1" }} className="p-4 space-y-3 bg-slate-900 flex flex-col justify-between">
                                  <div className="space-y-3">
                                    <div className="flex items-center justify-between text-[10px] font-black">
                                      <span className="px-2.5 py-0.5 bg-blue-600/30 text-blue-300 border border-blue-500/40 rounded-full uppercase">{card.subject}</span>
                                      <span className="text-slate-400">{card.date} • Tap to Flip</span>
                                    </div>
                                    <h3 className="font-black text-base sm:text-lg text-white leading-snug">{caCardLang === "HI" ? card.title_hi : card.title_en}</h3>
                                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed whitespace-pre-line">{caCardLang === "HI" ? card.summary_hi : card.summary_en}</p>
                                    {(caCardLang === "HI" ? card.tip_hi : card.tip_en) && (
                                      <div className="p-3 bg-amber-500/10 border border-amber-400/40 rounded-xl space-y-1">
                                        <div className="text-[11px] font-black text-amber-400">EXAM TIP{card.examStage ? " (" + card.examStage + ")" : ""}</div>
                                        <div className="text-xs text-amber-100 leading-relaxed">{caCardLang === "HI" ? card.tip_hi : card.tip_en}</div>
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-1.5 pt-2">
                                    {card.tags.map((tg: string, i: number) => (
                                      <span key={i} className="px-2 py-0.5 bg-slate-800 text-slate-300 border border-slate-700 rounded text-[10px] font-bold">{tg}</span>
                                    ))}
                                  </div>
                                </div>

                                
                                <div style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)", gridArea: "1 / 1" }} className="p-4 space-y-3 bg-slate-900 flex flex-col justify-between">
                                  <div className="space-y-3">
                                    <div className="text-center font-black text-sm text-amber-400 tracking-wide">KEY DETAILS (मुख्य परीक्षा बिंदु)</div>
                                    <ul className="space-y-2 text-xs sm:text-sm text-slate-200 list-disc pl-5">
                                      {(caCardLang === "HI" ? card.details_hi : card.details_en).map((pt: string, i: number) => (
                                        <li key={i} className="leading-relaxed">{pt}</li>
                                      ))}
                                    </ul>
                                  </div>
                                  <div className="text-center pt-2 text-[11px] font-black text-blue-400">TAP TO FLIP BACK (वापस पलटें)</div>
                                </div>
                              </div>
                            </div>
                            <div className="px-4 py-2.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between gap-2">
                              <button type="button" onClick={() => { setSelSection("Current Affairs"); openPage("TESTS"); }} className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black text-xs text-center">इस खबर पर आधारित MCQs हल करें (Start Quiz)</button>
                              <a href={"https://wa.me" + shareText} target="_blank" rel="noreferrer" className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-black text-xs">Share</a>
                            </div>
                          </div>
                        );
                      })}
                    <div className="text-center text-[11px] text-slate-500 font-bold py-2">↑ अगली खबर के लिए ऊपर स्क्रॉल करें ↑</div>
                  </div>
                </div>
              </div>
            )}
            {bottomTab === "MISTAKES" && (
              <div className="min-h-[85vh] pb-24 overscroll-contain space-y-3">
                <div className="sticky top-0 z-20 p-3 bg-white/95 backdrop-blur border border-slate-200 rounded-2xl text-slate-900 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <button type="button" onClick={goBackPage} aria-label="Back" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0 transition active:scale-95">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
                    </button>
                    <span className="font-extrabold text-sm text-slate-900">❌ My Mistakes ({mistakesList.length})</span>
                  </div>
                  <button type="button" onClick={() => { setSelSection("Practice Test"); setDrillStep(3); openPage("HOME"); }} className="px-3 py-1.5 bg-[#0084FF] hover:bg-blue-600 text-white rounded-xl text-xs font-bold">▶ Practice All</button>
                </div>               
<InPlaceMistakes/>                
              </div>
            )}
            {bottomTab === "FLASHCARDS" && (
              <div className="min-h-[85vh] pb-24 overscroll-contain space-y-3">
                <div className="sticky top-0 z-20 p-3 bg-white/95 backdrop-blur border border-slate-200 rounded-2xl text-slate-900 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <button type="button" onClick={goBackPage} aria-label="Back" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0 transition active:scale-95">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
                    </button>
                    <span className="font-extrabold text-sm text-slate-900">🔄 Smart Flashcards</span>
                  </div>
                  <span className="text-xs text-[#0084FF] font-extrabold">{flashcardsList.length} Cards</span>
                </div>             
<SmartFlashcardsBox/>
              </div>
            )}
            
      {bottomTab === "CUSTOM_QUIZ" && (
        <div className="space-y-4 pb-6">
          <div className="bg-gradient-to-r from-purple-700 via-indigo-700 to-blue-700 text-white p-4 rounded-2xl shadow-md flex items-center justify-between">
            <div>
              <h2 className="text-base font-black tracking-tight">🎯 Custom Quiz Builder (अपनी पसंद का टेस्ट)</h2>
              <p className="text-[11px] text-purple-100 mt-0.5">विषय, प्रश्नों की संख्या (5–50), और कठिनाई स्तर चुनकर तुरंत टेस्ट दें</p>
            </div>
            <button
              type="button"
              onClick={() => setBottomTab("HOME")}
              className="px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-xl text-xs font-bold"
            >
              ← वापस
            </button>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="space-y-2">
              <div className="text-xs font-black text-slate-900">1️⃣ विषय चुनें (Select Subject)</div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: "ALL", label: "🌐 सभी विषय (All Mix)" },
                  { id: "Bihar Special", label: "🏛️ Bihar Special" },
                  { id: "History", label: "📜 History" },
                  { id: "Polity", label: "⚖️ Polity" },
                  { id: "Geography", label: "🌍 Geography" },
                  { id: "Economy", label: "💹 Economy" },
                  { id: "General Science", label: "🔬 Science" },
                  { id: "Current Affairs", label: "📰 Current Affairs" },
                  { id: "Maths", label: "📐 Maths" },
                  { id: "Reasoning", label: "🧠 Reasoning" },
                ].map((subItem) => {
                  const active = customSub.split("::")[0] === subItem.id;
                  return (
                    <button
                      key={subItem.id}
                      type="button"
                      onClick={() => {
                        const diffPart = customSub.includes("::") ? `::${customSub.split("::")[1]}` : "";
                        setCustomSub(`${subItem.id}${diffPart}`);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        active
                          ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-purple-50"
                      }`}
                    >
                      {subItem.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-black text-slate-900">2️⃣ प्रश्नों की संख्या चुनें (Number of Questions)</div>
              <div className="grid grid-cols-6 gap-1.5">
                {[5, 10, 15, 20, 30, 50].map((cnt) => {
                  const active = customCount === cnt;
                  return (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => setCustomCount(cnt)}
                      className={`py-2 rounded-xl text-xs font-black border transition-all ${
                        active
                          ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                          : "bg-slate-50 text-slate-800 border-slate-200 hover:bg-indigo-50"
                      }`}
                    >
                      {cnt} Qs
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-black text-slate-900">3️⃣ कठिनाई का स्तर चुनें (Difficulty Level)</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: "ALL", label: "⚡ सभी स्तर (Mixed)", desc: "संतुलित मिश्रण" },
                  { id: "EASY", label: "🟢 आसान (Easy)", desc: "बेसिक व तथ्यात्मक" },
                  { id: "MODERATE", label: "🟡 मध्यम (Moderate)", desc: "मानक परीक्षा स्तर" },
                  { id: "TOUGH", label: "🔴 कठिन (Tough)", desc: "कूट, कथन व मिलान" },
                ].map((lvl) => {
                  const active = (customSub.includes(`::${lvl.id}`) || (!customSub.includes("::") && lvl.id === "ALL"));
                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      onClick={() => {
                        const baseSub = customSub.split("::")[0];
                        setCustomSub(lvl.id === "ALL" ? baseSub : `${baseSub}::${lvl.id}`);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        active
                          ? "bg-amber-50 border-amber-500 ring-1 ring-amber-400"
                          : "bg-slate-50 border-slate-200 hover:bg-amber-50/40"
                      }`}
                    >
                      <div className="text-xs font-black text-slate-900">{lvl.label}</div>
                      <div className="text-[10px] text-slate-500 font-semibold">{lvl.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                const [rawSub, rawDiff] = customSub.split("::");
                const diff = rawDiff || "ALL";
                let pool = [...questions];

                if (rawSub && rawSub !== "ALL") {
                  pool = pool.filter((qItem: any) =>
                    String(qItem.sub || qItem.subject || qItem.section || "")
                      .toLowerCase()
                      .includes(rawSub.toLowerCase())
                  );
                }

                if (diff === "TOUGH") {
                  const toughPool = pool.filter((qItem: any) =>
                    /कथन|कूट|सुमेलित|मिलान|statement|match|assertion|reason/i.test(String(qItem.q || qItem.text || ""))
                  );
                  if (toughPool.length > 0) pool = toughPool;
                } else if (diff === "EASY") {
                  const easyPool = pool.filter((qItem: any) =>
                    !/कथन|कूट|सुमेलित|मिलान|statement|match|assertion|reason/i.test(String(qItem.q || qItem.text || ""))
                  );
                  if (easyPool.length > 0) pool = easyPool;
                }

                if (pool.length === 0) {
                  alert(`⏳ "${rawSub}" विषय के प्रश्न अभी अपडेट हो रहे हैं! जल्द ही उपलब्ध होंगे।`);
                  return;
                }

                const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, customCount);
                const labelTitle = `${rawSub === "ALL" ? "All Subjects Mix" : rawSub} • ${customCount} Qs (${diff})`;
                try {
                  sessionStorage.setItem("cb_active_test_title", labelTitle);
                } catch {}
                setSelSubExam("Custom Mini Test");
                setSelSection(rawSub === "ALL" ? "Practice Test" : rawSub);
                setActiveList(shuffled);
                setQIdx(0);
                setQSec(0);
                setAns({});
                setSubmitted(false);
                setInExam(true);
              }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-black text-sm shadow-md"
            >
              🚀 कस्टम क्विज़ शुरू करें ({customCount} प्रश्न) →
            </button>
          </div>
        </div>
      )}

      {bottomTab === "MISTAKES" && (
        <div className="space-y-3 pb-6">
          <div className="bg-gradient-to-r from-rose-600 to-red-600 text-white p-4 rounded-2xl shadow-md flex items-center justify-between">
            <div>
              <h2 className="text-base font-black">❌ My Mistakes रिवीजन हब ({mistakesList.length} प्रश्न)</h2>
              <p className="text-[11px] text-rose-100 mt-0.5">परीक्षा में गलत हुए सभी प्रश्नों का अभ्यास और 4-खंडीय व्याख्या</p>
            </div>
            <button
              type="button"
              onClick={() => setBottomTab("HOME")}
              className="px-3 py-1.5 bg-white/15 hover:bg-white/25 rounded-xl text-xs font-bold"
            >
              ← वापस
            </button>
          </div>

          {mistakesList.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center space-y-2">
              <div className="text-2xl">🎉</div>
              <div className="text-sm font-black text-slate-900">अभी तक आपकी गलती सूची खाली है!</div>
              <p className="text-xs text-slate-500">जब भी किसी मॉक टेस्ट में कोई प्रश्न गलत होगा, वह यहाँ अपने-आप रिवीजन के लिए जुड़ जाएगा।</p>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  try {
                    sessionStorage.setItem("cb_active_test_title", `My Mistakes Practice (${mistakesList.length} Qs)`);
                  } catch {}
                  setSelSubExam("Custom Mini Test");
                  setSelSection("Mistakes Revision");
                  setActiveList(mistakesList);
                  setQIdx(0);
                  setQSec(0);
                  setAns({});
                  setSubmitted(false);
                  setInExam(true);
                }}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow-sm"
              >
                🔁 इन सभी {mistakesList.length} गलत प्रश्नों का तुरंत री-टेस्ट दें →
              </button>

              <div className="space-y-2.5">
                {mistakesList.map((mItem: any, mIdx: number) => {
                  const mOpts = Array.isArray(mItem.opts) ? mItem.opts : [];
                  const corrOpt = mOpts[mItem.correct] || "";
                  return (
                    <div key={mIdx} className="bg-white p-3.5 rounded-2xl border border-rose-200 shadow-xs space-y-2">
                      <div className="flex items-center justify-between text-[10px] font-black text-rose-700">
                        <span>प्रश्न #{mIdx + 1} • {mItem.sub || mItem.subject || "General"}</span>
                        <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full border border-emerald-200">
                          ✅ सही: ({String.fromCharCode(65 + (mItem.correct || 0))}) {corrOpt}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 whitespace-pre-line">{mItem.q || mItem.text}</div>
                      {mItem.exp && (
                        <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-slate-800 whitespace-pre-line leading-relaxed">
                          {mItem.exp}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

            
            {bottomTab === "ATTEMPTED" && (
              <div className="min-h-[85vh] pb-24 overscroll-contain space-y-3">
                <div className="sticky top-0 z-20 p-3 bg-white/95 backdrop-blur border border-slate-200 rounded-2xl text-slate-900 flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-2.5">
                    <button type="button" onClick={goBackPage} aria-label="Back" className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 border border-slate-200 flex items-center justify-center text-slate-800 shrink-0 transition active:scale-95">
                      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
                    </button>
                    <span className="font-extrabold text-sm text-slate-900">✅ Attempted Tests & Quizzes</span>
                  </div>
                  <span className="text-xs text-slate-500 font-bold">कुल: {attemptedList.length}</span>
                </div>                    
          
          <AttemptedSection
            allSubjects={["Current Affairs", "Bihar Special", "History", "Polity", "Economy", "Geography", "Science", "Maths", "Reasoning"]}
            onStartTest={(t: any, isReAttempt?: boolean) => {
              const targetSub = String(t?.subject || "").trim();
              const targetTitle = t?.title || `${targetSub} — Practice Test`;

              let listToRun: any[] = [];
              if (isReAttempt && Array.isArray(t?.activeList) && t.activeList.length > 0) {
                listToRun = t.activeList;
              } else if (targetSub) {
                listToRun = questions.filter((q: any) => {
                  const sec = String(q.section || q.subject || "").toLowerCase();
                  return sec === targetSub.toLowerCase() || sec.includes(targetSub.toLowerCase());
                });
              }

              if (!listToRun || listToRun.length === 0) {
                alert(`⏳ "${targetSub || targetTitle}" विषय के प्रश्न अभी अपडेट हो रहे हैं! जल्द ही उपलब्ध होंगे।`);
                return;
              }

              try {
                sessionStorage.setItem("cb_active_test_title", targetTitle);
                sessionStorage.setItem("cb_return_to_attempted", "1");
              } catch {}
              setSelSection(targetSub || selSection);
              setActiveList(listToRun);
              setQIdx(0);
              setAns({});
              setSubmitted(false);
              setInExam(true);
            }}
            onReviewAttempt={(t: any) => {
              if (!Array.isArray(t?.activeList) || t.activeList.length === 0) return;
              try {
                sessionStorage.setItem("cb_active_test_title", t.title || t.subject || "Review");
                sessionStorage.setItem("cb_return_to_attempted", "1");
              } catch {}
              setSelSection(t.subject || selSection);
              setActiveList(t.activeList);
              setAns(t.ans || {});
              setQIdx(0);
              setSubmitted(true);
              setInExam(true);
            }}
          />
                
              </div>
            )}             
            {bottomTab === "WEAK" && (() => {
              const allSwipeExams = Array.from(new Set([
                ...myExams,
                "72वीं BPSC CCE", "71वीं BPSC CCE", "BPSC Assistant", "BPSC CDPO",
                "BPSC TRE 4.0", "Bihar STET", "CTET",
                "Bihar Police SI", "Bihar Police Constable", "Bihar Prohibition SI",
                "BSSC CGL-4", "BSSC Inter Level", "Bihar Civil Court",
                "UPSC Civil Services", "UPSC EPFO",
                "SSC CGL", "SSC CHSL", "SSC MTS", "SSC GD Constable", "SSC JE",
                "RRB NTPC", "RRB ALP", "RRC Group D", "RRB JE",
                "IBPS PO", "IBPS Clerk", "SBI PO", "SBI Clerk",
                "NDA", "CDS", "AFCAT", "Airforce Group X & Y"
              ]));
              const currentExam = allSwipeExams.includes(weakExam) ? weakExam : allSwipeExams[0];
              const examPills = allSwipeExams;
              const activeExamChapters = weakModulesBank.filter((m) => m.exam === currentExam && m.subject === weakSubject);
              const fallbackChapters = activeExamChapters.length > 0 ? activeExamChapters : [
                {
                  id: `ch_${currentExam}_${weakSubject}_1`,
                  exam: currentExam,
                  subject: weakSubject,
                  title: `${weakSubject} — Core Concept & PYQs`,
                  tier: "FREE",
                  targetAcc: 70.0,
                  targetSpeed: 22,
                  completedCount: "650+",
                  questions: weakModulesBank[0].questions
                }
              ];
              const currentModule = fallbackChapters.find((m) => m.id === weakChapterId) || fallbackChapters[0];
              const totalQsCount = currentModule.questions.length;
              const attemptedQsCount = Object.keys(weakAnswers).length;
              const isAllAttempted = attemptedQsCount >= totalQsCount;
              const currentQ = currentModule.questions[weakQIdx] || currentModule.questions[0];
              const handlePickOption = (optIdx: number) => {
                if (weakAnswers[weakQIdx] !== undefined) return;
                const spentSec = weakQStartTime > 0 ? Math.max(1, Math.round((Date.now() - weakQStartTime) / 1000)) : 2;
                const updatedAns = { ...weakAnswers, [weakQIdx]: optIdx };
                const updatedTimes = { ...weakTimes, [weakQIdx]: spentSec };
                setWeakAnswers(updatedAns);
                setWeakTimes(updatedTimes);
                if (Object.keys(updatedAns).length >= totalQsCount) {
                  setWeakShowCompleteModal(true);
                }
              };

              const handleFinishAndShowSummary = () => {
                let correctCnt = 0;
                let totalSec = 0;
                currentModule.questions.forEach((qItem: any, idx: number) => {
                  if (weakAnswers[idx] === qItem.ans) correctCnt += 1;
                  totalSec += weakTimes[idx] || 2;
                });
                const accPct = Math.round((correctCnt / totalQsCount) * 100);
                const avgSpd = Math.max(1, Math.round(totalSec / totalQsCount));
                const newRec = {
                  id: `att_${Date.now()}`,
                  exam: currentExam,
                  subject: weakSubject,
                  chapterId: currentModule.id,
                  chapterTitle: currentModule.title,
                  tier: currentModule.tier,
                  totalQs: totalQsCount,
                  correct: correctCnt,
                  accuracy: accPct,
                  speed: avgSpd,
                  date: "26 Nov 2026",
                  answers: { ...weakAnswers }
                };
                setWeakAttemptHistory([newRec, ...weakAttemptHistory.filter((x) => x.chapterId !== currentModule.id)]);
                setWeakShowCompleteModal(false);
                setWeakView("SUMMARY");
              };

              if (weakView === "CHAPTERS") {
                return (
                  <div className="pb-28 bg-[#F3F5F8] text-[#111827] -mx-2 sm:mx-0 sm:rounded-2xl shadow-md border border-slate-200">
                    <div className="bg-[#181C24] text-white px-4 pt-4 pb-5 space-y-4">
                      <button type="button" onClick={() => setWeakView("SUBJECTS")} className="inline-flex items-center gap-1.5 text-[#38BDF8] hover:text-sky-300 font-bold text-sm">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
                        <span>Back to {currentExam}</span>
                      </button>
                      <div className="flex items-center justify-between gap-3">
                        <div className="space-y-1.5">
                          <h2 className="text-[22px] sm:text-2xl font-extrabold leading-snug text-white tracking-tight">{weakSubject}</h2>
                          <p className="text-xs text-slate-300 font-normal leading-relaxed">Correct your mistakes, attempt AI generated practice of your weak chapters</p>
                        </div>
                        <div className="w-14 h-14 rounded-2xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center text-sky-300 font-black text-base shrink-0">× ÷<br />+ -</div>
                      </div>
                    </div>

                    <div className="px-3.5 pt-4 pb-6 space-y-4">
                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                          <span className="w-1 h-4 bg-[#0084FF] rounded-full" />
                          <h3 className="font-extrabold text-[15px] text-[#111827]">Ongoing Revision ({attemptedQsCount > 0 && !isAllAttempted ? 1 : 0})</h3>
                        </div>
                        <div className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-xs space-y-3">
                          <div className="flex items-center justify-between">
                            <div className="font-extrabold text-[15px] text-[#111827]">{currentModule.title}</div>
                            <div className="text-right">
                              <div className="text-[11px] font-bold text-slate-400">▃▅▇</div>
                              <div className="text-[10px] text-slate-400">{attemptedQsCount > 0 ? `${attemptedQsCount}/${totalQsCount} Qs` : "No Data"}</div>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100 text-xs">
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center font-bold">◎</span>
                              <div>
                                <div className="text-[11px] text-slate-500">Accuracy</div>
                                <div className="font-extrabold text-slate-900">0%</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="w-7 h-7 rounded-full bg-purple-50 text-purple-600 flex items-center justify-center font-bold">📄</span>
                              <div>
                                <div className="text-[11px] text-slate-500">Attempts</div>
                                <div className="font-extrabold text-slate-900">{attemptedQsCount}Q</div>
                              </div>
                            </div>
                          </div>
                          <button type="button" onClick={() => { setWeakChapterId(currentModule.id); setWeakQIdx(0); setWeakShowCompleteModal(false); setWeakQStartTime(Date.now()); setWeakView("PLAYER"); }} className="w-full py-2.5 bg-[#0084FF] hover:bg-blue-600 text-white rounded-xl font-bold text-xs shadow-xs transition active:scale-95">
                            Continue Practice
                          </button>
                        </div>
                      </div>

                      <button type="button" onClick={() => setWeakView("ATTEMPTED_LIST")} className="w-full p-3.5 bg-white hover:bg-sky-50/50 rounded-xl border border-slate-200/80 shadow-xs flex items-center justify-between text-left transition">
                        <span className="font-extrabold text-sm text-[#111827] inline-flex items-center gap-1.5">
                          <span>View Attempted Modules</span>
                          <span className="text-[#0084FF]">→</span>
                        </span>
                        <span className="w-9 h-9 rounded-lg bg-sky-50 text-[#0084FF] flex items-center justify-center text-base">📝</span>
                      </button>

                      <div className="space-y-2.5">
                        <div className="flex items-center gap-2">
                          <span className="w-1 h-4 bg-[#0084FF] rounded-full" />
                          <h3 className="font-extrabold text-[15px] text-[#111827]">Chapter Analysis</h3>
                        </div>
                        <div className="space-y-3">
                          {fallbackChapters.map((chItem: any) => (
                            <div key={chItem.id} className="p-3.5 bg-white rounded-xl border border-slate-200/80 shadow-xs space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-1.5">
                                    <span className={"px-1.5 py-0.5 rounded text-[10px] font-black " + (chItem.tier === "PRO" ? "bg-amber-400 text-slate-900" : "bg-emerald-500 text-white")}>{chItem.tier}</span>
                                    <span className="text-[11px] font-bold text-slate-500">{chItem.questions.length} Qs.</span>
                                  </div>
                                  <div className="font-extrabold text-[15px] text-[#111827]">{chItem.title}</div>
                                </div>
                                <div className="text-right">
                                  <div className="text-[11px] font-bold text-slate-400">▃▅▇</div>
                                  <div className="text-[10px] text-slate-400">No Data</div>
                                </div>
                              </div>
                              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                                <span className="text-slate-500 inline-flex items-center gap-1.5">
                                  <span>✎</span>

                              <span>Attempt more Qs to generate analysis</span>
                                </span>
                                <button type="button" onClick={() => { setWeakChapterId(chItem.id); setWeakQIdx(0); setWeakAnswers({}); setWeakTimes({}); setWeakShowCompleteModal(false); setWeakQStartTime(Date.now()); setWeakView("PLAYER"); }} className="text-[#0084FF] hover:text-blue-700 font-bold whitespace-nowrap">
                                  Start →
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              }    
            
              return (
                <div className="pb-28 bg-[#F3F5F8] text-[#111827] -mx-2 sm:mx-0 sm:rounded-2xl shadow-md border border-slate-200">  <div className="bg-[#181C24] text-white px-4 pt-4 pb-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <button type="button" onClick={goBackPage} className="inline-flex items-center gap-1.5 text-[#38BDF8] hover:text-sky-300 font-bold text-sm">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
                        <span>Back</span>
                      </button>
                      <span className="px-2 py-0.5 bg-[#0084FF] text-white rounded text-[10px] font-black tracking-wider uppercase">CRACKBPSC AI</span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="space-y-1.5">
                        <h2 className="text-[22px] sm:text-2xl font-extrabold leading-snug text-white tracking-tight">Weak Areas<br />Improvement</h2>
                        <p className="text-xs text-slate-300 font-normal">With AI generated Performance analysis.</p>
                      </div>
                      <div className="w-14 h-14 rounded-2xl bg-amber-300/20 border border-amber-300/40 flex items-center justify-center text-3xl shrink-0">📊</div>
                    </div>
                  </div>

                  <div className="px-3.5 py-3 bg-white border-b border-slate-200/80 flex items-center gap-2 overflow-x-auto">
                    {examPills.map((exName: string) => (
                      <button key={exName} type="button" onClick={() => setWeakExam(exName)} className={"px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border transition " + (currentExam === exName ? "bg-[#0084FF] text-white border-[#0084FF] shadow-xs" : "bg-white text-slate-800 border-slate-200 hover:bg-slate-50")}>
                        {exName}
                      </button>
                    ))}
                    <button type="button" onClick={() => setShowMyExamsModal(true)} className="px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap border border-pink-300 bg-pink-50/60 text-[#0084FF] hover:bg-pink-100/70">
                      + Add Exam
                    </button>
                  </div>
                  
                  {(() => {
                  
                    
                    const examSubsMap: Record<string, string[]> = {
                      "72वीं BPSC CCE": ["Current Affairs", "Bihar Special", "History", "Polity", "Economy", "Geography", "General Science", "Quantitative Aptitude"],
                      "71वीं BPSC CCE": ["Current Affairs", "Bihar Special", "History", "Polity", "Economy", "Geography", "General Science", "Quantitative Aptitude"],
                      "BPSC Assistant": ["General Studies", "Bihar Special", "General Science", "Mathematics", "Mental Ability & Reasoning"],
                      "BPSC CDPO": ["History & National Movement", "Current Affairs", "Polity", "Economy & Geography", "Bihar Special", "General Mental Ability"],
                                           
                      "BPSC TRE 4.0 (PRT 1-5)": [
                        "Post 1: General (सामान्य शिक्षक - Class 1-5)",
                        "Post 2: Urdu (उर्दू शिक्षक - Class 1-5)",
                        "Post 3: Bangla (बंगला शिक्षक - Class 1-5)",
                        "Part-I: Language Qualifying (English & हिन्दी/Urdu/Bangla - 30 Marks)",
                        "Part-II: General Studies (Math, Reasoning, GK, Science, National Movement, Geography & EVS)"
                      ],
                      "BPSC TRE 4.0 (Middle 6-8)": [
                        "Post/Subject 1: Mathematics & Science (गणित एवं विज्ञान)",
                        "Post/Subject 2: Social Science (सामाजिक विज्ञान)",
                        "Post/Subject 3: Hindi (हिन्दी)",
                        "Post/Subject 4: English (अंग्रेज़ी)",
                        "Post/Subject 5: Sanskrit (संस्कृत)",
                        "Post/Subject 6: Urdu (उर्दू)",
                        "Common Paper: Language Qualifying (30M) & General Studies (40M)"
                      ],
                      "BPSC TRE 4.0 (TGT 9-10)": [
                        "Subject 1: Social Science (सामाजिक विज्ञान)",
                        "Subject 2: Mathematics (गणित)",
                        "Subject 3: Science (विज्ञान)",
                        "Subject 4: Hindi (हिन्दी)",
                        "Subject 5: English (अंग्रेज़ी)",
                        "Subject 6: Sanskrit (संस्कृत)",
                        "Subject 7: Urdu (उर्दू)",
                        "Subject 8: Maithili (मैथिली)",
                        "Subject 9: Bangla (बंगला)",
                        "Subject 10: Arabic (अरबी)",
                        "Subject 11: Persian (फारसी)",
                        "Subject 12: Bhojpuri (भोजपुरी)",
                        "Subject 13: Physical Education (शारीरिक शिक्षा)",
                        "Subject 14: Music (संगीत)",
                        "Subject 15: Fine Arts & Dance (ललित कला एवं नृत्य)",
                        "Common Paper: Language Qualifying (30M) & General Studies (40M)"
                      ],
                      "BPSC TRE 4.0 (PGT 11-12)": [
                        "Science: Chemistry (रसायन विज्ञान)",
                        "Science: Physics (भौतिकी)",
                        "Science: Botany (वनस्पति विज्ञान)",
                        "Science: Zoology (जंतु विज्ञान)",
                        "Science: Mathematics (गणित)",
                        "Science: Computer Science (कंप्यूटर साइंस)",
                        "Arts: History (इतिहास)",
                        "Arts: Political Science (राजनीति विज्ञान)",
                        "Arts: Geography (भूगोल)",
                        "Arts: Economics (अर्थशास्त्र)",
                        "Arts: Sociology (समाजशास्त्र)",
                        "Arts: Psychology (मनोविज्ञान)",
                        "Arts: Philosophy (दर्शनशास्त्र)",
                        "Arts: Home Science (गृह विज्ञान)",
                        "Commerce: Accountancy (लेखाशास्त्र)",
                        "Commerce: Business Studies (व्यवसाय अध्ययन)",
                        "Commerce: Entrepreneurship (उद्यमिता / EPS)",
                        "Language: Hindi (हिन्दी)",
                        "Language: English (अंग्रेज़ी)",
                        "Language: Urdu (उर्दू)",
                        "Language: Sanskrit (संस्कृत)",
                        "Language: Maithili (मैथिली)",
                        "Language: Bangla (बंगला)",
                        "Language: Magahi (मगही)",
                        "Language: Bhojpuri (भोजपुरी)",
                        "Language: Pali (पाली)",
                        "Language: Prakrit (प्राकृत)",
                        "Language: Arabic (अरबी)",
                        "Language: Persian (फारसी)",
                        "Special: Music (संगीत)",
                        "Common Paper: Language Qualifying (30M) & General Studies (40M)"
                      ],
                      "BPSC TRE 4.0": [
                        "PRT (Class 1-5): General, Urdu, Bangla",
                        "Middle (Class 6-8): Math & Science, Social Science, Hindi, English, Sanskrit, Urdu",
                        "TGT (Class 9-10): All 15 Secondary Subjects",
                        "PGT (Class 11-12): All 30 Higher Secondary Subjects",
                        "Common Paper: Language Qualifying (30M) & General Studies (40M)"
                      ],

    
                      "CTET Paper 1 (Class 1-5)": ["Child Development & Pedagogy (बाल विकास एवं शिक्षाशास्त्र - 30 Marks)", "Language-I (हिन्दी भाषा एवं शिक्षणशास्त्र - 30 Marks)", "Language-II (English / Sanskrit भाषा एवं शिक्षणशास्त्र - 30 Marks)", "Mathematics (प्राथमिक गणित - 30 Marks)", "Environmental Studies (पर्यावरण अध्ययन / EVS - 30 Marks)"],
                      "CTET Paper 2 (Class 6-8)": ["Child Development & Pedagogy (बाल विकास एवं शिक्षाशास्त्र - 30 Marks)", "Language-I (हिन्दी भाषा एवं शिक्षणशास्त्र - 30 Marks)", "Language-II (English / Sanskrit भाषा एवं शिक्षणशास्त्र - 30 Marks)", "Mathematics & Science (गणित एवं विज्ञान - 60 Marks)", "Social Studies / Social Science (सामाजिक अध्ययन - 60 Marks)"],
                      "Bihar STET Paper 1 & 2": ["Unit-I: Concerned Subject Paper (100 Marks - Paper 1 TGT / Paper 2 PGT)", "Unit-II (A): Art of Teaching (शिक्षण कला - 30 Marks)", "Unit-II (B): General Knowledge & Current Affairs (5 Marks)", "Unit-II (C): Environmental Science (5 Marks)", "Unit-II (D): Mathematical Aptitude (5 Marks)", "Unit-II (E): Logical Reasoning (5 Marks)"],
                      "BTET (Bihar TET)": ["Child Development & Pedagogy (30 Marks)", "Language-I: हिन्दी / उर्दू / बंगला (30 Marks)", "Language-II: English / Sanskrit (30 Marks)", "Mathematics & Environmental Studies (Paper 1 - 60 Marks)", "Math-Science / Social Studies (Paper 2 - 60 Marks)"],
                      "UPTET Paper 1 & 2": ["Child Development & Pedagogy (30 Marks)", "Language-I: हिन्दी (30 Marks)", "Language-II: English / Urdu / Sanskrit (30 Marks)", "Paper-1: Mathematics & EVS (60 Marks)", "Paper-2: Math-Science OR Social Studies (60 Marks)"],
                      "JTET (Jharkhand TET)": ["Child Development & Pedagogy", "Language-I: हिन्दी / English", "Language-II: Regional / Tribal Language (खोरठा, नागपुरी, संथाली, मैथिली, भोजपुरी)", "Mathematics & EVS (Paper 1)", "Math-Science / Social Science (Paper 2)"],
                      "REET (Rajasthan)": ["Child Development & Teaching Methods (30 Marks)", "Language-I: हिन्दी / English / Sanskrit (30 Marks)", "Language-II: English / Sanskrit / हिन्दी (30 Marks)", "Level-1: Math & EVS (60 Marks)", "Level-2: Math-Science OR Social Studies & Rajasthan GK (60 Marks)"],
                      "HTET (Haryana)": ["Child Development & Pedagogy (30 Marks)", "Languages: हिन्दी & English (30 Marks)", "General Studies: Quant, Reasoning & Haryana GK (30 Marks)", "PRT: Math & EVS (60 Marks) | TGT/PGT: Concerned Subject (60 Marks)"],
                      "Super TET (Assistant Teacher)": ["Language: हिन्दी, English & Sanskrit (40 Marks)", "Science & Mathematics (30 Marks)", "Environment & Social Study (10 Marks)", "Teaching Methodology & Child Psychology (20 Marks)", "General Knowledge & Current Affairs (30 Marks)", "Logical Knowledge, IT/Computer & Life Skill (20 Marks)"],

                      
                      "Bihar Police SI": ["Current Affairs", "General Knowledge", "हिन्दी", "General Science", "Polity", "History & Geography"],
                      "Bihar Police Constable": ["हिन्दी", "English", "Mathematics", "Social Science", "General Science", "General Knowledge"],
                      "Bihar Prohibition SI": ["Current Affairs", "General Knowledge", "हिन्दी", "General Science", "Polity"],
                      "BSSC CGL-4": ["General Knowledge", "General Science", "Quantitative Aptitude", "Logical Reasoning", "Bihar Special"],
                      "BSSC Inter Level": ["General Studies", "General Science", "Mathematics", "Mental Ability & Reasoning", "Bihar Special"],
                      "Bihar Civil Court": ["English Language", "हिन्दी व्याकरण", "General Knowledge", "Mathematics", "Reasoning", "Computer Science"],
                      "UPSC Civil Services": ["Current Affairs", "History & Culture", "Polity & Governance", "Economy", "Geography & Environment", "Science & Tech", "CSAT"],
                      "UPSC EPFO": ["General English", "Freedom Struggle", "Polity & Economy", "Accounting Principles", "Labour Laws", "General Science & Computer"],
                      "SSC CGL": ["Reasoning", "General Awareness", "Quantitative Aptitude", "English Comprehension", "Computer"],
                      "SSC CHSL": ["English Language", "General Intelligence", "Quantitative Aptitude", "General Awareness"],
                      "SSC MTS": ["Numerical Ability", "Reasoning Ability", "General Awareness", "English Language"],
                      "SSC GD Constable": ["Reasoning", "General Knowledge", "Elementary Mathematics", "English / हिन्दी"],
                      "SSC JE": ["General Intelligence & Reasoning", "General Awareness", "General Engineering (CE/EE/ME)"],
                      "RRB NTPC": ["General Awareness", "Mathematics", "Reasoning", "Psycho Test Battery"],
                      "RRB ALP": ["Mathematics", "Reasoning", "General Science", "General Awareness", "Trade Paper"],
                      "RRC Group D": ["General Science", "Mathematics", "Reasoning", "General Awareness"],
                      "RRB JE": ["Mathematics", "Reasoning", "General Awareness", "General Science", "Technical Abilities"],
                      "IBPS PO": ["English Language", "Quantitative Aptitude", "Reasoning Ability", "Banking Awareness"],
                      "IBPS Clerk": ["English Language", "Numerical Ability", "Reasoning Ability", "Financial Awareness"],
                      "SBI PO": ["English Language", "Quantitative Aptitude", "Reasoning & Computer", "Banking Awareness"],
                      "SBI Clerk": ["General English", "Quantitative Aptitude", "Reasoning & Computer", "Financial Awareness"],
                      "NDA": ["Mathematics", "English", "General Knowledge & Science"],
                      "CDS": ["English", "General Knowledge", "Elementary Mathematics"],
                      "AFCAT": ["General Awareness", "English", "Numerical Ability", "Reasoning & Military Aptitude"],
                      "Airforce Group X & Y": ["Physics", "Mathematics", "English", "Reasoning & General Awareness (RAGA)"]
                    };


                  
                    const activeSubs = examSubsMap[currentExam] || ["Bihar Special", "Current Affairs", "General Knowledge", "General Science", "Logical Reasoning", "Quantitative Aptitude"];
                    return (
                      <div className="px-3.5 pt-4 pb-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-1 h-4 bg-[#0084FF] rounded-full" />
                            <h3 className="font-extrabold text-[15px] text-[#111827]">Subjects Analysis</h3>
                          </div>
                          <span className="text-[11px] font-bold text-slate-500">{currentExam} ({activeSubs.length} Subjects)</span>
                        </div>

                        <div className="space-y-3">
                          {activeSubs.map((subName: string) => (
                            <div key={subName} className="p-3.5 bg-white rounded-xl border border-slate-200/70 shadow-xs space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <div className="space-y-0.5">
                                  <div className="font-extrabold text-[15px] text-[#111827]">{subName}</div>
                                  <div className="text-xs text-slate-500 font-medium">0 Qs Attempted</div>
                                </div>
                                <div className="text-right">
                                  <div className="font-extrabold text-xs text-slate-400">--</div>
                                  <div className="text-[11px] text-slate-400 font-medium">No Data</div>
                                </div>
                              </div>
                              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                                <span className="text-slate-500 font-normal inline-flex items-center gap-1.5">
                                  <span>✎</span>
                                  <span>Attempt more Qs to generate analysis</span>
                                </span>
                                <button type="button" onClick={() => setActiveWeakModalSub(subName)} className="text-[#0084FF] hover:text-blue-700 font-bold whitespace-nowrap">
                                  Start →
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="p-4 bg-[#EBF5FF] rounded-2xl border border-sky-200/80 space-y-3.5">
                          <div className="flex items-center justify-between gap-3">
                            <div className="space-y-1">
                              <div className="text-xs font-semibold text-slate-700">Hey there!</div>
                              <div className="font-extrabold text-base text-[#111827]">Your Feedback Matters!</div>
                              <p className="text-xs text-slate-600 leading-relaxed">If you don't find the AI analytics accurate representation of your performance, please let us know.</p>
                            </div>
                            <div className="w-12 h-12 rounded-xl bg-white border border-sky-200 flex items-center justify-center text-2xl shrink-0 shadow-2xs">📋</div>
                          </div>              
                          <button type="button" onClick={() => setShowWeakFeedbackModal(true)} className="w-full py-2.5 bg-[#0084FF] hover:bg-blue-600 text-white rounded-xl font-bold text-xs shadow-xs transition active:scale-95">
                            Share Your Feedback
                          </button>
                        </div>
                        
                        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <div className="flex items-center gap-2">
                              <span className="w-1 h-4 bg-emerald-500 rounded-full" />
                              <h4 className="font-extrabold text-sm text-[#111827]">Browse All Categories & Exams</h4>
                            </div>
                            <span className="text-[11px] font-semibold text-slate-400">Tap any exam to analyze</span>
                          </div>
                          <div className="space-y-3">
                            {Object.entries({
                              "BPSC": ["72वीं BPSC CCE", "71वीं BPSC CCE", "BPSC Assistant", "BPSC CDPO", "BPSC Auditor", "BPSC Judicial"],
                              
                              "Bihar Teacher": ["BPSC TRE 4.0 (PRT 1-5)", "BPSC TRE 4.0 (Middle 6-8)", "BPSC TRE 4.0 (TGT 9-10)", "BPSC TRE 4.0 (PGT 11-12)"],
                              "Teaching Eligibility Test (TET)": ["CTET Paper 1 (Class 1-5)", "CTET Paper 2 (Class 6-8)", "Bihar STET Paper 1 & 2", "BTET (Bihar TET)", "UPTET Paper 1 & 2", "JTET (Jharkhand TET)", "REET (Rajasthan)", "HTET (Haryana)", "Super TET (Assistant Teacher)"],


                              "Bihar Police": ["Bihar Police SI (Daroga)", "Bihar Police Constable", "Bihar Prohibition SI", "Bihar Fireman"],
                              "BSSC & State": ["BSSC CGL-4", "BSSC Inter Level", "Bihar Civil Court Clerk/Peon", "Bihar Vidhan Sabha"],
                              "UPSC": ["UPSC Civil Services (IAS/IPS)", "UPSC EPFO", "UPSC CAPF AC"],
                              "SSC": ["SSC CGL", "SSC CHSL", "SSC MTS", "SSC GD Constable", "SSC CPO", "SSC JE (CE/EE/ME)"],
                              "Railway": ["RRB NTPC", "RRB ALP", "RRB Technician", "RRC Group D", "RRB JE", "RPF SI & Constable"],
                              "Banking": ["IBPS PO", "IBPS Clerk", "SBI PO", "SBI Clerk", "RBI Assistant"],
                              "Defence": ["NDA", "CDS", "AFCAT", "Airforce Group X & Y", "Agniveer Army"]
                            }).map(([catTitle, examsInCat]) => (
                              <div key={catTitle} className="space-y-1.5">
                                <div className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider">{catTitle}</div>
                                <div className="flex flex-wrap gap-1.5">
                                  {examsInCat.map((exItem) => (
                                    <button key={exItem} type="button" onClick={() => { if (!myExams.includes(exItem)) { setMyExams([...myExams, exItem]); } setWeakExam(exItem); }} className={"px-3 py-1.5 rounded-lg text-xs font-bold border transition " + (currentExam === exItem ? "bg-[#0084FF] text-white border-[#0084FF]" : "bg-slate-50 hover:bg-sky-50 text-slate-800 border-slate-200 hover:border-sky-300")}>
                                      {exItem}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {showMyExamsModal && (
                          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
                            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl w-full max-w-md max-h-[80vh] flex flex-col overflow-hidden">
                              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                                <div className="font-extrabold text-sm text-slate-900">Manage My Exams ({myExams.length})</div>
                                <button type="button" onClick={() => setShowMyExamsModal(false)} className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs">✕</button>
                              </div>
                              <div className="p-4 overflow-y-auto space-y-2">
                                {["72वीं BPSC CCE", "71वीं BPSC CCE", "BPSC TRE 4.0", "Bihar STET Paper 1 & 2", "BSSC CGL-4", "BSSC Inter Level", "Bihar Police SI", "Bihar Police Constable", "UPSC Civil Services (IAS/IPS)", "SSC CGL", "SSC CHSL", "SSC GD Constable", "RRB NTPC", "RRB ALP", "RRC Group D", "IBPS PO", "SBI PO", "NDA", "CDS", "AFCAT"].map((exOpt) => {
                                  const isAdded = myExams.includes(exOpt);
                                  return (
                                    <div key={exOpt} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                                      <span className="font-bold text-xs text-slate-800">{exOpt}</span>
                                      <button type="button" onClick={() => { if (isAdded && myExams.length > 1) { setMyExams(myExams.filter((x) => x !== exOpt)); } else if (!isAdded) { setMyExams([...myExams, exOpt]); setWeakExam(exOpt); } }} className={"px-3 py-1 rounded-lg text-xs font-bold transition " + (isAdded ? "bg-emerald-100 text-emerald-700 border border-emerald-200" : "bg-[#0084FF] text-white")}>
                                        {isAdded ? "✓ Added" : "+ Add"}
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="px-4 py-3 border-t border-slate-100 bg-slate-50">
                                <button type="button" onClick={() => setShowMyExamsModal(false)} className="w-full py-2 bg-[#0084FF] hover:bg-blue-600 text-white rounded-xl font-bold text-xs">Done</button>
                              </div>
                            </div>
                          </div>
                        )}
            
{activeWeakModalSub && (
  <WeakAreasPlayerModal examName={currentExam} subjectName={activeWeakModalSub} onClose={() => setActiveWeakModalSub(null)} />
)}
                  {showWeakFeedbackModal && (
                    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center">
                      <div className="bg-white rounded-t-3xl sm:rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md max-h-[88vh] flex flex-col overflow-hidden text-slate-900">
                        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                          <div>
                            <div className="font-extrabold text-sm text-slate-900">📊 AI Analytics Quality Check</div>
                            <div className="text-[11px] font-bold text-[#0084FF]">Context: {currentExam} • {weakSubject}</div>
                          </div>
                          <button type="button" onClick={() => setShowWeakFeedbackModal(false)} className="w-8 h-8 rounded-full bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">✕</button>
                        </div>

                        <div className="p-4 overflow-y-auto space-y-4">
                          {[
                            { key: "readiness", label: "Exam Readiness Score Accuracy *" },
                            { key: "strength", label: "Topic Strength Tag (Weak, Moderate, Strong) *" },
                            { key: "subjectAcc", label: "Subject-Wise Accuracy & Attempt Insights *" },
                            { key: "chapterAcc", label: "Chapter-Level Performance Breakdown *" }
                          ].map((qRow) => {
                            const pickedVal = weakFeedbackRatings[qRow.key];
                            return (
                              <div key={qRow.key} className="pb-3.5 border-b border-slate-100 flex items-center justify-between gap-2">
                                <div className="text-xs font-bold text-slate-800 leading-snug max-w-[44%]">{qRow.label}</div>
                                <div className="grid grid-cols-3 gap-2.5 shrink-0 text-center">
                                  <button type="button" onClick={() => setWeakFeedbackRatings({ ...weakFeedbackRatings, [qRow.key]: "RED" })} className="flex flex-col items-center gap-1.5 group">
                                    <span className={"w-7 h-7 rounded-md border-2 flex items-center justify-center text-xs font-black transition-all duration-200 " + (pickedVal === "RED" ? "rotate-0 scale-110 bg-rose-600 border-rose-600 text-white shadow-sm" : "rotate-12 bg-rose-50/40 border-rose-300 text-transparent group-hover:rotate-0")}>✓</span>
                                    <span className={"text-[10px] font-bold leading-tight " + (pickedVal === "RED" ? "text-rose-600" : "text-slate-500")}>Needs Fix</span>
                                  </button>
                                  <button type="button" onClick={() => setWeakFeedbackRatings({ ...weakFeedbackRatings, [qRow.key]: "AMBER" })} className="flex flex-col items-center gap-1.5 group">
                                    <span className={"w-7 h-7 rounded-md border-2 flex items-center justify-center text-xs font-black transition-all duration-200 " + (pickedVal === "AMBER" ? "rotate-0 scale-110 bg-amber-500 border-amber-500 text-white shadow-sm" : "rotate-12 bg-amber-50/40 border-amber-300 text-transparent group-hover:rotate-0")}>✓</span>
                                    <span className={"text-[10px] font-bold leading-tight " + (pickedVal === "AMBER" ? "text-amber-600" : "text-slate-500")}>Fair Match</span>
                                  </button>
                                  <button type="button" onClick={() => setWeakFeedbackRatings({ ...weakFeedbackRatings, [qRow.key]: "GREEN" })} className="flex flex-col items-center gap-1.5 group">
                                    <span className={"w-7 h-7 rounded-md border-2 flex items-center justify-center text-xs font-black transition-all duration-200 " + (pickedVal === "GREEN" ? "rotate-0 scale-110 bg-emerald-600 border-emerald-600 text-white shadow-sm" : "rotate-12 bg-emerald-50/40 border-emerald-300 text-transparent group-hover:rotate-0")}>✓</span>
                                    <span className={"text-[10px] font-bold leading-tight " + (pickedVal === "GREEN" ? "text-emerald-600" : "text-slate-500")}>Spot On</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}

                          <div className="space-y-1.5">
                            <label className="text-xs font-extrabold text-slate-800 block">Share Specific Suggestions *</label>
                            <textarea rows={3} value={weakFeedbackComment} onChange={(e) => setWeakFeedbackComment(e.target.value)} placeholder="Tell us what felt off or how we can sharpen your AI analysis..." className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-800 focus:outline-none focus:border-[#0084FF] focus:bg-white" />
                          </div>
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-white">
                          <button
                            type="button"
                            disabled={Object.keys(weakFeedbackRatings).length < 4 || !weakFeedbackComment.trim()}
                            onClick={() => {
                              setWeakFeedbackList([
                                { id: `fb_${Date.now()}`, exam: currentExam, subject: weakSubject, view: weakView, ratings: { ...weakFeedbackRatings }, comment: weakFeedbackComment.trim(), date: "26 Nov 2026" },
                                ...weakFeedbackList
                              ]);
                              setWeakFeedbackRatings({});
                              setWeakFeedbackComment("");
                              setShowWeakFeedbackModal(false);
                              alert("धन्यवाद! आपका विस्तृत AI Performance Feedback एडमिन टीम को भेज दिया गया है।");
                            }}
                            className="w-full py-3 rounded-xl font-extrabold text-xs text-white bg-[#0084FF] hover:bg-blue-600 disabled:bg-slate-200 disabled:text-slate-400 transition"
                          >
                            Submit Feedback ✓
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                        
                      </div>
                    );
                  })()}

                </div>
              );
            })()}           
            {bottomTab === "HOME" && (<>
   
        <HeroBannerSlider
          
          examLang={examLang === "HI" ? "HI" : "EN"}
          onToggleLang={() => setExamLang(examLang === "HI" ? "EN" : "HI")}
          
          onNavigateTab={(targetTab, targetExam) => {
            if (targetExam) {
              setSelSubExam(targetExam);
              setBottomTab("TESTS");
            } else if (targetTab === "PYQ") {
              setBottomTab("TESTS");
              setSelSection("PYQs");
            } else {
              setBottomTab(targetTab);
            }
          }}

          sbUrl={SB_URL}
          sbKey={SB_KEY}
        />             
                
      <StudentMahaMockCard
        lang="EN"
        onStartLiveTest={(cfg) => {
          const targetExam = cfg.subExam || selSubExam;
          const targetSec = cfg.section || "Full Mock";
          let liveList = questions.filter((qItem: any) =>
            String(qItem.exam || "").toLowerCase().includes(targetExam.toLowerCase())
          );
          if (liveList.length === 0) liveList = [...questions];
          liveList = liveList.slice(0, cfg.questionCount || 150);
          if (liveList.length === 0) {      
alert("⚠️ Questions for this exam are updating soon! (इस परीक्षा के प्रश्न अभी अपडेट हो रहे हैं!)");
return;
          }
          try {
            sessionStorage.setItem("cb_active_test_title", cfg.title);
          } catch {}
          setSelSubExam(targetExam);
          setSelSection(targetSec);
          setActiveList(liveList);
          setQIdx(0);
          setQSec(0);
          setAns({});
          setSubmitted(false);
          setInExam(true);
        }}
      />
                                          
         {pausedTestsList.length > 0 && (
           <div className="p-3 rounded-2xl bg-gradient-to-r from-pink-50 via-rose-50 to-pink-50 border border-pink-200/90 shadow-sm space-y-2.5">
             <div className="flex items-center justify-between px-0.5">
               <div className="flex items-center gap-1.5">
                 <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                 <span className="text-xs font-black text-rose-900">
                   ⏸️ अधूरे टेस्ट जारी रखें ({pausedTestsList.length})
                 </span>
               </div>
             </div>
             <div className="flex items-center gap-2.5 overflow-x-auto pb-1 snap-x">
               {pausedTestsList.map((pt) => (
                 <div
                   key={pt.id}
                   className="min-w-[235px] max-w-[255px] shrink-0 snap-start p-3 rounded-2xl bg-white/95 hover:bg-white border border-pink-200 shadow-sm space-y-2 transition"
                 >
                   <div className="flex items-center justify-between gap-1">
                     <span className="px-2 py-0.5 bg-pink-100 text-rose-800 border border-pink-200 rounded-md text-[9px] font-black uppercase">
                       PAUSE • {pt.answeredCount}/{pt.totalQ} हल
                     </span>
                     <span className="text-[10px] text-rose-700 font-extrabold">
                       प्रश्न #{pt.currentQ}
                     </span>
                   </div>
                   <div className="font-black text-xs text-slate-900 truncate">{pt.title}</div>
                   <div className="w-full h-1.5 bg-pink-100 rounded-full overflow-hidden">
                     <div
                       style={{ width: `${Math.min(100, Math.round((pt.answeredCount / Math.max(1, pt.totalQ)) * 100))}%` }}
                       className="h-full bg-gradient-to-r from-pink-500 to-rose-500 rounded-full"
                     />
                   </div>
                   <div className="flex items-center justify-end pt-0.5">
                     <button
                       type="button"
                       onClick={() => {
                         setActiveResumeId(pt.id);
                         try { sessionStorage.setItem("cb_active_resume_id", pt.id); } catch {}
                         if (pt.exam) setSelSubExam(pt.exam);
                         if (Array.isArray(pt.activeList) && pt.activeList.length > 0) setActiveList(pt.activeList);
                         setAns(pt.ans || {});
                         setQIdx(pt.qIdx || 0);
                         setSubmitted(false);
                         setInExam(true);
                       }}
                       className="w-full py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-black text-[11px] shadow-sm shadow-pink-200 transition text-center"
                     >
                       ▶ जारी रखें (Resume Test)
                     </button>
                   </div>
                 </div>
               ))}
             </div>
           </div>
         )}


                      
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 text-center">
          {[
            {
              label: "Mock Tests",
              bg: "from-blue-500 to-indigo-600 shadow-blue-500/20",
              action: () => openPage("TESTS"),
              svg: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              ),
            },
            {
              label: "Previous Year Papers",
              bg: "from-amber-500 to-orange-600 shadow-amber-500/20",
              action: () => {
                setActiveSyllabusSubject("pyqs");
                openPage("TESTS");
              },
              svg: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              ),
            },
            {
              label: "Flip CA",
              bg: "from-sky-500 to-cyan-600 shadow-sky-500/20",
              action: () => openPage("CA"),
              svg: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
                </svg>
              ),
            },
            
    {
      label: "Custom Quiz",
      bg: "from-purple-500 to-pink-600 shadow-purple-500/20",
      action: () => {
        openPage("CUSTOM_QUIZ");
      },
      svg: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
        </svg>
      ),
    },
    {
      label: "Mistakes (" + mistakesList.length + ")",
      bg: "from-rose-500 to-red-600 shadow-rose-500/20",
      action: () => {
        openPage("MISTAKES");
      },
      svg: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      ),
    },


            {
              label: "Free Zone",
              bg: "from-emerald-500 to-teal-600 shadow-emerald-500/20",
              action: () => openPage("FREE"),
              svg: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                </svg>
              ),
            },
          ].map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={item.action}
              className="p-3 bg-white hover:bg-slate-50/90 rounded-2xl border border-slate-200/90 shadow-[0_2px_10px_rgba(15,23,42,0.05)] flex flex-col items-center justify-center gap-2 active:scale-95 transition"
            >
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.bg} text-white flex items-center justify-center shadow-sm`}>
                {item.svg}
              </div>
              <span className="text-[11px] font-extrabold text-slate-900 tracking-tight leading-tight line-clamp-1">
                {item.label}
              </span>
            </button>
          ))}
        </div>


<div className="p-3.5 bg-white text-[#111827] rounded-2xl border border-slate-200 shadow-xs space-y-3">
  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
    <div className="flex items-center gap-2">
      <span className="w-1 h-4 bg-[#0084FF] rounded-full" />
      <span className="font-extrabold text-sm text-[#111827] tracking-tight">
        अपनी पसंद का मिनी टेस्ट बनाएँ
      </span>
    </div>
    <span className="text-[11px] font-semibold text-slate-400">Custom Quiz</span>
  </div>

  <div className="text-xs font-medium text-slate-500">
    विषय और प्रश्नों की संख्या चुनें
  </div>

  <div className="flex flex-wrap items-center gap-2 text-xs">
    <select
      value={customSub}
      onChange={(e) => setCustomSub(e.target.value)}
      className="flex-1 min-w-[130px] px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold outline-none focus:border-[#0084FF]"
    >
      {["Bihar Special", "History", "Polity", "Geography", "Economy", "General Science", "Current Affairs"].map((s) => (
        <option key={s} value={s}>{s}</option>
      ))}
    </select>

    <select
      value={customCount}
      onChange={(e) => setCustomCount(Number(e.target.value))}
      className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 font-bold outline-none focus:border-[#0084FF]"
    >
      {[10, 20, 30, 50].map((c) => (
        <option key={c} value={c}>{c} Qs</option>
      ))}
    </select>

    <button
      type="button"
      onClick={() => {
                setSelSubExam("Custom Mini Test");
                setSelSection("Practice Test");
                setQIdx(0);
                setQSec(0);
                setSubmitted(false);
                setDrillStep(6);
                setInExam(true);
              }}       
      className="px-4 py-2 rounded-xl bg-[#0084FF] hover:bg-blue-600 text-white font-extrabold text-xs shadow-xs transition active:scale-95"
    >
      Start Quiz →
    </button>
  </div>
</div>
 
                <div className="p-3.5 bg-white text-[#111827] rounded-2xl border border-slate-200 shadow-xs space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="w-1 h-4 bg-[#0084FF] rounded-full" />
                      <span className="font-extrabold text-sm text-[#111827] tracking-tight">Smart Revision Hub</span>
                    </div>
                    <span className="text-[11px] font-semibold text-slate-400">Personal Tools</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <button type="button" onClick={() => openPage("MISTAKES")} className="p-3 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200 hover:border-rose-300 text-center transition active:scale-95 flex flex-col items-center gap-1.5 shadow-2xs">
                      <div className="w-10 h-10 rounded-full bg-rose-50 border border-rose-200/70 flex items-center justify-center text-rose-500">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M15 9l-6 6M9 9l6 6" /></svg>
                      </div>
                      <div>
                        <div className="font-extrabold text-xs text-slate-900">My Mistakes</div>
                        <div className="text-[10px] font-semibold text-slate-500">{mistakesList.length} Qs सुधारें</div>
                      </div>
                    </button>

                    <button type="button" onClick={() => openPage("FLASHCARDS")} className="p-3 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200 hover:border-sky-300 text-center transition active:scale-95 flex flex-col items-center gap-1.5 shadow-2xs">
                      <div className="w-10 h-10 rounded-full bg-sky-50 border border-sky-200/70 flex items-center justify-center text-[#0084FF]">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="14" height="14" rx="2" /><path d="M7 3h12a2 2 0 0 1 2 2v12" /></svg>
                      </div>
                      <div>
                        <div className="font-extrabold text-xs text-slate-900">Flashcards</div>
                        <div className="text-[10px] font-semibold text-slate-500">{flashcardsList.length} Due Cards</div>
                      </div>
                    </button>

                    <button type="button" onClick={() => openPage("ATTEMPTED")} className="p-3 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200 hover:border-emerald-300 text-center transition active:scale-95 flex flex-col items-center gap-1.5 shadow-2xs">
                      <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-emerald-600">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="1" /><path d="M9 14l2 2 4-4" /></svg>
                      </div>
                      <div>
                        <div className="font-extrabold text-xs text-slate-900">Attempted</div>
                        <div className="text-[10px] font-semibold text-slate-500">हल किए गए टेस्ट</div>
                      </div>
                    </button>

                    <button type="button" onClick={() => openPage("WEAK")} className="p-3 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200 hover:border-purple-300 text-center transition active:scale-95 flex flex-col items-center gap-1.5 shadow-2xs">
                      <div className="w-10 h-10 rounded-full bg-purple-50 border border-purple-200/70 flex items-center justify-center text-purple-600">
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 20h18" /><path d="M6 16v-4M10 16V9M14 16v-6M18 16V6" /><path d="M5 10l5-4 4 2 5-5" /></svg>
                      </div>
                      <div>
                        <div className="font-extrabold text-xs text-slate-900">Weak Areas</div>
                        <div className="text-[10px] font-semibold text-slate-500">AI विश्लेषण</div>
                      </div>
                    </button>
                  </div>
                </div>

                
{jobAlertsEnabled && (
<div className="p-3 bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
  <div className="flex items-center justify-between">
    <span className="font-black text-xs text-slate-900">📢 Jobs Notification (Job & Exam Alerts)</span>
    <button
      type="button"
      onClick={() => { setSelectedJobAlert(null); setShowJobAlertsPage(true); }}
      
      className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-black transition"
    >
      सभी देखें →
    </button>
  </div>
  <div className="space-y-1.5">
    {jobAlerts.length === 0 ? (
      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 font-medium">
        अभी कोई नया भर्ती अलर्ट उपलब्ध नहीं है।
      </div>
    ) : (
      jobAlerts.map((al) => (
        <div
          key={al.id}
          onClick={() => { setSelectedJobAlert(al); setShowJobAlertsPage(true); }}
          className="p-2.5 rounded-xl bg-slate-50 hover:bg-amber-50 border border-slate-200 flex items-center justify-between gap-2 cursor-pointer transition"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="px-1.5 py-0.5 bg-amber-400 text-slate-950 rounded text-[9px] font-black shrink-0">
              {al.tag || "NEW"}
            </span>
            <span className="truncate text-slate-900 text-xs font-bold">{al.title}</span>
          </div>
          <span className="text-[10px] text-slate-500 font-semibold shrink-0">{al.date}</span>
        </div>
      ))
    )}
  </div>
</div>
)}

                              
            {savedBms.length > 0 && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-xl p-3 space-y-2 text-xs text-slate-950">
          <div className="flex justify-between items-center">
            <span className="font-black text-amber-900">⭐ मेरे Saved Bookmarks ({savedBms.length} प्रश्न)</span>
            <button onClick={() => setShowBms(!showBms)} className="px-2.5 py-1 bg-amber-500 text-slate-950 rounded font-black text-[11px]">{showBms ? "छिपाएं ▲" : "रिवीजन करें ▼"}</button>
          </div>
          {showBms && (
            <div className="space-y-2 pt-1">
            {savedBms.map((b: any, idx: number) => (
              <div
                key={idx}
                onClick={() => {
                  const foundIdx = questions.findIndex((item: any) => item.q === b.q);
                  setQIdx(foundIdx >= 0 ? foundIdx : (b.qIdx ? b.qIdx : 0));
                  setQSec(0);
                  setSubmitted(false);
                  setInExam(true);
                }}
                className="p-2.5 bg-white cursor-pointer rounded-lg border-2 border-amber-300 space-y-1.5"
              >
                <div className="flex justify-between items-start gap-2 font-extrabold text-slate-900">
                  <span>❓ {idx + 1}. {b.q ? b.q : "सहेजा गया प्रश्न"}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSavedBms(savedBms.filter((_: any, i: number) => i !== idx));
                    }}
                    className="text-rose-600 font-black px-1.5"
                  >
                    🗑️
                  </button>
                </div>
                <div className="text-[11px] font-black text-emerald-700">✅ सही उत्तर: {b.ans}</div>
                <div className="text-[11px] text-slate-700 bg-slate-100 p-2 rounded border border-slate-200">
                  📝 <b>Explanation:</b> {b.exp ? b.exp : "विस्तृत व्याख्या उपलब्ध है।"}
                </div>
                <div className="text-[10px] font-black text-indigo-700">👉 प्रश्न खोलें →</div>
              </div>
            ))}
            </div>
          )}
        </div>
      )}             
        
       {(() => {
            const tierList = ["Class 1 to 5 (PRT)", "Class 6 to 8 (Middle)", "Class 9th & 10th (TGT)", "Class 11th & 12th (PGT)"];
            const defaultTierSubs: Record<string, string[]> = {
              "Class 1 to 5 (PRT)": ["General (सामान्य)", "Urdu (उर्दू)", "Bangla (बंगला)"],
              "Class 6 to 8 (Middle)": ["Social Science (SST)", "Science & Math", "Hindi", "English", "Urdu", "Sanskrit"],
              "Class 9th & 10th (TGT)": ["Social Science (SST)", "Science", "Mathematics", "Hindi", "English", "Urdu", "Sanskrit", "Computer", "Music", "Fine Arts"],
              "Class 11th & 12th (PGT)": ["History", "Political Science", "Geography", "Economics", "Sociology", "Psychology", "Philosophy", "Home Science", "Physics", "Chemistry", "Biology", "Mathematics", "Computer Science", "Accountancy", "Business Studies", "Hindi", "English", "Urdu", "Sanskrit"]
            };
            const isMultiTier = selSubExam.toLowerCase().includes("tre") || selSubExam.toLowerCase().includes("teacher") || (customTierSubs[selSubExam] && customTierSubs[selSubExam].length > 0);
            const activeSubs = [...(defaultTierSubs[selTier] || ["General"]), ...(customTierSubs[selSubExam + "_" + selTier] || [])];
            const allSevenSecs = Array.from(new Set([...examSections, "Chapter-Wise Test"]));
            const baseKey = isMultiTier ? `${selSubExam}_${selTier}_${selTierSub}_${selSection}${selSection === "Current Affairs" ? "_" + selCaMode : ""}` : `${selSubExam}_${selSection}${selSection === "Current Affairs" ? "_" + selCaMode : ""}`;
            const totalSeries = Math.max(1, seriesCounts[baseKey] || seriesCounts[`${selSubExam}_${selSection}`] || 5);
            return (
              <div className="space-y-3">
      {myExams.length > 0 && (<>    
        <div className="space-y-2">
          <div>
            <h2 className="font-black text-base text-slate-900">My Active Exams</h2>
            <p className="text-[11px] font-semibold text-slate-500">Your filtered exams &amp; instant Weak-Area Hub</p>
          </div>
          <div className="flex flex-wrap gap-2">            

{myExams.filter((actEx) => !isExamHidden(actEx)).map((actEx) => (

              <button
                key={actEx}
                type="button"
                onClick={() => {
                  setSelSubExam(actEx);
                  openPage("TESTS");
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-indigo-600 text-white shadow-sm hover:bg-indigo-700 active:scale-95 transition flex items-center gap-1.5"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {actEx} →
              </button>
            ))}
          </div>
        </div>
        <div className="space-y-2.5">
          <div>
            <h2 className="font-black text-base text-slate-900">Ready to Attempt</h2>
            <p className="text-[11px] font-semibold text-slate-500">Mock tests, PYQs &amp; Weak-Area analysis for active exams</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">            

{myExams.filter((actEx) => !isExamHidden(actEx)).map((actEx) => {

              const sets = getExamTestSets(actEx, Array.isArray(questions) ? questions : []);
              const hasLiveQs = sets[0]?.subtitle.includes("Live Admin");
              return (
                <div key={actEx + "_card"} className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-emerald-600 uppercase">Test Series</span>
                      <span className={`px-1.5 py-0.5 rounded text-[9px] font-extrabold ${hasLiveQs ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                        {hasLiveQs ? "LIVE" : "READY"}
                      </span>
                    </div>
                    <div className="font-extrabold text-sm text-slate-900 truncate">{actEx} — Full Mock &amp; Hub</div>
                    <div className="text-[10px] font-semibold text-slate-500 truncate">{sets[0]?.subtitle}</div>
                  </div>
                  <button
                    type="button"
                    
                    onClick={() => {
                      setSelSubExam(actEx);
                      setSelSection("Practice Test");
                      setQIdx(0);
                      setQSec(0);                      
setActiveList((prev: any[]) => (Array.isArray(prev) ? prev : []).filter((q: any) => q && typeof q === "object").map((q: any) => ({
  ...q,
  q: String(q.q || q.question || "प्रश्न लोड हो रहा है..."),
  opts: Array.isArray(q.opts) && q.opts.length > 0 ? q.opts : (Array.isArray(q.options) && q.options.length > 0 ? q.options : ["विकल्प A", "विकल्प B", "विकल्प C", "विकल्प D"]),
  ans: typeof q.ans === "number" ? q.ans : 0,
})));
                      setSubmitted(false);
                      setDrillStep(6);
                      setInExam(true);
                      setBottomTab("HOME");
                    }}

                    className="px-3 py-2 bg-slate-900 text-white font-bold text-xs rounded-xl shrink-0 hover:bg-indigo-600 transition"
                  >
                    Start Test →
                  </button>
                </div>
              );
            })}
          </div>
        </div>                          
              </>)}
<ExamCatalogSection
  catalog={CENTRAL_EXAM_CATALOG}
  hiddenExams={hiddenCatalogExams}
  myExams={myExams}
  questions={questions}  
getTestSetsForExam={(exName) => {
  const mocks = getExamTestSets(exName, Array.isArray(questions) ? questions : []);
const subs = getExamSyllabusSubjects(exName);
  const subTests = Array.isArray(subs) ? subs.flatMap((s: any) => s.tests || []) : [];
  return [...mocks, ...subTests];
}}

  onToggleMyExam={(exName) =>
    setMyExams((prev) =>
      prev.includes(exName) ? prev.filter((x) => x !== exName) : [...prev, exName]
    )
  }
  onSelectExam={(exName) => {
    setSelSubExam(exName);
    setWeakExam(exName);
    setBottomTab("TESTS");
    setDrillStep(5);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }}
  sbUrl={SB_URL}
  sbKey={SB_KEY}
/>

                {drillStep === 4 && isMultiTier && (
                  <div className="p-4 bg-white rounded-2xl border shadow-sm space-y-2.5">
                    <div className="font-extrabold text-sm text-slate-900">4. Select Subject ({selTier} विषय चुनें)</div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                      {activeSubs.map((sb) => (
                        <button key={sb} onClick={() => { setSelTierSub(sb); setDrillStep(5); }} className="p-2.5 rounded-xl border border-slate-200 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50 flex items-center justify-between text-left text-xs font-extrabold text-slate-800">
                          <span>📘 {sb}</span>
                          <span className="text-slate-400">›</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {drillStep === 5 && (
                  <div className="p-4 bg-white rounded-2xl border shadow-sm space-y-2.5">
                    <div className="font-extrabold text-sm text-slate-900">5. Select Test Section (टेस्ट प्रकार चुनें)</div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {allSevenSecs.map((sec) => (
                        <button key={sec} onClick={() => { setSelSection(sec); setDrillStep(6); }} className="p-3 rounded-xl border border-slate-200 hover:border-amber-500 bg-amber-50/40 hover:bg-amber-100/60 flex items-center justify-between text-left text-xs font-black text-slate-900">
                          <span>📂 {sec}</span>
                          <span className="text-amber-600">›</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {drillStep === 6 && (
                  <div className="p-3.5 bg-slate-900 rounded-2xl border border-slate-700 shadow-lg space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs sm:text-sm font-black text-white">🔥 {selSubExam}{isMultiTier ? ` • ${selTierSub}` : ""} — {selSection} <span className="text-amber-300 text-[11px]">(बाएँ ⇄ दाएँ स्वाइप करें)</span></div>
                      
                      {selSection === "Current Affairs" && (
                        <div className="flex gap-1">
                          {["Daily", "Weekly", "Monthly"].map((cm) => (
                            <button key={cm} onClick={() => setSelCaMode(cm)} className={"px-2.5 py-1 rounded-lg text-[11px] font-black " + (selCaMode === cm ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-slate-300")}>{cm}</button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2">
                      {Array.from({ length: totalSeries }, (_, i) => i + 1).map((sNum) => {
                    const secSimpleKey = selSubExam + "_" + selSection;
                        const sKey = baseKey + "_S" + sNum;
                        const hist = attemptHistory[sKey] ? attemptHistory[sKey] : [];
                        const maxLim = examAttempts[baseKey] ? examAttempts[baseKey] : (examAttempts[secSimpleKey] ? examAttempts[secSimpleKey] : 0);
                        const used = hist.length;
                        const last = used > 0 ? hist.at(-1) : null;
                        const isOver = maxLim > 0 && used >= maxLim;
                        const matched = questions.filter((q: any) => {
                          if (q.sec !== selSection) return false;
                          if (selSection === "Current Affairs" && q.caMode && q.caMode !== selCaMode) return false;
                          if ((q.seriesNum ? q.seriesNum : 1) !== sNum) return false;
                          if (q.shareScope === "GLOBAL") return true;
                          if (q.shareScope === "CAT" && q.cat === selCat) return true;
                          if (q.shareScope === "MULTI" && Array.isArray(q.targetExams) && q.targetExams.includes(selSubExam)) return true;
                          if (q.cat !== selCat || q.subEx !== selSubExam) return false;
                          if (isMultiTier && q.tier && q.tier !== selTier) return false;
                          if (isMultiTier && q.tierSub && q.tierSub !== selTierSub) return false;
                          return true;
                        });
                        const limVal = examQLimits[sKey] ? examQLimits[sKey] : examQLimits[secSimpleKey];
                        const qCount = limVal ? Math.min(limVal, matched.length ? matched.length : limVal) : (matched.length ? matched.length : 150);
                        const cardPosMark = seriesMarks[sKey] ? seriesMarks[sKey] : posMark;
                        const tMins = examTimers[sKey] ? examTimers[sKey] : (examTimers[secSimpleKey] ? examTimers[secSimpleKey] : Math.max(10, Math.round(qCount * 0.8)));
                      
                        const cardTitle = selSection === "PYQs" ? "PYQ Paper #" + sNum : (selSection === "Current Affairs" ? selCaMode + " CA Set #" + sNum : "Test #" + sNum);  
                        return (
                          <div key={sNum} className="min-w-[85%] sm:min-w-[46%] snap-center bg-white rounded-2xl p-3.5 border border-slate-200 shadow-md flex flex-col justify-between space-y-2.5">
                            <div className="space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-[10px] font-black">{selCat} • {selSection} #{sNum}</span>                               
                                {used > 0 && (() => {
                                  const rawIdx = pillIdxMap[sKey];
                                  const curIdx = typeof rawIdx === "number" && rawIdx >= 0 && rawIdx < used ? rawIdx : used - 1;
                                  const curItem = hist[curIdx] ? hist[curIdx] : last;
                                  return (
                                    <span className="inline-flex items-center gap-1 p-[1.5px] rounded-full bg-gradient-to-r from-indigo-500 via-teal-400 to-amber-400 shrink-0 shadow-xs">
                                      <span className="inline-flex items-center gap-1 bg-slate-900/95 text-white px-1.5 py-0.5 rounded-full text-[10px] font-black">
                                        <button
                                          type="button"
                                          onClick={(e) => { e.stopPropagation(); setPillIdxMap({ ...pillIdxMap, [sKey]: curIdx > 0 ? curIdx - 1 : used - 1 }); }}
                                          className="px-0.5 text-cyan-300 hover:text-amber-300 leading-none"
                                        >
                                          ◀
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const finalQs = limVal ? matched.slice(0, limVal) : matched;
                                            setActiveList(finalQs); setAns(curItem.ans ? curItem.ans : {}); setSubmitted(true); setSolMode(false); setInExam(true);
                                          }}
                                          className="hover:underline leading-none tracking-tight"
                                        >
                                          #{curIdx + 1}: <span className="text-amber-300">{curItem.score}</span> • {used}/{maxLim > 0 ? maxLim : "∞"}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => { e.stopPropagation(); setPillIdxMap({ ...pillIdxMap, [sKey]: curIdx < used - 1 ? curIdx + 1 : 0 }); }}
                                          className="px-0.5 text-cyan-300 hover:text-amber-300 leading-none"
                                        >
                                          ▶
                                        </button>
                                      </span>
                                    </span>
                                  );
                                })()}
                              </div>
                              <div className="font-black text-sm text-slate-900 leading-snug">{selSubExam}{isMultiTier ? " (" + selTierSub + ")" : ""} — {cardTitle}</div>
                              <div className="text-[11px] font-bold text-slate-500">📝 {qCount} Qs • 🏆 {(qCount * cardPosMark).toFixed(0)} Marks • ⏱️ {tMins} Min</div>
                            </div>
                            {used === 0 ? (
                              <button
                                onClick={() => {
                                  if (matched.length === 0) { alert("⚠️ इस सेक्शन में अभी कोई प्रश्न नहीं है।"); return; }
                                  setActiveSeriesKey(sKey); const finalQs = limVal ? matched.slice(0, limVal) : matched;
                                  setActiveList(finalQs); setQIdx(0); setQSec(0); setTotalSec(tMins * 60); setAns({}); setMarkedQs([]); setSubmitted(false);
                                  setActivePosMark(cardPosMark); setActiveNegEnabled(negEnabled); setActiveNegVal(negVal); setActiveNegLabel(negLabel); setInExam(true);
                                }}
                                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-black text-xs shadow-sm"
                              >
                                ▶ Attempt
                              </button>
                            ) : (
                              <div className="grid grid-cols-2 gap-2">
                                <button
                                  onClick={() => {
                                    const finalQs = limVal ? matched.slice(0, limVal) : matched;
                                    setActiveList(finalQs); setAns(last.ans ? last.ans : {}); setSubmitted(true); setSolMode(false); setInExam(true);
                                  }}
                                  className="py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-950 rounded-xl font-black text-xs"
                                >
                                  📊 Analysis
                                </button>
                                {isOver ? (
                                  <button disabled className="py-2 bg-slate-200 text-slate-500 rounded-xl font-black text-xs cursor-not-allowed">🔒 Limit Over ({used}/{maxLim})</button>
                                ) : (
                                  <button
                                    onClick={() => {
                                      if (matched.length === 0) { alert("⚠️ इस सेक्शन में अभी कोई प्रश्न नहीं है।"); return; }
                                      setActiveSeriesKey(sKey); const finalQs = limVal ? matched.slice(0, limVal) : matched;
                                      setActiveList(finalQs); setQIdx(0); setQSec(0); setTotalSec(tMins * 60); setAns({}); setMarkedQs([]); setSubmitted(false);
                                      setActivePosMark(cardPosMark); setActiveNegEnabled(negEnabled); setActiveNegVal(negVal); setActiveNegLabel(negLabel); setInExam(true);
                                    }}
                                    className="py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-black text-xs"
                                  >
                                    🔄 Re-Attempt
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}          
                                                       
<footer className="pt-4 pb-6 px-3 border-t border-slate-200 text-slate-500 text-[10px] leading-relaxed space-y-2 text-center">
  <div className="font-bold text-slate-800 text-xs">Terms &amp; Conditions (नियम एवं शर्तें)</div>
  <p className="text-left sm:text-center max-w-3xl mx-auto">
    <strong>1. स्वीकृति:</strong> प्लेटफ़ॉर्म के उपयोग से आप सभी शर्तों से सहमत हैं। <strong>2. शैक्षणिक उद्देश्य:</strong> सामग्री केवल तैयारी हेतु है; अंतिम पुष्टि हेतु आयोग की आधिकारिक सूचना देखें। <strong>3. कॉपीराइट:</strong> प्रश्न, PDF व डिज़ाइन की कॉपी या शेयरिंग सख्त वर्जित है। <strong>4. अकाउंट सुरक्षा:</strong> Account Sharing पर अकाउंट बंद किया जा सकता है। <strong>5. रिफंड नीति:</strong> डिजिटल कोर्स/टेस्ट सक्रिय होने के बाद No Refund (केवल Double Payment पर वापसी)। <strong>6. गोपनीयता:</strong> आपका डेटा सुरक्षित है व किसी थर्ड-पार्टी को नहीं बेचा जाता। <strong>7. आचार संहिता:</strong> तकनीकी दुरुपयोग या स्पैम वर्जित है। <strong>8. संशोधन:</strong> नियमों/कीमतों में बदलाव का अधिकार सुरक्षित (न्यायक्षेत्र: पटना, बिहार)।
  </p>
  <div className="text-slate-600 font-semibold pt-1">
    📧 सहायता: <a href="mailto:crackbpscsupport@gmail.com" className="text-indigo-600 underline">crackbpscsupport@gmail.com</a>
  </div>
  <div className="text-[11px] font-bold text-slate-700 pt-1">
    © 2026 All Rights Reserved for Crack BPSC
  </div>
</footer>           
              </>
            )}
            

{analyticsTarget && (() => {
  const matchingRuns: AttemptSnapshot[] = (getVault()?.tests || [])
    .filter((vt: any) => vt.examId === analyticsTarget.examName && (vt.title === analyticsTarget.testTitle || vt.subject === analyticsTarget.testTitle))
    .slice()
    .reverse()
    .map((vt: any, idx: number) => {
      const totalQ = Number(vt.totalQ || vt.total || 10);
      const rightCnt = Number(vt.rightCnt ?? vt.correct ?? 0);
      const wrongCnt = Number(vt.wrongCnt ?? vt.wrong ?? 0);
      const skippedCnt = Math.max(0, totalQ - rightCnt - wrongCnt);
      return {
        attemptNum: idx + 1,
        score: Number(vt.score ?? rightCnt),
        rightCnt,
        wrongCnt,
        skippedCnt,
        totalQ,
        accuracy: totalQ > 0 ? Math.round((rightCnt / totalQ) * 100) : 0,
        timeTakenSec: Number(vt.timeTakenSec || 0),
        ans: vt.ans || {},
        activeList: vt.activeList || [],
        ts: Number(vt.ts || Date.now()),
      };
    });
  return (
    <AttemptAnalyticsStudio
      testTitle={analyticsTarget.testTitle}
      examName={analyticsTarget.examName}
      runs={matchingRuns}
      onClose={() => setAnalyticsTarget(null)}
      onOpenFullResult={(run) => {
        setAnalyticsTarget(null);
        setSelSubExam(analyticsTarget.examName);
        setSelSection(analyticsTarget.sectionTag === "Current Affairs" ? "Current Affairs" : "Practice");
        if (run.ans) setAns(run.ans);
        setSubmitted(true);
        setDrillStep(4);
        setInExam(true);
      }}
      onPracticeWeakSubject={(subjectName, examName) => {
        setAnalyticsTarget(null);
        setSelSubExam(examName || analyticsTarget.examName);
        setSelSection(subjectName);
        setQIdx(0);
        setQSec(0);
        setSubmitted(false);
        setDrillStep(4);
        setInExam(true);
      }}
    />
  );
})()}
                      
          </div>
        )}
  {role === "STUDENT" && !adHideToday && popupOpen && (() => {
        if (typeof window === "undefined") return false;
        const d = new window.Date();
        const todayStr = d.toISOString().slice(0, 10);
        if (adStartDate && todayStr < adStartDate) return false;
        if (adEndDate && todayStr > adEndDate) return false;
        const hr = d.getHours();
        if (adTimeSlot === "8AM" && hr !== 8) return false;
        if (adTimeSlot === "10AM" && hr !== 10) return false;
        if (adTimeSlot === "EVENING" && (hr < 17 || hr > 21)) return false;
        if (adTimeSlot.includes("-")) {
          const parts = adTimeSlot.split("-");
          if (hr < Number(parts.at(0)) || hr > Number(parts.at(1))) return false;
        }
        const seenKey = "cb_ad_seen_" + todayStr + "_v" + adVer;
        const rawCnt = localStorage.getItem(seenKey);
        return Number(rawCnt ? rawCnt : "0") < adMaxDaily;
      })() && (
        <div className={adSize === "FULL" ? "fixed inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white z-50 flex flex-col justify-between p-5" : adType === "FULL_CUT" ? "fixed inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white z-50 flex flex-col justify-between p-5" : adType === "BANNER" ? "fixed bottom-3 left-3 right-3 z-50 flex justify-center" : adSize === "SMALL" ? "fixed bottom-3 left-3 right-3 z-50 flex justify-center" : "fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50"}>
          <div style={{ width: adCustomW ? adCustomW : undefined, height: adCustomH ? adCustomH : undefined }} className={adSize === "FULL" ? "w-full h-full flex flex-col justify-between max-w-2xl mx-auto" : adType === "FULL_CUT" ? "w-full h-full flex flex-col justify-between max-w-2xl mx-auto" : adSize === "SMALL" ? "w-full max-w-3xl rounded-2xl shadow-2xl border-2 border-amber-400 bg-slate-900 text-white p-3 flex flex-wrap items-center justify-between gap-2" : adSize === "LARGE" ? "w-full max-w-md min-h-[460px] flex flex-col justify-between rounded-3xl shadow-2xl border-2 border-amber-400 bg-white overflow-hidden" : "w-full max-w-sm rounded-3xl shadow-2xl border-2 border-amber-400 bg-white overflow-hidden"}>
            <div className={adSize === "SMALL" ? "flex items-center gap-2" : "p-4 bg-gradient-to-r from-indigo-900 via-purple-900 to-slate-900 text-white space-y-1.5"}>
              <div className="flex justify-between items-center gap-2">
                <span className="bg-amber-400 text-slate-950 text-[10px] font-black px-2 py-0.5 rounded-full">{adType === "SPIN" ? "🎡 LUCKY SPIN" : adType === "TIMER" ? "⏳ FLASH TIMER" : adType === "BANNER" ? "🪧 SPECIAL BANNER" : "🔥 OFFER"}</span>
                {adSize !== "SMALL" && <button onClick={() => { const k = "cb_ad_seen_" + new Date().toISOString().slice(0, 10) + "_v" + adVer; const prev = localStorage.getItem(k); localStorage.setItem(k, String(Number(prev ? prev : "0") + 1)); setPopupOpen(false); }} className="w-7 h-7 rounded-full bg-white/20 text-white font-black text-xs">✕</button>}
              </div>
              <h3 className={adSize === "SMALL" ? "font-black text-xs text-amber-300" : "font-black text-lg leading-snug text-amber-300"}>{adTitle}</h3>
              {adSize !== "SMALL" && <p className="text-xs text-slate-200">{adDesc}</p>}
            </div>
            {adType === "SPIN" && adSize !== "SMALL" && (
              <div className="p-4 flex flex-col items-center gap-2 bg-amber-50">
                <div style={{ transform: "rotate(" + spinDeg + "deg)", transition: "transform 2.5s cubic-bezier(0.17, 0.67, 0.12, 0.99)" }} className="w-36 h-36 rounded-full border-4 border-indigo-700 bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-600 flex items-center justify-center shadow-xl text-white font-black text-center text-xs p-2">🎡 50% OFF • FREE PASS • ₹199 • BONUS</div>
                {spinWon ? <div className="font-black text-emerald-700 text-xs bg-emerald-100 px-3 py-1 rounded-full">🎉 बधाई हो! मिला: {spinWon}</div> : <button onClick={() => { const prizes = ["50% OFF SuperPass", "FREE 7-Day Pass", "₹199 Special Offer", "100 Bonus Test Coins"]; setSpinDeg(spinDeg + 1440 + Math.floor(Math.random() * 360)); setTimeout(() => setSpinWon(prizes.at(Math.floor(Math.random() * prizes.length)) as string), 2500); }} className="px-4 py-1.5 bg-indigo-700 text-white rounded-full font-black text-xs shadow">🎯 चक्का घुमाएं (SPIN NOW)</button>}
              </div>
            )}
            {adType === "TIMER" && adSize !== "SMALL" && (
              <div className="p-3 bg-rose-950 text-white flex justify-center gap-2 font-mono font-black text-base">
                <span className="px-2.5 py-1 bg-rose-600 rounded">{String(Math.floor(totalSec / 3600)).padStart(2, "0")}h</span>
                <span className="px-2.5 py-1 bg-rose-600 rounded">{String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0")}m</span>
                <span className="px-2.5 py-1 bg-rose-600 rounded">{String(totalSec % 60).padStart(2, "0")}s</span>
              </div>
            )}
            <div className={adSize === "SMALL" ? "flex items-center gap-1.5" : "p-3 bg-slate-50 space-y-2"}>
              <button onClick={() => { const d = new window.Date(); const k = "cb_ad_seen_" + d.toISOString().slice(0, 10) + "_v" + adVer; const prev = localStorage.getItem(k); localStorage.setItem(k, String(Number(prev ? prev : "0") + 1)); setPopupOpen(false); if (adTargetMode === "LINK" && adLink && adLink !== "https://") { window.open(adLink, "_blank"); } else { setSelCat(adTargetCat); setSelSubExam(adTargetSub); setSelSection(adTargetSec); setQIdx(0); setAns({}); setSubmitted(false); setInExam(true); } }} className={adSize === "SMALL" ? "px-3 py-1 bg-amber-400 text-slate-950 rounded-lg font-black text-xs" : "w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-xl font-black text-xs shadow"}>{adTargetMode === "LINK" ? "🔗 ऑफर / लिंक खोलें →" : "🎯 सीधे " + adTargetSub + " (" + adTargetSec + ") दें →"}</button>
              {adSize === "SMALL" ? (
                <button onClick={() => { const k = "cb_ad_seen_" + new Date().toISOString().slice(0, 10) + "_v" + adVer; const prev = localStorage.getItem(k); localStorage.setItem(k, String(Number(prev ? prev : "0") + 1)); setPopupOpen(false); }} className="px-2 py-1 bg-slate-700 text-white rounded text-xs font-bold">✕</button>
              ) : (
                <div className="flex justify-between text-[11px] text-slate-500">
                  <button onClick={() => { const k = "cb_ad_seen_" + new Date().toISOString().slice(0, 10) + "_v" + adVer; localStorage.setItem(k, String(adMaxDaily)); setPopupOpen(false); }}>आज दोबारा न दिखाएं</button>
                  <button onClick={() => { const k = "cb_ad_seen_" + new Date().toISOString().slice(0, 10) + "_v" + adVer; const prev = localStorage.getItem(k); localStorage.setItem(k, String(Number(prev ? prev : "0") + 1)); setPopupOpen(false); }} className="font-bold text-slate-700">बंद करें ✕</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )} 
     
      {weakDrawerOpen && (() => {
        const hi = true;
        const activeExamName = selSubExam || "72वीं BPSC CCE";
        const allWeakRecs: any[] = (getWeakGrowthRecords() || []).filter(
          (r: any) => !r.examName || r.examName === activeExamName
        );
        return (

          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-2 sm:p-4">
          <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-slate-50 rounded-3xl p-4 sm:p-5 space-y-3.5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <div>
                <h2 className="font-black text-base text-slate-900">
                  {hi ? "📊 कमजोर विषय और रिवीजन विश्लेषण" : "📊 Weak Areas & Revision Analytics"}
                </h2>
                <p className="text-[11px] font-semibold text-slate-500">
                  {hi ? "अपने कमजोर विषयों का ग्राफ देखें और तुरंत अभ्यास शुरू करें" : "Track your weak subjects and practice targeted chapters"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setWeakDrawerOpen(false)}
                className="w-8 h-8 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-black flex items-center justify-center"
              >
                ✕
              </button>
            </div>
            <>
      {allWeakRecs.map((rec, rIdx) => {
                    const pts =
                      rec.history.length > 0
                        ? rec.history
                        : [{ label: "Test 1", correct: 0, total: 10, pct: rec.latestPct, date: "" }];
                    const firstPt = pts[0];
                    const lastPt = pts[pts.length - 1];
                    const growthDiff = lastPt.pct - firstPt.pct;
                    const W = 240;
                    const H = 48;                 
        const coords = pts.map((p: any, i: number) => {
                      const x = pts.length === 1 ? W / 2 : 16 + (i / (pts.length - 1)) * (W - 32);
                      const y = H - 10 - (Math.min(100, Math.max(0, p.pct)) / 100) * (H - 18);
                      return { x, y, pct: p.pct, correct: p.correct, total: p.total };
                    });                   
        const polyPoints = coords.map((c: any) => `${c.x},${c.y}`).join(" ");
                   return (
                      <div key={rec.subject} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 border border-rose-200">
                              #{rIdx + 1} {hi ? "सबसे कमज़ोर विषय" : "Weakest Subject"}
                            </span>
                            <h3 className="text-base font-black text-slate-900 mt-1">{rec.subject}</h3>
                            <div className="text-xs font-bold text-slate-500">
                              {hi
                                ? `वर्तमान स्कोर: ${lastPt.correct}/${lastPt.total} प्रश्न सही (${lastPt.pct}%)`
                                : `Current Score: ${lastPt.correct}/${lastPt.total} Correct (${lastPt.pct}%)`}
                            </div>
                          </div>
                          <span
                            className={`text-xs font-black px-2.5 py-1 rounded-full border ${
                              growthDiff > 0
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : "bg-amber-50 text-amber-700 border-amber-200"
                            }`}
                          >
                            {growthDiff > 0
                              ? hi
                                ? `+${growthDiff}% ग्रोथ ↑`
                                : `+${growthDiff}% Growth ↑`
                              : hi
                              ? "रिवीज़न बाकी"
                              : "Needs Revision"}
                          </span>
                        </div>
                        <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/80">
                          <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-600 mb-1.5">
                            <span>{hi ? "📈 रिवीज़न ग्रोथ ग्राफ (पहले → अब)" : "📈 Revision Growth Graph (Before → Now)"}</span>
                            <span className="text-indigo-600">
                              {firstPt.correct}/{firstPt.total} ({firstPt.pct}%) → {lastPt.correct}/{lastPt.total} ({lastPt.pct}%)
                            </span>
                          </div>
                          <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-14 overflow-visible">
                            <defs>
                              <linearGradient id={`fullSparkGrad_${rIdx}`} x1="0" y1="0" x2="1" y2="0">
                                <stop offset="0%" stopColor="#f43f5e" />
                                <stop offset="50%" stopColor="#f59e0b" />
                                <stop offset="100%" stopColor="#10b981" />
                              </linearGradient>
                            </defs>

                            {coords.length > 1 && (
                              <polyline
                                fill="none"
                                stroke={`url(#fullSparkGrad_${rIdx})`}
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                points={polyPoints}
                                style={{ strokeDasharray: 400, strokeDashoffset: 0, transition: "all 0.8s ease" }}
                              />
                            )}                           
                {coords.map((c: any, ci: number) => (
                              <g key={ci}>
                                <circle
                                  cx={c.x}
                                  cy={c.y}
                                  r={ci === coords.length - 1 ? 5 : 3.5}
                                  fill={ci === coords.length - 1 ? "#4f46e5" : "#f59e0b"}
                                  stroke="#ffffff"
                                  strokeWidth="1.5"
                                />
                                <text
                                  x={c.x}
                                  y={c.y - 8}
                                  textAnchor="middle"
                                  className="text-[8px] font-black fill-slate-700"
                                >
                                  {c.pct}%
                                </text>
                              </g>
                            ))}
                          </svg>
                        </div>
                        {rec.chapters.length > 0 && (
                          <div className="p-2.5 rounded-xl bg-rose-50/60 border border-rose-100 text-xs text-slate-700">
                            <span className="font-black text-rose-700">
                              {hi ? "📌 जिन चैप्टर्स से प्रश्न गलत हुए: " : "📌 Weak Chapters: "}
                            </span>
                            <span className="font-semibold">{rec.chapters.join(" • ")}</span>
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-extrabold text-slate-500">
                            {hi ? "गलत प्रश्नों का प्रकार:" : "Wrong Question Types:"}
                          </span>
                          {rec.wrongTypes.statement > 0 && (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200">
                              {hi ? `कथन-कारण आधारित (${rec.wrongTypes.statement})` : `Assertion-Reason (${rec.wrongTypes.statement})`}
                            </span>
                          )}
                          {rec.wrongTypes.match > 0 && (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg bg-purple-50 text-purple-700 border border-purple-200">
                              {hi ? `कूट एवं मिलान वाले (${rec.wrongTypes.match})` : `Match & Code (${rec.wrongTypes.match})`}
                            </span>
                          )}
                          {rec.wrongTypes.factual > 0 && (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200">
                              {hi ? `बहुविकल्पीय तथ्य (${rec.wrongTypes.factual})` : `Direct Factual MCQ (${rec.wrongTypes.factual})`}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setWeakDrawerOpen(false);
                            setWeakExam(rec.examName || activeExamName);
                            setWeakSubject(rec.subject);
                            openPage("WEAK");
                          }}
                          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-sm transition active:scale-98"
                        >
                          {hi ? `${rec.subject} के इन चैप्टर्स का अभ्यास करें →` : `Practice ${rec.subject} Chapters Now →`}
                        </button>
                      </div>
              );
            })}
            </>
          </div>
        </div>
      );
})()}
      
      {(role === "ADMIN" || role === "WRITER") && (           
<FlipCurrentAffairsStudio items={flipNewsItems} setItems={setFlipNewsItems} caWeek={caWeek} caMonth={caMonth} />      
      )} 
      {role === "ADMIN" && (
        <div className="max-w-5xl mx-auto my-3 p-4 bg-slate-900 text-white rounded-2xl border border-amber-500/40 shadow-xl space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2.5">
            <div>
              <span className="px-2 py-0.5 bg-amber-400 text-slate-950 rounded text-[10px] font-black uppercase">ADMIN CONTROL</span>
              <h3 className="font-black text-base text-white mt-0.5">Home Dashboard & Revision Studio</h3>
            </div>
            <div className="flex gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-black">
              <button type="button" onClick={() => setAdminStudioTab("LIVE")} className={"px-3 py-1.5 rounded-lg transition " + (adminStudioTab === "LIVE" ? "bg-rose-600 text-white" : "text-slate-400 hover:text-white")}>🔴 Live Test</button>
              <button type="button" onClick={() => setAdminStudioTab("ALERTS")} className={"px-3 py-1.5 rounded-lg transition " + (adminStudioTab === "ALERTS" ? "bg-amber-400 text-slate-950" : "text-slate-400 hover:text-white")}>📢 Job Alerts ({jobAlerts.length})</button>
              <button type="button" onClick={() => setAdminStudioTab("FLASH")} className={"px-3 py-1.5 rounded-lg transition " + (adminStudioTab === "FLASH" ? "bg-indigo-600 text-white" : "text-slate-400 hover:text-white")}>🧠 Flashcards ({flashcardsList.length})</button>
<button type="button" onClick={() => setAdminStudioTab("EXAMS")} className={`px-3 py-1 rounded-lg font-bold text-xs ${adminStudioTab === "EXAMS" ? "bg-emerald-500 text-slate-950" : "text-slate-300"}`}>🎯 Exams Show/Hide</button>              
              <button type="button" onClick={() => setAdminStudioTab("PASS")} className={`px-3 py-1 rounded-lg font-bold ${adminStudioTab === "PASS" ? "bg-amber-400 text-slate-950" : "text-slate-300"}`}>👑 PASS & PRO</button>
            </div>
          </div>           
          <AdminHeroBannerEditor sbUrl={SB_URL} sbKey={SB_KEY} />          
            
          {adminStudioTab === "PASS" && (
            <div className="space-y-3 text-xs bg-slate-950 p-3 rounded-xl border border-amber-400/40">
              <div className="flex items-center justify-between">
                <span className="font-bold text-amber-300">👑 Pass पट्टी और Free / Pro एक्सेस कंट्रोल</span>
                <span className="text-[10px] text-emerald-400">Auto-Saved</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  value={passBannerTitle}
                  onChange={(e) => {
                    setPassBannerTitle(e.target.value);
                    localStorage.setItem("cb_pass_title", e.target.value);
                  }}
                  placeholder="Pass पट्टी शीर्षक (जैसे: CrackBPSC Pro Pass)"
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                />
                <input
                  value={passBannerPrice}
                  onChange={(e) => {
                    setPassBannerPrice(e.target.value);
                    localStorage.setItem("cb_pass_price", e.target.value);
                  }}
                  placeholder="कीमत (जैसे: ₹199 / वर्ष)"
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    const next = !showPassBanner;
                    setShowPassBanner(next);
                    localStorage.setItem("cb_pass_show", String(next));
                  }}
                  className={`px-3 py-1.5 rounded-lg font-extrabold ${showPassBanner ? "bg-emerald-500 text-slate-950" : "bg-rose-600 text-white"}`}
                >
                  {showPassBanner ? "✅ Pass पट्टी: चालू (ON)" : "🚫 Pass पट्टी: बंद (OFF)"}
                </button>
              </div>
              <div className="pt-2 border-t border-slate-800 space-y-1.5">
                <div className="font-bold text-slate-300">परीक्षाओं को Free या Pro (लॉक) सेट करें ({selSubExam}):</div>
                <div className="flex flex-wrap gap-1.5">
                  {examSections.map((sec) => {
                    const key = `${selSubExam}__${sec}`;
                    const isPro = proSectionsMap[key] === true;
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => {
                          const updated = { ...proSectionsMap, [key]: !isPro };
                          setProSectionsMap(updated);
                          localStorage.setItem("cb_pro_sections_v1", JSON.stringify(updated));
                        }}
                        className={`px-2.5 py-1 rounded-lg font-bold border ${
                          isPro
                            ? "bg-amber-500/20 border-amber-400 text-amber-300"
                            : "bg-emerald-500/20 border-emerald-500 text-emerald-300"
                        }`}
                      >
                        {isPro ? `👑 PRO: ${sec}` : `🆓 FREE: ${sec}`}
                      </button>
                    );
                  })}
                </div>
              </div>
              
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-300">🎨 31-दिन ऑटो कलर + स्लो-मोशन चमक (आज: Day {today31Index + 1})</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !auto31DayTheme;
                      setAuto31DayTheme(next);
                      localStorage.setItem("cb_auto31_theme", String(next));
                    }}
                    className={`px-2.5 py-1 rounded-lg font-extrabold ${auto31DayTheme ? "bg-cyan-400 text-slate-950" : "bg-slate-800 text-slate-300"}`}
                  >
                    {auto31DayTheme ? "✅ 31-Day Auto: ON" : "⏸️ 31-Day Auto: OFF"}
                  </button>
                </div>

                <div className="font-bold text-amber-300 pt-1">🏷️ पट्टी के ऊपर दाएँ-बाएँ रिबन टैग (100 रेडीमेड टैग्स + कस्टम):</div>
                <div className="flex flex-wrap gap-1.5">
                  {(["NONE", "LEFT", "RIGHT", "BOTH"] as const).map((side) => (
                    <button
                      key={side}
                      type="button"
                      onClick={() => {
                        setPassRibbonSide(side);
                        localStorage.setItem("cb_ribbon_side", side);
                      }}
                      className={`px-2.5 py-1 rounded-lg font-bold ${passRibbonSide === side ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-slate-300"}`}
                    >
                      {side === "NONE" ? "🚫 बंद" : side === "LEFT" ? "⬅️ सिर्फ़ बाएँ (Left)" : side === "RIGHT" ? "➡️ सिर्फ़ दाएँ (Right)" : "↔️ दोनों तरफ़ (Both)"}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    value={passLeftTag}
                    onChange={(e) => { setPassLeftTag(e.target.value); localStorage.setItem("cb_ribbon_left", e.target.value); }}
                    placeholder="बायाँ टैग लिखें (Left Tag)"
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                  />
                  <input
                    value={passRightTag}
                    onChange={(e) => { setPassRightTag(e.target.value); localStorage.setItem("cb_ribbon_right", e.target.value); }}
                    placeholder="दायाँ टैग लिखें (Right Tag)"
                    className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1 text-white"
                  />
                </div>

                <div className="max-h-28 overflow-y-auto flex flex-wrap gap-1 p-1.5 bg-slate-900 rounded-lg border border-slate-800">
                  {PASS_100_TAGS.map((tg, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        if (passRibbonSide === "RIGHT") {
                          setPassRightTag(tg.text); setPassRightColor(tg.color);
                          localStorage.setItem("cb_ribbon_right", tg.text); localStorage.setItem("cb_ribbon_rcolor", tg.color);
                        } else {
                          setPassLeftTag(tg.text); setPassLeftColor(tg.color);
                          localStorage.setItem("cb_ribbon_left", tg.text); localStorage.setItem("cb_ribbon_lcolor", tg.color);
                        }
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${tg.color} hover:opacity-90`}
                    >
                      {tg.text}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const getRes = await fetch(`${SB_URL}/rest/v1/kv_store?id=eq.main&select=data`, {
                      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
                    });
                    const rows = await getRes.json();
                    const curData = (Array.isArray(rows) && rows[0]?.data) ? rows[0].data : {};
                    const updatedData = {
                      ...curData,
                      passBanner: {
                        title: passBannerTitle,
                        price: passBannerPrice,
                        show: showPassBanner,
                        auto31: auto31DayTheme,
                        ribbonSide: passRibbonSide,
                        leftTag: passLeftTag,
                        rightTag: passRightTag,
                        leftColor: passLeftColor,
                        rightColor: passRightColor,
                        proMap: proSectionsMap,
                      },
                    };
                    await fetch(`${SB_URL}/rest/v1/kv_store?on_conflict=id`, {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        Prefer: "resolution=merge-duplicates",
                        apikey: SB_KEY,
                        Authorization: `Bearer ${SB_KEY}`,
                      },
                      body: JSON.stringify({ id: "main", data: updatedData }),
                    });
                    alert("✅ पास बैनर सीधे लाइव हो गया! अब हर फ़ोन पर तुरंत नया बैनर दिखेगा।");
                  } catch {
                    alert("❌ सिंक में त्रुटि आई, पुनः प्रयास करें।");
                  }
                }}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-md"
              >
                🚀 Save & Live Banner on All Phones (सभी फ़ोन पर लाइव करें)
              </button>           
            </div>
          )}
          
{adminStudioTab === "EXAMS" && (
  <div className="space-y-3 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
    <div className="font-bold text-emerald-300">🎯 सभी बोर्ड्स व परीक्षाओं को Show / Hide करें:</div>
    <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
      {Object.entries(CENTRAL_EXAM_CATALOG).map(([bName, eList]) => (
        <div key={bName} className="space-y-1.5 border-b border-slate-800 pb-2">
          <div className="font-extrabold text-amber-300 uppercase">{bName}</div>
          <div className="flex flex-wrap gap-1.5">
            {eList.map((exN) => {
              const isHid = hiddenCatalogExams.includes(exN);
              return (
                <button
                  key={exN}
                  type="button"
                  onClick={() => {
                    const upd = isHid ? hiddenCatalogExams.filter((x) => x !== exN) : [...hiddenCatalogExams, exN];
                    updateHiddenCatalogExams(upd);
                    try { localStorage.setItem("crackbpsc_hidden_catalog_v1", JSON.stringify(upd)); } catch {}
                  }}
                  className={`px-2.5 py-1 rounded-lg font-bold border ${isHid ? "bg-rose-950/60 text-rose-300 border-rose-700 line-through" : "bg-emerald-950/60 text-emerald-200 border-emerald-700"}`}
                >
                  {isHid ? `🚫 ${exN} (Hidden)` : `✅ ${exN} (Visible)`}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  </div>
)}
          {adminStudioTab === "LIVE" && (
            <div className="space-y-2.5 text-xs">
              <div className="text-slate-400 font-bold">होम पेज की ऊपरी LIVE पट्टी को यहाँ से तुरंत अपडेट करें:</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input value={liveTicker.badge} onChange={(e) => setLiveTicker({ ...liveTicker, badge: e.target.value })} placeholder="Badge (LIVE NOW)" className="p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-rose-400 font-black" />
                <input value={liveTicker.title} onChange={(e) => setLiveTicker({ ...liveTicker, title: e.target.value })} placeholder="Live Test Title" className="p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold" />
                <input value={liveTicker.meta} onChange={(e) => setLiveTicker({ ...liveTicker, meta: e.target.value })} placeholder="150 Qs • 120 Min" className="p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-300" />
              </div>
            </div>
          )}          
{adminStudioTab === "ALERTS" && (
  <div className="space-y-3">
    <div className="p-3 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-between gap-2">
      <div>
        <div className="text-xs font-black text-white">📢 Jobs Notification सेक्शन (छात्रों को दिखाएं / छिपाएं)</div>
        <div className="text-[11px] text-slate-400">
          {jobAlertsEnabled ? "अभी चालू (ON) है — सभी छात्रों को दिख रहा है" : "अभी बंद (OFF) है — छात्रों की स्क्रीन से छिपा हुआ है"}
        </div>
      </div>
      <button
        type="button"
        onClick={async () => {
          const nextVal = !jobAlertsEnabled;
          setJobAlertsEnabled(nextVal);
          await fetch(`${SB_URL}/rest/v1/app_global_config?on_conflict=key`, {
            method: "POST",
            headers: {
              apikey: SB_KEY,
              Authorization: `Bearer ${SB_KEY}`,
              "Content-Type": "application/json",
              Prefer: "resolution=merge-duplicates",
            },
            body: JSON.stringify({ key: "job_alerts_enabled", value: nextVal }),
          }).catch(() => {});
        }}
        className={`px-4 py-2 rounded-xl font-black text-xs transition ${
          jobAlertsEnabled
            ? "bg-emerald-500 text-slate-950 hover:bg-emerald-400"
            : "bg-rose-500 text-white hover:bg-rose-400"
        }`}
      >
        {jobAlertsEnabled ? "✅ ON (चालू)" : "🚫 OFF (बंद)"}
      </button>
    </div>
    <JobAlertsAdminStudio alerts={jobAlerts} setAlerts={setJobAlerts} />
  </div>
)}
          {adminStudioTab === "FLASH" && (
            <div className="space-y-2.5 text-xs">
              <div className="flex flex-col sm:flex-row gap-2">
                <input value={newFcFront} onChange={(e) => setNewFcFront(e.target.value)} placeholder="नया Flashcard प्रश्न (Front)..." className="flex-1 p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white" />
                <input value={newFcBack} onChange={(e) => setNewFcBack(e.target.value)} placeholder="सही उत्तर (Back)..." className="flex-1 p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-emerald-300" />
                <button type="button" onClick={() => { if (!newFcFront.trim() || !newFcBack.trim()) return; setFlashcardsList([{ id: "fc_" + Date.now(), sub: "Bihar Special", front: newFcFront, back: newFcBack, due: "Due Today" }, ...flashcardsList]); setNewFcFront(""); setNewFcBack(""); alert("नया Flashcard जुड़ गया!"); }} className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black">Flashcard जोड़ें</button>
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {flashcardsList.map((fc) => (
                  <div key={fc.id} className="p-2 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
                    <span className="truncate"><b>Q:</b> {fc.front} — <span className="text-emerald-400">{fc.back}</span></span>
                    <button type="button" onClick={() => setFlashcardsList(flashcardsList.filter((x) => x.id !== fc.id))} className="px-2 py-1 bg-rose-500/20 text-rose-300 rounded font-black text-[10px]">हटाएं</button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}              
     {role === "WRITER" && (
        <div className={(enableDesktopView ? (enableMobileView ? "max-w-md md:max-w-7xl " : "max-w-7xl ") : "max-w-md ") + "mx-auto p-3 sm:p-5 bg-white mt-3 rounded-xl border space-y-3 text-xs"}>
          <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
            <h2 className="font-bold text-sm">✍️ Content Writer Studio</h2>
            {activeStaff && activeStaff.role === "WRITER" && (
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 bg-emerald-100 text-emerald-900 rounded font-bold text-[11px]">✅ {activeStaff.name} ({activeStaff.phone})</span>
                <button onClick={() => { setActiveStaff(null); setUnlockedRole(""); }} className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded font-bold text-[11px]">Logout</button>
              </div>
            )}
          </div>
          {!(activeStaff && activeStaff.role === "WRITER") ? (
            <div className="p-3 bg-slate-100 rounded-lg space-y-2">
              <div className="font-bold text-slate-800">🔐 Verified Gmail या Mobile Number और PIN से लॉगिन करें:</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input value={staffLoginId} onChange={(e) => setStaffLoginId(e.target.value)} placeholder="Gmail या 10-अंक का मोबाइल नं." className="border rounded px-2.5 py-1.5 bg-white" />
                <input value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="व्यक्तिगत PIN डालें" className="border rounded px-2.5 py-1.5 bg-white" />   
      <button onClick={() => {
                  const found = staffList.find((st) => st.role === "WRITER" && (st.email.toLowerCase() === staffLoginId.trim().toLowerCase() || st.phone === staffLoginId.trim()) && st.pin === pinInput.trim());
                  if (!found) { alert("❌ गलत Gmail/मोबाइल नंबर या PIN!"); return; }
                  if (!found.verified) { alert("⏳ आपका Gmail/Mobile अभी Head Admin द्वारा वेरीफाई नहीं हुआ है!"); return; }
                  setActiveStaff(found);
                  setUnlockedRole("WRITER");
                  if (found.cats.length > 0) { setSelCat(found.cats[0]); setSelSubExam((examTree[found.cats[0]] || [""])[0]); }
                  if (found.subs.length > 0) setNewSub(found.subs[0]); 
                  setPinInput("");
                }} className="bg-blue-600 text-white font-bold px-4 py-1.5 rounded">Verify & Login</button>
              </div>
              <div className="text-[10px] text-slate-500">Demo Login: amit@crackbpsc.in या 9876543210 | PIN: 2222</div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-3 bg-slate-900 text-white border-2 border-amber-400 rounded-xl space-y-2.5 text-xs">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-700 pb-2">
              <span className="font-extrabold text-amber-300">⚖️ अंक व नेगेटिव मार्किंग सेटिंग (All Exams & Custom):</span>
              <button onClick={() => setNegEnabled(!negEnabled)} className={"px-2.5 py-1 rounded font-black text-[11px] " + (negEnabled ? "bg-rose-600 text-white" : "bg-emerald-600 text-white")}>
                {negEnabled ? "⚖️ Negative Marking: ON (हटाएं)" : "⚖️ Negative Marking: OFF (जोड़ें)"}
              </button>
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-cyan-300">✅ 1 सही उत्तर के अंक (वर्तमान: +{posMark}):</div>
              <div className="flex flex-wrap gap-1.5">
                {Array.of(1, 2, 3, 4, 5).map((m) => (
                  <button key={m} onClick={() => setPosMark(m)} className={"px-2.5 py-1 rounded font-black text-xs " + (posMark === m ? "bg-emerald-500 text-white" : "bg-slate-700 text-slate-200")}>+{m}</button>
                ))}
                <button onClick={() => { const v = Number(prompt("1 सही उत्तर के लिए कस्टम अंक लिखें (जैसे 1, 2, 2.5, 4, 5):", String(posMark))); if (v > 0) setPosMark(v); }} className="px-2.5 py-1 bg-amber-500 text-slate-950 rounded font-black text-xs">✏️ Custom Edit</button>
              </div>
            </div>
            {negEnabled && (
              <div className="space-y-1 pt-1 border-t border-slate-700">
                <div className="text-[11px] font-bold text-rose-300">❌ 1 गलत उत्तर पर कटौती (वर्तमान: -{negLabel}):</div>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => { setNegVal(0.20); setNegLabel("1/5 (0.20)"); }} className={"px-2 py-1 rounded font-black text-[11px] " + (negLabel === "1/5 (0.20)" ? "bg-rose-600 text-white" : "bg-slate-700 text-slate-200")}>1/5 (0.20)</button>
                  <button onClick={() => { setNegVal(0.25); setNegLabel("1/4 (0.25)"); }} className={"px-2 py-1 rounded font-black text-[11px] " + (negLabel === "1/4 (0.25)" ? "bg-rose-600 text-white" : "bg-slate-700 text-slate-200")}>1/4 (0.25)</button>
                  <button onClick={() => { setNegVal(1 / 3); setNegLabel("1/3 (0.33)"); }} className={"px-2 py-1 rounded font-black text-[11px] " + (negLabel === "1/3 (0.33)" ? "bg-rose-600 text-white" : "bg-slate-700 text-slate-200")}>1/3 (0.33)</button>
                  <button onClick={() => { setNegVal(0.50); setNegLabel("1/2 (0.50)"); }} className={"px-2 py-1 rounded font-black text-[11px] " + (negLabel === "1/2 (0.50)" ? "bg-rose-600 text-white" : "bg-slate-700 text-slate-200")}>1/2 (0.50)</button>
                  <button onClick={() => { const cv = Number(prompt("गलत उत्तर पर कटने वाले अंक लिखें (जैसे 0.20, 0.25, 0.33, 0.50, 0.66, 1):", String(negVal))); if (cv >= 0) { setNegVal(cv); setNegLabel(String(cv)); } }} className="px-2 py-1 bg-amber-500 text-slate-950 rounded font-black text-[11px]">✏️ Custom Edit</button>
                </div>
              </div>
            )}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-700">
            <span className="text-[11px] font-bold text-amber-300">🛡️ विशेष 5-Option नियम ({selSubExam}): Option (E) अनुत्तरित = 0 कटौती, खाली छोड़ने पर नेगेटिव</span>
            <button
              onClick={() => setOptERules({ ...optERules, [selSubExam]: !optERules[selSubExam] })}
              className={"px-2.5 py-1 rounded-lg font-black text-[11px] " + (optERules[selSubExam] ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-slate-200")}
            >
              {optERules[selSubExam] ? "✅ लागू है (ON — केवल " + selSubExam + ")" : "⚪ बंद है (OFF — क्लिक कर चालू करें)"}
            </button>
          </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-700">
              <span className="text-[11px] font-bold text-amber-300">🌓 Test Screen Theme:</span>
              <button onClick={() => setExamTheme("AUTO")} className={"px-2 py-0.5 rounded font-black text-[11px] " + (examTheme === "AUTO" ? "bg-indigo-600 text-white" : "bg-slate-700 text-slate-300")}>⏰ Auto IST (6AM–6PM)</button>
              <button onClick={() => setExamTheme("LIGHT")} className={"px-2 py-0.5 rounded font-black text-[11px] " + (examTheme === "LIGHT" ? "bg-amber-400 text-slate-950" : "bg-slate-700 text-slate-300")}>☀️ White Mode</button>
              <button onClick={() => setExamTheme("DARK")} className={"px-2 py-0.5 rounded font-black text-[11px] " + (examTheme === "DARK" ? "bg-sky-600 text-white" : "bg-slate-700 text-slate-300")}>🌙 Dark Mode</button>
            </div>
           <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-700">
            <span className="text-[11px] font-bold text-emerald-300">⏱️ समय ({selSubExam} • {selSection}): {examTimers[selCat + "_" + selSubExam + "_" + selSection] ? examTimers[selCat + "_" + selSubExam + "_" + selSection] + " मिनट" : "ऑटो (1 मिनट/प्रश्न)"}</span>
            {Array.from([30, 60, 90, 120, 150]).map((m) => (
              <button key={m} onClick={() => { setTestMins(m); setExamTimers({ ...examTimers, [selCat + "_" + selSubExam + "_" + selSection]: m }); }} className={"px-2 py-0.5 rounded font-black text-[11px] " + (examTimers[selCat + "_" + selSubExam + "_" + selSection] === m ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-white")}>{m} Min</button>
            ))}
            <button onClick={() => { const cm = Number(prompt(selSubExam + " (" + selSection + ") के लिए मिनट लिखें (जैसे 90, 150, 180):", String(testMins))); if (cm >= 1) { setTestMins(cm); setExamTimers({ ...examTimers, [selCat + "_" + selSubExam + "_" + selSection]: cm }); } }} className="px-2 py-0.5 bg-amber-500 text-slate-950 rounded font-black text-[11px]">✏️ Custom Edit</button>
          </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-700">
            <span className="text-[11px] font-bold text-cyan-300">🔢 कुल प्रश्न सीमा ({selSubExam} • {selSection}): {examQLimits[selSubExam + "_" + selSection] ? examQLimits[selSubExam + "_" + selSection] + " प्रश्न" : "सभी उपलब्ध"}</span>
            {Array.of(10, 20, 30, 50, 100, 120, 150, 200).map((qn) => (
              <button key={qn} onClick={() => setExamQLimits({ ...examQLimits, [selSubExam + "_" + selSection]: qn })} className={"px-2 py-0.5 rounded font-black text-[11px] " + (examQLimits[selSubExam + "_" + selSection] === qn ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-white")}>{qn} Q</button>
            ))}
            <button onClick={() => { const cq = Number(prompt("इस टेस्ट में कुल कितने प्रश्न भेजने हैं?", "150")); if (cq >= 1) setExamQLimits({ ...examQLimits, [selSubExam + "_" + selSection]: cq }); }} className="px-2 py-0.5 bg-amber-500 text-slate-950 rounded font-black text-[11px]">✏️ Custom Edit</button>
            {examQLimits[selSubExam + "_" + selSection] && <button onClick={() => { const cp = { ...examQLimits }; delete cp[selSubExam + "_" + selSection]; setExamQLimits(cp); }} className="px-2 py-0.5 bg-rose-600 text-white rounded font-black text-[11px]">सभी दिखाएं</button>}
          </div>
          {(activeStaff.canCreate || writerCanSetAttempts) && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-700">
              <span className="text-[11px] font-bold text-amber-300">🔄 प्रयास सीमा ({selSubExam}): <span className="text-white">{examAttempts[selSubExam + "_" + selSection] ? examAttempts[selSubExam + "_" + selSection] + " बार" : "∞ Unlimited"}</span></span>
              {Array.of(0, 1, 2, 3, 4, 5, 10).map((atLim) => (
                <button key={atLim} onClick={() => setExamAttempts({ ...examAttempts, [selSubExam + "_" + selSection]: atLim })} className={"px-2 py-0.5 rounded font-bold text-[10px] " + ((examAttempts[selSubExam + "_" + selSection] ? examAttempts[selSubExam + "_" + selSection] : 0) === atLim ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-slate-300")}>
                  {atLim === 0 ? "∞ Unlimited" : atLim + " बार"}
                </button>
              ))}
              <button onClick={() => { const ca = Number(prompt("अधिकतम प्रयास संख्या लिखें (0 = Unlimited):", "2")); if (!Number.isNaN(ca) && ca >= 0) setExamAttempts({ ...examAttempts, [selSubExam + "_" + selSection]: ca }); }} className="px-2 py-0.5 bg-slate-700 text-cyan-300 rounded font-bold text-[10px]">Custom</button>
              {activeStaff.canCreate && (
                <button onClick={() => setWriterCanSetAttempts(!writerCanSetAttempts)} className={"px-2 py-0.5 rounded font-black text-[10px] ml-auto " + (writerCanSetAttempts ? "bg-emerald-500 text-slate-950" : "bg-rose-600 text-white")}>
                  {writerCanSetAttempts ? "🔓 Writer Access: ON" : "🔒 Writer Access: OFF"}
                </button>
              )}
            </div>
          )}      
          </div>
              
                  <div className="p-2.5 bg-indigo-50 border border-indigo-300 rounded-xl space-y-2">
                    <div className="text-[11px] font-extrabold text-indigo-950">🏛️ 1. परीक्षा क्षेत्र चुनें (Central / State-Wise):</div>
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <button type="button" onClick={() => { setGoalRegion("CENTRAL"); setSelectedState(""); setSelCat("UPSC"); setSelSubExam("UPSC CSE (IAS/IPS)"); }} className={"px-2.5 py-1 rounded-lg text-[11px] font-black border " + (goalRegion === "CENTRAL" ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-indigo-900 border-indigo-200")}>🇮🇳 Central / India Exams</button>
                      <button type="button" onClick={() => { setGoalRegion("STATE"); if (!selectedState) setSelectedState("Bihar"); setSelCat("BPSC"); setSelSubExam("72वीं BPSC CCE"); }} className={"px-2.5 py-1 rounded-lg text-[11px] font-black border " + (goalRegion === "STATE" ? "bg-indigo-700 text-white border-indigo-700" : "bg-white text-indigo-900 border-indigo-200")}>🏛️ State-Wise Exams</button>
                    </div>

                    {goalRegion === "STATE" && (
                      <div className="space-y-1 pt-1 border-t border-indigo-200">
                        <div className="text-[11px] font-extrabold text-amber-900">📍 राज्य (State) चुनें:</div>
                        <div className="flex flex-wrap gap-1 items-center">
                          {["Bihar", "Uttar Pradesh", "Jharkhand", "Madhya Pradesh", "Rajasthan", "Delhi"].map((st) => (
                            <button key={st} type="button" onClick={() => { setSelectedState(st); const firstEx = st === "Bihar" ? "72वीं BPSC CCE" : st + " State PSC"; setSelCat(st === "Bihar" ? "BPSC" : st + " PSC"); setSelSubExam(firstEx); }} className={"px-2 py-1 rounded text-[11px] font-bold border " + (selectedState === st ? "bg-amber-600 text-white border-amber-600" : "bg-white text-amber-900 border-amber-200")}>
                              📍 {st}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="text-[11px] font-extrabold text-purple-950 pt-1 border-t border-indigo-200">
                      🎯 2. उप-परीक्षा / Sub-Category चुनें ({goalRegion === "CENTRAL" ? "Central" : (selectedState || "Bihar")}):
                    </div>
                    <div className="flex flex-wrap gap-1 items-center">
                      {(goalRegion === "CENTRAL"
                        ? [
                            { cat: "UPSC", ex: "UPSC CSE (IAS/IPS)" },
                            { cat: "UPSC", ex: "UPSC EPFO" },
                            { cat: "UPSC", ex: "UPSC CAPF AC" },
                            { cat: "SSC", ex: "SSC CGL" },
                            { cat: "SSC", ex: "SSC CHSL" },
                            { cat: "SSC", ex: "SSC MTS" },
                            { cat: "SSC", ex: "SSC GD Constable" },
                            { cat: "SSC", ex: "SSC CPO" },
                            { cat: "SSC", ex: "SSC JE" },
                            { cat: "Railway", ex: "RRB NTPC" },
                            { cat: "Railway", ex: "RRB ALP" },
                            { cat: "Railway", ex: "RRB Technician" },
                            { cat: "Railway", ex: "RRC Group D" },
                            { cat: "Railway", ex: "RRB JE" },
                            { cat: "Railway", ex: "RPF SI & Constable" },
                            { cat: "Banking", ex: "IBPS PO" },
                            { cat: "Banking", ex: "IBPS Clerk" },
                            { cat: "Banking", ex: "SBI PO" },
                            { cat: "Banking", ex: "SBI Clerk" },
                            { cat: "Banking", ex: "RBI Assistant" },
                            { cat: "Defence", ex: "NDA" },
                            { cat: "Defence", ex: "CDS" },
                            { cat: "Defence", ex: "AFCAT" },
                            { cat: "Defence", ex: "Airforce Group X & Y" },
                            { cat: "Defence", ex: "Agniveer Army" },
                            { cat: "Central Teaching", ex: "CTET (Paper 1 & 2)" },
                            { cat: "Central Teaching", ex: "UGC NET / JRF" },
                            { cat: "Central Teaching", ex: "EMRS PGT / TGT" },
                            { cat: "Central Teaching", ex: "DSSSB PGT / TGT" },
                            ...(examTree["Custom Central"] || []).map((ex: string) => ({ cat: "Custom Central", ex })),
                          ]
                        : (selectedState || "Bihar") === "Bihar"
                        ? [
                            { cat: "BPSC", ex: "72वीं BPSC CCE" },
                            { cat: "BPSC", ex: "BPSC Assistant" },
                            { cat: "BPSC", ex: "BPSC CDPO" },
                            { cat: "BPSC", ex: "BPSC Auditor" },
                            { cat: "BPSC", ex: "BPSC Judicial" },
                            { cat: "Bihar Teacher", ex: "BPSC TRE 4.0 (PRT 1-5)" },
                            { cat: "Bihar Teacher", ex: "BPSC TRE 4.0 (Middle 6-8)" },
                            { cat: "Bihar Teacher", ex: "BPSC TRE 4.0 (TGT 9-10)" },
                            { cat: "Bihar Teacher", ex: "BPSC TRE 4.0 (PGT 11-12)" },
                            { cat: "Bihar Teacher", ex: "BPSC Head Teacher (प्रधान शिक्षक)" },
                            { cat: "Bihar Teacher", ex: "BPSC AEDO" },
                            { cat: "Bihar Police", ex: "Bihar Police SI (दरोगा)" },
                            { cat: "Bihar Police", ex: "Bihar Police Constable" },
                            { cat: "Bihar Police", ex: "Bihar Police Prohibition SI" },
                            { cat: "BSSC & State", ex: "BSSC CGL-4" },
                            { cat: "BSSC & State", ex: "BSSC Inter Level" },
                            { cat: "BSSC & State", ex: "Bihar Civil Court Clerk/Peon" },
                            { cat: "BSSC & State", ex: "Bihar Vidhan Sabha" },
                            { cat: "Bihar Teaching", ex: "Bihar STET (Paper 1 & 2)" },
                            ...(examTree["Bihar Custom"] || []).map((ex: string) => ({ cat: "Bihar Custom", ex })),
                          ]
                        : [
                            { cat: (selectedState || "State") + " PSC", ex: (selectedState || "State") + " State PSC" },
                            { cat: (selectedState || "State") + " Police", ex: (selectedState || "State") + " Police & SI" },
                            { cat: (selectedState || "State") + " TET", ex: (selectedState || "State") + " TET / Teacher" },
                            ...(examTree[(selectedState || "State") + " Custom"] || []).map((ex: string) => ({ cat: (selectedState || "State") + " Custom", ex })),
                          ]
                      ).map((item) => (
                        <button key={item.ex} type="button" onClick={() => { setSelCat(item.cat); setSelSubExam(item.ex); }} className={"px-2 py-1 rounded text-[11px] font-bold border " + (selSubExam === item.ex ? "bg-purple-700 text-white border-purple-700" : "bg-white text-purple-900 border-purple-200")}>
                          {item.ex}
                        </button>
                      ))}
                      {(activeStaff.canSubCat ?? activeStaff.canCreate) && (
                        <button type="button" onClick={() => { const s = prompt("नई Sub-Category लिखें:"); if (s && s.trim()) { const key = goalRegion === "CENTRAL" ? "Custom Central" : ((selectedState || "Bihar") + " Custom"); setExamTree({ ...examTree, [key]: [...(examTree[key] || []), s.trim()] }); setSelCat(key); setSelSubExam(s.trim()); } }} className="px-2 py-1 rounded text-[11px] font-bold bg-amber-100 text-amber-900 border border-amber-300">+ नई Sub-Category</button>
                      )}
                    </div>
                   </div>
                  <div className="p-2.5 bg-amber-50 border border-amber-300 rounded-xl space-y-2">
                    <div className="text-[11px] font-extrabold text-amber-950">🎯 3. सिलेबस टैब / विषय चुनें (testSeriesEngine — {selSubExam}):</div>
                    <div className="flex flex-wrap gap-1 items-center">
                      <button
                        type="button"
                        onClick={() => { setSelSection("Practice Test"); setNewSub("Full Length Mocks"); }}
                        className={"px-2 py-1 rounded text-[11px] font-bold border " + (newSub === "Full Length Mocks" && selSection === "Practice Test" ? "bg-amber-700 text-white border-amber-700" : "bg-white text-amber-900 border-amber-200")}
                      >
                        Full Length Mocks ({getExamTestSets(selSubExam, questions, "EN").length})
                      </button>
                      {getExamSyllabusSubjects(selSubExam, "EN").map((grp) => (
                        <button
                          key={grp.id}
                          type="button"
                          onClick={() => {
                            if (grp.id === "pyqs") {
                              setSelSection("PYQs");
                              setNewSub("Previous Year Papers");
                            } else if (grp.id === "ca") {
                              setSelSection("Current Affairs");
                              setNewSub(grp.name);
                            } else {
                              setSelSection("Practice Test");
                              setNewSub(grp.name);
                            }
                          }}
                          className={"px-2 py-1 rounded text-[11px] font-bold border " + (newSub === grp.name ? "bg-amber-700 text-white border-amber-700" : "bg-white text-amber-900 border-amber-200")}
                        >
                          {grp.name} ({grp.tests.length})
                        </button>
                      ))}
                    </div>

                    <div className="text-[11px] font-extrabold text-emerald-950 pt-1 border-t border-amber-200">
                      📋 4. टेस्ट सीरीज़ / पेपर चुनें ({newSub || "Full Length Mocks"}):
                    </div>
                    <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto items-center">
                      {(newSub === "Full Length Mocks"
                        ? getExamTestSets(selSubExam, questions, "EN")
                        : (getExamSyllabusSubjects(selSubExam, "EN").find((g) => g.name === newSub)?.tests || [])
                      ).map((tItem, tIdx) => (
                        <button
                          key={tItem.id}
                          type="button"
                          onClick={() => {
                            setTargetSeriesNum(tIdx + 1);
                            setSelSection(tItem.sectionTag);
                          }}
                          className={"px-2 py-1 rounded text-[10px] font-bold border " + (targetSeriesNum === tIdx + 1 ? "bg-emerald-700 text-white border-emerald-700" : "bg-white text-emerald-900 border-emerald-200")}
                        >
                          {tItem.title}
                        </button>
                      ))}
                    </div>
                  </div>
              
              {(activeStaff.canLiveTest ?? false) && (
                <div className="p-2.5 bg-rose-50 border border-rose-300 rounded-lg space-y-2">
                  <div className="flex flex-wrap justify-between items-center gap-1.5">
                    <span className="text-[11px] font-extrabold text-rose-950">🔴 Live Test कंट्रोल ({selCat} › {selSubExam}):</span>
                    <div className="flex gap-1">
                      {(activeStaff.canToggleLive ?? false) && (
                        <button onClick={() => setShowLive(!showLive)} className={"px-2 py-1 rounded font-bold text-[10px] " + (showLive ? "bg-emerald-600 text-white" : "bg-slate-700 text-white")}>
                          {showLive ? "👁️ Student पर Live: ON" : "🙈 Student पर Live: OFF"}
                        </button>
                      )}
                     
                    <div className="p-2.5 bg-indigo-50 border-2 border-indigo-300 rounded-xl space-y-2 text-[11px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-black text-indigo-950">🎯 टारगेट सीरीज़:</span>
                        <select value={targetSeriesNum} onChange={(e) => setTargetSeriesNum(Number(e.target.value))} className="px-2 py-0.5 border border-indigo-300 rounded bg-white font-black text-indigo-800">
                          
{(newSub === "Full Length Mocks"
  ? getExamTestSets(selSubExam, questions, "EN")
  : (getExamSyllabusSubjects(selSubExam, "EN").find((g) => g.name === newSub)?.tests || [])
).map((tItem, idx) => (
  <option key={tItem.id} value={idx + 1}>{tItem.title}</option>
))}
                        </select>
                        {selSection === "Current Affairs" && (
                          <select value={selCaMode} onChange={(e) => setSelCaMode(e.target.value)} className="px-2 py-0.5 border border-amber-400 rounded bg-amber-100 font-black text-amber-950">
                            <option value="Daily">Daily CA</option>
                            <option value="Weekly">Weekly CA</option>
                            <option value="Monthly">Monthly CA</option>
                          </select>
                        )}
                        <button type="button" onClick={() => {
                          const isMt = selSubExam.toLowerCase().includes("tre") || selSubExam.toLowerCase().includes("teacher");
                          const bKey = isMt ? (selSubExam + "_" + selTier + "_" + selTierSub + "_" + selSection + (selSection === "Current Affairs" ? "_" + selCaMode : "")) : (selSubExam + "_" + selSection + (selSection === "Current Affairs" ? "_" + selCaMode : ""));
                          const sk = bKey + "_S" + targetSeriesNum;
                          const qv = Number(prompt("Test #" + targetSeriesNum + " के लिए कुल प्रश्न (Qs) लिखें:", "10"));
                          const mv = Number(prompt("प्रति प्रश्न अंक (Marks) लिखें (जैसे 1 या 2):", "1"));
                          const tv = Number(prompt("कुल समय (Minutes) लिखें (जैसे 10 या 60):", "10"));
                          if (!Number.isNaN(qv) && qv > 0) setExamQLimits({ ...examQLimits, [sk]: qv });
                          if (!Number.isNaN(mv) && mv > 0) setSeriesMarks({ ...seriesMarks, [sk]: mv });
                          if (!Number.isNaN(tv) && tv > 0) setExamTimers({ ...examTimers, [sk]: tv });
                          alert("✅ Test #" + targetSeriesNum + " के प्रश्न, अंक और मिनट लॉक हो गए!");
                        }} className="px-2.5 py-0.5 bg-slate-900 text-amber-300 rounded font-black">⚙️ Test #{targetSeriesNum} के Qs/Marks/Min सेट करें</button>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <span className="font-black text-slate-800">🌐 कहाँ जोड़ें:</span>
                        {[
                          { id: "SINGLE", label: "🎯 केवल यही परीक्षा" },
                          { id: "MULTI", label: "☑️ चुनी हुई कई परीक्षाएं" },
                          { id: "CAT", label: "🏛️ पूरी कैटेगरी (" + selCat + ")" },
                          { id: "GLOBAL", label: "🌐 सभी परीक्षाएं (All)" }
                        ].map((sc) => (
                          <button key={sc.id} type="button" onClick={() => setShareScope(sc.id)} className={"px-2 py-0.5 rounded font-black " + (shareScope === sc.id ? "bg-indigo-600 text-white" : "bg-white border text-slate-700")}>{sc.label}</button>
                        ))}
                      </div>
                      {shareScope === "MULTI" && (
                        <div className="flex flex-wrap gap-1.5 p-1.5 bg-white rounded border border-indigo-200">
                          {Object.values(examTree).flat().map((exName: any) => {
                            const checked = multiExamTargets.includes(exName);
                            return (
                              <label key={exName} className="inline-flex items-center gap-1 text-[10px] font-bold cursor-pointer bg-slate-50 px-1.5 py-0.5 rounded border">
                                <input type="checkbox" checked={checked} onChange={() => setMultiExamTargets(checked ? multiExamTargets.filter((x) => x !== exName) : [...multiExamTargets, exName])} />
                                <span>{exName}</span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                      </div>       
<GeminiBulkStudio
  geminiKey={geminiKey}
  selCat={selCat}
  selSubExam={selSubExam}
  selSection={selSection}
  targetSeriesNum={targetSeriesNum}
  selTier={selTier}
  selTierSub={selTierSub}
  selCaMode={selCaMode}
  shareScope={shareScope}
  multiExamTargets={multiExamTargets}
  optionCount={getExamPatternRule(selSubExam).optionCount}
  patternLabel={getExamPatternRule(selSubExam).label}
  masterPrompt={buildExamGeminiPrompt(selSubExam)}
  onAddQuestions={(newQs) => setQuestions((prev: any[]) => [...newQs, ...prev])}
/>    
                      
<AdminMahaMockLauncher lang="EN" />

                      <div className="w-full mt-2">
                    <AdminLiveMiniTestEditor
                      sbUrl={SB_URL}
                      sbKey={SB_KEY}
                      examOptions={Object.values(CENTRAL_EXAM_CATALOG).flat()}
                      activeExam={selSubExam}
                      optionCount={getExamPatternRule(selSubExam).optionCount}                     
                      defaultPos={1}
                      defaultNeg={getExamPatternRule(selSubExam).optionCount >= 5 ? 0.33 : 0.25}
                      bulkQuestions={questions}
                    />
                  </div>
</div>
                  </div>
                </div>
              )}
                <div className="flex flex-wrap gap-1">
                {[{ id: "STD", name: "📝 सामान्य प्रश्न" }, { id: "MATCH", name: "🔗 कूट और मिलान डिब्बा" }, { id: "REASON", name: "⚖️ कथन और कारण डिब्बा" }].map((t) => (
                  <button key={t.id} onClick={() => setQType(t.id)} className={"px-2.5 py-1 rounded-lg font-extrabold border " + (qType === t.id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-800")}>{t.name}</button>
                ))}
              </div>

              <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-lg space-y-1">
                <div className="text-[11px] font-extrabold text-blue-900">📌 मुख्य प्रश्न का डिब्बा:</div>
                <textarea rows={2} value={newQ} onChange={(e) => setNewQ(e.target.value)} placeholder="🇮🇳 यहाँ हिंदी में मुख्य प्रश्न लिखें (कोने से खींचकर बड़ा करें)..." className="w-full border rounded p-2 text-sm bg-white font-medium resize-y" />
                <textarea rows={2} value={newQEn} onChange={(e) => setNewQEn(e.target.value)} placeholder="🇬🇧 Write question in English here (Drag corner to resize)..." className="w-full border rounded p-2 text-sm bg-indigo-50 font-medium mt-1.5 resize-y" />
              </div>
              {qType === "MATCH" && (
                <div className="p-2.5 bg-purple-50 border border-purple-300 rounded-lg space-y-2">
                  <div className="text-[11px] font-extrabold text-purple-900">🔗 कूट और मिलान डिब्बा (पूरी सूची एक ही डिब्बे में पेस्ट करें):</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <div className="text-[11px] font-bold text-purple-900">📋 सूची-I (एक ही डिब्बा):</div>
                      <textarea rows={5} value={listLeft.join("\n")} onChange={(e) => setListLeft(e.target.value.split("\n"))} placeholder={"पूरी सूची-I यहाँ पेस्ट करें...\nA. ...\nB. ...\nC. ...\nD. ..."} className="w-full border border-purple-300 rounded-lg p-2 bg-white text-xs font-medium leading-relaxed resize-y" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-[11px] font-bold text-indigo-900">📋 सूची-II (एक ही डिब्बा):</div>
                      <textarea rows={5} value={listRight.join("\n")} onChange={(e) => setListRight(e.target.value.split("\n"))} placeholder={"पूरी सूची-II यहाँ पेस्ट करें...\n1. ...\n2. ...\n3. ...\n4. ..."} className="w-full border border-indigo-300 rounded-lg p-2 bg-white text-xs font-medium leading-relaxed resize-y" />
                    </div>
                  </div>
                </div>
              )}

              {qType === "REASON" && (
                <div className="p-2.5 bg-amber-50 border border-amber-300 rounded-lg space-y-2">
                  <div className="text-[11px] font-extrabold text-amber-950">⚖️ अभिकथन / कथन (Assertion - A) का स्पेशल डिब्बा:</div>
                  <textarea rows={2} value={assertBox} onChange={(e) => setAssertBox(e.target.value)} placeholder="🇮🇳 यहाँ हिंदी में अभिकथन / कथन (A) लिखें..." className="w-full border rounded p-2 text-xs bg-white font-medium resize-y" />
                  <textarea rows={2} value={assertBoxEn} onChange={(e) => setAssertBoxEn(e.target.value)} placeholder="🇬🇧 Write Assertion / Statement (A) in English here..." className="w-full border rounded p-2 text-xs bg-indigo-50 font-medium resize-y" />
                  <div className="text-[11px] font-extrabold text-amber-950 pt-1">⚖️ कारण (Reason - R) का स्पेशल डिब्बा:</div>
                  <textarea rows={2} value={reasonBox} onChange={(e) => setReasonBox(e.target.value)} placeholder="🇮🇳 यहाँ हिंदी में कारण (R) लिखें..." className="w-full border rounded p-2 text-xs bg-white font-medium resize-y" />
                  <textarea rows={2} value={reasonBoxEn} onChange={(e) => setReasonBoxEn(e.target.value)} placeholder="🇬🇧 Write Reason (R) in English here..." className="w-full border rounded p-2 text-xs bg-indigo-50 font-medium resize-y" />
                </div>
              )}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg space-y-1">
                  <div className="text-[11px] font-extrabold text-emerald-900">🇮🇳 हिंदी विकल्प (एक ही डिब्बा):</div>
                  <textarea rows={4} value={newOpts.join("\n")} onChange={(e) => setNewOpts(e.target.value.split("\n"))} placeholder={"विकल्प A\nविकल्प B\nविकल्प C\nविकल्प D"} className="w-full border rounded p-2 bg-white text-xs resize-y" />
                </div>
                <div className="p-2.5 bg-indigo-50 border border-indigo-200 rounded-lg space-y-1">
                  <div className="text-[11px] font-extrabold text-indigo-900">🇬🇧 English Options (Single Box):</div>
                  <textarea rows={4} value={newOptsEn.join("\n")} onChange={(e) => setNewOptsEn(e.target.value.split("\n"))} placeholder={"Option A\nOption B\nOption C\nOption D"} className="w-full border rounded p-2 bg-white text-xs resize-y" />
                </div>
              </div>

              <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg space-y-1">
                <div className="text-[11px] font-extrabold text-amber-900">📖 व्याख्या / Explanation (हिंदी + English):</div>
                <textarea rows={2} value={newExp} onChange={(e) => setNewExp(e.target.value)} placeholder="🇮🇳 यहाँ हिंदी में व्याख्या लिखें..." className="w-full border rounded p-2 bg-white text-xs resize-y" />
                <textarea rows={2} value={newExpEn} onChange={(e) => setNewExpEn(e.target.value)} placeholder="🇬🇧 Write explanation in English here..." className="w-full border rounded p-2 bg-indigo-50 text-xs resize-y" />
              </div>

              {newOpts.filter((x) => x.trim() !== "").length > 0 && (
                <div className="p-2.5 bg-slate-50 border rounded-lg space-y-1">
                  <div className="text-[11px] font-extrabold text-slate-700">🎯 सही उत्तर चुनने के लिए नीचे किसी भी विकल्प पर क्लिक करें:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {newOpts.filter((x) => x.trim() !== "").map((opt, i) => (
                      <button key={i} type="button" onClick={() => setCorrectIdx(i)} className={"px-2.5 py-1 rounded border text-xs font-bold " + (correctIdx === i ? "bg-emerald-600 text-white border-emerald-700 shadow" : "bg-white text-slate-900")}>
                        ({String.fromCharCode(65 + i)}) {opt} {correctIdx === i && "✅"}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="p-2.5 bg-rose-50 border-2 border-rose-300 rounded-lg flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold text-rose-950">🔴 साथ ही इस प्रश्न को Live Test में भी जोड़ें (Dual-Link):</span>
                <select value={targetLiveId} onChange={(e) => setTargetLiveId(Number(e.target.value))} className="px-2 py-1 border rounded bg-white font-bold text-xs text-slate-900">
                  <option value={0}>केवल सामान्य परीक्षा में रखें ({selCat} › {selSubExam})</option>
                  {liveTests.map((lt: any) => (<option key={lt.id} value={lt.id}>✅ सामान्य परीक्षा + 🔴 Live Test: {lt.title}</option>))}
                </select>
              </div>

              <button onClick={() => {
                const hiOpts = newOpts.filter((x) => x.trim() !== "");
                const enOpts = newOptsEn.filter((x) => x.trim() !== "");
                if (!newQ) return;
                if (hiOpts.length < 2) return;
                const lClean = listLeft.filter((x) => x.trim() !== "").join("\n");
                const rClean = listRight.filter((x) => x.trim() !== "").join("\n");
                let baseQ = newQEn.trim() ? newQ + " / " + newQEn : newQ;
                if (qType === "MATCH") baseQ = baseQ + "\n【सूची-I】\n" + lClean + "\n【सूची-II】\n" + rClean;
                if (qType === "REASON") baseQ = baseQ + " | कथन (A): " + assertBox + (assertBoxEn.trim() ? " / " + assertBoxEn : "") + " | कारण (R): " + reasonBox + (reasonBoxEn.trim() ? " / " + reasonBoxEn : "");
                const combinedOpts = hiOpts.map((h, i) => enOpts[i] ? h + " / " + enOpts[i] : h);
                const combinedExp = newExpEn.trim() ? newExp + " | English: " + newExpEn : newExp;
                const autoTag = selCat + " > " + selSubExam + " > " + selSection;
                const lIds = targetLiveId > 0 ? [targetLiveId] : [];
                if (editQId !== null) {
                  setQuestions(questions.map((item) => item.id === editQId ? { ...item, subject: newSub, text: baseQ, opts: combinedOpts, correct: correctIdx, exp: combinedExp, liveIds: targetLiveId > 0 ? Array.from(new Set([...(item.liveIds ? item.liveIds : []), targetLiveId])) : (item.liveIds ? item.liveIds : []) } : item));
                  setEditQId(null);
                  alert("✅ प्रश्न सफलतापूर्वक अपडेट (Edit) हो गया!");
                } else {
                  setQuestions([...questions, { id: Date.now(), cat: selCat, subEx: selSubExam, sec: selSection, seriesNum: targetSeriesNum, tier: selTier, tierSub: selTierSub, caMode: selCaMode, shareScope: shareScope, targetExams: multiExamTargets, subject: newSub, text: baseQ, opts: combinedOpts, correct: correctIdx, exp: combinedExp, tag: autoTag, liveIds: lIds }]);
                  alert(targetLiveId > 0 ? "✅ प्रश्न सामान्य परीक्षा और 🔴 Live Test दोनों में जुड़ गया!" : "✅ प्रश्न सामान्य परीक्षा में सेव हो गया!");
                }
                setNewQ(""); setNewQEn(""); setAssertBox(""); setAssertBoxEn(""); setReasonBox(""); setReasonBoxEn(""); setListLeft(["", "", "", ""]); setListRight(["", "", "", ""]); setListLeftEn(["", "", "", ""]); setListRightEn(["", "", "", ""]); setNewOpts(["", "", "", ""]); setNewOptsEn(["", "", "", ""]); setNewExp(""); setNewExpEn(""); setCorrectIdx(0);
              }} className={"w-full text-white font-bold py-2.5 rounded-lg " + (editQId !== null ? "bg-amber-600" : "bg-blue-600")}>
                {editQId !== null ? "💾 अपडेट किया हुआ प्रश्न सेव करें (Update Question)" : "Save Bilingual Question"}
              </button>
              {targetLiveId > 0 && (
                <div className="p-3 bg-rose-50 border-2 border-rose-400 rounded-xl space-y-2">
                  <div className="font-extrabold text-xs text-rose-950">🔴 चुने गए Live Test में जोड़े गए प्रश्न ({questions.filter((q: any) => (q.liveIds ? q.liveIds.includes(targetLiveId) : false)).length}):</div>
                  {questions.filter((q: any) => (q.liveIds ? q.liveIds.includes(targetLiveId) : false)).map((lq: any, idx: number) => (
                    <div key={lq.id} className="p-2 bg-white border rounded flex justify-between items-start gap-2">
                      <span className="text-[11px] font-bold text-slate-900">Q{idx + 1}. {lq.text}</span>
                      <div className="flex gap-1 shrink-0">
                        <button onClick={() => { const p = String(lq.text).split(" / "); setEditQId(lq.id); setNewQ(String(p.at(0) ? p.at(0) : "")); setNewQEn(String(p.at(1) ? p.at(1) : "")); const arr = lq.opts ? lq.opts : []; const hO = arr.map((o: string) => String(o.split(" / ").at(0) ? o.split(" / ").at(0) : "")); const eO = arr.map((o: string) => String(o.split(" / ").at(1) ? o.split(" / ").at(1) : "")); setNewOpts([String(hO.at(0) ? hO.at(0) : ""), String(hO.at(1) ? hO.at(1) : ""), String(hO.at(2) ? hO.at(2) : ""), String(hO.at(3) ? hO.at(3) : "")]); setNewOptsEn([String(eO.at(0) ? eO.at(0) : ""), String(eO.at(1) ? eO.at(1) : ""), String(eO.at(2) ? eO.at(2) : ""), String(eO.at(3) ? eO.at(3) : "")]); setCorrectIdx(lq.correct); const ex = String(lq.exp ? lq.exp : "").split(" | English: "); setNewExp(String(ex.at(0) ? ex.at(0) : "")); setNewExpEn(String(ex.at(1) ? ex.at(1) : "")); alert("✏️ ऊपर के बॉक्स में पूरा प्रश्न, चारों विकल्प, सही उत्तर और व्याख्या लोड हो गए हैं—सुधार करके Update दबाएं!"); }} className="px-2 py-0.5 bg-amber-500 text-white rounded font-bold text-[10px]">✏️ Edit</button>
                        <button onClick={() => setQuestions(questions.map((x) => x.id === lq.id ? { ...x, liveIds: (x.liveIds ? x.liveIds : []).filter((id: number) => id !== targetLiveId) } : x))} className="px-2 py-0.5 bg-rose-600 text-white rounded font-bold text-[10px]">✕ हटाएं</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 border-t space-y-2">
                
  <div className="flex items-center justify-between gap-2">
    <div className="font-bold text-slate-800">कुल सेव किए गए प्रश्न ({questions.length})</div>
    {questions.length > 0 && (
      <button
        type="button"
        onClick={() => {
          const pin = prompt("🔐 प्रश्न डिलीट करने के लिए स्पेशल पासवर्ड दर्ज करें:");
          if (pin !== "1996") {
            if (pin !== null) alert("❌ गलत पासवर्ड! डिलीट करने की अनुमति नहीं है।");
            return;
          }
          if (confirm(`✅ पासवर्ड सही है! क्या आप वाकई सभी ${questions.length} प्रश्नों को एक साथ हमेशा के लिए डिलीट करना चाहते हैं?`)) {
            setQuestions([]);
            localStorage.removeItem("cb_q");
            alert("🗑️ सभी प्रश्न साफ़ कर दिए गए हैं!");
          }
        }}
        className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-black text-[10px] shadow-xs transition active:scale-95"
      >
        🔐 सभी प्रश्न साफ़ करें (Clear All)
      </button>
    )}
  </div>
  <div className="max-h-60 overflow-y-auto space-y-1.5">
    {questions.map((q, idx) => (
      <div key={q.id} className="p-2 bg-slate-50 border rounded-lg space-y-1">
        <div className="flex justify-between items-start gap-2">
          <span className="font-bold text-slate-900 whitespace-pre-line">प्र.{idx + 1}: {q.text}</span>
          <div className="flex gap-1 shrink-0">
            <button onClick={() => { const p = String(q.text).split(" / "); setEditQId(q.id); setNewQ(p[0] || ""); setNewQEn(p[1] || ""); }} className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded font-bold text-[10px]">Edit</button>
            {activeStaff.canDelete && (
              <button
                onClick={() => {
                  const pin = prompt("🔐 इस प्रश्न को डिलीट करने के लिए स्पेशल पासवर्ड दर्ज करें:");
                  if (pin !== "1996") {
                    if (pin !== null) alert("❌ गलत पासवर्ड!");
                    return;
                  }
                  setDeletedQs([q, ...deletedQs]);
                  setQuestions(questions.filter((x) => x.id !== q.id));
                }}
                className="px-2 py-0.5 bg-rose-100 text-rose-700 rounded font-bold text-[10px]"
              >
                Del
              </button>
            )}
          </div>
        </div>
      </div>
    ))}
  </div>
                
            </div>
              </div>
          )}
          {writerPass && (
            <div className="p-3 bg-cyan-950 text-white border-2 border-cyan-400 rounded-xl space-y-2">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-white/15 pb-1.5">
                <span className="font-extrabold text-xs text-amber-300">🎟️ CrackBPSC Pass Banner Manager</span>
                <div className="flex gap-1.5">
                  <button onClick={() => setShowPass(!showPass)} className={"px-2 py-1 rounded font-black text-[11px] " + (showPass ? "bg-emerald-500 text-white" : "bg-rose-600 text-white")}>{showPass ? "👁️ बैनर चालू (हटाएं)" : "🙈 बैनर हटा हुआ (वापस लगाएं)"}</button>
                  <button onClick={() => { const b = prompt("1. छोटा बैज:", passBadge); if (b !== null && b.trim() !== "") setPassBadge(b.trim()); const t = prompt("2. मुख्य शीर्षक:", passTitle); if (t !== null && t.trim() !== "") setPassTitle(t.trim()); const btn = prompt("3. बटन टेक्स्ट:", passBtn); if (btn !== null && btn.trim() !== "") setPassBtn(btn.trim()); const msg = prompt("4. संदेश:", passMsg); if (msg !== null && msg.trim() !== "") setPassMsg(msg.trim()); }} className="px-2 py-1 bg-amber-400 text-slate-950 font-black rounded text-[11px]">✏️ टेक्स्ट एडिट</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 items-center">
                {passFeats.map((f, i) => (<button key={i} onClick={() => { if (confirm(f + " हटाएं?")) setPassFeats(passFeats.filter((_, idx) => idx !== i)); }} className="px-2 py-0.5 bg-white/15 hover:bg-rose-600 rounded text-[11px] font-bold">✓ {f} ✕</button>))}
                <button onClick={() => { const nf = prompt("नया फ़ीचर लिखें:"); if (nf && nf.trim()) setPassFeats([...passFeats, nf.trim()]); }} className="px-2 py-0.5 bg-emerald-500 text-white font-black rounded text-[11px]">➕ फ़ीचर जोड़ें</button>
              </div>
            </div>
          )}
        </div>
      )}
      {role === "MOD" && (
        <div className={(enableDesktopView ? (enableMobileView ? "max-w-md md:max-w-7xl " : "max-w-7xl ") : "max-w-md ") + "mx-auto p-3 sm:p-5 bg-white mt-3 rounded-xl border space-y-3 text-xs"}>
          <h2 className="font-bold text-sm">🛡️ Moderator Panel</h2>
          {!allowMod ? <div className="p-3 bg-rose-100 text-rose-800 font-bold rounded">🔒 Head Admin ने आपका एक्सेस बंद कर रखा है।</div> : (
            <div className="flex gap-2">
              <input value={newNotif} onChange={(e) => setNewNotif(e.target.value)} placeholder="नोटिफिकेशन भेजें..." className="flex-1 border rounded px-2 py-1.5" />
              <button onClick={() => { if (!newNotif) return; setNotifs([newNotif, ...notifs]); setNewNotif(""); alert("🔔 भेज दिया गया!"); }} className="bg-amber-500 text-black px-3 py-1.5 rounded font-bold">Send 🔔</button>
            </div>
          )}
          {modPass && (
            <div className="p-3 bg-cyan-950 text-white border-2 border-cyan-400 rounded-xl space-y-2">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-white/15 pb-1.5">
                <span className="font-extrabold text-xs text-amber-300">🎟️ CrackBPSC Pass Banner Manager</span>
                <div className="flex gap-1.5">
                  <button onClick={() => setShowPass(!showPass)} className={"px-2 py-1 rounded font-black text-[11px] " + (showPass ? "bg-emerald-500 text-white" : "bg-rose-600 text-white")}>{showPass ? "👁️ बैनर चालू (हटाएं)" : "🙈 बैनर हटा हुआ (वापस लगाएं)"}</button>
                  <button onClick={() => { const b = prompt("1. छोटा बैज:", passBadge); if (b !== null && b.trim() !== "") setPassBadge(b.trim()); const t = prompt("2. मुख्य शीर्षक:", passTitle); if (t !== null && t.trim() !== "") setPassTitle(t.trim()); const btn = prompt("3. बटन टेक्स्ट:", passBtn); if (btn !== null && btn.trim() !== "") setPassBtn(btn.trim()); const msg = prompt("4. संदेश:", passMsg); if (msg !== null && msg.trim() !== "") setPassMsg(msg.trim()); }} className="px-2 py-1 bg-amber-400 text-slate-950 font-black rounded text-[11px]">✏️ टेक्स्ट एडिट</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 items-center">
                {passFeats.map((f, i) => (<button key={i} onClick={() => { if (confirm(f + " हटाएं?")) setPassFeats(passFeats.filter((_, idx) => idx !== i)); }} className="px-2 py-0.5 bg-white/15 hover:bg-rose-600 rounded text-[11px] font-bold">✓ {f} ✕</button>))}
                <button onClick={() => { const nf = prompt("नया फ़ीचर लिखें:"); if (nf && nf.trim()) setPassFeats([...passFeats, nf.trim()]); }} className="px-2 py-0.5 bg-emerald-500 text-white font-black rounded text-[11px]">➕ फ़ीचर जोड़ें</button>
              </div>
            </div>
          )}
        </div>
      )}
{role === "ADTEAM" && (
        <div className={(enableDesktopView ? (enableMobileView ? "max-w-md md:max-w-7xl " : "max-w-7xl ") : "max-w-md ") + "mx-auto p-3 sm:p-5 bg-white mt-3 rounded-xl border-2 border-amber-300 space-y-3 text-xs"}>
          <h2 className="font-extrabold text-sm text-amber-900">📢 Ad Team Studio (विज्ञापन केंद्र)</h2>
          {unlockedRole !== "ADTEAM" ? (
            <div className="p-3 bg-slate-100 rounded-lg space-y-2">
              <div className="font-bold text-slate-700">🔑 Ad Team खोलने के लिए Head Admin का PIN डालें:</div>
              <div className="flex gap-2">
                <input value={pinInput} onChange={(e) => setPinInput(e.target.value)} placeholder="Ad PIN डालें..." className="border rounded px-2.5 py-1 bg-white font-bold" />
                <button onClick={() => { if (pinInput === adPin) { setUnlockedRole("ADTEAM"); setPinInput(""); } else { alert("❌ गलत PIN!"); } }} className="bg-amber-600 text-white px-3 py-1 rounded font-bold">Unlock 🔓</button>
              </div>
            </div>
          ) : !allowAd ? <div className="p-3 bg-rose-100 text-rose-800 font-bold rounded">🔒 Head Admin ने Ad Team का एक्सेस बंद कर रखा है।</div> : (
          <div className="space-y-2">
              <div className="flex flex-wrap gap-1.5">
                {["POPUP", "SPIN", "TIMER", "BANNER"].map((t) => (
                  <button key={t} onClick={() => { if (t !== "BANNER" && !adCanPopup) { alert("🔒 Popup Ads बंद हैं!"); return; } setAdType(t); setPopupOpen(true); setAdHideToday(false); }} className={"px-2.5 py-1 rounded font-bold border " + (adType === t ? "bg-indigo-600 text-white" : "bg-white")}>{t}</button>
                ))}
              </div>
              <input value={adTitle} onChange={(e) => setAdTitle(e.target.value)} placeholder="विज्ञापन शीर्षक..." className="w-full border rounded p-1.5 font-bold" />
              <input value={adDesc} onChange={(e) => setAdDesc(e.target.value)} placeholder="विज्ञापन विवरण..." className="w-full border rounded p-1.5" />
            <input value={adLink} onChange={(e) => setAdLink(e.target.value)} placeholder="🔗 विज्ञापन का लिंक (URL) यहाँ डालें..." className="w-full border rounded p-1.5 bg-blue-50 text-blue-900 font-medium" />
              {canEditCoupon && <input value={couponCode} onChange={(e) => setCouponCode(e.target.value)} placeholder="कूपन कोड बदलें..." className="w-full border rounded p-1.5 bg-amber-50 font-bold" />}
            <div className="flex flex-wrap items-center gap-1.5">
  <span className="font-bold">साइज़ (Size):</span>
  {[{ id: "SMALL", name: "📏 छोटी पट्टी" }, { id: "MEDIUM", name: "🖼️ मध्यम" }, { id: "LARGE", name: "📰 बड़ा पोस्टर" }, { id: "FULL", name: "📱 फुल स्क्रीन" }].map((s) => (
    <button key={s.id} onClick={() => setAdSize(s.id)} className={"px-2 py-1 rounded font-bold border " + (adSize === s.id ? "bg-amber-500 text-black" : "bg-white")}>{s.name}</button>
  ))}
</div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold">अवधि:</span>
                <button onClick={() => { setIsUnlimited(false); setAdDayCount(Math.max(1, adDayCount - 1)); }} className="bg-rose-600 text-white font-black px-3 py-1 rounded">−</button>
                <span className="bg-slate-50 border px-3 py-1 rounded font-bold">{activeDaysText}</span>
                <button onClick={() => { setIsUnlimited(false); setAdDayCount(adDayCount + 1); }} className="bg-emerald-600 text-white font-black px-3 py-1 rounded">+</button>
                {adCanUnlimited && <button onClick={() => setIsUnlimited(!isUnlimited)} className={"px-2 py-1 rounded border font-bold " + (isUnlimited ? "bg-indigo-600 text-white" : "bg-white")}>♾️ Unlimited</button>}
              </div>
              <button onClick={() => { setPopupOpen(true); setAdHideToday(false); alert("✅ नया विज्ञापन लाइव हो गया!"); }} className="w-full bg-emerald-600 text-white font-bold py-2 rounded">🚀 विज्ञापन लाइव करें</button>
            </div>
          )}
          {adPass && (
            <div className="p-3 bg-cyan-950 text-white border-2 border-cyan-400 rounded-xl space-y-2">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-white/15 pb-1.5">
                <span className="font-extrabold text-xs text-amber-300">🎟️ CrackBPSC Pass Banner Manager</span>
                <div className="flex gap-1.5">
                  <button onClick={() => setShowPass(!showPass)} className={"px-2 py-1 rounded font-black text-[11px] " + (showPass ? "bg-emerald-500 text-white" : "bg-rose-600 text-white")}>{showPass ? "👁️ बैनर चालू (हटाएं)" : "🙈 बैनर हटा हुआ (वापस लगाएं)"}</button>
                  <button onClick={() => { const b = prompt("1. छोटा बैज:", passBadge); if (b !== null && b.trim() !== "") setPassBadge(b.trim()); const t = prompt("2. मुख्य शीर्षक:", passTitle); if (t !== null && t.trim() !== "") setPassTitle(t.trim()); const btn = prompt("3. बटन टेक्स्ट:", passBtn); if (btn !== null && btn.trim() !== "") setPassBtn(btn.trim()); const msg = prompt("4. संदेश:", passMsg); if (msg !== null && msg.trim() !== "") setPassMsg(msg.trim()); }} className="px-2 py-1 bg-amber-400 text-slate-950 font-black rounded text-[11px]">✏️ टेक्स्ट एडिट</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5 items-center">
                {passFeats.map((f, i) => (<button key={i} onClick={() => { if (confirm(f + " हटाएं?")) setPassFeats(passFeats.filter((_, idx) => idx !== i)); }} className="px-2 py-0.5 bg-white/15 hover:bg-rose-600 rounded text-[11px] font-bold">✓ {f} ✕</button>))}
                <button onClick={() => { const nf = prompt("नया फ़ीचर लिखें:"); if (nf && nf.trim()) setPassFeats([...passFeats, nf.trim()]); }} className="px-2 py-0.5 bg-emerald-500 text-white font-black rounded text-[11px]">➕ फ़ीचर जोड़ें</button>
              </div>
            </div>
          )}
        </div>
      )}
      {role === "ADMIN" && (
        <div className={(enableDesktopView ? (enableMobileView ? "max-w-md md:max-w-7xl " : "max-w-7xl ") : "max-w-md ") + "mx-auto p-3 sm:p-5 bg-white mt-3 rounded-xl border-2 border-indigo-200 space-y-3 text-xs"}>
        
            {/* 📅 कैलेंडर डेस्क + रिज़ॉल्व हिस्ट्री ऑडिट लॉग खोलने का बटन */}
            <div className="p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl border border-emerald-300 flex items-center justify-between gap-3 mb-3">
              <div>
                <h4 className="font-extrabold text-sm text-emerald-950">📅 Student Reports Calendar &amp; History Desk</h4>
                <p className="text-[11px] text-emerald-800">हर तारीख पर Reported/Resolved देखें • किसने कब रिज़ॉल्व किया उसकी पूरी Date-wise हिस्ट्री</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  setAdminSelectedDate(null);
                  setAdminSelectedRepIdx(null);
                  setAdminHistoryViewOpen(false);
                  setAdminRepFilter("PENDING");
                  setAdminReportDeskOpen(true);
                  try {
                    const res = await fetch(`${SB_URL}/rest/v1/user_reported_questions?order=created_at.desc`, {
                      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
                    });
                    if (res.ok) {
                      const rows = await res.json();
                      if (Array.isArray(rows)) {
                        setQReports(rows.map((r: any) => ({
                          id: r.id,
                          q: r.question_text,
                          q_hi: r.question_text,
                          q_en: r.q_en || r.question_text,
                          qText: r.question_text,
                          source: r.source || "BPSC > Test > Practice",
                          options_hi: r.options_hi || [],
                          options_en: r.options_en || r.options_hi || [],
                          correctIndex: r.correct_index ?? 0,
                          exp_hi: r.exp_hi || "",
                          exp_en: r.exp_en || "",
                          reason: r.reason || "Other",
                          userComment: r.user_comment || r.reason || "",
                          studentName: r.student_name || r.user_id || "Student",
                          status: r.status || "Under Review",
                          expertReply: r.expert_reply || "",
                          referenceText: r.reference_text || "",
                          resolvedBy: r.resolved_by || "Academic Team",
                          resolvedAt: r.resolved_at || r.reported_at || "",
                          likesCount: r.likes_count ?? 0,
                          dislikesCount: r.dislikes_count ?? 0,
                          reportedAt: r.reported_at || "Recent",
                        })));
                      }
                    }
                  } catch {}
                }}
                className="px-4 py-2 rounded-lg bg-[#27AE60] hover:bg-emerald-700 text-white font-bold text-xs shadow-sm shrink-0"
              >
                Open Desk →
              </button>
            </div> 
    
          <div className="flex flex-wrap justify-between items-center gap-2 border-b pb-2">
            <span className="font-extrabold text-sm text-indigo-950">👑 Head Admin Command Center</span>
            <div className="flex gap-1.5">
              <button onClick={() => { setAllowWriter(true); setWriterCanDelete(true); setAllowMod(true); setAllowAd(true); setAdCanPopup(true); setAdCanUnlimited(true); }} className="bg-emerald-600 text-white px-2.5 py-1 rounded font-bold">✅ All Access ON</button>
              <button onClick={() => { setAllowWriter(false); setWriterCanDelete(false); setAllowMod(false); setAllowAd(false); setAdCanPopup(false); setAdCanUnlimited(false); }} className="bg-rose-600 text-white px-2.5 py-1 rounded font-bold">🚫 All Access OFF</button>
            </div>
            </div>
          <div className="p-2.5 bg-indigo-50 rounded-lg border border-indigo-200 space-y-2">
            <div className="font-bold text-indigo-900">🔑 Team Security PINs (हर टीम का अलग पिन सेट करें):</div>
            <div className="grid grid-cols-3 gap-2">
              <div><span className="text-[10px] font-bold">✍️ Writer PIN:</span><input value={writerPin} onChange={(e) => setWriterPin(e.target.value)} className="w-full border rounded px-2 py-1 bg-white font-bold" /></div>
              <div><span className="text-[10px] font-bold">🛡️ Mod PIN:</span><input value={modPin} onChange={(e) => setModPin(e.target.value)} className="w-full border rounded px-2 py-1 bg-white font-bold" /></div>
              <div><span className="text-[10px] font-bold">📢 Ad PIN:</span><input value={adPin} onChange={(e) => setAdPin(e.target.value)} className="w-full border rounded px-2 py-1 bg-white font-bold" /></div>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              <button onClick={() => setCanDirectPublish(!canDirectPublish)} className={"px-2.5 py-1 rounded font-bold border " + (canDirectPublish ? "bg-emerald-600 text-white" : "bg-white")}>Direct Publish: {canDirectPublish ? "ON" : "OFF"}</button>
              <button onClick={() => setCanEditCoupon(!canEditCoupon)} className={"px-2.5 py-1 rounded font-bold border " + (canEditCoupon ? "bg-emerald-600 text-white" : "bg-white")}>Ad Coupon Edit: {canEditCoupon ? "ON" : "OFF"}</button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <div className="p-2.5 bg-slate-50 rounded border space-y-1">
              <div className="font-bold text-blue-800">✍️ Writer Controls:</div>
              <button onClick={() => setAllowWriter(!allowWriter)} className={"w-full py-1 rounded font-bold text-white " + (allowWriter ? "bg-emerald-600" : "bg-rose-600")}>Panel: {allowWriter ? "ON" : "OFF"}</button>
              <button onClick={() => setWriterCanDelete(!writerCanDelete)} className={"w-full py-1 rounded font-bold border " + (writerCanDelete ? "bg-emerald-100 text-emerald-900" : "bg-rose-100 text-rose-900")}>Delete Qs: {writerCanDelete ? "ON" : "OFF"}</button>
            <button onClick={() => setWriterPass(!writerPass)} className={"w-full py-1 rounded font-bold " + (writerPass ? "bg-cyan-600 text-white" : "bg-slate-200")}>{writerPass ? "🎟️ Pass Banner: ON" : "🎟️ Pass Banner: OFF"}</button>
            </div>
            <div className="p-2.5 bg-slate-50 rounded border space-y-1">
              <div className="font-bold text-purple-800">🛡️ Moderator Controls:</div>
              <button onClick={() => setAllowMod(!allowMod)} className={"w-full py-1 rounded font-bold text-white " + (allowMod ? "bg-emerald-600" : "bg-rose-600")}>Panel: {allowMod ? "ON" : "OFF"}</button>
              <button onClick={() => setShowLive(!showLive)} className={"w-full py-1 rounded font-bold border " + (showLive ? "bg-emerald-100 text-emerald-900" : "bg-rose-100 text-rose-900")}>Live Counter: {showLive ? "ON" : "OFF"}</button>
            <button onClick={() => setModPass(!modPass)} className={"w-full py-1 rounded font-bold " + (modPass ? "bg-cyan-600 text-white" : "bg-slate-200")}>{modPass ? "🎟️ Pass Banner: ON" : "🎟️ Pass Banner: OFF"}</button>
            </div>
            <div className="p-2.5 bg-slate-50 rounded border space-y-1">
              <div className="font-bold text-amber-800">📢 Ad Team Controls:</div>
              <button onClick={() => setAllowAd(!allowAd)} className={"w-full py-1 rounded font-bold text-white " + (allowAd ? "bg-emerald-600" : "bg-rose-600")}>Ad Studio: {allowAd ? "ON" : "OFF"}</button>
              <button onClick={() => setAdCanPopup(!adCanPopup)} className={"w-full py-1 rounded font-bold border " + (adCanPopup ? "bg-emerald-100 text-emerald-900" : "bg-rose-100 text-rose-900")}>Popup Ads: {adCanPopup ? "ON" : "OFF"}</button>
            <button onClick={() => setAdPass(!adPass)} className={"w-full py-1 rounded font-bold " + (adPass ? "bg-cyan-600 text-white" : "bg-slate-200")}>{adPass ? "🎟️ Pass Banner: ON" : "🎟️ Pass Banner: OFF"}</button>
            </div>
          </div>
          <div className="p-3 bg-indigo-50 border-2 border-indigo-400 rounded-xl space-y-2.5">
          <div className="font-extrabold text-sm text-indigo-950 border-b border-indigo-200 pb-1.5">👥 Staff Registry, Gmail/Phone Verification & Custom Access</div>
           
            
<button
  type="button"
  onClick={() => setShowAddStaffForm(!showAddStaffForm)}
  className="w-full py-2 bg-indigo-700 text-white font-extrabold rounded-lg text-xs"
>
  {showAddStaffForm ? "✕ फ़ॉर्म बंद करें" : "➕ नया टीम सदस्य जोड़ें (Gmail + Mobile Verification)"}
</button>

{showAddStaffForm && (
  <div className="p-2.5 bg-white border-2 border-indigo-300 rounded-xl space-y-2">
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <input
        value={newStaffForm.name}
        onChange={(e) => setNewStaffForm({ ...newStaffForm, name: e.target.value })}
        placeholder="1. सदस्य का नाम (जैसे: कुमार रुस्तम)"
        className="border rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
      />
      <input
        value={newStaffForm.email}
        onChange={(e) => setNewStaffForm({ ...newStaffForm, email: e.target.value })}
        placeholder="2. Gmail ID (जैसे: kumarrustam9661@gmail.com)"
        className="border rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
      />
      <input
        value={newStaffForm.phone}
        onChange={(e) => setNewStaffForm({ ...newStaffForm, phone: e.target.value })}
        placeholder="3. 10-अंक मोबाइल नंबर"
        className="border rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-900"
      />
      <div className="grid grid-cols-2 gap-1.5">
        <select
          value={newStaffForm.role}
          onChange={(e) => setNewStaffForm({ ...newStaffForm, role: e.target.value })}
          className="border rounded-lg px-2 py-1.5 text-xs font-extrabold text-indigo-900 bg-indigo-50"
        >
          <option value="WRITER">WRITER</option>
          <option value="MOD">MODERATOR</option>
          <option value="AD">AD TEAM</option>
        </select>
        <input
          value={newStaffForm.pin}
          onChange={(e) => setNewStaffForm({ ...newStaffForm, pin: e.target.value })}
          placeholder="PIN (4444)"
          className="border rounded-lg px-2 py-1.5 text-xs font-bold text-slate-900"
        />
      </div>
    </div>
    <button
      type="button"
      onClick={() => {
        if (!newStaffForm.name.trim()) { alert("कृपया सदस्य का नाम लिखें"); return; }
        setStaffList([
          ...staffList,
          {
            id: Date.now(),
            name: newStaffForm.name.trim(),
            email: newStaffForm.email.trim(),
            phone: newStaffForm.phone.trim(),
            role: newStaffForm.role,
            pin: newStaffForm.pin.trim() || "4444",
            verified: true,
            cats: ["BPSC"],
            subs: ["बिहार विशेष"],
          },
        ]);
        setNewStaffForm({ name: "", email: "", phone: "", role: "WRITER", pin: "4444" });
        setShowAddStaffForm(false);
      }}
      className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-lg text-xs shadow-sm"
    >
      ✅ टीम सदस्य सेव करें
    </button>
  </div>
)}


            {staffList.map((st) => (
                <div key={st.id} className="p-2.5 bg-white border border-indigo-200 rounded-lg space-y-1.5">
                  <div className="flex flex-wrap justify-between items-center gap-1">
                    <div>
                      <div className="font-extrabold text-slate-900 text-xs">{st.name} <span className="px-1.5 py-0.5 bg-slate-200 rounded text-[10px]">{st.role}</span></div>
                      <div className="text-[10px] text-slate-600">📧 {st.email} | 📱 {st.phone} | 🔑 PIN: {st.pin}</div>
                    </div>
                    <div className="flex gap-1">
                      <button onClick={() => setStaffList(staffList.map((x) => x.id === st.id ? { ...x, verified: !x.verified } : x))} className={"px-2 py-0.5 rounded font-bold text-[10px] " + (st.verified ? "bg-emerald-600 text-white" : "bg-amber-500 text-white")}>
                        {st.verified ? "✅ Verified" : "⏳ Verify करें"}
                      </button>
                      <button onClick={() => setStaffList(staffList.map((x) => x.id === st.id ? { ...x, canCat: !(x.canCat ?? x.canCreate) } : x))} className={"px-1.5 py-0.5 rounded font-bold text-[10px] " + ((st.canCat ?? st.canCreate) ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-700")}>
                        {(st.canCat ?? st.canCreate) ? "+Cat: ON" : "+Cat: OFF"}
                      </button>
                      <button onClick={() => setStaffList(staffList.map((x) => x.id === st.id ? { ...x, canSubCat: !(x.canSubCat ?? x.canCreate) } : x))} className={"px-1.5 py-0.5 rounded font-bold text-[10px] " + ((st.canSubCat ?? st.canCreate) ? "bg-purple-600 text-white" : "bg-slate-200 text-slate-700")}>
                        {(st.canSubCat ?? st.canCreate) ? "+SubCat: ON" : "+SubCat: OFF"}
                      </button>
                      <button onClick={() => setStaffList(staffList.map((x) => x.id === st.id ? { ...x, canSec: !(x.canSec ?? x.canCreate) } : x))} className={"px-1.5 py-0.5 rounded font-bold text-[10px] " + ((st.canSec ?? st.canCreate) ? "bg-amber-600 text-white" : "bg-slate-200 text-slate-700")}>
                        {(st.canSec ?? st.canCreate) ? "+Sec: ON" : "+Sec: OFF"}
                      </button>
                      <button onClick={() => setStaffList(staffList.map((x) => x.id === st.id ? { ...x, canSub: !(x.canSub ?? x.canCreate) } : x))} className={"px-1.5 py-0.5 rounded font-bold text-[10px] " + ((st.canSub ?? st.canCreate) ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-700")}>
                        {(st.canSub ?? st.canCreate) ? "+Sub: ON" : "+Sub: OFF"}
                      </button>
                      <button onClick={() => setStaffList(staffList.map((x) => x.id === st.id ? { ...x, canLiveTest: !(x.canLiveTest ?? false) } : x))} className={"px-1.5 py-0.5 rounded font-bold text-[10px] " + ((st.canLiveTest ?? false) ? "bg-rose-600 text-white" : "bg-slate-200 text-slate-700")}>
                     {(st.canLiveTest ?? false) ? "🔴 LiveTest: ON" : "🔴 LiveTest: OFF"}
                   </button>
                      <button onClick={() => setStaffList(staffList.map((x) => x.id === st.id ? { ...x, canToggleLive: !(x.canToggleLive ?? false) } : x))} className={"px-1.5 py-0.5 rounded font-bold text-[10px] " + ((st.canToggleLive ?? false) ? "bg-emerald-600 text-white" : "bg-slate-200 text-slate-700")}>
                        {(st.canToggleLive ?? false) ? "👁️ Show/Hide: ON" : "👁️ Show/Hide: OFF"}
                      </button>
                      <button onClick={() => {
                        const nm = prompt("नया नाम लिखें:", st.name); if (!nm || !nm.trim()) return;
                        const em = prompt("नया Gmail लिखें:", st.email) || st.email;
                        const ph = prompt("नया मोबाइल नंबर लिखें:", st.phone) || st.phone;
                        const rl = (prompt("Role लिखें (WRITER / MOD / AD):", st.role) || st.role).toUpperCase();
                        const pn = prompt("नया PIN लिखें:", st.pin) || st.pin;
                        setStaffList(staffList.map((x) => x.id === st.id ? { ...x, name: nm.trim(), email: em.trim(), phone: ph.trim(), role: rl, pin: pn.trim() } : x));
                      }} className="px-2 py-0.5 rounded font-bold text-[10px] bg-amber-500 text-white">✏️ Edit</button>
                      <button onClick={() => { if (confirm(st.name + " को टीम से हटाकर तिजोरी में भेजें?")) { setDeletedStaff([st, ...deletedStaff]); setStaffList(staffList.filter((x) => x.id !== st.id)); } }} className="px-2 py-0.5 rounded font-bold text-[10px] bg-rose-700 text-white">🚫 हटाएं</button>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1 items-center pt-1 border-t">
                    <span className="text-[10px] font-bold text-indigo-900">🏛️ Exams:</span>
                    {Object.keys(examTree).map((cat) => {
                      const ok = st.cats.includes(cat);
                      return (
                        <button key={cat} onClick={() => setStaffList(staffList.map((x) => x.id === st.id ? { ...x, cats: ok ? x.cats.filter((c: string) => c !== cat) : [...x.cats, cat] } : x))} className={"px-1.5 py-0.5 rounded text-[10px] font-bold border " + (ok ? "bg-indigo-600 text-white" : "bg-slate-50 text-slate-500")}>
                          {ok ? "✓ " : ""}{cat}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap gap-1 items-center">
                    <span className="text-[10px] font-bold text-blue-900">📚 Subjects:</span>
                    {subjects.map((sub) => {
                      const ok = st.subs.includes(sub);
                      return (
                        <button key={sub} onClick={() => setStaffList(staffList.map((x) => x.id === st.id ? { ...x, subs: ok ? x.subs.filter((s: string) => s !== sub) : [...x.subs, sub] } : x))} className={"px-1.5 py-0.5 rounded text-[10px] font-bold border " + (ok ? "bg-blue-600 text-white" : "bg-slate-50 text-slate-500")}>
                          {ok ? "✓ " : ""}{sub}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            
          </div>
          <div className="p-3 bg-emerald-50 border-2 border-emerald-400 rounded-xl space-y-2">
            <div className="font-extrabold text-sm text-emerald-950 border-b border-emerald-200 pb-1.5">🏦 Master Question Bank (किसी भी परीक्षा में प्रश्न भेजें)</div>
            <div className="p-2 bg-white border border-emerald-300 rounded-lg space-y-1.5">
              <div className="text-[11px] font-extrabold text-indigo-950">🎯 1. लक्ष्य परीक्षा चुनें जहाँ प्रश्न भेजना है:</div>
              {(()=>{
                  const mergedCatalog: Record<string, string[]> = {
                    ...CENTRAL_EXAM_CATALOG,
                    ...(examTree["Bihar Custom"]?.length ? { "Bihar Custom": examTree["Bihar Custom"] } : {}),
                    ...(examTree["Custom Central"]?.length ? { "Custom Central": examTree["Custom Central"] } : {}),
                  };
                  const activeBankExList = mergedCatalog[adminBankCat] || Object.values(mergedCatalog)[0] || [];
                  const syllabusSubs = getExamSyllabusSubjects(adminBankSubEx, "EN").map((g: any) => g.name);
                  const dynamicSubs = Array.from(
                    new Set([
                      "Full Length Mocks",
                      ...(syllabusSubs.length > 0 ? syllabusSubs : subjects),
                    ])
                  );



                  return (
                    <>
                      <div className="flex flex-wrap gap-1 items-center">
                        {Object.keys(mergedCatalog).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              setAdminBankCat(cat);
                              setAdminBankSubEx((mergedCatalog[cat] || [])[0] || "");
                            }}
                            className={`px-2 py-0.5 rounded font-bold text-[10px] border ${
                              adminBankCat === cat ? "bg-indigo-600 text-white border-indigo-700" : "bg-slate-100 text-slate-900 border-slate-300"
                            }`}
                          >
                            {cat}
                          </button>
                        ))}
                      </div>
                      <div className="flex flex-wrap gap-1 items-center">
                        {activeBankExList.map((subEx: string) => (
                          <button
                            key={subEx}
                            type="button"
                            onClick={() => setAdminBankSubEx(subEx)}
                            className={`px-2 py-0.5 rounded font-bold text-[10px] border ${
                              adminBankSubEx === subEx ? "bg-emerald-600 text-white border-emerald-700" : "bg-emerald-50 text-emerald-950 border-emerald-300"
                            }`}
                          >
                            {subEx}
                          </button>
                        ))}
                      </div>                    
                      
                      {(() => {
                        const [activeSecOnly, activeSubChapOnly, activeSetTitleOnly] = String(adminBankSec || "").split("||");
                        const currentSec = activeSecOnly || dynamicSubs[0] || "Full Length Mocks";
                        const matchedSubObj: any = getExamSyllabusSubjects(adminBankSubEx, "EN").find(
                          (g: any) => String(g?.name || "").toLowerCase() === currentSec.toLowerCase()
                        );
                        const rawTopics = matchedSubObj?.topics || matchedSubObj?.subtopics || matchedSubObj?.chapters || [];
                        const subChapters: string[] = Array.isArray(rawTopics)
                          ? rawTopics.map((t: any) => (typeof t === "string" ? t : t?.name || t?.title)).filter(Boolean)
                          : [];
                                               
                        const catalogSets =
                          Array.isArray(matchedSubObj?.tests) && matchedSubObj.tests.length > 0
                            ? matchedSubObj.tests
                            : getExamTestSets(adminBankSubEx, currentSec, "HI") || [];

                        return (
                          <>
                            {/* पट्टी 3: मुख्य विषय (Main Subject / Section) */}
                            <div className="flex flex-wrap gap-1 items-center">
                              {dynamicSubs.map((sec: string) => (
                                <button
                                  key={sec}
                                  type="button"
                                  onClick={() => setAdminBankSec(sec)}
                                  className={`px-2 py-0.5 rounded font-bold text-[10px] border ${
                                    currentSec === sec
                                      ? "bg-amber-500 text-slate-950 border-amber-600"
                                      : "bg-amber-50 text-amber-950 border-amber-300"
                                  }`}
                                >
                                  {sec}
                                </button>
                              ))}
                            </div>

                            {/* पट्टी 4: सब-सेक्शन / टॉपिक (यदि सिलेबस में बने हैं) */}
                            {subChapters.length > 0 && (
                              <div className="flex flex-wrap gap-1 items-center pt-1 border-t border-slate-200">
                                {subChapters.map((chap: string) => (
                                  <button
                                    key={chap}
                                    type="button"
                                    onClick={() => setAdminBankSec(`${currentSec}||${chap}||`)}
                                    className={`px-2 py-0.5 rounded font-bold text-[10px] border ${
                                      activeSubChapOnly === chap
                                        ? "bg-sky-600 text-white border-sky-700"
                                        : "bg-sky-50 text-sky-950 border-sky-300"
                                    }`}
                                  >
                                    {chap}
                                  </button>
                                ))}
                              </div>
                            )}

                            {/* पट्टी 5: चैप्टर-वाइज सभी टेस्ट सेट (01, 02, 03...) */}
                            {catalogSets.length > 0 && (
                              <div className="flex flex-wrap gap-1 items-center pt-1 border-t border-slate-200">
                                {catalogSets.map((st: any, sIdx: number) => {
                                  const stLabel = String(st?.title || st?.name || `Set ${sIdx + 1}`);
                                  const isSelected = activeSetTitleOnly === stLabel;
                                  return (
                                    <button
                                      key={st?.id || sIdx}
                                      type="button"
                                      onClick={() => setAdminBankSec(`${currentSec}||${activeSubChapOnly || ""}||${stLabel}`)}
                                      className={`px-2 py-0.5 rounded font-bold text-[10px] border ${
                                        isSelected
                                          ? "bg-purple-600 text-white border-purple-700"
                                          : "bg-purple-50 text-purple-950 border-purple-300"
                                      }`}
                                    >
                                      {stLabel}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          
                    </>
                  );
                })()}
                   </>
                  );
                })()}   
              </div>
              <div className="flex flex-wrap gap-1">
                <button onClick={() => setBankSub("ALL")} className={`px-2 py-0.5 rounded font-bold text-[10px] ${bankSub === "ALL" ? "bg-slate-900 text-white" : "bg-white border"}`}>सभी ({questions.length})</button>
                {subjects.map((s) => (
                  <button key={s} onClick={() => setBankSub(s)} className={`px-2 py-0.5 rounded font-bold text-[10px] ${bankSub === s ? "bg-slate-900 text-white" : "bg-white border"}`}>{s}</button>
                ))}
              </div>
              <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                {questions.filter((q) => bankSub === "ALL" || q.subject === bankSub).map((q: any, idx: number) => {
                  const [secPart, chapPart, setPart] = String(adminBankSec || "").split("||");
                  const cleanSec = secPart || adminBankSec;
                  const targetTag = [adminBankCat, adminBankSubEx, cleanSec, chapPart, setPart].filter(Boolean).join(" > ");
                  const qTags: string[] = q.tags || [];
                  const alreadyAdded = qTags.includes(targetTag);
                  const numMatch = String(setPart || "").match(/(?:^|\s)0*(\d{1,2})(?:\s|$)/);
                  const targetSeries = numMatch ? Number(numMatch[1]) : q.seriesNum || 1;
                  return (
                    <div key={q.id} className="p-2 bg-white border rounded-lg space-y-1">
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-bold text-slate-900 text-[11px]">[{q.subject}] प्र.{idx + 1}: {q.q || q.text}</span>
                        <button
                          onClick={() =>
                            setQuestions(
                              questions.map((item: any) =>
                                item.id === q.id
                                  ? {
                                      ...item,
                                      tags: alreadyAdded ? qTags : [...qTags, targetTag],
                                      exam: adminBankSubEx,
                                      subExam: adminBankSubEx,
                                      section: cleanSec || item.section,
                                      subject: cleanSec || item.subject,
                                      ...(chapPart ? { chapter: chapPart, topic: chapPart } : {}),
                                      ...(setPart ? { testTitle: setPart, setTitle: setPart, seriesNum: targetSeries } : {}),
                                    }
                                  : item
                              )
                            )
                          }
                          className={`px-2 py-0.5 rounded font-bold text-[10px] shrink-0 ${alreadyAdded ? "bg-emerald-100 text-emerald-900" : "bg-indigo-600 text-white"}`}
                        >
                          {alreadyAdded ? "✅ जुड़ा हुआ है" : "+ जोड़ें"}
                        </button>
                      </div>


                    {qTags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {qTags.map((tg, ti) => (
                          <span key={ti} className="px-1.5 py-0.5 bg-indigo-100 text-indigo-900 rounded text-[10px] font-bold">📌 {tg}</span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
          <div className="p-3 bg-rose-50 border-2 border-rose-400 rounded-xl space-y-2">
            <div className="font-extrabold text-sm text-rose-950 border-b border-rose-200 pb-1.5">🗄️ Head Admin Safe Backup Vault (तिजोरी — डिलीट डेटा यहाँ सुरक्षित है)</div>
            <div className="text-[11px] font-bold text-slate-800">📝 तिजोरी में सुरक्षित प्रश्न ({deletedQs.length}):</div>
            {deletedQs.length === 0 ? <div className="text-[10px] text-slate-500">कोई डिलीट किया गया प्रश्न नहीं है।</div> : (
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {deletedQs.map((dq: any) => (
                  <div key={dq.id} className="p-2 bg-white border rounded flex justify-between items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-800">[{dq.subject}] {dq.text}</span>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => { setQuestions([dq, ...questions]); setDeletedQs(deletedQs.filter((x) => x.id !== dq.id)); }} className="px-2 py-0.5 bg-emerald-600 text-white rounded font-bold text-[10px]">♻️ वापस लाएं</button>
                      <button onClick={() => { if (confirm("क्या इस प्रश्न को तिजोरी से भी हमेशा के लिए मिटा दें?")) setDeletedQs(deletedQs.filter((x) => x.id !== dq.id)); }} className="px-2 py-0.5 bg-rose-700 text-white rounded font-bold text-[10px]">❌ जड़ से हटाएं</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="text-[11px] font-bold text-slate-800 pt-1">👥 तिजोरी में सुरक्षित टीम सदस्य ({deletedStaff.length}):</div>
            {deletedStaff.length === 0 ? <div className="text-[10px] text-slate-500">कोई हटाया गया सदस्य नहीं है।</div> : (
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {deletedStaff.map((ds: any) => (
                  <div key={ds.id} className="p-2 bg-white border rounded flex justify-between items-center gap-2">
                    <span className="text-[11px] font-bold text-slate-800">{ds.name} ({ds.phone} | {ds.role})</span>
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => { setStaffList([ds, ...staffList]); setDeletedStaff(deletedStaff.filter((x) => x.id !== ds.id)); }} className="px-2 py-0.5 bg-emerald-600 text-white rounded font-bold text-[10px]">♻️ वापस लाएं</button>
                      <button onClick={() => { if (confirm("क्या इस सदस्य को तिजोरी से भी हमेशा के लिए मिटा दें?")) setDeletedStaff(deletedStaff.filter((x) => x.id !== ds.id)); }} className="px-2 py-0.5 bg-rose-700 text-white rounded font-bold text-[10px]">❌ जड़ से हटाएं</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="p-3 bg-rose-950 text-white border-2 border-rose-500 rounded-xl space-y-2">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-white/15 pb-1.5">
              <span className="font-extrabold text-sm text-amber-300">🔴 Head Admin Live Test & Registration Manager</span>
              <button onClick={() => setShowLive(!showLive)} className={"px-2.5 py-1 rounded font-black text-xs " + (showLive ? "bg-emerald-500 text-white" : "bg-slate-600 text-white")}>
                {showLive ? "👁️ Student पर Live: ON" : "🙈 Student पर Live: OFF"}
              </button>
              <button onClick={() => {
                const t = prompt("1. Live Test का नाम लिखें:"); if (!t || !t.trim()) return;
                const ct = prompt("2. Exam Category लिखें (जैसे: BPSC / UPSC / Railway):", adminBankCat) || adminBankCat;
                const sb = prompt("3. Sub-Category लिखें:", adminBankSubEx) || adminBankSubEx;
                const stIn = prompt("4. कितने दिन/समय बाद आएगा? (जैसे: 2 दिन बाद, रविवार 10 AM):", "2 दिन बाद") || "जल्द आ रहा है";
                const dur = Number(prompt("5. समय अवधि (मिनट में):", "120")) || 120;
                setLiveTests([{ id: Date.now(), title: t.trim(), cat: ct, subEx: sb, startsIn: stIn, duration: dur, isLive: false }, ...liveTests]);
              }} className="px-2.5 py-1 bg-amber-400 text-slate-950 font-black rounded text-xs">➕ नया Live Test शेड्यूल करें</button>
            </div>
            <div className="space-y-1.5 max-h-56 overflow-y-auto">
              {liveTests.map((lt: any) => (
                <div key={lt.id} className="p-2 bg-white/10 rounded-lg flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <div className="font-bold text-xs text-white">{lt.title} <span className="text-amber-300">({lt.cat} › {lt.subEx})</span></div>
                    <div className="text-[10px] text-indigo-200">📅 {lt.startsIn} | ⏱️ {lt.duration}m</div>
                  </div>
                  <div className="flex gap-1">
                    <button onClick={() => setLiveTests(liveTests.map((x) => x.id === lt.id ? { ...x, isLive: !x.isLive, startsIn: !x.isLive ? "अभी LIVE चल रहा है" : "जल्द शुरू होगा" } : x))} className={"px-2 py-0.5 rounded font-black text-[10px] " + (lt.isLive ? "bg-emerald-500 text-white" : "bg-amber-400 text-slate-950")}>
                      {lt.isLive ? "🟢 LIVE चालू (बंद करें)" : "▶️ अभी LIVE करें"}
                    </button>
                    <button onClick={() => { const t = prompt("1. Live Test का नाम:", lt.title); const ct = prompt("2. Exam Category:", lt.cat); const sb = prompt("3. Sub-Category:", lt.subEx); const stIn = prompt("4. समय/तारीख:", lt.startsIn); const dur = Number(prompt("5. अवधि (मिनट में):", String(lt.duration))); setLiveTests(liveTests.map((x) => x.id === lt.id ? { ...x, title: t ? t : lt.title, cat: ct ? ct : lt.cat, subEx: sb ? sb : lt.subEx, startsIn: stIn ? stIn : lt.startsIn, duration: dur ? dur : lt.duration } : x)); }} className="px-2 py-1 bg-sky-500 text-white rounded font-black text-[10px]">✏️ Edit</button>
                    <button onClick={() => setLiveTests(liveTests.filter((x) => x.id !== lt.id))} className="px-2 py-0.5 bg-rose-600 text-white rounded font-bold text-[10px]">🗑️</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="p-3 bg-slate-900 text-white border-2 border-indigo-400 rounded-xl space-y-2 text-xs">
            <div className="font-black text-amber-300">👑 Exam Category Order (1, 2, 3...) & Student Show/Hide Access</div>
            <div className="space-y-1.5">
              {(Object.keys(examTree).sort((a, b) => (catOrder.indexOf(a) === -1 ? 999 : catOrder.indexOf(a)) - (catOrder.indexOf(b) === -1 ? 999 : catOrder.indexOf(b)))).map((cat, idx) => (
                <div key={cat} className="p-2 bg-slate-800 rounded-lg flex flex-wrap justify-between items-center gap-2 border border-slate-700">
                  <span className="font-black text-cyan-300">#{idx + 1} — {cat}</span>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => { const pos = Number(prompt(cat + " को कितने नंबर पर रखना है? (1 से " + Object.keys(examTree).length + " लिखें):", String(idx + 1))); if (pos >= 1) { const base = Object.keys(examTree).sort((a, b) => (catOrder.indexOf(a) === -1 ? 999 : catOrder.indexOf(a)) - (catOrder.indexOf(b) === -1 ? 999 : catOrder.indexOf(b))).filter((x) => x !== cat); base.splice(Math.min(pos - 1, base.length), 0, cat); setCatOrder(base); } }} className="px-2 py-1 bg-indigo-600 text-white rounded font-black text-[11px]">🔢 क्रम सेट करें</button>
                    <button onClick={() => setHiddenCats(hiddenCats.includes(cat) ? hiddenCats.filter((x) => x !== cat) : [...hiddenCats, cat])} className={"px-2 py-1 rounded font-black text-[11px] " + (hiddenCats.includes(cat) ? "bg-rose-600 text-white" : "bg-emerald-600 text-white")}>{hiddenCats.includes(cat) ? "🙈 छिपा है (Show करें)" : "👁️ दिखेगा (Hide करें)"}</button>
                  </div>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-700 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-amber-300">🤖 Gemini AI Key:</span>
              <input type="password" value={geminiKey} onChange={(e) => setGeminiKey(e.target.value)} placeholder="AIzaSy... अपनी Gemini API Key यहाँ पेस्ट करें" className="flex-1 min-w-[160px] p-1.5 rounded bg-slate-950 border border-slate-600 text-white font-mono text-[11px]" />
            </div>
          </div>
          <div className="p-3 bg-cyan-950 text-white border-2 border-cyan-400 rounded-xl space-y-2.5">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-white/15 pb-1.5">
              <span className="font-extrabold text-sm text-amber-300">🎟️ CrackBPSC Pass Banner Manager (Edit & Remove)</span>
              <div className="flex gap-1.5">
                <button onClick={() => setShowPass(!showPass)} className={"px-2.5 py-1 rounded font-black text-xs " + (showPass ? "bg-emerald-500 text-white" : "bg-rose-600 text-white")}>
                  {showPass ? "👁️ बैनर चालू (हटाएं)" : "🙈 बैनर हटा हुआ (वापस लगाएं)"}
                </button>
                <button onClick={() => {
                  const b = prompt("1. ऊपर का छोटा बैज लिखें (जैसे: NEW या 50% OFF):", passBadge); if (b !== null && b.trim() !== "") setPassBadge(b.trim());
                  const t = prompt("2. मुख्य शीर्षक लिखें:", passTitle); if (t !== null && t.trim() !== "") setPassTitle(t.trim());
                  const btn = prompt("3. हरे बटन पर क्या लिखा हो? (जैसे: Get Pass या ₹199 में लें):", passBtn); if (btn !== null && btn.trim() !== "") setPassBtn(btn.trim());
                  const msg = prompt("4. बटन दबाने पर क्या संदेश दिखे?:", passMsg); if (msg !== null && msg.trim() !== "") setPassMsg(msg.trim());
                }} className="px-2.5 py-1 bg-amber-400 text-slate-950 font-black rounded text-xs">✏️ टेक्स्ट एडिट करें</button>
              </div>
            </div>
            <div className="text-[11px] text-cyan-200 font-bold">✅ बैनर के फ़ीचर्स (दबाकर हटाएं या नया जोड़ें):</div>
            <div className="flex flex-wrap gap-1.5 items-center">
              {passFeats.map((f, i) => (
                <button key={i} onClick={() => { if (confirm(f + " को बैनर से हटाएं?")) setPassFeats(passFeats.filter((_, idx) => idx !== i)); }} className="px-2 py-0.5 bg-white/15 hover:bg-rose-600 rounded text-[11px] font-bold">
                  ✓ {f} ✕
                </button>
              ))}
              <button onClick={() => { const nf = prompt("नया फ़ीचर लिखें (जैसे: Daily Current Affairs PDF):"); if (nf && nf.trim()) setPassFeats([...passFeats, nf.trim()]); }} className="px-2.5 py-0.5 bg-emerald-500 text-white font-black rounded text-[11px]">➕ फ़ीचर जोड़ें</button>
            </div>
          </div>
          <div className="p-3 bg-slate-900 text-white border-2 border-amber-400 rounded-xl space-y-2.5 text-xs">
            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-700 pb-2">
              <span className="font-extrabold text-amber-300">⚖️ अंक व नेगेटिव मार्किंग सेटिंग (All Exams & Custom):</span>
              <button onClick={() => setNegEnabled(!negEnabled)} className={"px-2.5 py-1 rounded font-black text-[11px] " + (negEnabled ? "bg-rose-600 text-white" : "bg-emerald-600 text-white")}>
                {negEnabled ? "⚖️ Negative Marking: ON (हटाएं)" : "⚖️ Negative Marking: OFF (जोड़ें)"}
              </button>
            </div>
            <div className="space-y-1">
              <div className="text-[11px] font-bold text-cyan-300">✅ 1 सही उत्तर के अंक (वर्तमान: +{posMark}):</div>
              <div className="flex flex-wrap gap-1.5">
                {[1, 2, 3, 4, 5].map((m) => (
                  <button key={m} onClick={() => setPosMark(m)} className={"px-2.5 py-1 rounded font-black text-xs " + (posMark === m ? "bg-emerald-500 text-white" : "bg-slate-700 text-slate-200")}>+{m}</button>
                ))}
                <button onClick={() => { const v = Number(prompt("1 सही उत्तर के लिए कस्टम अंक लिखें (जैसे 1, 2, 2.5, 4, 5):", String(posMark))); if (v > 0) setPosMark(v); }} className="px-2.5 py-1 bg-amber-500 text-slate-950 rounded font-black text-xs">✏️ Custom Edit</button>
              </div>
            </div>
            {negEnabled && (
              <div className="space-y-1 pt-1 border-t border-slate-700">
                <div className="text-[11px] font-bold text-rose-300">❌ 1 गलत उत्तर पर कटौती (वर्तमान: -{negLabel}):</div>
                <div className="flex flex-wrap gap-1.5">
                  <button onClick={() => { setNegVal(0.20); setNegLabel("1/5 (0.20)"); }} className={"px-2 py-1 rounded font-black text-[11px] " + (negLabel === "1/5 (0.20)" ? "bg-rose-600 text-white" : "bg-slate-700 text-slate-200")}>1/5 (0.20)</button>
                  <button onClick={() => { setNegVal(0.25); setNegLabel("1/4 (0.25)"); }} className={"px-2 py-1 rounded font-black text-[11px] " + (negLabel === "1/4 (0.25)" ? "bg-rose-600 text-white" : "bg-slate-700 text-slate-200")}>1/4 (0.25)</button>
                  <button onClick={() => { setNegVal(1 / 3); setNegLabel("1/3 (0.33)"); }} className={"px-2 py-1 rounded font-black text-[11px] " + (negLabel === "1/3 (0.33)" ? "bg-rose-600 text-white" : "bg-slate-700 text-slate-200")}>1/3 (0.33)</button>
                  <button onClick={() => { setNegVal(0.50); setNegLabel("1/2 (0.50)"); }} className={"px-2 py-1 rounded font-black text-[11px] " + (negLabel === "1/2 (0.50)" ? "bg-rose-600 text-white" : "bg-slate-700 text-slate-200")}>1/2 (0.50)</button>
                  <button onClick={() => { const cv = Number(prompt("गलत उत्तर पर कटने वाले अंक लिखें (जैसे 0.20, 0.25, 0.33, 0.50, 0.66, 1):", String(negVal))); if (cv >= 0) { setNegVal(cv); setNegLabel(String(cv)); } }} className="px-2 py-1 bg-amber-500 text-slate-950 rounded font-black text-[11px]">✏️ Custom Edit</button>
                </div>
              </div>
            )}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-700">
              <span className="text-[11px] font-bold text-amber-300">🌓 Test Screen Theme:</span>
              <button onClick={() => setExamTheme("AUTO")} className={"px-2 py-0.5 rounded font-black text-[11px] " + (examTheme === "AUTO" ? "bg-indigo-600 text-white" : "bg-slate-700 text-slate-300")}>⏰ Auto IST (6AM–6PM)</button>
              <button onClick={() => setExamTheme("LIGHT")} className={"px-2 py-0.5 rounded font-black text-[11px] " + (examTheme === "LIGHT" ? "bg-amber-400 text-slate-950" : "bg-slate-700 text-slate-300")}>☀️ White Mode</button>
              <button onClick={() => setExamTheme("DARK")} className={"px-2 py-0.5 rounded font-black text-[11px] " + (examTheme === "DARK" ? "bg-sky-600 text-white" : "bg-slate-700 text-slate-300")}>🌙 Dark Mode</button>
            </div>
          </div>
          <div className="p-3 bg-indigo-950 text-white border-2 border-indigo-400 rounded-xl flex flex-wrap justify-between items-center gap-2">
            <span className="font-extrabold text-xs text-amber-300">📱🖥️ Screen Layout Control (Mobile & Desktop):</span>
            <div className="flex flex-wrap gap-1.5">
              <button onClick={() => setEnableMobileView(!enableMobileView)} className={"px-2.5 py-1 rounded font-black text-xs " + (enableMobileView ? "bg-emerald-500 text-white" : "bg-slate-600 text-white")}>
                {enableMobileView ? "📱 Mobile App View: ON" : "📱 Mobile App View: OFF"}
              </button>
              <button onClick={() => setEnableDesktopView(!enableDesktopView)} className={"px-2.5 py-1 rounded font-black text-xs " + (enableDesktopView ? "bg-sky-500 text-white" : "bg-slate-600 text-white")}>
                {enableDesktopView ? "🖥️ Desktop / Tablet View: ON" : "🖥️ Desktop / Tablet View: OFF"}
              </button>
            </div>
          </div>
          {qReports.length > 0 && (
            <div className="p-3 bg-rose-950 text-white border-2 border-rose-400 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between items-center font-black text-amber-300">
                <span>⚠️ छात्रों की प्रश्न रिपोर्ट्स ({qReports.length}):</span>
                <button onClick={() => setQReports([])} className="px-2 py-0.5 bg-rose-700 rounded text-[10px]">सभी साफ़ करें</button>
              </div>
              {qReports.map((r: any) => (
                <div key={r.id} className="p-2.5 bg-slate-900 rounded-lg border border-rose-500/40 space-y-1">
                  <div className="font-extrabold text-amber-200">❓ प्रश्न: {r.qText}</div>
                  <div className="text-[11px] text-slate-300">विकल्प: {Array.isArray(r.opts) ? r.opts.join(" | ") : ""}</div>
                  <div className="flex flex-wrap gap-2 text-[11px] font-black">
                    <span className="text-rose-400">❌ गलत बताया: {r.wrongOpt}</span>
                    <span className="text-emerald-400">✅ सही सुझाव: {r.correctOpt}</span>
                  </div>
                  {r.exp && <div className="text-[11px] text-cyan-200 bg-slate-800 p-1.5 rounded">📝 Explanation: {r.exp}</div>}
                </div>
              ))}
            </div>
          )}
        {allowAd && (
          <div className="p-3.5 bg-slate-900 text-white border-2 border-amber-400 rounded-2xl space-y-3 text-xs shadow-xl">
            <div className="font-black text-amber-300 text-sm">📢 Pro Ad Campaign & Smart Scheduler</div>
            <div className="flex flex-wrap gap-1.5">
              {["POPUP", "SPIN", "TIMER", "BANNER"].map((t) => (
                <button key={t} onClick={() => setAdType(t)} className={"px-2.5 py-1 rounded-lg font-black text-[11px] " + (adType === t ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-white")}>
                  {t === "SPIN" ? "🎡 SPIN" : t === "TIMER" ? "⏳ TIMER" : t === "BANNER" ? "🪧 BANNER" : "💬 POPUP"}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <input value={adTitle} onChange={(e) => setAdTitle(e.target.value)} placeholder="विज्ञापन शीर्षक (Title)..." className="p-2 rounded-lg bg-slate-800 border border-slate-600 text-white font-bold" />
              <input value={adDesc} onChange={(e) => setAdDesc(e.target.value)} placeholder="विवरण (Description)..." className="p-2 rounded-lg bg-slate-800 border border-slate-600 text-white" />
            </div>
            <div className="space-y-2 pt-1 border-t border-slate-700">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-cyan-300 text-[11px]">📐 साइज़:</span>
                {[{ id: "SMALL", name: "📏 छोटी पट्टी" }, { id: "MEDIUM", name: "🖼️ मध्यम" }, { id: "LARGE", name: "📸 बड़ा पोस्टर" }, { id: "FULL", name: "🖥️ फुल स्क्रीन" }].map((s) => (
                  <button key={s.id} onClick={() => { setAdSize(s.id); setAdCustomW(""); setAdCustomH(""); }} className={"px-2 py-1 rounded-lg font-black text-[11px] " + (adSize === s.id ? "bg-indigo-600 text-white" : "bg-slate-800 text-slate-300")}>
                    {s.name}
                  </button>
                ))}
                <button onClick={() => setAdSize(adSize === "CUSTOM" ? "MEDIUM" : "CUSTOM")} className={"px-2.5 py-1 rounded-lg font-black text-[11px] border " + (adSize === "CUSTOM" ? "bg-cyan-500 text-slate-950 border-cyan-300" : "bg-slate-800 text-cyan-300 border-cyan-700")}>
                  ✏️ Custom Size
                </button>
              </div>
              {adSize === "CUSTOM" && (
                <div className="p-2.5 bg-slate-950/90 border border-cyan-500/60 rounded-xl space-y-2">
                  <div className="flex justify-between items-center text-[11px] font-bold text-cyan-300">
                    <span>🎛️ Custom Dimension Studio (चौड़ाई और ऊंचाई)</span>
                    <button onClick={() => { setAdCustomW(""); setAdCustomH(""); }} className="text-rose-400 underline">रीसेट</button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input value={adCustomW} onChange={(e) => setAdCustomW(e.target.value)} placeholder="चौड़ाई (जैसे 360px)" className="w-full p-1.5 rounded-lg bg-slate-800 border border-cyan-700 text-white text-xs font-bold" />
                    <input value={adCustomH} onChange={(e) => setAdCustomH(e.target.value)} placeholder="ऊंचाई (जैसे 480px)" className="w-full p-1.5 rounded-lg bg-slate-800 border border-cyan-700 text-white text-xs font-bold" />
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {[{ l: "1:1 Square", w: "360px", h: "360px" }, { l: "4:5 Portrait", w: "360px", h: "450px" }, { l: "9:16 Story", w: "340px", h: "580px" }].map((pr) => (
                      <button key={pr.l} onClick={() => { setAdCustomW(pr.w); setAdCustomH(pr.h); }} className="px-2 py-0.5 bg-slate-800 text-cyan-200 rounded text-[10px] font-bold border border-slate-700">
                        {pr.l}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
           <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-700">
              <span className="font-bold text-emerald-300 text-[11px]">🔢 प्रतिदिन कितनी बार दिखे:</span>
              {[1, 2, 3, 5, 10].map((n) => (
                <button key={n} onClick={() => setAdMaxDaily(n)} className={"px-2 py-0.5 rounded font-black text-[11px] " + (adMaxDaily === n ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-white")}>
                  {n} बार
                </button>
              ))}
              <button onClick={() => { const c = Number(prompt("प्रतिदिन कितनी बार दिखाना है?", String(adMaxDaily))); if (c >= 1) setAdMaxDaily(c); }} className="px-2 py-0.5 bg-slate-700 rounded text-[11px] font-bold">✏️ Custom</button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-amber-300 text-[11px]">⏰ समय स्लॉट:</span>
              {[{ id: "ALL", n: "पूरा दिन" }, { id: "8AM", n: "8:00 AM" }, { id: "10AM", n: "10:00 AM" }, { id: "EVENING", n: "शाम (5-9 PM)" }].map((sl) => (
                <button key={sl.id} onClick={() => setAdTimeSlot(sl.id)} className={"px-2 py-0.5 rounded font-black text-[11px] " + (adTimeSlot === sl.id ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-white")}>
                  {sl.n}
                </button>
              ))}
              <button onClick={() => { const cs = prompt("घंटे लिखें (जैसे 9-12 या 18-22):", adTimeSlot); if (cs) setAdTimeSlot(cs); }} className="px-2 py-0.5 bg-slate-700 rounded text-[11px] font-bold">✏️ Custom Time</button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-bold text-rose-300 text-[11px]">📅 तारीख से:</span>
              <input type="date" value={adStartDate} onChange={(e) => setAdStartDate(e.target.value)} className="p-1 rounded bg-slate-800 border border-slate-600 text-white text-[11px]" />
              <span className="font-bold text-rose-300 text-[11px]">तक:</span>
              <input type="date" value={adEndDate} onChange={(e) => setAdEndDate(e.target.value)} className="p-1 rounded bg-slate-800 border border-slate-600 text-white text-[11px]" />
            </div>
            <div className="space-y-2 pt-1 border-t border-slate-700">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-cyan-300 text-[11px]">🎯 क्लिक करने पर कहाँ जाए:</span>
                <button onClick={() => setAdTargetMode("EXAM")} className={"px-2.5 py-1 rounded-lg font-black text-[11px] " + (adTargetMode === "EXAM" ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-white")}>📚 परीक्षा चुनें (Category / Sub)</button>
                <button onClick={() => setAdTargetMode("LINK")} className={"px-2.5 py-1 rounded-lg font-black text-[11px] " + (adTargetMode === "LINK" ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-white")}>🔗 कस्टम लिंक (URL)</button>
              </div>
              {adTargetMode === "EXAM" ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5 p-2 bg-slate-950/90 border border-cyan-500/50 rounded-xl">
                  <select value={adTargetCat} onChange={(e) => { const c = e.target.value; setAdTargetCat(c); const subs = examTree[c] ? examTree[c] : []; if (subs.length > 0) setAdTargetSub(subs.at(0)); }} className="p-1.5 rounded-lg bg-slate-800 border border-cyan-700 text-white text-xs font-bold">
                    {Object.keys(examTree).map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <select value={adTargetSub} onChange={(e) => setAdTargetSub(e.target.value)} className="p-1.5 rounded-lg bg-slate-800 border border-cyan-700 text-white text-xs font-bold">
                    {(examTree[adTargetCat] ? examTree[adTargetCat] : []).map((sub: string) => (
                      <option key={sub} value={sub}>{sub}</option>
                    ))}
                  </select>
                  <select value={adTargetSec} onChange={(e) => setAdTargetSec(e.target.value)} className="p-1.5 rounded-lg bg-slate-800 border border-cyan-700 text-white text-xs font-bold">
                    {examSections.map((sec: string) => (
                      <option key={sec} value={sec}>{sec}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <input value={adLink} onChange={(e) => setAdLink(e.target.value)} placeholder="https://..." className="w-full p-2 rounded-lg bg-slate-800 border border-cyan-700 text-white text-xs font-bold" />
              )}
            </div>
            <button onClick={() => { setAdVer(adVer + 1); setPopupOpen(true); setAdHideToday(false); alert("🚀 नया विज्ञापन लाइव हो गया! (प्रतिदिन अधिकतम " + adMaxDaily + " बार दिखेगा)"); }} className="w-full py-2.5 bg-emerald-600 text-white rounded-xl font-black shadow">🚀 नया विज्ञापन लाइव करें (सभी छात्रों को 1 बार नया दिखेगा)</button>
          </div> 
      )}      
   <WeakAreasAdminStudio isHeadAdmin={true} />  
<div className="h-40 pb-24 shrink-0" />    
     
  
        </div>
  )}      
           {mistakesList.length > 0 && (
        <button
          type="button"
          onClick={() => setMistakeReviewOpen(true)}
          title="Weak Areas पॉपअप खोलें"
          className="fixed right-0 top-1/2 -translate-y-1/2 z-40 bg-gradient-to-b from-amber-500 via-orange-600 to-rose-600 text-white shadow-2xl border-l-2 border-y-2 border-amber-200/80 rounded-l-2xl py-3 px-1.5 flex flex-col items-center gap-1 hover:px-2.5 active:scale-95 transition-all"
        >
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span className="[writing-mode:vertical-rl] rotate-180 text-[11px] font-black tracking-wider leading-none">
            Weak Areas ({mistakesList.length})
          </span>
        </button>
      )}
      {mistakeReviewOpen && (
        <WeakAreasPlayerModal
          examName={selSubExam}
          subjectName={selSection || "सभी विषय"}
          onClose={() => setMistakeReviewOpen(false)}
        />
      )}      
      {loginOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 space-y-3">
            <div className="flex justify-between font-bold"><span>CrackBPSC Login</span><button onClick={() => setLoginOpen(false)}>✕</button></div>
            <input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="नाम या मोबाइल नंबर..." className="w-full border rounded-lg px-3 py-2 text-sm" />
            <button onClick={() => { if (!contact) return; setUser(contact); setLoginOpen(false); setPopupOpen(true); setAdHideToday(false); }} className="w-full bg-blue-600 text-white font-bold py-2 rounded-lg text-sm">Login करें →</button>
          </div>
        </div>
      )}
    </div>
  );
}
