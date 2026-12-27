
"use client";
import React, { useState } from "react";

interface StudentSavedViewProps {
  savedBms: any[];
  setSavedBms: (val: any) => void;
  sqLang: "HI" | "EN" | "BOTH";
  setSqLang: (val: "HI" | "EN" | "BOTH") => void;
  sqMode: "list" | "detail";
  setSqMode: (val: "list" | "detail") => void;
  sqIdx: number;
  setSqIdx: (val: any) => void;
  sqSearch: string;
  setSqSearch: (val: string) => void;
  sqMenuId: string | null;
  setSqMenuId: (val: string | null) => void;
  sqSelectedOpt: number | null;
  setSqSelectedOpt: (val: number | null) => void;
  sqSolReport: boolean;
  setSqSolReport: (val: boolean) => void;
  sqTranslatedCache: Record<string, { q: string; opts: string[]; exp: string }>;
  onBackToHome: () => void;
  sbUrl: string;
  sbKey: string;
}

export default function StudentSavedView({
  savedBms,
  setSavedBms,
  sqLang,
  setSqLang,
  sqMode,
  setSqMode,
  sqIdx,
  setSqIdx,
  sqSearch,
  setSqSearch,
  sqMenuId,
  setSqMenuId,
  sqSelectedOpt,
  setSqSelectedOpt,
  sqSolReport,
  setSqSolReport,
  sqTranslatedCache,
  onBackToHome,
  sbUrl,
  sbKey,
}: StudentSavedViewProps) {
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const list = Array.isArray(savedBms) ? savedBms : [];
  const filtered = list.filter((item: any) =>
    (item.q || "").toLowerCase().includes(sqSearch.toLowerCase()) ||
    (item.source || "").toLowerCase().includes(sqSearch.toLowerCase())
  );

  const removeSavedItem = (qText: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const updated = list.filter((it: any) => it.q !== qText && it.q_hi !== qText);
    setSavedBms(updated);
    localStorage.setItem("cb_permanent_saved_bms_v1", JSON.stringify(updated));
    const profile = JSON.parse(localStorage.getItem("cb_student_profile_v1") || "{}");
    const uid = profile?.email || profile?.phone || localStorage.getItem("cb_user_email") || "global_crackbpsc_user";
    fetch(`${sbUrl}/rest/v1/user_saved_questions?user_id=eq.${encodeURIComponent(uid)}&question_text=eq.${encodeURIComponent(qText)}`, {
      method: "DELETE",
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
    }).catch(() => {});
    setSqMenuId(null);
    if (updated.length === 0) setSqMode("list");
    else if (sqIdx >= updated.length) setSqIdx(updated.length - 1);
  };

  const stepBack = () => {
    if (sqMode === "detail") {
      setSqMode("list");
      setSqSelectedOpt(null);
      setSqSolReport(false);
    } else {
      onBackToHome();
    }
  };

  const scrollEdge = (dir: "top" | "bottom") => {
    const el = document.getElementById("cb_sq_scroll_box");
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
    
    if (/(?:कथन\s*\(?A\)?|Assertion\s*\(?A\)?)/i.test(text) && /(?:कारण\s*\(?R\)?|Reason\s*\(?R\)?)/i.test(text)) {
      const protectedHdr = text
        .replace(/कथन\s*\(?A\)?\s*(?:और|एवं|तथा)\s*कारण\s*\(?R\)?/gi, "__HDR_HI__")
        .replace(/Assertion\s*\(?A\)?\s*and\s*Reason\s*\(?R\)?/gi, "__HDR_EN__");
      const arLines = protectedHdr
        .replace(/\s+(?=(?:कथन\s*\(?A\)?|Assertion\s*\(?A\)?)\s*:)/gi, "\n")
        .replace(/\s+(?=(?:कारण\s*\(?R\)?|Reason\s*\(?R\)?)\s*:)/gi, "\n")
        .replace(/\s+(?=(?:कूट\b|नीचे दिए गए|उपर्युक्त|उपरोक्त|Select the correct|Codes?\b))/gi, "\n")
        .split("\n")
        .map((l) => l.replace(/__HDR_HI__/g, "कथन (A) और कारण (R)").replace(/__HDR_EN__/g, "Assertion (A) and Reason (R)").trim())
        .filter(Boolean);
      return (
        <div className="space-y-2 text-slate-900 text-sm sm:text-base leading-relaxed">
          {arLines.map((l, i) => <p key={i} className={i === 0 ? "font-semibold" : "font-medium text-slate-800"}>{l}</p>)}
        </div>
      );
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
    <div id="cb_sq_scroll_box" onClick={() => { if (sqMenuId) setSqMenuId(null); if (sqSolReport) setSqSolReport(false); }} className="fixed inset-0 z-50 bg-[#F4F6F8] text-slate-800 overflow-y-auto flex flex-col">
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
        <span className="font-bold text-base text-slate-900 truncate">{sqLang === "EN" ? "Saved Questions" : "सहेजे गए प्रश्न"}</span>
        <div className="ml-auto flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-300 text-[11px] font-bold shrink-0">
          <button type="button" onClick={() => setSqLang("HI")} className={`px-2 py-1 rounded ${sqLang === "HI" ? "bg-[#27AE60] text-white" : "text-slate-600"}`}>हिन्दी</button>
          <button type="button" onClick={() => setSqLang("EN")} className={`px-2 py-1 rounded ${sqLang === "EN" ? "bg-[#27AE60] text-white" : "text-slate-600"}`}>English</button>
          <button type="button" onClick={() => setSqLang("BOTH")} className={`px-2 py-1 rounded ${sqLang === "BOTH" ? "bg-[#27AE60] text-white" : "text-slate-600"}`}>Both</button>
        </div>
      </div>

      {sqMode === "list" && (
        <div className="max-w-3xl w-full mx-auto p-3 space-y-3 flex-1 pb-20">
          <div className="bg-white rounded-md border border-slate-300 px-3 py-2 flex items-center gap-2">
            <span className="text-slate-400">🔍</span>
            <input type="text" value={sqSearch} onChange={(e) => setSqSearch(e.target.value)} placeholder="सहेजे गए प्रश्नों में खोजें..." className="w-full text-sm outline-none bg-transparent" />
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white p-8 rounded-lg border text-center text-sm text-slate-500">कोई सहेजा गया प्रश्न नहीं मिला। किसी भी प्रश्न पर ★ Save दबाकर यहाँ जोड़ें।</div>
          ) : (
            filtered.map((item: any, idx: number) => {
              const qHi = item.q_hi || item.q || "";
              const displayQ = sqLang === "EN" ? (item.q_en || qHi) : qHi;
              const rowKey = String(item.id || idx);
              return (
                <div key={rowKey} onClick={() => { const realIdx = list.indexOf(item); setSqIdx(realIdx >= 0 ? realIdx : idx); setSqSelectedOpt(null); setSqMode("detail"); }} className="bg-white p-4 rounded-md border border-slate-200 shadow-sm hover:border-emerald-400 cursor-pointer relative">
                  <div className="flex justify-between items-start gap-2 text-xs text-slate-500 mb-1.5">
                    <span className="truncate">{idx + 1} of {filtered.length} - &gt; {item.source || "Test > BPSC"}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-sky-600 font-semibold flex items-center gap-1"><span className="text-amber-500 text-sm">★</span><span>{sqLang === "EN" ? "Saved" : "सेव"}</span></span>
                      <button type="button" onClick={(e) => { e.stopPropagation(); setSqMenuId(sqMenuId === rowKey ? null : rowKey); }} className="px-1.5 py-0.5 font-bold text-slate-500 hover:bg-slate-100 rounded">⋮</button>
                    </div>
                  </div>
                  {sqMenuId === rowKey && (
                    <div onClick={(e) => e.stopPropagation()} className="absolute right-3 top-9 bg-white border border-slate-200 rounded shadow-lg z-30 py-1 text-xs">
                      <button type="button" onClick={(e) => removeSavedItem(qHi, e)} className="px-4 py-2 text-rose-600 font-semibold hover:bg-rose-50 w-full text-left">🗑 सहेजे गए से हटाएं</button>
                    </div>
                  )}
                  <p className="text-slate-800 text-sm font-medium leading-relaxed line-clamp-3">{displayQ}</p>
                </div>
              );
            })
          )}
        </div>
      )}

      {sqMode === "detail" && list[sqIdx] && (() => {
        const cur = list[sqIdx];
        const qHi = cur.q_hi || cur.q || "";
        const cachedEn = sqTranslatedCache[qHi];
        const qEn = (cur.q_en && cur.q_en !== qHi) ? cur.q_en : (cachedEn?.q || qHi);
        
        const rawHi = Array.isArray(cur.options_hi) && cur.options_hi.length > 0 ? cur.options_hi : (Array.isArray(cur.options) ? cur.options : []);
        const optsHi = rawHi.map((x: any) => String(x || "").trim()).filter(Boolean);
        const rawEn = Array.isArray(cur.options_en) ? cur.options_en : (cachedEn?.opts || []);
        const optsEn = optsHi.map((hVal: string, idx: number) => {
          const eVal = String(rawEn[idx] || "").trim();
          return eVal || hVal;
        });
        const activeOpts = sqLang === "EN" ? optsEn : optsHi;
        const expHi = cur.exp_hi || cur.exp || "व्याख्या उपलब्ध नहीं है।";
        const expEn = (cur.exp_en && cur.exp_en !== expHi) ? cur.exp_en : (cachedEn?.exp || expHi);
        const cIdx = typeof cur.correctIndex === "number" ? cur.correctIndex : 0;
        const answered = sqSelectedOpt !== null;
        const reportItems = sqLang === "EN"
          ? ["Wrong Question", "Wrong Answer", "Formatting Issue", "No Solution", "Wrong Translation", "Other"]
          : ["गलत प्रश्न", "गलत उत्तर", "फॉर्मेटिंग समस्या", "कोई हल नहीं", "गलत अनुवाद", "अन्य"];

        return (
          <div className="max-w-3xl w-full mx-auto bg-white flex-1 flex flex-col pb-24">
            <div className="p-4 flex-1">
              <div className="flex justify-between items-start gap-2 mb-3">
                <div>
                  <span className="text-xs text-slate-500 block">{sqIdx + 1} of {list.length} -</span>
                  <span className="text-xs text-slate-700 font-semibold">&gt; {cur.source || "Test > BPSC"}</span>
                </div>
                <button type="button" onClick={(e) => removeSavedItem(qHi, e)} className="text-xs text-rose-600 font-semibold px-2.5 py-1 rounded bg-rose-50 border border-rose-200 flex items-center gap-1 shrink-0">
                  <span className="text-amber-500 text-sm">★</span>
                  <span>{sqLang === "EN" ? "Remove" : "हटाएं"}</span>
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
                  const isSel = i === sqSelectedOpt;
                  let boxCls = "border-slate-200 bg-white text-slate-800";
                  let numCls = "border-slate-400 text-slate-700 bg-white";
                  if (answered) {
                    if (isCorr) { boxCls = "border-green-500 bg-green-100/80 text-slate-900"; numCls = "border-green-600 bg-green-600 text-white"; }
                    else if (isSel) { boxCls = "border-red-400 bg-red-100/70 text-slate-900"; numCls = "border-red-600 bg-red-600 text-white"; }
                  }
                  const label = sqLang === "BOTH" && optsEn[i] && optsEn[i] !== optText ? `${optText} / ${optsEn[i]}` : optText;
                  return (
                    <button key={i} type="button" onClick={() => setSqSelectedOpt(i)} className={`w-full text-left p-3.5 rounded-lg border flex items-center justify-between gap-3 transition ${boxCls}`}>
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
                  <button type="button" onClick={(e) => { e.stopPropagation(); setSqSolReport(!sqSolReport); }} className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1 font-medium">
                    <span>ⓘ</span>
                    <span>{sqLang === "EN" ? "Report" : "सूचित करें"}</span>
                  </button>
                </div>
                {sqSolReport && (
                  <div onClick={(e) => e.stopPropagation()} className="absolute right-0 top-10 w-44 bg-white border border-slate-200 rounded-md shadow-lg z-40 py-1.5 text-xs text-slate-700">
                    {reportItems.map((rLabel) => (
                      <button key={rLabel} type="button" onClick={() => { setSqSolReport(false); setToastMsg(`सूचना दर्ज की गई: ${rLabel}`); setTimeout(() => setToastMsg(null), 2500); }} className="w-full text-left px-3.5 py-2 hover:bg-slate-100 transition">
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
              <button type="button" disabled={sqIdx === 0} onClick={() => { setSqIdx((p: number) => p - 1); setSqSelectedOpt(null); }} className="px-4 py-1.5 rounded bg-slate-700 disabled:opacity-40 text-sm">{sqLang === "EN" ? "‹ Previous" : "‹ पीछे जाएं"}</button>
              <button type="button" onClick={stepBack} className="w-12 h-12 -mt-6 rounded-full bg-cyan-500 border-4 border-slate-800 flex items-center justify-center shadow-lg hover:bg-cyan-400"><span className="text-xl font-bold leading-none">≡</span></button>
              <button type="button" disabled={sqIdx === list.length - 1} onClick={() => { setSqIdx((p: number) => p + 1); setSqSelectedOpt(null); }} className="px-4 py-1.5 rounded bg-slate-700 disabled:opacity-40 text-sm">{sqLang === "EN" ? "Next ›" : "अगला ›"}</button>
            </div>
          </div>
        );
      })()}
    </div>
  );
}


