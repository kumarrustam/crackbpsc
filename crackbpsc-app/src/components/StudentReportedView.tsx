
"use client";
import React, { useState } from "react";

interface StudentReportedViewProps {
  qReports: any[];
  setQReports: (val: any) => void;
  savedBms: any[];
  setSavedBms: (val: any) => void;
  sqLang: "HI" | "EN" | "BOTH";
  setSqLang: (val: "HI" | "EN" | "BOTH") => void;
  rqMode: "list" | "detail";
  setRqMode: (val: "list" | "detail") => void;
  rqIdx: number;
  setRqIdx: (val: any) => void;
  rqSelectedOpt: number | null;
  setRqSelectedOpt: (val: number | null) => void;
  rqExpandedId: string | null;
  setRqExpandedId: (val: string | null) => void;
  rqHelpfulMap: Record<string, "up" | "down">;
  setRqHelpfulMap: (val: any) => void;
  rqTranslatedCache: Record<string, { q: string; opts: string[]; exp: string }>;
  onBackToHome: () => void;
  sbUrl: string;
  sbKey: string;
}

export default function StudentReportedView({
  qReports,
  setQReports,
  savedBms,
  setSavedBms,
  sqLang,
  setSqLang,
  rqMode,
  setRqMode,
  rqIdx,
  setRqIdx,
  rqSelectedOpt,
  setRqSelectedOpt,
  rqExpandedId,
  setRqExpandedId,
  rqHelpfulMap,
  setRqHelpfulMap,
  rqTranslatedCache,
  onBackToHome,
  sbUrl,
  sbKey,
}: StudentReportedViewProps) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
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
      fetch(`${sbUrl}/rest/v1/user_saved_questions?user_id=eq.${encodeURIComponent(uid)}&question_text=eq.${encodeURIComponent(qHi)}`, {
        method: "DELETE",
        headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      }).catch(() => {});
    } else {
      const nextSaved = [
        { id: `q_${Date.now()}`, q: qHi, q_hi: qHi, q_en: qEn, source: item.source || "Test > BPSC", options: optsHi, options_hi: optsHi, options_en: optsEn, correctIndex: cIdx, exp: expHi, exp_hi: expHi, exp_en: expEn },
        ...prevSaved,
      ];
      localStorage.setItem("cb_permanent_saved_bms_v1", JSON.stringify(nextSaved));
      setSavedBms(nextSaved);
      fetch(`${sbUrl}/rest/v1/user_saved_questions?on_conflict=user_id,question_text`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: sbKey, Authorization: `Bearer ${sbKey}`, Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify({ user_id: uid, question_text: qHi, source: item.source || "Test > BPSC", options: optsHi, correct_index: cIdx, explanation: expHi }),
      }).catch(() => {});
    }
  };

  const stepBack = () => {
    if (rqMode === "detail") {
      setRqMode("list");
      setRqSelectedOpt(null);
    } else {
      onBackToHome();
    }
  };

  const scrollEdge = (dir: "top" | "bottom") => {
    const el = document.getElementById("cb_rq_scroll_box");
    if (!el) return;
    el.scrollTo({ top: dir === "top" ? 0 : el.scrollHeight, behavior: "smooth" });
  };

  const renderFormattedQ = (rawText: string) => {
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
    if ((/(?:^|\s)1\.\s+/.test(text) && /(?:^|\s)2\.\s+/.test(text)) || (text.includes("\n") && /(?:विचार कीजिए|कालानुक्रम|क्रम में|निम्नलिखित|statements?|chronology)/i.test(text))) {
      const lines = text.replace(/\s+(?=[1-5]\.\s+)/g, "\n").replace(/\s+(?=(?:ऊपर दिए गए|उपरोक्त|नीचे दिए गए|कूट\b|Which of the above))/gi, "\n").split("\n").map((l) => l.trim()).filter(Boolean);
      let cnt = 0;
      return (
        <div className="space-y-2 text-slate-900 text-sm sm:text-base leading-relaxed">
          {lines.map((l, i) => {
            const isEdge = i === 0 || /^(?:ऊपर दिए गए|उपरोक्त|नीचे दिए गए|कूट\b|Which of the above)/i.test(l);
            if (isEdge) return <p key={i} className="font-semibold">{l}</p>;
            cnt += 1;
            return <p key={i} className="font-medium text-slate-800"><span className="font-bold text-slate-900 mr-1.5">{cnt}.</span>{l.replace(/^[1-5][\.\)]\s*/, "")}</p>;
          })}
        </div>
      );
    }
    return <p className="text-slate-900 font-semibold text-sm sm:text-base leading-relaxed whitespace-pre-line">{text}</p>;
  };

  return (
    <div id="cb_rq_scroll_box" className="fixed inset-0 z-50 bg-[#F4F6F8] text-slate-800 overflow-y-auto flex flex-col">
      <button type="button" onClick={() => scrollEdge("top")} title="सबसे ऊपर जाएं" className="fixed right-2.5 top-28 z-40 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm border border-slate-300/90 text-slate-700 hover:bg-slate-100 active:scale-95 shadow-[0_3px_10px_rgba(0,0,0,0.16)] flex items-center justify-center transition-all">
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5" /><path d="M5 12l7-7 7 7" /></svg>
      </button>
      <button type="button" onClick={() => scrollEdge("bottom")} title="सबसे नीचे जाएं" className="fixed right-2.5 bottom-16 z-40 w-9 h-9 rounded-full bg-white/95 backdrop-blur-sm border border-slate-300/90 text-slate-700 hover:bg-slate-100 active:scale-95 shadow-[0_3px_10px_rgba(0,0,0,0.16)] flex items-center justify-center transition-all">
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M19 12l-7 7-7-7" /></svg>
      </button>

      {toastMsg && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">
          {toastMsg}
        </div>
      )}

      <div className="bg-white border-b border-slate-200 px-3 py-2.5 flex items-center gap-2 sticky top-0 z-30 shadow-sm">
        <button type="button" onClick={stepBack} className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center font-bold text-lg text-slate-700 shrink-0">←</button>
        <span className="font-bold text-base text-slate-900 truncate">{sqLang === "EN" ? "Reported Questions" : "रिपोर्ट किये हुए प्रश्न"}</span>
        <div className="ml-auto flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-300 text-[11px] font-bold shrink-0">
          <button type="button" onClick={() => setSqLang("HI")} className={`px-2 py-1 rounded ${sqLang === "HI" ? "bg-[#27AE60] text-white" : "text-slate-600"}`}>हिन्दी</button>
          <button type="button" onClick={() => setSqLang("EN")} className={`px-2 py-1 rounded ${sqLang === "EN" ? "bg-[#27AE60] text-white" : "text-slate-600"}`}>English</button>
          <button type="button" onClick={() => setSqLang("BOTH")} className={`px-2 py-1 rounded ${sqLang === "BOTH" ? "bg-[#27AE60] text-white" : "text-slate-600"}`}>Both</button>
        </div>
      </div>

      {rqMode === "list" && (
        <div className="max-w-3xl w-full mx-auto p-3 space-y-3 flex-1 pb-20">
          {list.length === 0 ? (
            <div className="bg-white p-8 rounded-lg border text-center text-sm text-slate-500">अभी कोई प्रश्न रिपोर्ट नहीं किया गया है। क्विज़ के दौरान ▲ Report पर क्लिक करें।</div>
          ) : (
            list.map((item: any, idx: number) => {
              const qHi = item.q_hi || item.q || item.qText || "";
              const displayQ = sqLang === "EN" ? (item.q_en || qHi) : qHi;
              const isSaved = Array.isArray(savedBms) && savedBms.some((s: any) => s.q === qHi || s.q_hi === qHi);
              const itemKey = String(item.id || idx);
              const isExpanded = rqExpandedId === itemKey;
              const hasReply = Boolean(item.expertReply && String(item.expertReply).trim() && item.status === "Resolved");
              const refLines = String(item.referenceText || "Standard NCERT & Bihar Samagra Reference.").split("\n").map((l: string) => l.trim()).filter(Boolean);

              return (
                <div key={itemKey} onClick={() => { setRqIdx(idx); setRqSelectedOpt(null); setRqMode("detail"); }} className="bg-white p-4 rounded-md border border-slate-200 shadow-sm hover:border-emerald-400 cursor-pointer">
                  <div className="flex justify-between items-start gap-2 text-xs text-slate-500 mb-1.5">
                    <span className="truncate">{idx + 1} of {list.length} - &gt; {item.source || `BPSC > Test > ${item.exam || "Practice"}`}</span>
                    <button type="button" onClick={(e) => toggleSaveFromReport(item, e)} className="text-sky-600 font-semibold flex items-center gap-1 shrink-0">
                      <span className="text-amber-500 text-sm">{isSaved ? "★" : "☆"}</span>
                      <span>{sqLang === "EN" ? (isSaved ? "Saved" : "Save") : "सेव"}</span>
                    </button>
                  </div>
                  <p className="text-slate-800 text-sm font-medium leading-relaxed line-clamp-3 mb-3">{displayQ}</p>
                  <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs">
                    {hasReply ? (
                      <button type="button" onClick={(e) => { e.stopPropagation(); setRqExpandedId(isExpanded ? null : itemKey); }} className="text-slate-700 font-semibold flex items-center gap-1.5 hover:text-emerald-700">
                        <svg className="w-4 h-4 text-[#16A34A] shrink-0 overflow-visible" viewBox="0 0 24 24" fill="none">
                          <path d="M21.2 12A9.2 9.2 0 1 1 18.4 5.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                          <path d="M8.5 12.2L11.6 15.3L22.5 4.2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span>Expert&apos;s reply available</span>
                        <span>{isExpanded ? "⌃" : "⌄"}</span>
                      </button>
                    ) : (
                      <span className="text-amber-700 font-semibold flex items-center gap-1.5">⏳ Awaiting expert&apos;s reply</span>
                    )}
                    {hasReply ? (
                      <span className="px-2.5 py-0.5 rounded bg-[#27AE60] text-white font-bold flex items-center gap-1">✓ Resolved</span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300 font-bold">⏳ Under Review</span>
                    )}
                  </div>
                  {hasReply && isExpanded && (
                    <div onClick={(e) => e.stopPropagation()} className="relative mt-2.5 pt-1.5">
                      <div className="w-3.5 h-3.5 bg-[#F8FAFC] border-l border-t border-slate-200 rotate-45 absolute left-10 -top-0 z-10" />
                      <div className="relative p-3.5 rounded-md bg-[#F8FAFC] border border-slate-200 space-y-2 text-xs text-slate-800 leading-relaxed">
                        <p className="whitespace-pre-line">{item.expertReply}</p>
                        <div>
                          <p className="font-semibold text-slate-900 mb-1">Reference:</p>
                          <ul className="list-disc pl-5 space-y-0.5 text-slate-700">{refLines.map((rl: string, rI: number) => <li key={rI}>{rl}</li>)}</ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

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
        const hasReply = Boolean(cur.expertReply && String(cur.expertReply).trim() && cur.status === "Resolved");
        const replyOpen = rqExpandedId !== `hide_${curKey}`;
        const reportDropOpen = rqExpandedId === `repdrop_${curKey}`;
        const reportItems = ["गलत प्रश्न", "गलत उत्तर", "फॉर्मेटिंग समस्या", "कोई हल नहीं", "गलत अनुवाद", "अन्य"];
        const refLines = String(cur.referenceText || "Standard NCERT & Bihar Samagra Reference.").split("\n").map((l: string) => l.trim()).filter(Boolean);

        const sendVote = async (vote: "up" | "down") => {
          if (rqHelpfulMap[curKey] === vote) return;
          setRqHelpfulMap((p: any) => ({ ...p, [curKey]: vote }));
          const nextLikes = (cur.likesCount ?? 0) + (vote === "up" ? 1 : 0);
          const nextDislikes = (cur.dislikesCount ?? 0) + (vote === "down" ? 1 : 0);
          setQReports((prev: any[]) => prev.map((it: any, idx: number) => (String(it.id || idx) === curKey ? { ...it, likesCount: nextLikes, dislikesCount: nextDislikes } : it)));
          try {
            if (cur.id && !String(cur.id).startsWith("rep_")) {
              await fetch(`${sbUrl}/rest/v1/user_reported_questions?id=eq.${encodeURIComponent(cur.id)}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json", apikey: sbKey, Authorization: `Bearer ${sbKey}` },
                body: JSON.stringify({ likes_count: nextLikes, dislikes_count: nextDislikes }),
              });
            }
          } catch {}
        };

        return (
          <div onClick={() => { if (reportDropOpen) setRqExpandedId(null); }} className="max-w-3xl w-full mx-auto bg-white flex-1 flex flex-col pb-24">
            <div className="p-3 bg-white">
              <div className="p-4 rounded-md bg-[#EAECEF] border border-slate-300/80 space-y-3 text-xs">
                <div className="flex justify-between items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm">Your Comments</span>
                  <span className="text-[11px] text-slate-500">Reported on: {cur.reportedAt || cur.time || "Recent"}</span>
                </div>
                <div className="space-y-1.5 text-slate-800 text-xs sm:text-sm leading-relaxed">
                  <p><span className="font-bold">1. {cur.reason || "Other"}:</span> {qHi}</p>
                  {cur.userComment && cur.userComment !== cur.reason && <p><span className="font-bold">2. {cur.reason || "Other"}:</span> {cur.userComment}</p>}
                </div>
                <div className="pt-2 flex items-center justify-between gap-2">
                  {hasReply ? (
                    <button type="button" onClick={() => setRqExpandedId(replyOpen ? `hide_${curKey}` : null)} className="text-slate-700 font-semibold flex items-center gap-2 text-xs hover:text-emerald-700">
                      <svg className="w-5 h-5 text-[#16A34A] shrink-0 overflow-visible" viewBox="0 0 24 24" fill="none">
                        <path d="M21.2 12A9.2 9.2 0 1 1 18.4 5.4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                        <path d="M8.5 12.2L11.6 15.3L22.5 4.2" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>Expert&apos;s reply available</span>
                      <span className="text-sm leading-none">{replyOpen ? "⌃" : "⌄"}</span>
                    </button>
                  ) : (
                    <span className="text-amber-800 font-semibold flex items-center gap-1.5 text-xs">⏳ Awaiting expert&apos;s reply</span>
                  )}
                  {hasReply ? (
                    <span className="px-3 py-1 rounded bg-[#27AE60] text-white font-bold text-xs flex items-center gap-1 shadow-sm">✓ Resolved</span>
                  ) : (
                    <span className="px-3 py-1 rounded bg-amber-100 text-amber-800 border border-amber-300 font-bold text-xs">⏳ Under Review</span>
                  )}
                </div>
                {hasReply && replyOpen && (
                  <div className="relative mt-2 pt-1.5">
                    <div className="w-3.5 h-3.5 bg-white border-l border-t border-slate-200 rotate-45 absolute left-11 -top-0 z-10" />
                    <div className="relative p-4 rounded-md bg-white border border-slate-200/90 shadow-sm space-y-3 text-xs sm:text-sm text-slate-800 leading-relaxed">
                      <p className="whitespace-pre-line">{cur.expertReply}</p>
                      <div>
                        <p className="font-semibold text-slate-900 mb-1">Reference:</p>
                        <ul className="list-disc pl-5 space-y-1 text-slate-700 text-xs">{refLines.map((rl: string, rI: number) => <li key={rI}>{rl}</li>)}</ul>
                      </div>
                      <div className="pt-2.5 border-t border-slate-100 flex items-center gap-3 text-xs text-slate-600">
                        <span>Was this helpful?</span>
                        <button
                          type="button"
                          onClick={() => sendVote("up")}
                          title="Helpful"
                          className={`p-1.5 rounded-full transition ${
                            rqHelpfulMap[curKey] === "up"
                              ? "text-[#27AE60] bg-emerald-50"
                              : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                          }`}
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill={rqHelpfulMap[curKey] === "up" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          onClick={() => sendVote("down")}
                          title="Not Helpful"
                          className={`p-1.5 rounded-full transition ${
                            rqHelpfulMap[curKey] === "down"
                              ? "text-rose-600 bg-rose-50"
                              : "text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                          }`}
                        >
                          <svg className="w-4 h-4" viewBox="0 0 24 24" fill={rqHelpfulMap[curKey] === "down" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10 15v4a3 3 0 0 0 3 3l4-9V2H5.72a2 2 0 0 0-2 1.7l-1.38 9a2 2 0 0 0 2 2.3zm7-13h2.67A2.31 2.31 0 0 1 22 4v7a2.31 2.31 0 0 1-2.33 2H17" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
                {!hasReply && (
                  <div className="p-3 rounded-md bg-white/90 border border-amber-200 text-xs text-slate-700">
                    Your report has been received. Our academic team is reviewing this question and will update the official reply soon.
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 flex-1">
              <div className="flex justify-between items-start gap-2 mb-3">
                <div>
                  <span className="text-xs text-slate-500 block">{rqIdx + 1} of {list.length} -</span>
                  <span className="text-xs text-slate-700 font-semibold">&gt; {cur.source || `BPSC > Test > ${cur.exam || "Practice"}`}</span>
                </div>
                <button type="button" onClick={(e) => toggleSaveFromReport(cur, e)} className="text-xs text-sky-600 font-semibold flex items-center gap-1 shrink-0">
                  <span className="text-amber-500 text-sm">{isSaved ? "★" : "☆"}</span>
                  <span>{sqLang === "EN" ? (isSaved ? "Saved" : "Save") : "सेव"}</span>
                </button>
              </div>

              <div className="mb-5 space-y-4">
                {sqLang !== "EN" && renderFormattedQ(qHi)}
                {sqLang === "BOTH" && <div className="pt-3 border-t border-dashed border-slate-300">{renderFormattedQ(qEn)}</div>}
                {sqLang === "EN" && renderFormattedQ(qEn)}
              </div>
              <div className="space-y-3">
                {activeOpts.map((optText: string, i: number) => {
                  const isCorr = i === cIdx;
                  const isSel = i === rqSelectedOpt;
                  let boxCls = "border-slate-200 bg-white text-slate-800";
                  let numCls = "border-slate-400 text-slate-700 bg-white";
                  if (answered) {
                    if (isCorr) { boxCls = "border-green-500 bg-green-100/80 text-slate-900"; numCls = "border-green-600 bg-green-600 text-white"; }
                    else if (isSel) { boxCls = "border-red-400 bg-red-100/70 text-slate-900"; numCls = "border-red-600 bg-red-600 text-white"; }
                  }
                  const label = sqLang === "BOTH" && optsEn[i] && optsEn[i] !== optText ? `${optText} / ${optsEn[i]}` : optText;
                  return (
                    <button key={i} type="button" onClick={() => setRqSelectedOpt(i)} className={`w-full text-left p-3.5 rounded-lg border flex items-center justify-between gap-3 transition ${boxCls}`}>
                      <div className="flex items-center gap-3">
                        <span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold shrink-0 ${numCls}`}>{i + 1}</span>
                        <span className="text-sm font-medium">{label}</span>
                      </div>
                      {answered && isCorr && <span className="px-2.5 py-0.5 rounded bg-green-600 text-white text-[11px] font-semibold shrink-0">✓ Correct Answer</span>}
                      {answered && isSel && !isCorr && <span className="px-2.5 py-0.5 rounded bg-red-600 text-white text-[11px] font-semibold shrink-0">✗ Incorrect Answer</span>}
                    </button>
                  );
                })}
              </div>
              <div className="mt-6 pt-4 border-t border-slate-200 relative">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-base font-bold text-slate-900">Solution: {cIdx + 1}</h3>
                  <button type="button" onClick={(e) => { e.stopPropagation(); setRqExpandedId(reportDropOpen ? null : `repdrop_${curKey}`); }} className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1 font-medium">
                    <span>ⓘ</span>
                    <span>{sqLang === "EN" ? "Report" : "सूचित करें"}</span>
                  </button>
                </div>
                {reportDropOpen && (
                  <div onClick={(e) => e.stopPropagation()} className="absolute right-0 top-10 w-44 bg-white border border-slate-200 rounded-md shadow-lg z-40 py-1.5 text-xs text-slate-700">
                    {reportItems.map((rLabel) => (
                      <button key={rLabel} type="button" onClick={() => { setRqExpandedId(null); setToastMsg(`सूचना दर्ज की गई: ${rLabel}`); setTimeout(() => setToastMsg(null), 2500); }} className="w-full text-left px-3.5 py-2 hover:bg-slate-100 transition">
                        {rLabel}
                      </button>
                    ))}
                  </div>
                )}            
<div className="text-sm text-slate-800 leading-relaxed whitespace-pre-line space-y-2">
                  {sqLang !== "EN" && <p>{expHi}</p>}
                  {sqLang === "BOTH" && <p className="pt-2 border-t border-dashed border-slate-300 text-slate-700">{expEn}</p>}
                  {sqLang === "EN" && <p>{expEn}</p>}
                </div>
              </div>
            </div>
            <div className="fixed bottom-0 left-0 right-0 bg-slate-800 text-white px-4 py-3 flex items-center justify-between max-w-3xl mx-auto z-30">
              <button type="button" disabled={rqIdx === 0} onClick={() => { setRqIdx((p: number) => p - 1); setRqSelectedOpt(null); }} className="px-4 py-1.5 rounded bg-slate-700 disabled:opacity-40 text-sm">{sqLang === "EN" ? "‹ Previous" : "‹ पीछे जाएं"}</button>
              <button type="button" onClick={stepBack} className="w-12 h-12 -mt-6 rounded-full bg-cyan-500 border-4 border-slate-800 flex items-center justify-center shadow-lg hover:bg-cyan-400"><span className="text-xl font-bold leading-none">≡</span></button>
              <button type="button" disabled={rqIdx === list.length - 1} onClick={() => { setRqIdx((p: number) => p + 1); setRqSelectedOpt(null); }} className="px-4 py-1.5 rounded bg-slate-700 disabled:opacity-40 text-sm">{sqLang === "EN" ? "Next ›" : "अगला ›"}</button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}


    
