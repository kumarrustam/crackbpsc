
"use client";
import React, { useState, useEffect, useMemo } from "react";

export interface StorePlanItem {
  id: string;
  label: string;
  days: number;
  price: number;
  mrp?: number;
  examScope?: string;
  tag?: string;
}

export function PassStoreView(p: {
  onBack: () => void;
  onBuyNow: (selectedPlan?: StorePlanItem) => void;
  selCat?: string;
  selSubExam?: string;
  examTree?: Record<string, string[]>;
  examSections?: Record<string, string[]>;
  subjects?: Record<string, string[]>;
  questions?: any[];
  liveTests?: any[];
}) {
  const [plans, setPlans] = useState<StorePlanItem[]>([
    {
      id: "y1",
      label: "One Pass Unlocked All Exam's",
      days: 365,
      price: 199,
      mrp: 999,
      examScope: "All Bihar Exams",
      tag: "Recommended",
    },
  ]);
  const [selectedId, setSelectedId] = useState<string>("y1");
  const [activeContentTab, setActiveContentTab] = useState<"TEST" | "PYP" | "NOTES">("TEST");
  const [couponText, setCouponText] = useState("");
  const [showCouponInput, setShowCouponInput] = useState(false);
  
  const [toppers, setToppers] = useState([
    { id: 1, name: "Jayant Kumar", exam: "Selected • 70th BPSC", photo_url: "" },
    { id: 2, name: "Kamlesh Kumar", exam: "Selected • BPSC TRE 3.0", photo_url: "" },
    { id: 3, name: "Triloki Kumar", exam: "Selected • Bihar SI", photo_url: "" },
  ]);

  useEffect(() => {
    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!sbUrl || !sbKey) return;
    fetch(`${sbUrl}/rest/v1/pass_toppers?select=*&order=id.asc`, {
      headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => {
        if (Array.isArray(rows) && rows.length > 0) setToppers(rows);
      })
      .catch(() => {});
  }, []);

  const handleTopperPhotoUpload = (topperId: number, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const img = new Image();
      img.onload = async () => {
        const canvas = document.createElement("canvas");
        const size = 240;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        }
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.8);
        setToppers((prev) =>
          prev.map((item) => (item.id === topperId ? { ...item, photo_url: compressedDataUrl } : item))
        );
        try {
          await fetch("/api/pass-admin", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              table: "pass_toppers",
              id: topperId,
              payload: { photo_url: compressedDataUrl, updated_at: new Date().toISOString() },
            }),
          });
        } catch {}
      };
      img.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    fetch("/api/pass-admin", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : {}))
      .then((json: { plans?: any[] }) => {
        const rows = Array.isArray(json.plans)
          ? json.plans.filter((x: any) => x.is_active !== false && x.active !== false)
          : [];
        if (rows.length > 0) {
          const mapped: StorePlanItem[] = rows.map((r: any, idx: number) => ({
            id: String(r.id),
            label: r.label || r.name || r.code || "CrackBPSC Super Pass",
            days: Number(
              r.days ||
                r.duration_days ||
                r.validity_days ||
                (r.duration_hours ? Math.round(Number(r.duration_hours) / 24) : 365)
            ),
            price: Number(r.price ?? r.price_inr ?? 199),
            mrp: Number(r.mrp ?? r.original_price ?? 0) || undefined,
            examScope: r.exam_scope || "All Bihar Exams",
            tag: r.badge || r.tag || (idx === 0 ? "Recommended" : undefined),
          }));
          setPlans(mapped);
          setSelectedId(mapped[0].id);
        }
      })
      .catch(() => {});
  }, []);

  const currentPlan = useMemo(
    () => plans.find((x) => x.id === selectedId) || plans[0],
    [plans, selectedId]
  );

  const dynamicExamItems = useMemo(() => {
    const qList = Array.isArray(p.questions) ? p.questions : [];
    const tree = p.examTree && typeof p.examTree === "object" ? p.examTree : {};
    const activeCat = p.selCat || "BPSC";
    const subExams =
      tree[activeCat] && tree[activeCat].length > 0
        ? tree[activeCat]
        : Object.values(tree).flat().length > 0
        ? Object.values(tree).flat()
        : ["72वीं BPSC CCE", "BPSC TRE 4.0", "Bihar SI (दरोगा) & BSSC"];

    const activeExamName = p.selSubExam || subExams[0] || "72वीं BPSC CCE";

    if (activeContentTab === "TEST") {
      return subExams
        .map((exName, idx) => {
          const count = qList.filter(
            (q) =>
              String(q.subEx || q.exam || "").toLowerCase().includes(String(exName).toLowerCase()) ||
              String(q.cat || "").toLowerCase() === String(activeCat).toLowerCase()
          ).length;
          return {
            title: `${exName} Mock Test Series 2026`,
            subtitle: `${count > 0 ? count : 120 + idx * 45} Total Tests • Full & Sectional`,
          };
        })
        .slice(0, 5);
    }

    if (activeContentTab === "PYP") {
      return [
        {
          title: `${activeExamName} Previous Year Subject Test`,
          subtitle: "Topic-wise Solved PYQs with Explanation",
        },
        {
          title: `${activeExamName} Official Previous Year Papers`,
          subtitle: "Real Exam Shift Papers (2015–2025)",
        },
        {
          title: `Bihar Special & GS Full PYQ Practice Set`,
          subtitle: `${qList.length > 0 ? qList.length : "2,500+"} Verified Questions`,
        },
      ];
    }

    const subjMap = p.subjects && typeof p.subjects === "object" ? p.subjects : {};
    const activeSubjs =
      subjMap[activeExamName] && subjMap[activeExamName].length > 0
        ? subjMap[activeExamName]
        : ["Bihar Special GK & History", "Current Affairs 2026 Mega Capsule", "NCERT & SCERT Summary Notes"];

    return activeSubjs.slice(0, 4).map((s) => ({
      title: `${s} — Revision Notes`,
      subtitle: `${activeExamName} • Hindi & English PDF`,
    }));
  }, [activeContentTab, p.selCat, p.selSubExam, p.examTree, p.subjects, p.questions]);

  const totalQuestionsCount = Array.isArray(p.questions) && p.questions.length > 0 ? `${p.questions.length}+` : "15,000+";

  return (
    <div className="min-h-[88vh] bg-[#F4F6FA] text-slate-900 pb-36">
      <div className="sticky top-0 z-20 bg-[#0B2A5B] text-white px-3 py-2.5 flex items-center justify-between border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={p.onBack}
            aria-label="Back"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center font-black"
          >
            ←
          </button>
          <span className="font-black text-sm tracking-wide">CRACKBPSC PASS</span>
        </div>
        {p.selSubExam && (
          <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold">
            🎯 {p.selSubExam}
          </span>
        )}
      </div>

      <div className="bg-gradient-to-b from-[#0B2A5B] via-[#13428A] to-[#F4F6FA] pt-5 pb-4 px-4">
        <div className="max-w-2xl mx-auto text-center text-white">
          <div className="inline-flex items-center gap-1.5 justify-center">
            <span className="text-2xl font-black tracking-tight">crackbpsc</span>
            <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 font-black text-xs italic shadow">
              PASS
            </span>
          </div>
          <h1 className="text-lg sm:text-xl font-extrabold mt-1.5 text-white">
            One Pass Unlocked ALL Exams
          </h1>
        </div>

        <div className="max-w-2xl mx-auto mt-4 bg-white rounded-2xl shadow-md border border-slate-200/80 p-4">
          <div className="text-center text-xs font-extrabold text-[#13428A] mb-3.5">
            Get Unlimited Access to
          </div>
          <div className="grid grid-cols-2 gap-3 text-[11px] sm:text-xs font-semibold text-slate-700">
            <div className="flex items-start gap-2">
              <span className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 font-bold">📝</span>
              <span>{totalQuestionsCount} Mock Tests with Re-attempt mode</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 font-bold">💬</span>
              <span>Realtime Doubt &amp; Solution Support</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0 font-bold">📚</span>
              <span>All Bihar Previous Year Papers (PYQs)</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-7 h-7 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0 font-bold">🔄</span>
              <span>Unlimited Re-Attempt mode for All Tests</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 font-bold">⚡</span>
              <span>All-Bihar Live Rank &amp; Percentile</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="w-7 h-7 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center shrink-0 font-bold">📰</span>
              <span>Daily / Weekly Current Affairs &amp; Notes</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 space-y-5 mt-1">
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-base font-black text-slate-900">Offers for you</h2>
            <button
              type="button"
              onClick={() => setShowCouponInput(!showCouponInput)}
              className="text-xs font-extrabold text-[#13428A] hover:underline"
            >
              {showCouponInput ? "Close Coupon" : "Apply Coupon"}
            </button>
          </div>

          {showCouponInput && (
            <div className="mb-3 bg-white p-2.5 rounded-xl border border-blue-200 flex gap-2 shadow-sm">
              <input
                type="text"
                placeholder="कूपन कोड (जैसे BPSC10)"
                value={couponText}
                onChange={(e) => setCouponText(e.target.value.toUpperCase())}
                className="flex-1 px-3 py-1.5 text-xs font-bold uppercase border border-slate-300 rounded-lg"
              />
              <button
                type="button"
                onClick={() => p.onBuyNow(currentPlan)}
                className="px-3.5 py-1.5 rounded-lg bg-[#13428A] text-white text-xs font-bold"
              >
                Use at Checkout
              </button>
            </div>
          )}

          <div className="space-y-3">
            {plans.map((pl) => {
              const isSelected = pl.id === currentPlan?.id;
              return (
                <div
                  key={pl.id}
                  onClick={() => setSelectedId(pl.id)}
                  className={`relative cursor-pointer rounded-2xl bg-white p-4 transition overflow-hidden ${
                    isSelected
                      ? "border-2 border-[#13428A] shadow-md ring-2 ring-blue-500/15"
                      : "border border-slate-200 hover:border-blue-300"
                  }`}
                >
                  {pl.tag && (
                    <div className="absolute top-0 right-0 bg-emerald-600 text-white text-[10px] font-black px-3 py-0.5 rounded-bl-xl uppercase tracking-wide">
                      {pl.tag}
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center text-[10px] ${
                            isSelected ? "border-[#13428A] bg-[#13428A] text-white" : "border-slate-400"
                          }`}
                        >
                          {isSelected ? "✓" : ""}
                        </span>
                        <h3 className="text-sm sm:text-base font-black text-slate-900">{pl.label}</h3>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 pl-6">
                        Valid for {pl.days} days • {pl.examScope || "All Bihar Exams"}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      {pl.mrp && pl.mrp > pl.price && (
                        <div className="text-xs text-slate-400 line-through font-semibold">₹{pl.mrp}</div>
                      )}
                      <div className="text-2xl font-black text-slate-900">₹{pl.price}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-3.5 flex items-center justify-center gap-2 text-xs font-bold text-slate-700">
            <div className="flex -space-x-2">
              <span className="w-6 h-6 rounded-full bg-amber-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-white">R</span>
              <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white">P</span>
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white">A</span>
              <span className="w-6 h-6 rounded-full bg-purple-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white">S</span>
            </div>
            <span>Trusted by 10,000+ Bihar Aspirants</span>
          </div>
        </div>

    
        <div>
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-1 h-5 rounded-full bg-[#13428A]" />
              <h2 className="text-sm sm:text-base font-black text-slate-900">Our Top Achievers</h2>
            </div>
            <span className="text-[10px] text-slate-400 font-semibold">📷 टैप कर फोटो बदलें</span>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {toppers.map((t) => {
              const initials = t.name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase();
              return (
                <div key={t.id} className="bg-white rounded-2xl p-3 border border-slate-200 text-center shadow-sm relative">
                  <label className="cursor-pointer block relative w-14 h-14 mx-auto">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 p-0.5 overflow-hidden">
                      {t.photo_url ? (
                        <img src={t.photo_url} alt={t.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <div className="w-full h-full rounded-full bg-slate-800 text-white font-black text-sm flex items-center justify-center">
                          {initials}
                        </div>
                      )}
                    </div>
                    <span
                      title="Upload Photo"
                      className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#13428A] text-white text-[10px] flex items-center justify-center border border-white shadow"
                    >
                      📷
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleTopperPhotoUpload(t.id, e.target.files?.[0])}
                    />
                  </label>
                  <div className="text-[11px] sm:text-xs font-black text-slate-900 mt-2 leading-tight">{t.name}</div>
                  <div className="text-[10px] font-bold text-emerald-700 mt-0.5">{t.exam}</div>
                </div>
              );
            })}
          </div>
        </div>

        </div>
      </div>

      {currentPlan && (
        <div className="fixed bottom-14 left-0 right-0 z-30 bg-white border-t border-slate-200 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] px-4 py-2.5">
          <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-black text-slate-900">₹{currentPlan.price}</span>
                {currentPlan.mrp && currentPlan.mrp > currentPlan.price && (
                  <span className="text-xs text-slate-400 line-through font-semibold">₹{currentPlan.mrp}</span>
                )}
              </div>
              <div className="text-[10px] text-slate-500 font-semibold">
                Valid for {currentPlan.days} Days • All Bihar Exams
              </div>
            </div>

            <button
              type="button"
              onClick={() => p.onBuyNow(currentPlan)}
              className="px-5 py-3 rounded-xl bg-[#00B359] hover:bg-[#00994C] text-white font-black text-xs sm:text-sm shadow-md transition"
            >
              Buy {currentPlan.label.length > 18 ? "CrackBPSC Pass" : currentPlan.label}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

      
        
