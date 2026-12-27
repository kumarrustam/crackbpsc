
"use client";
import React, { useState } from "react";

interface AdminReportDeskProps {
  open: boolean;
  onClose: () => void;
  qReports: any[];
  setQReports: (val: any) => void;
  sbUrl: string;
  sbKey: string;
  role: string;
}

export default function AdminReportDesk({
  open,
  onClose,
  qReports,
  setQReports,
  sbUrl,
  sbKey,
  role,
}: AdminReportDeskProps) {
  const [calMonth, setCalMonth] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedRepIdx, setSelectedRepIdx] = useState<number | null>(null);
  const [historyViewOpen, setHistoryViewOpen] = useState<boolean>(false);
  const [repFilter, setRepFilter] = useState<"PENDING" | "RESOLVED">("PENDING");
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const [refMap, setRefMap] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  if (!open) return null;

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

  const year = calMonth.getFullYear();
  const month = calMonth.getMonth();
  const monthLabel = calMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const activeRep = selectedRepIdx !== null ? allReps[selectedRepIdx] : null;
  const dateReps = selectedDate ? (byDateMap[selectedDate] || []) : [];
  const datePendingList = dateReps.filter((r: any) => !(r.status === "Resolved" && r.expertReply));
  const dateResolvedList = dateReps.filter((r: any) => r.status === "Resolved" && Boolean(r.expertReply));
  const shownDateList = repFilter === "PENDING" ? datePendingList : dateResolvedList;

  const handleBack = () => {
    if (selectedRepIdx !== null) setSelectedRepIdx(null);
    else if (historyViewOpen) setHistoryViewOpen(false);
    else if (selectedDate !== null) setSelectedDate(null);
    else onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-[#F1F5F9] text-slate-800 overflow-y-auto flex flex-col">
      {/* Top Sticky Header */}
      <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleBack}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center font-bold text-lg"
          >
            ←
          </button>
          <div>
            <h2 className="font-extrabold text-sm sm:text-base">
              {activeRep
                ? `Resolve Question #${(selectedRepIdx ?? 0) + 1}`
                : historyViewOpen
                  ? `📜 Complete Resolution History (${resolvedTotal})`
                  : selectedDate
                    ? `📅 ${selectedDate}`
                    : "📅 Student Reports Calendar"}
            </h2>
            <p className="text-[11px] text-slate-300">
              {activeRep
                ? "जवाब और Reference सबमिट करते ही यह Reported से हटकर Resolved व History में जुड़ जाएगा"
                : historyViewOpen
                  ? "तारीख के अनुसार सभी रिज़ॉल्व प्रश्नों और टीम मेंबर्स का पूरा ऑडिट लॉग"
                  : selectedDate
                    ? `${datePendingList.length} Reported • ${dateResolvedList.length} Resolved`
                    : "हर तारीख पर Reported / Resolved देखें या पूरी Resolution History खोलें"}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSelectedRepIdx(null);
            setSelectedDate(null);
            setHistoryViewOpen(false);
            onClose();
          }}
          className="px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-700 text-xs font-bold"
        >
          ✕ Close
        </button>
      </div>

      {/* 1. कैलेंडर व्यू */}
      {!selectedDate && !activeRep && !historyViewOpen && (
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
              onClick={() => setHistoryViewOpen(true)}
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
                onClick={() => setCalMonth(new Date(year, month - 1, 1))}
                className="px-3 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-xs font-bold"
              >
                ‹ पिछला
              </button>
              <span className="font-extrabold text-sm sm:text-base tracking-wide">🗓️ {monthLabel}</span>
              <button
                type="button"
                onClick={() => setCalMonth(new Date(year, month + 1, 1))}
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
                        setRepFilter(repCnt > 0 ? "PENDING" : "RESOLVED");
                        setSelectedDate(dFormatted);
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

      {/* 2. अलग सेक्शन: संपूर्ण Resolution History (Date-wise + किसने और कब रिज़ॉल्व किया) */}
      {historyViewOpen && !activeRep && (
        <div className="max-w-4xl w-full mx-auto p-3 sm:p-4 space-y-4 flex-1 pb-20">
          <div className="bg-white p-3.5 rounded-xl border border-emerald-200 flex flex-wrap items-center justify-between gap-2 shadow-xs">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">📊 संपूर्ण रिज़ॉल्व्ड रिपोर्ट्स हिस्ट्री (Date-wise Audit)</h3>
              <p className="text-xs text-slate-500">अब तक कुल {allReps.length} प्रश्न रिपोर्ट हुए, जिनमें से {resolvedTotal} रिज़ॉल्व हो चुके हैं।</p>
            </div>
            <button
              type="button"
              onClick={() => setHistoryViewOpen(false)}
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
                        onClick={() => setSelectedRepIdx(realIdx >= 0 ? realIdx : idx)}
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

      {/* 3. चुनी हुई तारीख पर नीचे 'Reported' और 'Resolved' के दो बटन */}
      {selectedDate && !activeRep && !historyViewOpen && (
        <div className="max-w-4xl w-full mx-auto p-3 sm:p-4 space-y-3 flex-1 pb-20">
          <div className="grid grid-cols-2 gap-2.5 bg-white p-2 rounded-xl border border-slate-200 shadow-xs text-xs sm:text-sm font-extrabold">
            <button
              type="button"
              onClick={() => setRepFilter("PENDING")}
              className={`py-2.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                repFilter === "PENDING"
                  ? "bg-amber-500 text-white shadow-xs"
                  : "bg-amber-50 text-amber-800 hover:bg-amber-100"
              }`}
            >
              <span>📩 Reported</span>
              <span className="px-2 py-0.2 rounded-full bg-black/15 text-xs">{datePendingList.length}</span>
            </button>
            <button
              type="button"
              onClick={() => setRepFilter("RESOLVED")}
              className={`py-2.5 rounded-lg transition flex items-center justify-center gap-1.5 ${
                repFilter === "RESOLVED"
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
              {repFilter === "PENDING"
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
                  onClick={() => setSelectedRepIdx(realIdx >= 0 ? realIdx : rIdx)}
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
          )}
        </div>
      )}

      {/* 4. किसी प्रश्न पर क्लिक करने पर खुलने वाला रिज़ॉल्व एडिटर */}
      {activeRep && (() => {
        const rKey = String(activeRep.id || selectedRepIdx);
        const isResolved = activeRep.status === "Resolved" && Boolean(activeRep.expertReply);
        const draftReply = replyMap[rKey] !== undefined ? replyMap[rKey] : (activeRep.expertReply || "");
        const draftRef = refMap[rKey] !== undefined ? refMap[rKey] : (activeRep.referenceText || "");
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
                    onClick={() => setReplyMap((p) => ({ ...p, [rKey]: "After thorough review of the question and the options given, we have verified that the information and official answer shared are completely correct." }))}
                    className="px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold"
                  >
                    + उत्तर सही है (Template)
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyMap((p) => ({ ...p, [rKey]: "Thank you for pointing this out. Our academic team has reviewed this question and updated the answer/explanation accordingly." }))}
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
                onChange={(e) => setReplyMap((p) => ({ ...p, [rKey]: e.target.value }))}
                className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white text-slate-900 text-xs sm:text-sm leading-relaxed focus:outline-none focus:border-emerald-500"
              />

              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-slate-800">📚 Authentic Reference (हर Reference नई लाइन में लिखें):</label>
                <textarea
                  rows={2}
                  placeholder={"उदाहरण:\nClass 7 History - Our Pasts II, Chapter 3\nBihar Samagra (KBC Nano) / NCERT"}
                  value={draftRef}
                  onChange={(e) => setRefMap((p) => ({ ...p, [rKey]: e.target.value }))}
                  className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50 focus:bg-white text-slate-900 text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedRepIdx(null)}
                  className="px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700"
                >
                  ‹ वापस जाएं
                </button>

                <button
                  type="button"
                  disabled={savingId === rKey}
                  onClick={async () => {
                    if (!draftReply.trim()) {
                      alert("कृपया पहले Expert's Official Reply लिखें।");
                      return;
                    }
                    setSavingId(rKey);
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
                        await fetch(`${sbUrl}/rest/v1/user_reported_questions?id=eq.${encodeURIComponent(activeRep.id)}`, {
                          method: "PATCH",
                          headers: {
                            "Content-Type": "application/json",
                            apikey: sbKey,
                            Authorization: `Bearer ${sbKey}`,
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
                    setSavingId(null);
                    setSelectedRepIdx(null);
                    setRepFilter("RESOLVED");
                    alert(`✅ रिज़ॉल्व हो गया (${resolverName})! यह अब 'Resolved' और 'History' में जुड़ गया है।`);
                  }}
                  className="px-5 py-2.5 rounded-lg bg-[#27AE60] hover:bg-emerald-700 text-white font-extrabold text-xs sm:text-sm shadow-sm"
                >
                  {savingId === rKey ? "Saving..." : "✓ Submit & Move to Resolved"}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

