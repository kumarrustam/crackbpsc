
"use client";
import React, { useEffect, useMemo, useState } from "react";
import ExplanationReactionBar from "./ExplanationReactionBar";
export interface AttemptSnapshot {
  attemptNum: number;
  score: number;
  rightCnt: number;
  wrongCnt: number;
  skippedCnt?: number;
  totalQ: number;
  accuracy: number;
  timeTakenSec?: number;
  ans: Record<number, number>;
  activeList: any[];
  ts: number;
}

export interface AttemptAnalyticsProps {
  testTitle: string;
  examName: string;
  runs: AttemptSnapshot[];
  onClose: () => void;
  onOpenFullResult: (run: AttemptSnapshot) => void;
  onPracticeWeakSubject?: (subjectName: string, examName: string) => void;
  lang?: string;
}
export default function AttemptAnalyticsStudio({
  testTitle,
  examName,
  runs,
  onClose,
  onOpenFullResult,
  onPracticeWeakSubject,
  lang,
}: AttemptAnalyticsProps) {
  const [selectedPointIdx, setSelectedPointIdx] = useState<number>(Math.max(0, runs.length - 1));
  const [detailFilter, setDetailFilter] = useState<"NONE" | "RIGHT" | "WRONG" | "SKIPPED">("NONE");
  const [expandedQIdx, setExpandedQIdx] = useState<number | null>(null);
  const isHi = useMemo(() => {
    if (lang) return lang.toUpperCase() === "HI";
    if (typeof window !== "undefined") {
      const s = localStorage.getItem("cb_lang") || localStorage.getItem("lang") || "EN";
      return s.toUpperCase() === "HI";
    }
    return false;
  }, [lang]);

  const { strongSubjects, weakSubjects, repeatedMistakes } = useMemo(() => {
    const subStats: Record<string, { right: number; wrong: number; total: number }> = {};
    const qMistakeMap: Record<string, { qText: string; sub: string; topic: string; wrongCount: number }> = {};

    runs.forEach((run) => {
      const qList = Array.isArray(run.activeList) ? run.activeList : [];
      const userAns = run.ans || {};
      qList.forEach((q, idx) => {
        const subName = String(q.sub || q.subject || "General Studies").trim();
        const topicName = String(q.topic || q.chapter || subName).trim();
        if (!subStats[subName]) subStats[subName] = { right: 0, wrong: 0, total: 0 };
        subStats[subName].total += 1;

        const chosen = userAns[idx];
        if (chosen !== undefined && chosen !== null) {
          if (chosen === q.correct) {
            subStats[subName].right += 1;
          } else {
            subStats[subName].wrong += 1;
            const qKey = String(q.id || q.q || idx);
            if (!qMistakeMap[qKey]) {
              qMistakeMap[qKey] = {
                qText: String(isHi ? q.qHi || q.q : q.q || q.qHi || "Question").slice(0, 95),
                sub: subName,
                topic: topicName,
                wrongCount: 0,
              };
            }
            qMistakeMap[qKey].wrongCount += 1;
          }
        }
      });
    });

    const subArr = Object.entries(subStats).map(([name, st]) => {
      const attempted = st.right + st.wrong;
      const acc = attempted > 0 ? Math.round((st.right / attempted) * 100) : 0;
      return { name, ...st, acc };
    });

    const strong = [...subArr].filter((s) => s.acc >= 60).sort((a, b) => b.acc - a.acc);
    const weak = [...subArr].filter((s) => s.acc < 60 || s.wrong > 0).sort((a, b) => a.acc - b.acc);
    const mistakes = Object.values(qMistakeMap)
      .sort((a, b) => b.wrongCount - a.wrongCount)
      .slice(0, 6);

    return { strongSubjects: strong, weakSubjects: weak, repeatedMistakes: mistakes };
  }, [runs, isHi]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const payload = {
        exam: examName,
        weakSubjects: weakSubjects.map((w) => ({
          subject: w.name,
          accuracy: w.acc,
          wrongCount: w.wrong,
        })),
        repeatedMistakes,
        updatedAt: Date.now(),
      };
      localStorage.setItem("cb_weak_areas_live_sync", JSON.stringify(payload));
    } catch {}
  }, [examName, weakSubjects, repeatedMistakes]);

  const bestScore = useMemo(() => runs.reduce((m, r) => (r.score > m ? r.score : m), -999), [runs]);
  const activeRun = runs[selectedPointIdx] || runs[runs.length - 1];

  const chartData = useMemo(() => {
    const count = runs.length;
    const width = Math.max(340, count * 64);
    const height = 175;
    const padX = 32;
    const padY = 26;
    const usableW = width - padX * 2;
    const usableH = height - padY * 2;

    const points = runs.map((r, idx) => {
      const ratioX = count === 1 ? 0.5 : idx / (count - 1);
      const pctScore = Math.max(0, Math.min(1, Math.max(0, r.score) / Math.max(1, r.totalQ)));
      const x = padX + ratioX * usableW;
      const y = padY + (1 - pctScore) * usableH;
      const prevScore = idx > 0 ? runs[idx - 1].score : r.score;
      const isUp = idx === 0 || r.score >= prevScore;
      return { x, y, r, idx, isUp };
    });

    const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(height - padY).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
        : "";

    return { width, height, padY, points, linePath, areaPath };
  }, [runs]);

  const formatDuration = (sec?: number) => {
    if (!sec || sec <= 0) return isHi ? "सामान्य गति" : "Standard";
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}m ${s}s`;
  };

  return (    
    <div className="fixed inset-0 h-dvh z-50 bg-white flex flex-col text-slate-900 overflow-hidden overscroll-none">
      <div className="px-4 py-3 border-b border-slate-200 bg-white flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-black text-xs shrink-0 transition"
          >
            {isHi ? "← वापस" : "← Back"}
          </button>
          <div className="min-w-0">
            <h2 className="text-sm font-black text-slate-900 truncate">{testTitle}</h2>
            <div className="text-[10px] font-bold text-slate-500 truncate">
              {examName} • {isHi ? `कुल ${runs.length} अटेम्प्ट का संपूर्ण विश्लेषण` : `Complete Analysis of ${runs.length} Attempts`}
            </div>
          </div>
        </div>
      </div>

      
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-y-contain touch-pan-y p-4 max-w-3xl w-full mx-auto space-y-5 bg-slate-50/50">

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <div className="text-xs font-black text-slate-900">
                {isHi ? "📈 अटेम्प्ट प्रोग्रेस ट्रेंड ग्राफ़ (उतार-चढ़ाव विश्लेषण)" : "📈 Attempt Progress Trend Graph (Up & Down Curve)"}
              </div>
              <div className="text-[10px] font-semibold text-slate-500">
                {isHi
                  ? "किसी भी बिंदु (Attempt) पर टैप करके उसके सही, गलत, स्किप और टाइमिंग देखें"
                  : "Tap any point on the curve to inspect Right, Wrong, Skipped & Timing"}
              </div>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-bold">
              <span className="flex items-center gap-1 text-emerald-700">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" /> {isHi ? "बढ़त ↗" : "Growth ↗"}
              </span>
              <span className="flex items-center gap-1 text-rose-600">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" /> {isHi ? "गिरावट ↘" : "Drop ↘"}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto pb-2 border border-slate-100 rounded-xl bg-slate-50/60">
            <svg width={chartData.width} height={chartData.height} className="block">
              <defs>
                <linearGradient id="cbGrowthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0f172a" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#0f172a" stopOpacity="0.01" />
                </linearGradient>
              </defs>
              <line
                x1={20}
                y1={chartData.height - chartData.padY}
                x2={chartData.width - 20}
                y2={chartData.height - chartData.padY}
                stroke="#cbd5e1"
                strokeWidth="1.5"
              />
              {chartData.areaPath && <path d={chartData.areaPath} fill="url(#cbGrowthGrad)" />}
              {chartData.linePath && (
                <path d={chartData.linePath} fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" />
              )}
              {chartData.points.map((pt) => {
                const isSel = pt.idx === selectedPointIdx;
                return (
                  <g key={pt.idx} onClick={() => setSelectedPointIdx(pt.idx)} className="cursor-pointer">
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSel ? 7 : 5}
                      fill={pt.isUp ? "#10b981" : "#f43f5e"}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text x={pt.x} y={pt.y - 10} textAnchor="middle" fontSize="10" fontWeight="800" fill="#0f172a">
                      {pt.r.score}
                    </text>
                    <text
                      x={pt.x}
                      y={chartData.height - 6}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="700"
                      fill={isSel ? "#0f172a" : "#64748b"}
                    >
                      {`Att ${pt.r.attemptNum}`}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="text-center text-[10px] font-black uppercase tracking-widest text-slate-400">
            {isHi ? "← अटेम्प्ट्स (Attempts 1 से लेकर सभी प्रयास) →" : "← ATTEMPTS (Attempt 1 to Latest) →"}
          </div>

         
          {activeRun && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="text-xs font-black text-slate-900">
                  {isHi ? `📌 Attempt #${activeRun.attemptNum} का विस्तृत ग्राफ़ डेटा` : `📌 Attempt #${activeRun.attemptNum} Detailed Breakdown`}
                </span>
                <button
                  type="button"
                  onClick={() => onOpenFullResult(activeRun)}
                  className="px-3 py-1 rounded-lg bg-slate-900 text-white font-black text-[11px]"
                >
                  {isHi ? "पूरा रिज़ल्ट व रैंक देखें →" : "Open Full Result & Rank →"}
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="p-2 rounded-lg bg-white border border-slate-200">
                  <div className="text-[10px] font-bold text-emerald-700">{isHi ? "✅ सही" : "✅ Right"}</div>
                  <div className="text-sm font-black text-slate-900">{activeRun.rightCnt}</div>
                </div>
                <div className="p-2 rounded-lg bg-white border border-slate-200">
                  <div className="text-[10px] font-bold text-rose-600">{isHi ? "❌ गलत" : "❌ Wrong"}</div>
                  <div className="text-sm font-black text-slate-900">{activeRun.wrongCnt}</div>
                </div>
                <div className="p-2 rounded-lg bg-white border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500">{isHi ? "⏭️ स्किप" : "⏭️ Skipped"}</div>
                  <div className="text-sm font-black text-slate-900">
                    {activeRun.skippedCnt ?? Math.max(0, activeRun.totalQ - (activeRun.rightCnt + activeRun.wrongCnt))}
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-white border border-slate-200">
                  <div className="text-[10px] font-bold text-indigo-600">{isHi ? "⏱️ समय" : "⏱️ Timing"}</div>
                  <div className="text-sm font-black text-slate-900">{formatDuration(activeRun.timeTakenSec)}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5">
          <div className="text-xs font-black text-slate-900">
            {isHi ? "🗂️ सभी अटेम्प्ट्स की सूची (तुलनात्मक प्रदर्शन)" : "🗂️ All Attempts History (Comparative Performance)"}
          </div>
          <div className="space-y-2">
            {runs.map((r, idx) => {
              const diff = idx > 0 ? Number((r.score - runs[idx - 1].score).toFixed(2)) : 0;
              const isBest = r.score === bestScore && runs.length > 1;
              const skipped = r.skippedCnt ?? Math.max(0, r.totalQ - (r.rightCnt + r.wrongCnt));
              return (
                <div key={idx} className="p-3 rounded-xl bg-slate-50/70 border border-slate-200 flex items-center justify-between gap-2.5">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-black text-slate-900">Attempt #{r.attemptNum}</span>
                      {isBest && <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-black">🏆 Best</span>}
                      {idx === 0 ? (
                        <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 text-[9px] font-bold">1st Try</span>
                      ) : diff > 0 ? (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-black">+{diff} ↗</span>
                      ) : diff < 0 ? (
                        <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[9px] font-black">{diff} ↘</span>
                      ) : (
                        <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600 text-[9px] font-bold">0.0 →</span>
                      )}
                    </div>
                    <div className="text-[10px] font-semibold text-slate-600 mt-1">
                      Score: <strong>{r.score}/{r.totalQ}</strong> • ✅ {r.rightCnt} | ❌ {r.wrongCnt} | ⏭️ {skipped} • {r.accuracy}% Acc
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenFullResult(r)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-[11px] shrink-0 transition"
                  >
                    {isHi ? "रिज़ल्ट खोलें →" : "View Result →"}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5">
            <div className="text-xs font-black text-emerald-800">
              {isHi ? "💪 सबसे बेहतरीन विषय (Strongest Subjects)" : "💪 Strongest Subjects"}
            </div>
            {strongSubjects.length === 0 ? (
              <div className="text-[11px] font-semibold text-slate-500">
                {isHi ? "अभी और प्रश्न हल करें ताकि मज़बूत विषय दिखें।" : "Attempt more questions to unlock strong subjects."}
              </div>
            ) : (
              <div className="space-y-2">
                {strongSubjects.map((s) => (
                  <div key={s.name} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>{s.name}</span>
                      <span className="text-emerald-700">{s.acc}% ({s.right}/{s.right + s.wrong})</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div style={{ width: `${s.acc}%` }} className="h-full bg-emerald-500 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

      
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-black text-rose-700">
                {isHi ? "⚠️ कमज़ोर विषय (Weak Areas)" : "⚠️ Weakest Subjects (Weak Areas)"}
              </div>
              {weakSubjects.length > 0 && onPracticeWeakSubject && (
                <button
                  type="button"
                  onClick={() => onPracticeWeakSubject(weakSubjects[0].name, examName)}
                  className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-black text-[10px]"
                >
                  {isHi ? "Weak Areas खोलें →" : "Open Weak Areas →"}
                </button>
              )}
            </div>
            {weakSubjects.length === 0 ? (
              <div className="text-[11px] font-semibold text-slate-500">
                {isHi ? "शानदार! किसी भी विषय में बड़ी गिरावट नहीं है।" : "Great job! No major weak subject detected."}
              </div>
            ) : (
              <div className="space-y-2">
                {weakSubjects.map((s) => (
                  <div key={s.name} className="space-y-1">
                    <div className="flex justify-between text-[11px] font-bold">
                      <span>{s.name}</span>
                      <span className="text-rose-600">{s.acc}% ({s.wrong} गलत)</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div style={{ width: `${Math.max(8, s.acc)}%` }} className="h-full bg-rose-500 rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

       
        {activeRun && (
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2.5">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-xs font-black text-slate-900">
                {isHi
                  ? `📌 Attempt #${activeRun.attemptNum} (किसी बॉक्स पर टैप करके प्रश्न व व्याख्या देखें)`
                  : `📌 Attempt #${activeRun.attemptNum} (Tap any box to inspect questions & explanation)`}
              </span>
              <button
                type="button"
                onClick={() => onOpenFullResult(activeRun)}
                className="px-3 py-1 rounded-lg bg-slate-900 text-white font-black text-[11px]"
              >
                {isHi ? "पूरा रिज़ल्ट व रैंक देखें →" : "Open Full Result & Rank →"}
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center">
              <button
                type="button"
                onClick={() => {
                  setExpandedQIdx(null);
                  setDetailFilter((p) => (p === "RIGHT" ? "NONE" : "RIGHT"));
                }}
                className={`p-2 rounded-lg border transition ${
                  detailFilter === "RIGHT"
                    ? "bg-emerald-600 text-white border-emerald-700"
                    : "bg-slate-50 hover:bg-emerald-50/60 border-slate-200 text-slate-900"
                }`}
              >
                <div className={`text-[10px] font-bold ${detailFilter === "RIGHT" ? "text-emerald-100" : "text-emerald-700"}`}>
                  {isHi ? "✅ सही ▾" : "✅ Right ▾"}
                </div>
                <div className="text-sm font-black">{activeRun.rightCnt}</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setExpandedQIdx(null);
                  setDetailFilter((p) => (p === "WRONG" ? "NONE" : "WRONG"));
                }}
                className={`p-2 rounded-lg border transition ${
                  detailFilter === "WRONG"
                    ? "bg-rose-600 text-white border-rose-700"
                    : "bg-slate-50 hover:bg-rose-50/60 border-slate-200 text-slate-900"
                }`}
              >
                <div className={`text-[10px] font-bold ${detailFilter === "WRONG" ? "text-rose-100" : "text-rose-600"}`}>
                  {isHi ? "❌ गलत ▾" : "❌ Wrong ▾"}
                </div>
                <div className="text-sm font-black">{activeRun.wrongCnt}</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setExpandedQIdx(null);
                  setDetailFilter((p) => (p === "SKIPPED" ? "NONE" : "SKIPPED"));
                }}
                className={`p-2 rounded-lg border transition ${
                  detailFilter === "SKIPPED"
                    ? "bg-slate-800 text-white border-slate-900"
                    : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-900"
                }`}
              >
                <div className={`text-[10px] font-bold ${detailFilter === "SKIPPED" ? "text-slate-200" : "text-slate-500"}`}>
                  {isHi ? "⏭️ स्किप ▾" : "⏭️ Skipped ▾"}
                </div>
                <div className="text-sm font-black">
                  {activeRun.skippedCnt ?? Math.max(0, activeRun.totalQ - (activeRun.rightCnt + activeRun.wrongCnt))}
                </div>
              </button>

              <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
                <div className="text-[10px] font-bold text-indigo-600">{isHi ? "⏱️ समय" : "⏱️ Timing"}</div>
                <div className="text-xs font-black text-indigo-700 mt-0.5">{formatDuration(activeRun.timeTakenSec)}</div>
              </div>
            </div>

            {detailFilter !== "NONE" && (
              <div className="pt-1 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-black text-slate-700">
                  <span>
                    {detailFilter === "RIGHT"
                      ? isHi ? "✅ सही प्रश्न (क्लिक करके व्याख्या देखें)" : "✅ Right Questions (Tap for explanation)"
                      : detailFilter === "WRONG"
                      ? isHi ? "❌ गलत प्रश्न (क्लिक करके सही उत्तर व व्याख्या देखें)" : "❌ Wrong Questions (Tap for answer & explanation)"
                      : isHi ? "⏭️ छोड़े गए प्रश्न व उनके टॉपिक" : "⏭️ Skipped Questions & Topics"}
                  </span>
                  <button type="button" onClick={() => setDetailFilter("NONE")} className="text-xs font-black px-1.5">✕</button>
                </div>

                {(Array.isArray(activeRun.activeList) ? activeRun.activeList : [])
                  .map((q, idx) => ({ q, idx, chosen: (activeRun.ans || {})[idx] }))
                  .filter(({ q, chosen }) => {
                    if (detailFilter === "RIGHT") return chosen !== undefined && chosen !== null && chosen === q.ans;
                    if (detailFilter === "WRONG") return chosen !== undefined && chosen !== null && chosen !== q.ans;
                    return chosen === undefined || chosen === null;
                  })
                  .map(({ q, idx, chosen }) => {
                    const isOpen = expandedQIdx === idx;
                    const qTitle = isHi ? q.qHi || q.q : q.q || q.qHi;
                    const opts = isHi ? q.optsHi || q.opts || [] : q.opts || q.optsHi || [];
                    const expText = isHi ? q.expHi || q.exp || q.explanation : q.exp || q.expHi || q.explanation;
                    const subLabel = q.sub || q.subject || "General Studies";
                    const topicLabel = q.topic || q.chapter || subLabel;
                    return (
                      <div key={idx} className="rounded-xl bg-slate-50 border border-slate-200 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => setExpandedQIdx(isOpen ? null : idx)}
                          className="w-full p-2.5 text-left flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap mb-1">
                              <span className="px-1.5 py-0.5 rounded bg-white text-[9px] font-black">Q.{idx + 1}</span>
                              <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[9px] font-extrabold">
                                📌 {subLabel} • {topicLabel}
                              </span>
                            </div>
                            <div className="text-xs font-bold text-slate-900">{qTitle}</div>
                          </div>
                          <span className="text-xs font-black text-slate-400">{isOpen ? "▲" : "▼"}</span>
                        </button>
                        {isOpen && (
                          <div className="p-3 border-t border-slate-200 bg-white space-y-2">
                            <div className="space-y-1">
                              {opts.map((optStr: string, oIdx: number) => {
                                const isCorrectOpt = oIdx === q.ans;
                                const isWrongChosen = chosen === oIdx && !isCorrectOpt;
                                return (
                                  <div
                                    key={oIdx}
                                    className={`px-2.5 py-1.5 rounded-lg text-xs border ${
                                      isCorrectOpt
                                        ? "bg-emerald-50 border-emerald-400 text-emerald-900 font-black"
                                        : isWrongChosen
                                        ? "bg-rose-50 border-rose-400 text-rose-900 font-bold"
                                        : "bg-slate-50 border-slate-200 text-slate-700"
                                    }`}
                                  >
                                    {String.fromCharCode(65 + oIdx)}. {optStr}
                                    {isCorrectOpt ? " ✅" : isWrongChosen ? " ❌" : ""}
                                  </div>
                                );
                              })}
                            

     
                    {expText && (() => {
                      const sections = String(expText)
                        .split(/(?=(?:1️⃣|2️⃣|3️⃣|4️⃣))/g)
                        .map((s) => s.trim())
                        .filter(Boolean);

                      return (
                        <div className="space-y-2.5 pt-1">
                          {sections.map((secBlock, sIdx) => {
                            const lines = secBlock
                              .split("\n")
                              .map((l) => l.trim())
                              .filter(Boolean);
                            const heading = lines[0] || "";
                            const bodyLines = lines.slice(1);

                            const cardStyle =
                              sIdx === 0
                                ? "bg-amber-50/90 border-amber-300 text-slate-900"
                                : sIdx === 1
                                ? "bg-sky-50/90 border-sky-300 text-slate-900"
                                : sIdx === 2
                                ? "bg-indigo-50/90 border-indigo-300 text-slate-900"
                                : "bg-emerald-50/90 border-emerald-300 text-slate-900";

                            return (
                              <div
                                key={sIdx}
                                className={`p-3 rounded-xl border ${cardStyle} shadow-xs space-y-1.5 text-xs leading-relaxed`}
                              >
                                <div className="font-black text-slate-950 whitespace-pre-line">
                                  {heading}
                                </div>
                                {bodyLines.length > 0 && (
                                  <div className="space-y-1.5 pl-1">
                                    {bodyLines.map((bLine, bIdx) => (
                                      <div
                                        key={bIdx}
                                        className="whitespace-pre-line text-slate-800 border-l-2 border-slate-400/60 pl-2"
                                      >
                                        {bLine}
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })}                         
                          <ExplanationReactionBar                            
questionId={q?.id || `${activeRun?.attemptNum || "run"}_${idx}`}
                            lang={isHi ? "HI" : "EN"}
                          />
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    )}

          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-2">
            <div className="text-xs font-black text-slate-900">
              {isHi
                ? "🔴 बार-बार गलत होने वाले टॉपिक (Priority Revision)"
                : "🔴 Repeatedly Wrong Topics (Priority Revision)"}
            </div>
            {repeatedMistakes.length === 0 ? (
              <div className="text-[11px] font-semibold text-slate-500">
                {isHi
                  ? "🎉 बहुत बढ़िया! अभी तक कोई प्रश्न गलत नहीं हुआ है।"
                  : "🎉 No wrong questions yet."}
              </div>
            ) : (
              <div className="space-y-2">
                {repeatedMistakes.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-rose-50/50 border border-rose-200 space-y-1"
                  >
                    <div className="flex justify-between text-[10px] font-black text-rose-800">
                      <span>
                        {m.sub} • {m.topic}
                      </span>
                      <span>{`${m.wrongCount}x`}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-800">
                      {m.qText}...
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
           
          {/* Stylish 5-Star Rating & Optional Feedback Section */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-4 border border-amber-400/40 shadow-md space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-black tracking-wide text-amber-300">
                  ⭐ Your Ratings &amp; Feedback Matters
                </h3>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  {isHi
                    ? "आपकी रेटिंग और सुझाव हमारे लिए अमूल्य हैं (पूर्णतः वैकल्पिक)"
                    : "Rate this test experience & share optional suggestions"}
                </p>
              </div>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-200">
                Optional
              </span>
            </div>

            {(() => {
              const fbKey = `cb_test_feedback_${activeRun?.attemptNum || "run"}`;
              let savedObj = { stars: 0, text: "", sent: false };
              try {
                const raw = localStorage.getItem(fbKey);
                if (raw) savedObj = JSON.parse(raw);
              } catch {}

              
              const handleRate = (starVal: number) => {
                const next = { ...savedObj, stars: starVal };
                try {
                  localStorage.setItem(fbKey, JSON.stringify(next));
                  const allFb = JSON.parse(localStorage.getItem("cb_all_student_feedbacks") || "[]");
                  const filtered = allFb.filter((x: any) => x.attemptNum !== activeRun?.attemptNum);
                  filtered.unshift({
                    attemptNum: activeRun?.attemptNum,                    
             title: (activeRun as any)?.exam || "Mock Test",
                    stars: starVal,
                    text: next.text,
                    date: new Date().toLocaleDateString("en-IN"),
                  });
                  localStorage.setItem("cb_all_student_feedbacks", JSON.stringify(filtered.slice(0, 100)));
                } catch {}
                setSelectedPointIdx((v) => v);
                const el = document.getElementById(`fb_status_${fbKey}`);
                if (el) el.textContent = `✨ Thank you for rating ${starVal}/5 Stars!`;
              };

              const handleSendFeedback = () => {
                const inp = document.getElementById(`fb_input_${fbKey}`) as HTMLTextAreaElement | null;
                const val = inp ? inp.value.trim() : "";
                const next = { ...savedObj, text: val, sent: true };
                try {
                  localStorage.setItem(fbKey, JSON.stringify(next));
                  const allFb = JSON.parse(localStorage.getItem("cb_all_student_feedbacks") || "[]");
                  const filtered = allFb.filter((x: any) => x.attemptNum !== activeRun?.attemptNum);
                  filtered.unshift({
                    attemptNum: activeRun?.attemptNum,                   
title: (activeRun as any)?.exam || "Mock Test",
                    stars: next.stars || 5,
                    text: val,
                    date: new Date().toLocaleDateString("en-IN"),
                  });
                  localStorage.setItem("cb_all_student_feedbacks", JSON.stringify(filtered.slice(0, 100)));
                } catch {}
                const el = document.getElementById(`fb_status_${fbKey}`);
                if (el) el.textContent = isHi ? "✅ धन्यवाद! आपका फीडबैक सुरक्षित हो गया है।" : "✅ Thank you! Your feedback has been saved.";
              };


              return (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-center gap-2 py-1">
                    {[1, 2, 3, 4, 5].map((starNum) => (
                      <button
                        key={starNum}
                        type="button"
                        onClick={() => handleRate(starNum)}
                        className="w-10 h-10 rounded-xl bg-white/10 hover:bg-amber-400/20 border border-white/15 hover:border-amber-400 flex items-center justify-center text-xl transition-transform active:scale-95"
                        title={`${starNum} Star`}
                      >
                        <span className={starNum <= savedObj.stars ? "text-amber-400" : "text-slate-400"}>
                          ★
                        </span>
                      </button>
                    ))}
                  </div>

                  <textarea
                    id={`fb_input_${fbKey}`}
                    rows={2}
                    defaultValue={savedObj.text}
                    placeholder={
                      isHi
                        ? "यहाँ अपना सुझाव या अनुभव लिखें (वैकल्पिक — अनिवार्य नहीं)..."
                        : "Write your feedback or suggestion here (Optional)..."
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                  />

                  <div className="flex items-center justify-between gap-2">
                    <span id={`fb_status_${fbKey}`} className="text-[11px] font-bold text-emerald-300">
                      {savedObj.stars > 0 ? `⭐ Rated ${savedObj.stars}/5` : ""}
                    </span>
                    <button
                      type="button"
                      onClick={handleSendFeedback}
                      className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-500 hover:to-yellow-600 text-slate-950 font-black text-xs shadow-xs"
                    >
                      {isHi ? "सबमिट करें (Submit)" : "Submit Feedback"}
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>

            
        </div>
      )}
    </div>
   </div>   
  );
}

                
