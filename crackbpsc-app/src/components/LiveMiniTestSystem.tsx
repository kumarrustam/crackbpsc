
"use client";

import React, { useState, useEffect, useMemo } from "react";
import GeminiBulkStudio from "../app/GeminiBulkStudio";
import { pushGlobalData, pullGlobalData, subscribeGlobalData } from "../app/cloudSync";
export interface LiveCustomQuestion {
  id: string;
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  optionE: string;
  correctOption: "A" | "B" | "C" | "D" | "E";
  explanation: string;
}

export interface LiveMiniTestItem {
  id: string;
  targetMode: "ALL" | "SELECTED";
  selectedExams: string[]; // 1, 2, or multiple exact exam/section names
  title: string;
  questionCount: number;
  durationMins: number;
  positiveMarks: number;
  negativeMarks: number;
  startDateTime: string;
  endDateTime: string;
  languageLabel: string;
  customQuestions: LiveCustomQuestion[];
  createdAt: number;
}

export interface LiveMiniTestConfig {
  enabled: boolean;
  tests: LiveMiniTestItem[];
}

const DEFAULT_LIVE_CONFIG: LiveMiniTestConfig = {
  enabled: true,
  tests: [
    {
      id: "lmt-default-1",
      targetMode: "ALL",
      selectedExams: [],
      title: "All-India Live Mini Mock — Speed & Accuracy Booster",
      questionCount: 15,
      durationMins: 12,
      positiveMarks: 1,
      negativeMarks: 0.25,
      startDateTime: "2026-12-22T00:00",
      endDateTime: "2026-12-31T23:59",
      languageLabel: "English, Hindi",
      customQuestions: [],
      createdAt: 1734825600000,
    },
  ],
};

export function formatAmPmDateTime(isoVal: string): string {
  if (!isoVal) return "Scheduled Soon";
  try {
    const dt = new Date(isoVal);
    if (isNaN(dt.getTime())) return isoVal;
    const datePart = dt.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
    const timePart = dt.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
    return `${datePart}, ${timePart}`;
  } catch {
    return isoVal;
  }
}

export function getLiveStatus(item: LiveMiniTestItem, nowMs: number): "UPCOMING" | "LIVE" | "OVER" {
  const startMs = item.startDateTime ? new Date(item.startDateTime).getTime() : 0;
  const endMs = item.endDateTime ? new Date(item.endDateTime).getTime() : Infinity;
  if (startMs && nowMs < startMs) return "UPCOMING";
  if (endMs && nowMs > endMs) return "OVER";
  return "LIVE";
}

// 1. STUDENT COMPONENT: Suggested Live Test Section (Matches Single, Multiple, or All Exams)
export function SuggestedLiveTestSection({
  examName,
  sbUrl,
  sbKey,
  onStartLiveMiniTest,
}: {
  examName: string;
  sbUrl: string;
  sbKey: string;
  onStartLiveMiniTest: (item: LiveMiniTestItem) => void;
}) {
  const [config, setConfig] = useState<LiveMiniTestConfig>(DEFAULT_LIVE_CONFIG);
  const [registeredIds, setRegisteredIds] = useState<Record<string, boolean>>({});
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [showAllForExam, setShowAllForExam] = useState<boolean>(false);

  useEffect(() => {
    const iv = setInterval(() => setNowMs(Date.now()), 10000);
    return () => clearInterval(iv);
  }, []);

  
  useEffect(() => {
    const applyMiniCfg = (val: any) => {
      if (!val || typeof val !== "object") return;
      if (typeof val.enabled === "boolean" && Array.isArray(val.tests)) {
        setConfig(val);
        try {
          localStorage.setItem("cb_live_minitests_v3", JSON.stringify(val));
        } catch {}
      }
    };

    try {
      const savedReg = localStorage.getItem("cb_live_reg_v1");
      if (savedReg) setRegisteredIds(JSON.parse(savedReg));
      const localCfg = localStorage.getItem("cb_live_minitests_v3");
      if (localCfg) applyMiniCfg(JSON.parse(localCfg));
    } catch {}

    pullGlobalData("live_mini_tests_v3", DEFAULT_LIVE_CONFIG)
      .then((remote: any) => {
        if (remote) applyMiniCfg(remote);
      })
      .catch(() => {});

    const unsub = subscribeGlobalData("live_mini_tests_v3", DEFAULT_LIVE_CONFIG, (remote: any) => {
      if (remote) applyMiniCfg(remote);
    });

    const pollIv = setInterval(() => {
      pullGlobalData("live_mini_tests_v3", DEFAULT_LIVE_CONFIG)
        .then((remote: any) => {
          if (remote) applyMiniCfg(remote);
        })
        .catch(() => {});
    }, 3000);

    return () => {
      clearInterval(pollIv);
      if (typeof unsub === "function") unsub();
    };
  }, [sbUrl, sbKey]);

  // Strict check: Matches ALL mode OR exact match inside selectedExams array (1, 2, or multiple exams)
  const examTests = useMemo(() => {
    if (!config.enabled) return [];
    const target = (examName || "").toLowerCase().trim();
    return (config.tests || []).filter((t) => {
      if (t.targetMode === "ALL") return true;
      if (Array.isArray(t.selectedExams)) {
        return t.selectedExams.some((ex) => (ex || "").toLowerCase().trim() === target);
      }
      return false;
    });
  }, [config.enabled, config.tests, examName]);

  const handleRegister = async (item: LiveMiniTestItem) => {
    const updated = { ...registeredIds, [item.id]: true };
    setRegisteredIds(updated);
    try {
      localStorage.setItem("cb_live_reg_v1", JSON.stringify(updated));
    } catch {}

    if (typeof window !== "undefined" && "Notification" in window) {
      try {
        const perm = await Notification.requestPermission();
        if (perm === "granted") {
          new Notification("🔔 Live Test Registered!", {
            body: `${item.title} (${item.questionCount} Qs) — Starts at ${formatAmPmDateTime(item.startDateTime)}`,
          });
        }
      } catch {}
    }
  };

  const visibleTests = showAllForExam ? examTests : examTests.slice(0, 2);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-2xs space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-white text-[10px] font-black uppercase tracking-wider ${
              config.enabled && examTests.length > 0 ? "bg-rose-600" : "bg-slate-500"
            }`}
          >
            {config.enabled && examTests.length > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            )}
            LIVE TEST
          </span>
          <h3 className="font-black text-xs sm:text-sm text-slate-900">
            Suggested Next Test ({examTests.length})
          </h3>
        </div>

        {examTests.length > 2 && (
          <button
            type="button"
            onClick={() => setShowAllForExam((v) => !v)}
            className="text-[11px] font-extrabold text-sky-600 hover:text-sky-700"
          >
            {showAllForExam ? "Show Less" : `View All (${examTests.length}) ›`}
          </button>
        )}
      </div>

      {!config.enabled || examTests.length === 0 ? (
        <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-3 text-center space-y-1">
          <div className="text-xs font-extrabold text-slate-700">
            ⏳ Live Test is Coming Soon
          </div>
          <p className="text-[11px] text-slate-500">
            {examName} का अगला लाइव मिनी-टेस्ट जल्द ही उपलब्ध होगा।
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {visibleTests.map((item) => {
            const status = getLiveStatus(item, nowMs);
            const isReg = !!registeredIds[item.id];
            const totalQs =
              item.customQuestions && item.customQuestions.length > 0
                ? item.customQuestions.length
                : item.questionCount;
            return (
              <div
                key={item.id}
                className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-3 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {status === "LIVE" ? (
                      <span className="px-1.5 py-0.5 rounded bg-rose-600 text-white text-[9.5px] font-black uppercase">
                        • LIVE NOW
                      </span>
                    ) : status === "UPCOMING" ? (
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9.5px] font-black uppercase">
                        ⏰ UPCOMING
                      </span>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[9.5px] font-black uppercase">
                        ENDED
                      </span>
                    )}
                    <span className="px-1.5 py-0.5 rounded bg-emerald-500 text-white text-[9.5px] font-black uppercase">
                      FREE
                    </span>
                    {isReg && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9.5px] font-black">
                        ✓ Registered
                      </span>
                    )}
                    <span className="text-[10px] font-bold text-slate-500">
                      {totalQs} Questions • {(totalQs * (item.positiveMarks || 1)).toFixed(0)} Marks • {item.durationMins} Mins
                    </span>
                  </div>

                  <div className="font-extrabold text-xs sm:text-sm text-slate-900 leading-snug">
                    {item.title}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-semibold text-slate-500">
                    <span>🌐 {item.languageLabel || "English, Hindi"}</span>
                    <span>•</span>
                    <span className="text-slate-700 font-bold">
                      🕒 {formatAmPmDateTime(item.startDateTime)} – {formatAmPmDateTime(item.endDateTime)}
                    </span>
                  </div>
                </div>

                <div className="shrink-0">
                  {status === "LIVE" ? (
                    <button
                      type="button"
                      onClick={() => onStartLiveMiniTest(item)}
                      className="px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-600 text-white font-black text-xs shadow-xs transition active:scale-95"
                    >
                      Start Now
                    </button>
                  ) : status === "UPCOMING" ? (
                    isReg ? (
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-extrabold text-[11px]">
                        ✓ Registered
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleRegister(item)}
                        className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[11px] shadow-2xs transition active:scale-95"
                      >
                        🔔 Register
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => onStartLiveMiniTest(item)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-extrabold text-[11px]"
                    >
                      Attempt
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// 2. ADMIN COMPONENT: Master ON/OFF + Connected to Head Admin Command Center (Bilingual + Bulk + 4/5 Options)
export function AdminLiveMiniTestEditor({
  sbUrl,
  sbKey,
  examOptions,
  activeExam = "ALL",
  optionCount = 4,
  defaultPos = 1,
  defaultNeg = 0.25,
  bulkQuestions = [],
}: {
  sbUrl: string;
  sbKey: string;
  examOptions: string[];
  activeExam?: string;
  optionCount?: number;
  defaultPos?: number;
  defaultNeg?: number;
  bulkQuestions?: any[];
}) {
  const [config, setConfig] = useState<LiveMiniTestConfig>(DEFAULT_LIVE_CONFIG);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [targetMode, setTargetMode] = useState<"ALL" | "SELECTED">("SELECTED");
  const [selectedExams, setSelectedExams] = useState<string[]>(activeExam && activeExam !== "ALL" ? [activeExam] : []);
  const [title, setTitle] = useState<string>("");
  const [questionCount, setQuestionCount] = useState<number>(15);
  const [durationMins, setDurationMins] = useState<number>(15);
  const [positiveMarks, setPositiveMarks] = useState<number>(defaultPos);
  const [negativeMarks, setNegativeMarks] = useState<number>(defaultNeg);
  const [startDateTime, setStartDateTime] = useState<string>("2026-12-23T10:00");
  const [endDateTime, setEndDateTime] = useState<string>("2026-12-23T22:00");

  const [questions, setQuestions] = useState<any[]>([]);
  const [qHi, setQHi] = useState<string>("");
  const [qEn, setQEn] = useState<string>("");
  const [optA, setOptA] = useState<string>("");
  const [optB, setOptB] = useState<string>("");
  const [optC, setOptC] = useState<string>("");
  const [optD, setOptD] = useState<string>("");
  const [optE, setOptE] = useState<string>("");
  const [correctOpt, setCorrectOpt] = useState<"A" | "B" | "C" | "D" | "E">("A");
  const [explanation, setExplanation] = useState<string>("");
  const [editingQIdx, setEditingQIdx] = useState<number | null>(null);

  const [saving, setSaving] = useState<boolean>(false);
  const [msg, setMsg] = useState<string>("");
  const [isStudioOpen, setIsStudioOpen] = useState<boolean>(false);  
  const [showGeminiStudio, setShowGeminiStudio] = useState<boolean>(false);
  useEffect(() => {
    if (activeExam && activeExam !== "ALL" && !editingId) {
      setSelectedExams([activeExam]);
      setTargetMode("SELECTED");
    }
    setPositiveMarks(defaultPos);
    setNegativeMarks(defaultNeg);
  }, [activeExam, defaultPos, defaultNeg, editingId]);

  
  useEffect(() => {
    try {
      const localCfg = localStorage.getItem("cb_live_minitests_v3");
      if (localCfg) {
        const parsed = JSON.parse(localCfg);
        if (typeof parsed.enabled === "boolean" && Array.isArray(parsed.tests)) {
          setConfig(parsed);
        }
      }
    } catch {}

    pullGlobalData("live_mini_tests_v3", DEFAULT_LIVE_CONFIG)
      .then((remote: any) => {
        if (remote && typeof remote.enabled === "boolean" && Array.isArray(remote.tests)) {
          setConfig(remote);
          try {
            localStorage.setItem("cb_live_minitests_v3", JSON.stringify(remote));
          } catch {}
        }
      })
      .catch(() => {});
  }, [sbUrl, sbKey]);

  const persistConfig = async (nextCfg: LiveMiniTestConfig, successText: string) => {
    setSaving(true);
    setConfig(nextCfg);
    try {
      localStorage.setItem("cb_live_minitests_v3", JSON.stringify(nextCfg));
    } catch {}

    try {
      await pushGlobalData("live_mini_tests_v3", nextCfg);
    } catch {}

    if (sbUrl && sbKey) {
      try {
        await fetch(`${sbUrl}/rest/v1/app_settings`, {
          method: "POST",
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sbKey}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates",
          },
          body: JSON.stringify({ key: "live_mini_tests", value: nextCfg }),
        });
      } catch {}
    }
    setMsg(successText);
    setSaving(false);
  };



  const handleToggleMaster = () => {
    const nextEnabled = !config.enabled;
    persistConfig(
      { ...config, enabled: nextEnabled },
      nextEnabled
        ? "🟢 Live Test सेक्शन ON कर दिया गया है — अब चुनी गई परीक्षाओं में दिखेगा!"
        : "🔴 Live Test सेक्शन OFF कर दिया गया है — अब 'Live Test is Coming Soon' दिखेगा।"
    );
  };

  const toggleExamSelection = (exName: string) => {
    setSelectedExams((prev) =>
      prev.includes(exName) ? prev.filter((e) => e !== exName) : [...prev, exName]
    );
  };

  const handlePullFromBulk = () => {
    const target = (activeExam || "").toLowerCase().trim();
    const matched = (Array.isArray(bulkQuestions) ? bulkQuestions : [])
      .filter((item: any) => !target || target === "all" || String(item?.exam || "").toLowerCase().includes(target))
      .slice(0, questionCount);

    if (matched.length === 0) {
      setMsg(`⚠️ "${activeExam}" के लिए ऊपर Bulk Studio में अभी कोई प्रश्न नहीं मिला। पहले ऊपर Bulk से जनरेट करें या नीचे टाइप करें।`);
      return;
    }

    const formatted = matched.map((item: any, idx: number) => {
      const opts = Array.isArray(item.opts) ? item.opts : [];
      const letters: ("A" | "B" | "C" | "D" | "E")[] = ["A", "B", "C", "D", "E"];
      return {
        id: item.id || `bulk-q-${Date.now()}-${idx}`,
        question: item.qEn ? `${item.q}\n${item.qEn}` : item.q || "",
        optionA: opts[0] || "",
        optionB: opts[1] || "",
        optionC: opts[2] || "",
        optionD: opts[3] || "",
        optionE: optionCount >= 5 ? opts[4] || "उपरोक्त में से कोई नहीं / एक से अधिक" : "",
        correctOption: letters[Number(item.correct) || 0] || "A",
        explanation: item.exp || "",
      };
    });

    setQuestions(formatted);
    setMsg(`✅ ऊपर के Bulk Studio से ${formatted.length} प्रश्न (${optionCount} Options) सीधे लाइव टेस्ट में जुड़ गए!`);
  };


  const resetQuestionForm = () => {
    setQHi("");
    setQEn("");
    setOptA("");
    setOptB("");
    setOptC("");
    setOptD("");
    setOptE("");
    setCorrectOpt("A");
    setExplanation("");
    setEditingQIdx(null);
  };

  const handleAddOrUpdateQuestion = () => {
    if ((!qHi.trim() && !qEn.trim()) || !optA.trim() || !optB.trim()) {
      setMsg("⚠️ कृपया हिन्दी या अंग्रेज़ी में प्रश्न तथा कम से कम विकल्प A और B जरूर लिखें।");
      return;
    }
    const combinedQ = qHi.trim() && qEn.trim() ? `${qHi.trim()}\n${qEn.trim()}` : qHi.trim() || qEn.trim();
    const qObj: any = {
      id: `q-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      question: combinedQ,
      qHi: qHi.trim(),
      qEn: qEn.trim(),
      optionA: optA.trim(),
      optionB: optB.trim(),
      optionC: optC.trim() || "इनमें से कोई नहीं",
      optionD: optD.trim() || "उपर्युक्त सभी",
      optionE: optionCount >= 5 ? optE.trim() || "उपरोक्त में से कोई नहीं / एक से अधिक" : "",
      correctOption: correctOpt,
      explanation: explanation.trim(),
    };
    if (editingQIdx !== null) {
      const copy = [...questions];
      copy[editingQIdx] = qObj;
      setQuestions(copy);
      setMsg(`✅ प्रश्न #${editingQIdx + 1} अपडेट हो गया!`);
    } else {
      setQuestions((prev) => [...prev, qObj]);
      setMsg(`✅ नया प्रश्न #${questions.length + 1} जुड़ गया!`);
    }
    resetQuestionForm();
  };

  const handleEditQuestion = (idx: number) => {
    const q = questions[idx];
    if (!q) return;
    setQHi(q.qHi || q.question || "");
    setQEn(q.qEn || "");
    setOptA(q.optionA || "");
    setOptB(q.optionB || "");
    setOptC(q.optionC || "");
    setOptD(q.optionD || "");
    setOptE(q.optionE || "");
    setCorrectOpt(q.correctOption || "A");
    setExplanation(q.explanation || "");
    setEditingQIdx(idx);
  };

  const resetTestForm = () => {
    setEditingId(null);
    setTitle("");
    setTargetMode("SELECTED");
    setSelectedExams(activeExam && activeExam !== "ALL" ? [activeExam] : []);
    setQuestionCount(15);
    setDurationMins(15);
    setPositiveMarks(defaultPos);
    setNegativeMarks(defaultNeg);
    setQuestions([]);
    resetQuestionForm();
  };

  const handleSaveLiveTest = () => {
    if (!title.trim()) {
      setMsg("⚠️ कृपया लाइव टेस्ट का शीर्षक (Title) लिखें।");
      return;
    }
    if (targetMode === "SELECTED" && selectedExams.length === 0) {
      setMsg("⚠️ कृपया कम से कम 1 परीक्षा चुनें या 'सभी परीक्षाएं (All Exams)' चुनें।");
      return;
    }
    const finalCount = questions.length > 0 ? questions.length : Number(questionCount) || 15;
    const testObj: LiveMiniTestItem = {
      id: editingId || `lmt-${Date.now()}`,
      targetMode,
      selectedExams: targetMode === "ALL" ? [] : selectedExams,
      title: title.trim(),
      questionCount: finalCount,
      durationMins: Number(durationMins) || finalCount,
      positiveMarks: Number(positiveMarks) || 1,
      negativeMarks: Number(negativeMarks) || 0,
      startDateTime,
      endDateTime,
      languageLabel: "हिन्दी & English",
      customQuestions: questions,
      createdAt: Date.now(),
    };

    const updatedTests = editingId
      ? (config.tests || []).map((t) => (t.id === editingId ? testObj : t))
      : [testObj, ...(config.tests || [])];

    resetTestForm();
    persistConfig(
      { ...config, tests: updatedTests },
      editingId
        ? "✅ लाइव मिनी-टेस्ट अपडेट होकर सेव हो गया है!"
        : "✅ नया लाइव मिनी-टेस्ट स्थायी रूप से सेव हो गया है (5-मिनट व 30-सेकंड अलर्ट सक्रिय)!"
    );
  };

  const handleLoadForEdit = (item: LiveMiniTestItem) => {
    setEditingId(item.id);
    setTargetMode(item.targetMode || "SELECTED");
    setSelectedExams(Array.isArray(item.selectedExams) ? item.selectedExams : []);
    setTitle(item.title);
    setQuestionCount(item.questionCount);
    setDurationMins(item.durationMins);
    setPositiveMarks(item.positiveMarks ?? 1);
    setNegativeMarks(item.negativeMarks ?? 0.25);
    setStartDateTime(item.startDateTime);
    setEndDateTime(item.endDateTime);
    setQuestions(Array.isArray(item.customQuestions) ? item.customQuestions : []);
    resetQuestionForm();
    setMsg(`✏️ अब आप "${item.title}" को एडिट कर रहे हैं।`);
  };

  const handleDeleteTest = (id: string) => {
    const updatedTests = (config.tests || []).filter((t) => t.id !== id);
    if (editingId === id) resetTestForm();
    persistConfig({ ...config, tests: updatedTests }, "🗑️ चुना गया लाइव टेस्ट हटा दिया गया।");
  };

  const availableOptionLetters: ("A" | "B" | "C" | "D" | "E")[] =
    optionCount >= 5 ? ["A", "B", "C", "D", "E"] : ["A", "B", "C", "D"];

  const crispInputClass =
    "w-full border-2 border-slate-400 focus:border-sky-600 rounded-lg px-2.5 py-2 text-xs sm:text-sm font-bold text-slate-950 placeholder-slate-500 bg-white focus:outline-none";

  
  return (
    <>
      <div className="inline-flex flex-wrap items-center gap-2 bg-rose-50 border border-rose-300 px-3 py-1.5 rounded-xl">
        <span className="text-xs font-black text-rose-900">
          🔴 Live Mini-Test ({(config.tests || []).length})
        </span>
        <button
          type="button"
          onClick={handleToggleMaster}
          disabled={saving}
          className={`px-2.5 py-1 rounded-lg font-black text-[11px] ${
            config.enabled ? "bg-emerald-600 text-white" : "bg-slate-800 text-white"
          }`}
        >
          {config.enabled ? "🟢 ON" : "⚫ OFF"}
        </button>
        <button
          type="button"
          onClick={() => setIsStudioOpen(true)}
          className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow-xs"
        >
          Open Live Mini-Test Studio ↗
        </button>
      </div>

      {isStudioOpen && (
        <div className="fixed inset-0 z-[9999] bg-slate-950/75 backdrop-blur-xs overflow-y-auto p-3 flex justify-center items-start">
          <div className="w-full max-w-4xl relative my-2">
            <button
              type="button"
              onClick={() => setIsStudioOpen(false)}
              className="mb-2 ml-auto block px-4 py-1.5 rounded-xl bg-white text-slate-950 font-black text-xs shadow-md"
            >
              ✕ बंद करें (Close Studio)
            </button>

            
    <div className="bg-white text-slate-950 rounded-2xl border-2 border-rose-300 p-3.5 shadow-sm space-y-3.5 text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div>
          <h3 className="font-black text-sm text-slate-950">
            🔴 Live Mini-Test Control Studio ({activeExam} • {optionCount} Options Pattern)
          </h3>
          <p className="text-[11px] font-bold text-slate-600">
            1, 5, 10, 15, 20, 25, 30, 40, 50 Qs • हिन्दी &amp; English • Bulk Importer Connected
          </p>
        </div>

        <button
          type="button"
          onClick={handleToggleMaster}
          disabled={saving}
          className={`px-3.5 py-1.5 rounded-xl font-black text-xs shadow-xs transition ${
            config.enabled
              ? "bg-emerald-600 text-white hover:bg-emerald-700"
              : "bg-slate-900 text-white hover:bg-slate-800"
          }`}
        >
          {config.enabled ? "🟢 LIVE: ON (चालू)" : "⚫ LIVE: OFF (Coming Soon)"}
        </button>
      </div>

      {msg && (
        <div className="bg-sky-50 border-2 border-sky-400 text-slate-950 text-xs font-extrabold px-3 py-2 rounded-xl">
          {msg}
        </div>
      )}

      {/* 1. परीक्षा चुनाव व मुख्य सेटिंग्स */}
      <div className="rounded-xl border border-slate-300 bg-slate-50 p-3 space-y-2.5 text-xs text-slate-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-black text-slate-950">🎯 कहाँ दिखाना है:</span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTargetMode("SELECTED")}
              className={`px-2.5 py-1 rounded-lg font-extrabold border ${
                targetMode === "SELECTED"
                  ? "bg-indigo-600 text-white border-indigo-700"
                  : "bg-white text-slate-900 border-slate-400"
              }`}
            >
              चुनी हुई परीक्षाएं ({selectedExams.length})
            </button>
            <button
              type="button"
              onClick={() => setTargetMode("ALL")}
              className={`px-2.5 py-1 rounded-lg font-extrabold border ${
                targetMode === "ALL"
                  ? "bg-indigo-600 text-white border-indigo-700"
                  : "bg-white text-slate-900 border-slate-400"
              }`}
            >
              सभी परीक्षाएं (All Exams)
            </button>
          </div>
        </div>

        {targetMode === "SELECTED" && (
          <div className="max-h-32 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-2 bg-white rounded-lg border border-slate-300">
            {examOptions.map((ex, i) => {
              const checked = selectedExams.includes(ex);
              return (
                <button
                  key={`${ex}-${i}`}
                  type="button"
                  onClick={() => toggleExamSelection(ex)}
                  className={`flex items-center gap-2 px-2 py-1 rounded-lg text-left text-[11px] font-bold border ${
                    checked
                      ? "bg-sky-100 border-sky-500 text-slate-950"
                      : "bg-slate-50 border-slate-200 text-slate-900"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded flex items-center justify-center text-[10px] font-black shrink-0 ${
                      checked ? "bg-sky-600 text-white" : "border border-slate-400 bg-white"
                    }`}
                  >
                    {checked ? "✓" : ""}
                  </span>
                  <span className="truncate">{ex}</span>
                </button>
              );
            })}
          </div>
        )}

        <div>
          <label className="font-black text-slate-950 block mb-1">📝 लाइव टेस्ट का शीर्षक (Title)</label>
          <input
            type="text"
            placeholder={`जैसे: ${activeExam} Live Mini-Test #1`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ color: "#020617", backgroundColor: "#ffffff" }}
            className={crispInputClass}
          />
        </div>

        <div>
          <label className="font-black text-slate-950 block mb-1">
            🔢 प्रश्नों की संख्या चुनें या लिखें (1, 5, 10, 15, 20, 25, 30, 40, 50):
          </label>
          <div className="flex flex-wrap items-center gap-1.5">
            {[1, 5, 10, 15, 20, 25, 30, 40, 50].map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => {
                  setQuestionCount(cnt);
                  setDurationMins(cnt);
                }}
                className={`px-2.5 py-1 rounded-lg font-black border text-xs ${
                  questionCount === cnt
                    ? "bg-sky-600 text-white border-sky-700"
                    : "bg-white text-slate-950 border-slate-400"
                }`}
              >
                {cnt}
              </button>
            ))}
            <input
              type="number"
              min={1}
              max={150}
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
              style={{ color: "#020617", backgroundColor: "#ffffff" }}
              className="w-24 border-2 border-sky-600 rounded-lg px-2.5 py-1.5 text-sm font-black text-slate-950 bg-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="font-black text-slate-950 block mb-1">⏱️ Mins</label>
            <input
              type="number"
              min={1}
              max={180}
              value={durationMins}
              onChange={(e) => setDurationMins(Number(e.target.value))}
              style={{ color: "#020617", backgroundColor: "#ffffff" }}
              className={crispInputClass}
            />
          </div>
          <div>
            <label className="font-black text-slate-950 block mb-1">+ Marks</label>
            <input
              type="number"
              step="0.25"
              value={positiveMarks}
              onChange={(e) => setPositiveMarks(Number(e.target.value))}
              style={{ color: "#020617", backgroundColor: "#ffffff" }}
              className={crispInputClass}
            />
          </div>
          <div>
            <label className="font-black text-slate-950 block mb-1">- Neg</label>
            <input
              type="number"
              step="0.05"
              value={negativeMarks}
              onChange={(e) => setNegativeMarks(Number(e.target.value))}
              style={{ color: "#020617", backgroundColor: "#ffffff" }}
              className={crispInputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div>
            <label className="font-black text-slate-950 block mb-1">🕒 Start Date &amp; AM/PM</label>
            <input
              type="datetime-local"
              value={startDateTime}
              onChange={(e) => setStartDateTime(e.target.value)}
              style={{ color: "#020617", backgroundColor: "#ffffff" }}
              className={crispInputClass}
            />
          </div>
          <div>
            <label className="font-black text-slate-950 block mb-1">🏁 End Date &amp; AM/PM</label>
            <input
              type="datetime-local"
              value={endDateTime}
              onChange={(e) => setEndDateTime(e.target.value)}
              style={{ color: "#020617", backgroundColor: "#ffffff" }}
              className={crispInputClass}
            />
          </div>
        </div>
      </div>

      {/* 2. हिन्दी + English दोनों भाषाओं का स्पष्ट विज़िबल प्रश्न एडिटर + Bulk Importer Pull */}
      <div className="rounded-xl border-2 border-indigo-300 bg-indigo-50/70 p-3 space-y-2.5 text-xs text-slate-950">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-black text-indigo-950">
            ✍️ हिन्दी व English में प्रश्न जोड़ें / एडिट करें ({questions.length} Added)
          </span>
          <button
            type="button"
            onClick={handlePullFromBulk}
            className="px-2.5 py-1 rounded-lg bg-amber-400 hover:bg-amber-500 text-slate-950 font-black text-[11px] border border-amber-600 shadow-2xs"
          >
            ⚡ ऊपर के Bulk Studio से {questionCount} प्रश्न भरें
          </button>      
               <button
                  type="button"
                  onClick={() => setShowGeminiStudio((v) => !v)}
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[11px] shadow-2xs"
                >
                  {showGeminiStudio ? "✕ Close Bulk Studio" : "📋 एक साथ कई प्रश्न पेस्ट करें (Bulk Studio • Hindi + English)"}
                </button>
        </div>

              {showGeminiStudio && (
                <div className="p-2.5 rounded-xl bg-white border-2 border-emerald-500">
                  <GeminiBulkStudio
                    geminiKey=""
                    selCat="LIVE_MINI_TEST"
                    selSubExam={activeExam}
                    selSection="Live Mini-Test"
                    targetSeriesNum={1}
                    selTier="ALL"
                    selTierSub=""
                    selCaMode="ALL"
                    shareScope="SINGLE"
                    multiExamTargets={selectedExams}
                    optionCount={optionCount}
                    patternLabel={`${optionCount} Options Pattern`}
                    masterPrompt=""
                    onAddQuestions={(newQs: any[]) => {
                      const letters: ("A" | "B" | "C" | "D" | "E")[] = ["A", "B", "C", "D", "E"];
                      const converted = (Array.isArray(newQs) ? newQs : []).map((item: any, idx: number) => {
                        const hiQ = String(item?.q || "").trim();
                        const enQ = String(item?.q_en || "").trim();
                        const hiOpts = Array.isArray(item?.opts) ? item.opts : [];
                        const enOpts = Array.isArray(item?.opts_en) ? item.opts_en : [];
                        const mergeOpt = (i: number) => {
                          const h = String(hiOpts[i] || "").trim();
                          const e = String(enOpts[i] || "").trim();
                          return h && e && h !== e ? `${h} / ${e}` : h || e;
                        };
                        return {
                          id: `gbs-${Date.now()}-${idx}`,
                          question: hiQ && enQ && hiQ !== enQ ? `${hiQ}\n${enQ}` : hiQ || enQ,
                          qHi: hiQ,
                          qEn: enQ,
                          optionA: mergeOpt(0),
                          optionB: mergeOpt(1),
                          optionC: mergeOpt(2),
                          optionD: mergeOpt(3),
                          optionE: optionCount >= 5 ? mergeOpt(4) || "उपरोक्त में से कोई नहीं / एक से अधिक" : "",
                          correctOption: letters[Number(item?.correct) || 0] || "A",
                          explanation: [item?.exp, item?.exp_en].filter(Boolean).join("\n"),
                        };
                      });
                      setQuestions((prev) => [...prev, ...converted]);
                      setShowGeminiStudio(false);
                      setMsg(`✅ Bulk Studio से एक साथ ${converted.length} प्रश्न (हिन्दी व English अलग-अलग सेट होकर) जुड़ गए!`);
                    }}
                  />
                </div>
              )}

        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <textarea
            rows={2}
            placeholder="हिन्दी में प्रश्न लिखें (Hindi Question)..."
            value={qHi}
            onChange={(e) => setQHi(e.target.value)}
            style={{ color: "#020617", backgroundColor: "#ffffff" }}
            className={crispInputClass}
          />
          <textarea
            rows={2}
            placeholder="Write Question in English (English Question)..."
            value={qEn}
            onChange={(e) => setQEn(e.target.value)}
            style={{ color: "#020617", backgroundColor: "#ffffff" }}
            className={crispInputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            placeholder="Option A (विकल्प A)"
            value={optA}
            onChange={(e) => setOptA(e.target.value)}
            style={{ color: "#020617", backgroundColor: "#ffffff" }}
            className={crispInputClass}
          />
          <input
            type="text"
            placeholder="Option B (विकल्प B)"
            value={optB}
            onChange={(e) => setOptB(e.target.value)}
            style={{ color: "#020617", backgroundColor: "#ffffff" }}
            className={crispInputClass}
          />
          <input
            type="text"
            placeholder="Option C (विकल्प C)"
            value={optC}
            onChange={(e) => setOptC(e.target.value)}
            style={{ color: "#020617", backgroundColor: "#ffffff" }}
            className={crispInputClass}
          />
          <input
            type="text"
            placeholder="Option D (विकल्प D)"
            value={optD}
            onChange={(e) => setOptD(e.target.value)}
            style={{ color: "#020617", backgroundColor: "#ffffff" }}
            className={crispInputClass}
          />
          {optionCount >= 5 && (
            <input
              type="text"
              placeholder="Option E (उपरोक्त में से कोई नहीं / एक से अधिक)"
              value={optE}
              onChange={(e) => setOptE(e.target.value)}
              style={{ color: "#020617", backgroundColor: "#ffffff" }}
              className="sm:col-span-2 border-2 border-amber-500 rounded-lg px-2.5 py-2 text-xs sm:text-sm font-bold text-slate-950 placeholder-slate-500 bg-white"
            />
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="flex items-center gap-1.5">
            <span className="font-black text-slate-950 shrink-0">सही उत्तर:</span>
            {availableOptionLetters.map((op) => (
              <button
                key={op}
                type="button"
                onClick={() => setCorrectOpt(op)}
                className={`w-8 h-8 rounded-lg font-black border ${
                  correctOpt === op
                    ? "bg-emerald-600 text-white border-emerald-700"
                    : "bg-white text-slate-950 border-slate-400"
                }`}
              >
                {op}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder="व्याख्या / Detailed Solution (वैकल्पिक)"
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            style={{ color: "#020617", backgroundColor: "#ffffff" }}
            className={crispInputClass}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={handleAddOrUpdateQuestion}
            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs"
          >
            {editingQIdx !== null ? `✓ Update Question #${editingQIdx + 1}` : "+ Add Question to Test"}
          </button>

          <div className="flex items-center gap-2">
            {editingId && (
              <button
                type="button"
                onClick={resetTestForm}
                className="px-3 py-2 rounded-xl bg-slate-300 text-slate-950 font-bold text-xs"
              >
                Cancel Edit
              </button>
            )}
            <button
              type="button"
              onClick={handleSaveLiveTest}
              disabled={saving}
              className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-black text-xs shadow-xs"
            >
              {editingId ? "💾 Update & Save Live Test" : "💾 Save Live Mini-Test Permanently"}
            </button>
          </div>
        </div>
        
        {questions.length > 0 && (
          <div className="max-h-48 overflow-y-auto divide-y divide-slate-200 bg-white rounded-xl border border-slate-300 mt-2">
            {questions.map((q, idx) => (
              <div key={q.id || idx} className="p-2.5 flex items-start justify-between gap-2 text-slate-950">
                <div className="min-w-0 space-y-0.5">
                  <div className="font-extrabold text-xs text-slate-950">
                    <span className="text-indigo-700">Q{idx + 1}.</span> {q.question}
                  </div>
                  <div className="text-[11px] font-semibold text-slate-700">
                    A: {q.optionA} | B: {q.optionB} | C: {q.optionC} | D: {q.optionD}
                    {q.optionE ? ` | E: ${q.optionE}` : ""} •{" "}
                    <span className="text-emerald-700 font-black">Ans: {q.correctOption}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEditQuestion(idx)}
                    className="px-2 py-0.5 rounded bg-amber-100 text-amber-950 font-bold text-[10.5px]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== idx))}
                    className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[10.5px]"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-2 text-slate-950">
        <div className="text-xs font-black text-slate-950">
          📚 स्थायी रूप से सेव किए गए लाइव मिनी-टेस्ट ({(config.tests || []).length}):
        </div>
        <div className="max-h-56 overflow-y-auto divide-y divide-slate-200 border border-slate-300 rounded-xl bg-white">
          {(config.tests || []).map((t) => (
            <div key={t.id} className="p-2.5 flex items-center justify-between gap-2 text-xs">
              <div className="min-w-0">
                <div className="font-black text-slate-950 truncate">{t.title}</div>
                <div className="text-[11px] font-semibold text-slate-700">
                  Exams:{" "}
                  <strong className="text-indigo-700">
                    {t.targetMode === "ALL" ? "All Exams" : (t.selectedExams || []).join(", ")}
                  </strong>{" "}
                  •{" "}
                  <strong>
                    {t.customQuestions?.length ? `${t.customQuestions.length} Custom Qs` : `${t.questionCount} Qs`}
                  </strong>{" "}
                  • {formatAmPmDateTime(t.startDateTime)} – {formatAmPmDateTime(t.endDateTime)}
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleLoadForEdit(t)}
                  className="px-2.5 py-1 rounded bg-indigo-100 text-indigo-900 font-bold text-[11px]"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteTest(t.id)}
                  className="px-2 py-1 rounded bg-rose-100 text-rose-800 font-bold text-[11px]"
                >
                  हटाएं
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
      </div>
      </div>
      )}
      </>
  );
}   

// 3. 100% REAL-TIME SUPABASE LIVE USERS & ATTEMPTED COUNTER (Zero Dummy Numbers)
      
export function RealTimeExamPulseBadge({
  examName,
  sbUrl,
  sbKey,
  localAttempts,
}: {
  examName: string;
  sbUrl: string;
  sbKey: string;
  localAttempts: number;
}) {
  const [liveUsers, setLiveUsers] = useState<number>(1);
  const [totalAttempted, setTotalAttempted] = useState<number>(Math.max(0, Number(localAttempts) || 0));

  useEffect(() => {
    setTotalAttempted((prev) => Math.max(prev, Number(localAttempts) || 0));
  }, [localAttempts]);

  useEffect(() => {
    if (!sbUrl || !sbKey) return;
    let sessionId = "";
    try {
      sessionId = sessionStorage.getItem("cb_rt_sid") || `u-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      sessionStorage.setItem("cb_rt_sid", sessionId);
    } catch {
      sessionId = `u-${Date.now()}`;
    }

    const syncRealTimeStats = async () => {
      try {
        const res = await fetch(`${sbUrl}/rest/v1/app_settings?key=eq.realtime_exam_pulse&select=value`, {
          headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
        });
        const rows = res.ok ? await res.json() : [];
        const now = Date.now();
        const prevVal = rows?.[0]?.value || { sessions: {}, attemptsByExam: {} };
        const sessions: Record<string, number> = { ...(prevVal.sessions || {}) };

        Object.keys(sessions).forEach((sid) => {
          if (now - Number(sessions[sid] || 0) > 90000) delete sessions[sid];
        });
        sessions[sessionId] = now;

        const examKey = (examName || "ALL").trim();
        const attemptsByExam: Record<string, number> = { ...(prevVal.attemptsByExam || {}) };
        const serverAtt = Number(attemptsByExam[examKey] || 0);
        const mergedAtt = Math.max(serverAtt, Number(localAttempts) || 0);
        attemptsByExam[examKey] = mergedAtt;

        const activeCount = Math.max(1, Object.keys(sessions).length);
        setLiveUsers(activeCount);
        setTotalAttempted(mergedAtt);

        await fetch(`${sbUrl}/rest/v1/app_settings`, {
          method: "POST",
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sbKey}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates",
          },
          body: JSON.stringify({
            key: "realtime_exam_pulse",
            value: { sessions, attemptsByExam },
          }),
        });
      } catch {}
    };

    syncRealTimeStats();
    const iv = setInterval(syncRealTimeStats, 30000);
    return () => clearInterval(iv);
  }, [sbUrl, sbKey, examName, localAttempts]);

  return (
    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
      <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200/70">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
        {liveUsers.toLocaleString()} Live
      </span>
      <span>•</span>
      <span className="text-slate-700 font-extrabold">
        👥 {totalAttempted.toLocaleString()} Attempted
      </span>
    </div>
  );
}

