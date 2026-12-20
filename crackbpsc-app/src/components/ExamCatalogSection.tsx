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
  if (exLower.includes("72")) shortCode = "BPSC";
  else if (exLower.includes("aedo")) shortCode = "AEDO";
  else if (exLower.includes("tre")) shortCode = "TRE";
  else if (exLower.includes("ctet")) shortCode = "CTET";
  else if (exLower.includes("stet")) shortCode = "STET";
  else if (exLower.includes("daroga") || exLower.includes("si")) shortCode = "BPSSC";
  else if (exLower.includes("constable") || exLower.includes("police")) shortCode = "CSBC";
  else if (exLower.includes("bssc")) shortCode = "BSSC";
  else if (exLower.includes("upsc")) shortCode = "UPSC";
  else if (exLower.includes("ssc")) shortCode = "SSC";
  else if (exLower.includes("rrb") || exLower.includes("railway")) shortCode = "RRB";
  else if (exLower.includes("ibps") || exLower.includes("sbi")) shortCode = "BANK";
  else if (exLower.includes("nda") || exLower.includes("cds")) shortCode = "DEF";
  else shortCode = examName.split(" ")[0].slice(0, 4).toUpperCase();

  let ringStyle = "from-indigo-900 via-blue-800 to-slate-900 border-amber-400 text-amber-200";
  if (catLower.includes("police") || catLower.includes("defence")) {
    ringStyle = "from-amber-900 via-stone-800 to-slate-900 border-amber-400 text-amber-300";
  } else if (catLower.includes("teacher") || catLower.includes("tet")) {
    ringStyle = "from-emerald-900 via-teal-800 to-slate-900 border-emerald-300 text-emerald-100";
  } else if (catLower.includes("railway")) {
    ringStyle = "from-rose-900 via-red-800 to-slate-900 border-amber-300 text-amber-100";
  } else if (catLower.includes("upsc") || catLower.includes("ssc")) {
    ringStyle = "from-slate-900 via-zinc-800 to-neutral-900 border-amber-400 text-amber-200";
  }

  return (
    <div
      className={`w-11 h-11 rounded-full bg-gradient-to-br ${ringStyle} border-2 shadow-sm flex flex-col items-center justify-center shrink-0 select-none`}
      title={`${examName} Official Series`}
    >
      <div className="w-9 h-9 rounded-full border border-white/25 flex flex-col items-center justify-center">
        <span className="text-[7px] leading-none tracking-widest opacity-80">★</span>
        <span className="text-[9px] font-black tracking-tight leading-tight mt-0.5">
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

  const isExamUpdating = (exName: string) =>
    hiddenExams.some((h) => h.trim().toLowerCase() === exName.trim().toLowerCase());

  const allEntries = Object.entries(catalog).flatMap(([catName, examList]) =>
    examList.map((examName) => ({ category: catName, examName }))
  );

  const suggestedExams = allEntries.filter(
    (item) => !isExamUpdating(item.examName) && myExams.includes(item.examName)
  );

  const liveExams = allEntries.filter(
    (item) =>
      !isExamUpdating(item.examName) &&
      (selectedLiveCat === "All" || item.category === selectedLiveCat)
  );

  const upcomingExams = allEntries.filter(
    (item) =>
      isExamUpdating(item.examName) &&
      (selectedUpcomingCat === "All" || item.category === selectedUpcomingCat)
  );
    
  const getTestStats = (examName: string) => {
    const sets = typeof getTestSetsForExam === "function" ? getTestSetsForExam(examName) : [];
    if (Array.isArray(sets) && sets.length > 0) {
      const total = sets.length;
      const free = sets.filter((s: any) => s.isFree || s.free || s.access === "free").length;
      const totalQs = sets.reduce((sum: number, s: any) => {
        const count = Number(s.qCount || s.totalQuestions || s.questionCount) || 50;
        return sum + count;
      }, 0);

      return {
        totalLabel: `${total} Total ${total === 1 ? "Test" : "Tests"}`,
        freeLabel: `${free > 0 ? free : 2} Free Tests`,
        questionsLabel: `${totalQs.toLocaleString("en-IN")} Total Questions`,
      };
    }

    return {
      totalLabel: "Full Mock + PYQs",
      freeLabel: "Free Demo Test",
      questionsLabel: "Latest Pattern Questions",
    };
  };
 
  return (
    <div className="w-full space-y-6 pt-2 pb-4">
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[9999] bg-slate-900 text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-full shadow-lg">
          {toastMsg}
        </div>
      )}

      {/* 1. SUGGESTED TEST SERIES */}
      {suggestedExams.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 bg-sky-500 rounded-full" />
            <h3 className="font-black text-sm sm:text-base text-slate-900">
              Suggested Test Series
            </h3>
            <span className="text-[10px] font-extrabold bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full">
              ✨ FOR YOU
            </span>
          </div>

          <div className="flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory">
            {suggestedExams.map(({ category, examName }) => {
              const tStats = getTestStats(examName);
              return (
                <div
                  key={`sug-${examName}`}
                  className="snap-start shrink-0 w-[275px] sm:w-[300px] bg-gradient-to-b from-[#EBF6FF] via-white to-white rounded-[20px] border border-sky-200/80 shadow-xs hover:shadow-md transition-all p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <OfficialExamBadge category={category} examName={examName} />
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-white/95 border border-sky-100 px-2.5 py-1 rounded-full">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        {getDisplayUsersText(examName)}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                      {category}
                    </span>
                    <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[40px] mt-0.5">
                      {examName} Mock Test Series
                    </h4>
                    <div className="mt-2 flex items-center gap-1.5 text-xs">
                      <span className="font-semibold text-slate-700">{tStats.totalLabel}</span>
                      <span className="text-slate-300">|</span>
                      <span className="font-semibold text-emerald-600">{tStats.freeLabel}</span>
                    </div>
                    <div className="mt-2.5 pb-2.5 border-b border-slate-100 flex items-center gap-1.5 text-[11px] text-sky-600 font-semibold">
                      <span>文A</span>
                      <span>English, Hindi</span>
                    </div>
                    <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">•</span>
                        <span>Live Full-Length Mock Tests</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">•</span>
                        <span>Subject &amp; Chapter Practice Sets</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">•</span>
                        <span className="text-emerald-600 font-medium">
                          Previous Year + Detailed Solutions
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-4 pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectExam(examName)}
                      className="flex-1 bg-[#00A8E8] hover:bg-[#0090C7] text-white font-semibold text-xs sm:text-sm py-2.5 px-3 rounded-xl transition text-center"
                    >
                      View Test Series
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleMyExam(examName);
                        showToast(`${examName} को My Exams से हटाया गया`);
                      }}
                      className="w-10 h-10 rounded-xl border bg-emerald-50 border-emerald-300 text-emerald-600 flex items-center justify-center font-bold text-base shrink-0"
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
      <section className="space-y-3 pt-1">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 bg-indigo-600 rounded-full" />
            <h3 className="font-black text-sm sm:text-base text-slate-900">
              Explore More Exams &amp; Test Series
            </h3>
            <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
              LIVE ({liveExams.length})
            </span>
          </div>
          <span className="text-[11px] font-semibold text-slate-400 shrink-0">स्वाइप करें →</span>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => (
            <button
              key={`live-${cat}`}
              type="button"
              onClick={() => setSelectedLiveCat(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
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
          <div className="flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory">
            {liveExams.map(({ category, examName }) => {
              const isInMyExams = myExams.includes(examName);
              const tStats = getTestStats(examName);
              return (
                <div
                  key={examName}
                  className="snap-start shrink-0 w-[275px] sm:w-[300px] bg-gradient-to-b from-[#EBF6FF] via-white to-white rounded-[20px] border border-slate-200/90 shadow-xs hover:shadow-md transition-all p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <OfficialExamBadge category={category} examName={examName} />
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 bg-white/95 border border-sky-100 px-2.5 py-1 rounded-full">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        {getDisplayUsersText(examName)}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                      {category}
                    </span>
                    <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[40px] mt-0.5">
                      {examName} Mock Test Series
                    </h4>
                    <div className="mt-2 flex items-center gap-1.5 text-xs">
                      <span className="font-semibold text-slate-700">{tStats.totalLabel}</span>
                      <span className="text-slate-300">|</span>
                      <span className="font-semibold text-emerald-600">{tStats.freeLabel}</span>
                    </div>
                    <div className="mt-2.5 pb-2.5 border-b border-slate-100 flex items-center gap-1.5 text-[11px] text-sky-600 font-semibold">
                      <span>文A</span>
                      <span>English, Hindi</span>
                    </div>
                    <ul className="mt-3 space-y-1.5 text-xs text-slate-600">
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">•</span>
                        <span>Live Full-Length Mock Tests</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">•</span>
                        <span>Subject &amp; Chapter Practice Sets</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">•</span>
                        <span className="text-emerald-600 font-medium">
                          Previous Year + Detailed Solutions
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-4 pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectExam(examName)}
                      className="flex-1 bg-[#00A8E8] hover:bg-[#0090C7] text-white font-semibold text-xs sm:text-sm py-2.5 px-3 rounded-xl transition text-center"
                    >
                      View Test Series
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
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center font-bold text-base shrink-0 ${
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
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 text-center text-xs text-slate-500">
            इस कैटेगरी की परीक्षाएं अभी नीचे Upcoming सेक्शन में हैं।
          </div>
        )}
      </section>

      {/* 3. UPCOMING & UPDATING TEST SERIES (Coming Soon) */}
      {upcomingExams.length > 0 && (
        <section className="space-y-3 pt-2 border-t border-slate-200/80">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-4 bg-amber-500 rounded-full" />
            <h3 className="font-black text-sm sm:text-base text-slate-900">
              Upcoming &amp; Updating Test Series
            </h3>
            <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">
              COMING SOON ({upcomingExams.length})
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={`up-${cat}`}
                type="button"
                onClick={() => setSelectedUpcomingCat(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                  selectedUpcomingCat === cat
                    ? "bg-amber-600 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex gap-3.5 overflow-x-auto pb-2 snap-x snap-mandatory">
            {upcomingExams.map(({ category, examName }) => {
              const isNotified = notifiedList.includes(examName);
              const isInMyExams = myExams.includes(examName);
              const tStats = getTestStats(examName);
              return (
                <div
                  key={`up-card-${examName}`}
                  className="snap-start shrink-0 w-[275px] sm:w-[300px] bg-gradient-to-b from-[#EBF6FF] via-white to-white rounded-[20px] border border-slate-200/90 shadow-xs hover:shadow-md transition-all p-4 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <OfficialExamBadge category={category} examName={examName} />
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-amber-800 bg-amber-100/95 border border-amber-200/80 px-2.5 py-1 rounded-full">
                        ⏳ COMING SOON
                      </span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700">
                      {category}
                    </span>
                    <h4 className="text-sm sm:text-[15px] font-bold text-slate-900 leading-snug line-clamp-2 min-h-[40px] mt-0.5">
                      {examName} Mock Test Series
                    </h4>
                    <div className="mt-2 bg-amber-50/90 border border-amber-100 rounded-xl px-3 py-1.5 text-[11px] font-semibold text-amber-900">
                      Questions are currently being updated by our team.
                    </div>
                    <div className="mt-2.5 pb-2 border-b border-slate-100 flex items-center justify-between text-[11px]">
                      <span className="text-sky-600 font-semibold">文A English, Hindi</span>
                      <span className="text-slate-500 font-medium">{tStats.totalLabel}</span>
                    </div>
                    <ul className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">•</span>
                        <span>Latest Syllabus &amp; Exam Pattern</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">•</span>
                        <span>Chapter &amp; Sectional Practice Sets</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="text-slate-400">•</span>
                        <span className="text-emerald-600 font-medium">
                          Bilingual Solutions + Launching Soon
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="mt-4 pt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleNotifyToggle(examName)}
                      className={`flex-1 font-semibold text-xs sm:text-sm py-2.5 px-3 rounded-xl transition flex items-center justify-center gap-1.5 ${
                        isNotified
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-300"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      }`}
                    >
                      {isNotified ? (
                        <>
                          <span>✓</span>
                          <span>You will be notified</span>
                        </>
                      ) : (
                        <>
                          <span>🔔</span>
                          <span>Notify Me</span>
                        </>
                      )}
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
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center font-bold text-base shrink-0 ${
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

