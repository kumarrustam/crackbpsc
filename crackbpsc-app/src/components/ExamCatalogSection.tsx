"use client";

import React, { useState, useEffect } from "react";

interface ExamCatalogSectionProps {
  catalog: Record<string, string[]>;
  hiddenExams: string[];
  myExams: string[];
  onToggleMyExam: (examName: string) => void;
  onSelectExam: (examName: string) => void;
  sbUrl: string;
  sbKey: string;
  questions?: any[];  
getTestSetsForExam?: (examName: string) => any[];
}

function OfficialExamBadge({ category, examName }: { category: string; examName: string }) {
  const catLower = category.toLowerCase();
  const exLower = examName.toLowerCase();

  let shortCode = "EXAM";
  let badgeType: "ashoka" | "teacher" | "police" | "railway" | "bank" | "defence" | "scales" = "ashoka";
  let boxColor = "from-blue-950 via-indigo-900 to-slate-900 border-amber-400 text-amber-200";

  if (exLower.includes("72") || exLower.includes("bpsc") || exLower.includes("aedo") || exLower.includes("cdpo") || exLower.includes("auditor") || exLower.includes("judicial")) {
    shortCode = exLower.includes("aedo") ? "AEDO" : "BPSC";
    badgeType = "ashoka";
    boxColor = "from-blue-950 via-indigo-900 to-slate-900 border-amber-400 text-amber-200";
  } else if (exLower.includes("tre") || exLower.includes("head teacher")) {
    shortCode = "TRE";
    badgeType = "teacher";
    boxColor = "from-emerald-950 via-teal-900 to-slate-900 border-emerald-300 text-emerald-100";
  } else if (catLower.includes("tet") || exLower.includes("ctet") || exLower.includes("stet")) {
    shortCode = exLower.includes("ctet") ? "CTET" : exLower.includes("stet") ? "STET" : "TET";
    badgeType = "teacher";
    boxColor = "from-teal-950 via-cyan-900 to-slate-900 border-cyan-300 text-cyan-100";
  } else if (catLower.includes("police") || exLower.includes("daroga") || exLower.includes("si") || exLower.includes("constable") || exLower.includes("fireman")) {
    shortCode = exLower.includes("si") || exLower.includes("daroga") ? "BPSSC" : "CSBC";
    badgeType = "police";
    boxColor = "from-amber-950 via-stone-900 to-slate-900 border-amber-400 text-amber-300";
  } else if (catLower.includes("bssc") || exLower.includes("court") || exLower.includes("vidhan")) {
    shortCode = "BSSC";
    badgeType = "scales";
    boxColor = "from-rose-950 via-red-900 to-slate-900 border-amber-300 text-amber-100";
  } else if (catLower.includes("upsc") || exLower.includes("upsc")) {
    shortCode = "UPSC";
    badgeType = "ashoka";
    boxColor = "from-slate-950 via-zinc-900 to-neutral-900 border-amber-400 text-amber-200";
  } else if (catLower.includes("ssc") || exLower.includes("ssc")) {
    shortCode = "SSC";
    badgeType = "ashoka";
    boxColor = "from-indigo-950 via-blue-900 to-slate-900 border-sky-300 text-sky-100";
  } else if (catLower.includes("railway") || exLower.includes("rrb") || exLower.includes("rrc") || exLower.includes("rpf")) {
    shortCode = exLower.includes("rpf") ? "RPF" : "RRB";
    badgeType = "railway";
    boxColor = "from-red-950 via-rose-900 to-slate-900 border-amber-300 text-amber-100";
  } else if (catLower.includes("bank") || exLower.includes("ibps") || exLower.includes("sbi") || exLower.includes("rbi")) {
    shortCode = exLower.includes("sbi") ? "SBI" : exLower.includes("rbi") ? "RBI" : "IBPS";
    badgeType = "bank";
    boxColor = "from-violet-950 via-indigo-900 to-slate-900 border-indigo-300 text-indigo-100";
  } else if (catLower.includes("defence") || exLower.includes("nda") || exLower.includes("cds") || exLower.includes("agniveer") || exLower.includes("airforce")) {
    shortCode = exLower.includes("nda") ? "NDA" : exLower.includes("cds") ? "CDS" : "DEF";
    badgeType = "defence";
    boxColor = "from-lime-950 via-emerald-950 to-slate-900 border-amber-400 text-amber-200";
  } else {
    shortCode = examName.split(" ")[0].slice(0, 4).toUpperCase();
  }

  return (
    <div
      className={`w-9 h-9 rounded-xl bg-gradient-to-br ${boxColor} border-[1.5px] shadow-xs flex flex-col items-center justify-center shrink-0 select-none`}
      title={`${examName} Official Series`}
    >
      <div className="w-7 h-7 rounded-lg border border-white/20 flex flex-col items-center justify-center">
        {badgeType === "railway" && (
          <svg className="w-2.5 h-2.5 opacity-95" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <circle cx="12" cy="12" r="8" />
            <circle cx="12" cy="12" r="2.5" />
            <path d="M12 4v16M4 12h16" />
          </svg>
        )}
        {badgeType === "police" && (
          <svg className="w-2.5 h-2.5 opacity-95" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
          </svg>
        )}
        {badgeType === "teacher" && (
          <svg className="w-2.5 h-2.5 opacity-95" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M2 7l10-4 10 4-10 4-10-4z" />
            <path d="M6 10v5c0 2 3 3 6 3s6-1 6-3v-5" />
          </svg>
        )}
        {badgeType === "bank" && (
          <svg className="w-2.5 h-2.5 opacity-95" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M3 10h18M5 10v8M10 10v8M14 10v8M19 10v8M2 18h20M12 4l9 6H3l9-6z" />
          </svg>
        )}
        {badgeType === "defence" && (
          <svg className="w-2.5 h-2.5 opacity-95" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 2l3 7h7l-5.5 4.5 2 7L12 16l-6.5 4.5 2-7L2 9h7l3-7z" />
          </svg>
        )}
        {badgeType === "scales" && (
          <svg className="w-2.5 h-2.5 opacity-95" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M12 3v18M5 7h14M5 7l-2 5h4l-2-5zm14 0l-2 5h4l-2-5z" />
          </svg>
        )}
        {badgeType === "ashoka" && (
          <svg className="w-2.5 h-2.5 opacity-95" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path d="M8 17h8M9 14h6M10 6h4v8h-4zM7 9h2v5H7zm8 0h2v5h-2z" />
          </svg>
        )}
        <span className="text-[7.5px] font-black tracking-tight leading-none mt-0.5 font-mono">
          {shortCode}
        </span>
      </div>
    </div>
  );
}

export default function ExamCatalogSection({
  catalog,
  hiddenExams,
  myExams,
  onToggleMyExam,
  onSelectExam,
  sbUrl,
  sbKey,
  questions = [],
  getTestSetsForExam,
}: ExamCatalogSectionProps) {
  const categories = ["All", ...Object.keys(catalog)];
  const [selectedLiveCat, setSelectedLiveCat] = useState("All");
  const [selectedUpcomingCat, setSelectedUpcomingCat] = useState("All");
  const [notifiedList, setNotifiedList] = useState<string[]>([]);
  const [rawAttemptCounts, setRawAttemptCounts] = useState<Record<string, number>>({});
  const [testCounts, setTestCounts] = useState<Record<string, { total: number; free: number }>>({});
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("cb_notify_exams_v1");
      if (saved) setNotifiedList(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    if (notifiedList.length === 0) return;
    const newlyLive = notifiedList.filter(
      (ex) => !hiddenExams.some((h) => h.trim().toLowerCase() === ex.trim().toLowerCase())
    );
    if (newlyLive.length > 0) {
      try {
        const existingAlerts = JSON.parse(localStorage.getItem("cb_custom_alerts_v1") || "[]");
        const updatedAlerts = [...existingAlerts];
        newlyLive.forEach((ex) => {
          const alertId = `live-${ex}`;
          if (!updatedAlerts.some((a: { id: string }) => a.id === alertId)) {
            updatedAlerts.unshift({
              id: alertId,
              title: `🎉 ${ex} Test Series अब लाइव हो चुकी है!`,
              time: "Just Now",
            });
          }
        });
        localStorage.setItem("cb_custom_alerts_v1", JSON.stringify(updatedAlerts));
      } catch {}
    }
  }, [hiddenExams, notifiedList]);

  
  useEffect(() => {
    const fetchLiveStats = async () => {
      const allExamNames = Object.values(catalog).flat();

      try {
        const testsRes = await fetch(`${sbUrl}/rest/v1/tests?select=exam,is_free`, {
          headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
          cache: "no-store",
        });
        if (testsRes.ok) {
          const testRows = await testsRes.json();
          if (Array.isArray(testRows)) {
            const tMap: Record<string, { total: number; free: number }> = {};
            allExamNames.forEach((exName) => {
              const cleanEx = exName.replace(/\(.*\)/g, "").trim().toLowerCase();
              const matched = testRows.filter((t: { exam?: string }) =>
                (t.exam || "").toLowerCase().includes(cleanEx)
              );
              const freeCount = matched.filter((t: { is_free?: boolean }) => t.is_free).length;
              tMap[exName] = { total: matched.length, free: freeCount };
            });
            setTestCounts(tMap);
          }
        }
      } catch {}

      try {
        const res = await fetch(`${sbUrl}/rest/v1/test_attempts?select=exam_name`, {
          headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
          cache: "no-store",
        });
        if (res.ok) {
          const rows = await res.json();
          if (Array.isArray(rows)) {
            const counts: Record<string, number> = {};
            allExamNames.forEach((exName) => {
              const cleanEx = exName.replace(/\(.*\)/g, "").trim().toLowerCase();
              counts[exName] = rows.filter((r: { exam_name?: string }) =>
                (r.exam_name || "").toLowerCase().includes(cleanEx)
              ).length;
            });
            setRawAttemptCounts(counts);
          }
        }
      } catch {}
    };

    fetchLiveStats();
  }, [catalog, sbUrl, sbKey]);

  const getDisplayUsersText = (examName: string) => {
    const real = rawAttemptCounts[examName] || 0;
    const displayNum = real <= 5 ? real + 1 : real;
    return displayNum === 1 ? "1 User" : `${displayNum.toLocaleString("en-IN")} Users`;
  };

  const handleNotifyToggle = (examName: string) => {
    setNotifiedList((prev) => {
      const exists = prev.includes(examName);
      const next = exists ? prev.filter((item) => item !== examName) : [...prev, examName];
      try {
        localStorage.setItem("cb_notify_exams_v1", JSON.stringify(next));
      } catch {}
      showToast(
        exists
          ? `${examName} का नोटिफिकेशन हटा दिया गया।`
          : `✓ सेट हो गया! ${examName} लाइव होते ही आपको नोटिफिकेशन मिल जाएगा।`
      );
      return next;
    });
  };


  const cleanName = (s: string) => s.replace(/→/g, "").trim().toLowerCase();

  const isExamUpdating = (exName: string) =>
    hiddenExams.some((h) => cleanName(h) === cleanName(exName));

  const isExamInMyList = (exName: string) =>
    myExams.some((m) => cleanName(m) === cleanName(exName));

  const allEntries = Object.entries(catalog).flatMap(([catName, examList]) =>
    examList.map((examName) => ({ category: catName, examName }))
  );

  // 1. SUGGESTED TEST SERIES (My Active Exams में चुनी हुई सभी परीक्षाएं)
  const suggestedExams = allEntries.filter(
    (item) => !isExamUpdating(item.examName) && isExamInMyList(item.examName)
  );

  // 2. EXPLORE MORE (जो ऊपर Suggested में जा चुकी हैं, वे यहां से अपने आप हट जाएंगी)
  const liveExams = allEntries.filter(
    (item) =>
      !isExamUpdating(item.examName) &&
      !isExamInMyList(item.examName) &&
      (selectedLiveCat === "All" || item.category === selectedLiveCat)
  );

  // 3. UPCOMING & UPDATING (Coming Soon)
  const upcomingExams = allEntries.filter(
    (item) =>
      isExamUpdating(item.examName) &&
      (selectedUpcomingCat === "All" || item.category === selectedUpcomingCat)
  );

  const getTestStats = (examName: string) => {
    const sets = typeof getTestSetsForExam === "function" ? getTestSetsForExam(examName) : [];
    if (Array.isArray(sets) && sets.length > 0) {
      const total = sets.length;
      const free = sets.filter((s: any) => s.isFree).length;
      const totalQs = sets.reduce((sum: number, s: any) => sum + (Number(s.questionCount) || 50), 0);
      return {
        totalLabel: `${total} Total ${total === 1 ? "Test" : "Tests"}`,
        freeLabel: `${free} Free ${free === 1 ? "Test" : "Tests"}`,
        questionsLabel: `${totalQs.toLocaleString("en-IN")}+ Total Questions`,
      };
    }
    return {
      totalLabel: "Full Mock + PYQs",
      freeLabel: "Free Demo Test",
      questionsLabel: "650+ Total Questions",
    };
  };

  // पतला और सुडौल कार्ड + ऊपर गहरा नीला-इंडिगो और नीचे प्योर व्हाइट ग्रेडिएंट
  const cardStyle =
    "snap-start shrink-0 w-[182px] sm:w-[200px] bg-gradient-to-b from-[#9EC8FF] via-[#E5F0FF] via-45% to-white rounded-[18px] border border-indigo-200/90 shadow-xs hover:shadow-md transition-all p-3 flex flex-col justify-between";

  const renderFeaturesList = (questionsLabel: string) => (
    <ul className="mt-2 space-y-1 text-[10px] text-slate-600">
      <li className="flex items-start gap-1.5">
        <span className="text-slate-400">•</span>
        <span className="font-extrabold text-slate-900 line-clamp-1">{questionsLabel}</span>
      </li>
      <li className="flex items-start gap-1.5">
        <span className="text-slate-400">•</span>
        <span className="line-clamp-1">Live Full-Length Mock Tests</span>
      </li>
      <li className="flex items-start gap-1.5">
        <span className="text-slate-400">•</span>
        <span className="line-clamp-1">Subject &amp; Chapter Practice Sets</span>
      </li>
      <li className="flex items-start gap-1.5">
        <span className="text-slate-400">•</span>
        <span className="line-clamp-1">Previous Year + Detailed Solutions</span>
      </li>
      <li className="flex items-start gap-1.5">
        <span className="text-emerald-600 font-bold">•</span>
        <span className="text-emerald-600 font-extrabold line-clamp-1">Unlimited Attempts</span>
      </li>
    </ul>
  );


  return (
    <div className="w-full space-y-5 pt-2 pb-4">
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[9999] bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full shadow-lg">
          {toastMsg}
        </div>
      )}

      {/* 1. SUGGESTED TEST SERIES */}
      {suggestedExams.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 bg-indigo-600 rounded-full" />
            <h3 className="font-black text-sm text-slate-900">Suggested Test Series</h3>
            <span className="text-[9px] font-extrabold bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
              FOR YOU ({suggestedExams.length})
            </span>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory">
            {suggestedExams.map(({ category, examName }) => {
              const tStats = getTestStats(examName);
              const uCount = rawAttemptCounts[examName] || 0;
              const dispUser = uCount <= 5 ? uCount + 1 : uCount;
              return (
                <div key={`sug-${examName}`} className={cardStyle}>
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-2.5">
                      <OfficialExamBadge category={category} examName={examName} />
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-white/95 border border-indigo-200 px-2 py-0.5 rounded-full animate-pulse">
                        <svg className="w-3 h-3 text-indigo-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                        </svg>
                        <span>{dispUser === 1 ? "1 Student" : `${dispUser} Students`}</span>
                      </span>
                    </div>

                    <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[34px]">
                      {examName} Mock Test Series
                    </h4>

                    <div className="mt-2 py-1.5 border-y border-indigo-200/80 flex items-center justify-between text-[10px]">
                      <span className="font-bold text-slate-800">{tStats.totalLabel}</span>
                      <span className="text-slate-300">|</span>
                      <span className="font-bold text-emerald-600">{tStats.freeLabel}</span>
                    </div>

                    <div className="mt-2 pb-1.5 border-b border-indigo-100/80 flex items-center gap-1 text-[10px] text-indigo-700 font-semibold">
                      <span>文A</span>
                      <span>English, Hindi</span>
                    </div>

                    {renderFeaturesList(tStats.questionsLabel)}
                  </div>

                  <div className="mt-3 pt-1 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectExam(examName)}
                      className="flex-1 bg-[#00A8E8] hover:bg-[#0090C7] text-white font-semibold text-[11px] py-2 px-2 rounded-lg transition text-center"
                    >
                      View Test Series
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleMyExam(examName);
                        showToast(`${examName} को My Exams से हटाया गया`);
                      }}
                      title="My Exams से हटाएं"
                      className="w-8 h-8 rounded-lg border bg-emerald-50 border-emerald-300 text-emerald-600 flex items-center justify-center font-bold text-xs shrink-0"
                    >
                      ✓
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

  
      {/* 2. EXPLORE MORE EXAMS & TEST SERIES */}
      <section className="space-y-2.5 pt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 bg-indigo-600 rounded-full" />
            <h3 className="font-black text-sm text-slate-900">
              Explore More Exams &amp; Test Series
            </h3>
            <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
              LIVE ({liveExams.length})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={`live-${cat}`}
              type="button"
              onClick={() => setSelectedLiveCat(cat)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition ${
                selectedLiveCat === cat
                  ? "bg-slate-900 text-white"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {liveExams.length > 0 ? (
          <div className="flex gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory">
            {liveExams.map(({ category, examName }) => {
              const tStats = getTestStats(examName);
              const uCount = rawAttemptCounts[examName] || 0;
              const dispUser = uCount <= 5 ? uCount + 1 : uCount;
              return (
                <div key={examName} className={cardStyle}>
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-2.5">
                      <OfficialExamBadge category={category} examName={examName} />
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-700 bg-white/95 border border-indigo-200 px-2 py-0.5 rounded-full animate-pulse">
                        <svg className="w-3 h-3 text-indigo-600 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z" />
                        </svg>
                        <span>{dispUser === 1 ? "1 Student" : `${dispUser} Students`}</span>
                      </span>
                    </div>

                    <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[34px]">
                      {examName} Mock Test Series
                    </h4>

                    <div className="mt-2 py-1.5 border-y border-indigo-200/80 flex items-center justify-between text-[10px]">
                      <span className="font-bold text-slate-800">{tStats.totalLabel}</span>
                      <span className="text-slate-300">|</span>
                      <span className="font-bold text-emerald-600">{tStats.freeLabel}</span>
                    </div>

                    <div className="mt-2 pb-1.5 border-b border-indigo-100/80 flex items-center gap-1 text-[10px] text-indigo-700 font-semibold">
                      <span>文A</span>
                      <span>English, Hindi</span>
                    </div>

                    {renderFeaturesList(tStats.questionsLabel)}
                  </div>

                  <div className="mt-3 pt-1 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectExam(examName)}
                      className="flex-1 bg-[#00A8E8] hover:bg-[#0090C7] text-white font-semibold text-[11px] py-2 px-2 rounded-lg transition text-center"
                    >
                      View Test Series
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleMyExam(examName);
                        showToast(`✓ ${examName} को My Exams और Suggested में जोड़ दिया गया`);
                      }}
                      title="My Exams में जोड़ें"
                      className="w-8 h-8 rounded-lg border bg-white border-slate-200 text-slate-700 hover:bg-slate-50 flex items-center justify-center font-bold text-xs shrink-0"
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          
          <div className="bg-gradient-to-r from-amber-50 via-white to-amber-50 rounded-2xl border border-amber-200 p-4 flex flex-col items-center justify-center text-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-900 bg-amber-100 border border-amber-300 px-3 py-1 rounded-full animate-pulse">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              COMING SOON
            </span>
            <p className="text-xs font-bold text-slate-800">
              इस कैटेगरी के नए मॉक टेस्ट जल्द लाइव हो रहे हैं!
            </p>
            <p className="text-[11px] text-slate-500">
              नीचे Upcoming सेक्शन में जाकर 🔔 Notify Me दबाएं।
            </p>
          </div>

        )}
      </section>

      {/* 3. UPCOMING & UPDATING TEST SERIES (Coming Soon) */}
      {upcomingExams.length > 0 && (
        <section className="space-y-2.5 pt-2 border-t border-slate-200/80">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 bg-amber-500 rounded-full" />
            <h3 className="font-black text-sm text-slate-900">
              Upcoming &amp; Updating Test Series
            </h3>
            <span className="text-[9px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
              COMING SOON ({upcomingExams.length})
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={`up-${cat}`}
                type="button"
                onClick={() => setSelectedUpcomingCat(cat)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition ${
                  selectedUpcomingCat === cat
                    ? "bg-amber-600 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-2 snap-x snap-mandatory">
            {upcomingExams.map(({ category, examName }) => {
              const isNotified = notifiedList.includes(examName);
              const isInMyExams = isExamInMyList(examName);
              return (
                <div key={`up-card-${examName}`} className={cardStyle}>
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-2.5">
                      <OfficialExamBadge category={category} examName={examName} />
                      <span className="inline-flex items-center text-[9px] font-extrabold uppercase text-amber-800 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
                        COMING SOON
                      </span>
                    </div>

                    <h4 className="text-xs sm:text-[13px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[34px]">
                      {examName} Mock Test Series
                    </h4>

                    <div className="mt-2 py-1.5 border-y-2 border-amber-400 bg-amber-100 rounded-md px-2 text-[10.5px] font-black text-amber-950 leading-snug shadow-2xs">
                      New Mock Tests &amp; Questions Are Being Updated!
                    </div>

                    <div className="mt-2 pb-1.5 border-b border-indigo-100/80 flex items-center gap-1 text-[10px] text-indigo-700 font-semibold">
                      <span>文A</span>
                      <span>English, Hindi</span>
                    </div>

                    <ul className="mt-2 space-y-1 text-[10px] text-slate-600">
                      <li className="flex items-start gap-1.5">
                        <span className="text-slate-400">•</span>
                        <span className="line-clamp-1">Latest Pattern &amp; Syllabus</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="text-slate-400">•</span>
                        <span className="text-emerald-600 font-bold line-clamp-1">
                          Bilingual Solutions Soon
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-3 pt-1 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleNotifyToggle(examName)}
                      className={`flex-1 font-semibold text-[11px] py-2 px-2 rounded-lg transition flex items-center justify-center gap-1 ${
                        isNotified
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-300"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {isNotified ? "✓ Notified" : "🔔 Notify Me"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleMyExam(examName);
                        showToast(
                          isInMyExams
                            ? `${examName} को My Exams से हटाया गया`
                            : `✓ ${examName} को My Exams में जोड़ दिया गया`
                        );
                      }}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center font-bold text-xs shrink-0 ${
                        isInMyExams
                          ? "bg-emerald-50 border-emerald-300 text-emerald-600"
                          : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      {isInMyExams ? "✓" : "+"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}


      

                      
