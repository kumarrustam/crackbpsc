
"use client";

import React, { useEffect, useState } from "react";  
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
export interface PassPlanItem {
  id: string;
  label: string;
  days: number;
  price: number;
  mrp?: number;
  badge?: string;
}

interface TopperItem {
  id: number;
  name: string;
  exam: string;
  rank_label: string;
  photo_url: string;
}

interface PassStoreViewProps {
  onBack: () => void;
  onBuyNow: (plan: PassPlanItem) => void;
  selCat?: string;
  selSubExam?: string;
  examTree?: Record<string, string[]>;
  questions?: any[];
}

const DEFAULT_PLANS: PassPlanItem[] = [
  {
    id: "yearly_pass",
    label: "Yearly CRACK BPSC Pass",
    days: 365,
    price: 299,
    mrp: 999,
    badge: "Recommended",
  },
  {
    id: "half_yearly_pass",
    label: "6 Months CRACK BPSC Pass",
    days: 180,
    price: 199,
    mrp: 599,
  },
];

const DEFAULT_TOPPERS: TopperItem[] = [
  {
    id: 1,
    name: "Jayant Kumar",
    exam: "Selected • 70th BPSC, 2025",
    rank_label: "TOPPER 1",
    photo_url: "",
  },
  {
    id: 2,
    name: "Kamlesh Kumar",
    exam: "Selected • BPSC TRE 3.0",
    rank_label: "TOPPER 2",
    photo_url: "",
  },
  {
    id: 3,
    name: "Triloki Kumar",
    exam: "Selected • Bihar SI (Daroga)",
    rank_label: "TOPPER 3",
    photo_url: "",
  },
];

const PAYMENT_METHODS = [
  { id: "phonepe", label: "PhonePe", badge: "पे", color: "bg-purple-700" },
  { id: "gpay", label: "Google Pay", badge: "G", color: "bg-blue-600" },
  { id: "paytm", label: "Paytm", badge: "P", color: "bg-sky-500" },
  { id: "bhim", label: "BHIM UPI", badge: "B", color: "bg-orange-600" },
  { id: "bharatpe", label: "BharatPe", badge: "BP", color: "bg-teal-600" },
  { id: "cred", label: "CRED UPI", badge: "C", color: "bg-neutral-900" },
  { id: "amazonpay", label: "Amazon Pay", badge: "A", color: "bg-amber-600" },
  { id: "other_upi", label: "Other UPI / QR", badge: "UPI", color: "bg-emerald-700" },
];
export function PassStoreView(p: PassStoreViewProps) {  
  const [plans, setPlans] = useState<PassPlanItem[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("crackbpsc_live_plans_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
      } catch {}
    }
    return [];
  });
  const [selectedPlanId, setSelectedPlanId] = useState<string>(() => {
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem("crackbpsc_live_plans_cache");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length > 0) return parsed[0].id;
        }
      } catch {}
    }
    return "";
  });
  const [showCouponBox, setShowCouponBox] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState("");
  const [activeContentTab, setActiveContentTab] = useState<"TEST" | "PYP" | "NOTES">("TEST");
  const [toppers, setToppers] = useState<TopperItem[]>(DEFAULT_TOPPERS);
  const [selectedPaymentId, setSelectedPaymentId] = useState<string>("phonepe");
  const [showPaymentPicker, setShowPaymentPicker] = useState(false);
  const [buyClicked, setBuyClicked] = useState(false);
  const [adminEditOpen, setAdminEditOpen] = useState(false);
  const [socialCfg, setSocialCfg] = useState({
    showStatsBanner: false,
    statsCount: "12,500+",
    statsTitle: "Students Selected",
    statsSubtitle: "We are proud to help thousands of Bihar students in securing their dream job",
    showToppers: true,
    toppersHeading: "Our Top Achievers",
  });
 
  useEffect(() => {
     
    async function loadPlans() {
      if (!SUPABASE_URL || !SUPABASE_KEY) return;
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/pass_plans?select=*&order=id.asc`, {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
        });
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map((row: any, idx: number) => ({
            id: String(row.id || `plan_${idx}`),
            label: row.name || row.label || "CRACK BPSC Pass",
            days: Number(row.days || 365),
            price: Number(row.price || 199),
            mrp: Number(row.mrp || Math.round(Number(row.price || 199) * 3)),
            badge: row.badge || (idx === 0 ? "Recommended" : ""),
            subtitle: row.subtitle || `Valid for ${row.days || 365} days • All Bihar Exams`,
          }));
          setPlans(mapped);
          setSelectedPlanId(mapped[0].id);         
          try { localStorage.setItem("crackbpsc_live_plans_cache", JSON.stringify(mapped)); } catch {}

        }
      } catch {}
    }
    loadPlans();
  
    async function loadToppers() {
      if (!SUPABASE_URL || !SUPABASE_KEY) return;
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/pass_toppers?select=*&order=id.asc`, {
          headers: {
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
        });
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setToppers(
            data.map((row: any, idx: number) => ({
              id: row.id,
              name: row.name,
              exam: row.exam,
              rank_label: `TOPPER ${idx + 1}`,
              photo_url: row.photo_url || "",
            }))
          );
        }
      } catch {}
    }
    loadToppers();
  }, []);

  const currentPlan = plans.find((pl) => pl.id === selectedPlanId) || plans[0];
  const currentPayment =
    PAYMENT_METHODS.find((m) => m.id === selectedPaymentId) || PAYMENT_METHODS[0];

  const handleTopperPhotoUpload = async (id: number, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = String(reader.result || "");
      setToppers((prev) =>
        prev.map((item) => (item.id === id ? { ...item, photo_url: base64 } : item))
      );
      if (!SUPABASE_URL || !SUPABASE_KEY) return;
      try {
        await fetch(`${SUPABASE_URL}/rest/v1/pass_toppers?id=eq.${id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
          body: JSON.stringify({ photo_url: base64, updated_at: new Date().toISOString() }),
        });
      } catch {}
    };
    reader.readAsDataURL(file);
  };



  const tabContentMap = {
    TEST: [
      {
        badge: "BPSC",
        title: "71st & 72nd BPSC Prelims Mock Test Series",
        subtitle: "250+ Full & Sectional Tests",
      },
      {
        badge: "TRE",
        title: "BPSC TRE 4.0 Teacher Mega Mock Pack",
        subtitle: "PRT, TGT & PGT Complete Series",
      },
      {
        badge: "BIHAR",
        title: "Bihar SI (Daroga) & BSSC Inter Level Pack",
        subtitle: "320+ Latest Pattern Tests",
      },
    ],
    PYP: [
      {
        badge: "PYQ",
        title: "BPSC CCE Previous Year Subject Tests",
        subtitle: "38th to 70th BPSC Solved Papers",
      },
      {
        badge: "PYQ",
        title: "BPSC TRE 1.0, 2.0 & 3.0 Official Papers",
        subtitle: "All Shifts Shift-wise Mock Format",
      },
      {
        badge: "PYQ",
        title: "Bihar Police, SI & BSSC Previous Papers",
        subtitle: "150+ Authentic PYQ Sets",
      },
    ],
    NOTES: [
      {
        badge: "CA",
        title: "Bihar Special & National Current Affairs 2026",
        subtitle: "Monthly & Weekly One-Liner PDFs",
      },
      {
        badge: "GS",
        title: "BPSC NCERT & Bihar GK Quick Revision Notes",
        subtitle: "History, Geography, Polity & Economy",
      },
      {
        badge: "PYQ",
        title: "Topper Handwritten Formula & Fact Sheets",
        subtitle: "Last-Minute Exam Revision Capsules",
      },
    ],
  };

  const totalQuestionsLabel =
    p.questions && p.questions.length > 500
      ? `${p.questions.length.toLocaleString()}+`
      : "50,000+";

  useEffect(() => {
    try {
      const saved = localStorage.getItem("crackbpsc_pass_social_cfg_v1");
      if (saved) setSocialCfg((prev) => ({ ...prev, ...JSON.parse(saved) }));
    } catch {}
  }, []);

  const updateSocialCfg = (patch: Partial<typeof socialCfg>) => {
    setSocialCfg((prev) => {
      const next = { ...prev, ...patch };
      try { localStorage.setItem("crackbpsc_pass_social_cfg_v1", JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const handleAddTopper = async () => {
    const newItem = { name: "New Student", exam: "71st BPSC", rank_label: "SELECTED", photo_url: "" };
    if (SUPABASE_URL && SUPABASE_KEY) {
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/pass_toppers`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Prefer: "return=representation",
            apikey: SUPABASE_KEY,
            Authorization: `Bearer ${SUPABASE_KEY}`,
          },
          body: JSON.stringify(newItem),
        });
        const data = await res.json();
        if (Array.isArray(data) && data[0]) {
          setToppers((prev) => [...prev, data[0]]);
          return;
        }
      } catch {}
    }
    setToppers((prev) => [...prev, { id: Date.now(), ...newItem }]);
  };

  const handleUpdateTopperField = async (id: number, field: "name" | "exam" | "rank_label", value: string) => {
    setToppers((prev) => prev.map((t) => (t.id === id ? { ...t, [field]: value } : t)));
    if (!SUPABASE_URL || !SUPABASE_KEY) return;
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/pass_toppers?id=eq.${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
        body: JSON.stringify({ [field]: value }),
      });
    } catch {}
  };

  const handleDeleteTopper = async (id: number) => {
    setToppers((prev) => prev.filter((t) => t.id !== id));
    if (!SUPABASE_URL || !SUPABASE_KEY) return;
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/pass_toppers?id=eq.${id}`, {
        method: "DELETE",
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
        },
      });
    } catch {}
  };

  
  return (
    <div className="min-h-screen bg-[#F3F6FB] text-slate-900 pb-48">
      <div className="bg-gradient-to-b from-[#0A2558] via-[#13479E] to-[#E6EFFC] pt-4 pb-6 px-4">
        <div className="max-w-xl mx-auto">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={p.onBack}
              className="w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center font-bold text-base hover:bg-white/25"
              aria-label="Back"
            >
              ←
            </button>
            <span className="text-[11px] font-bold text-blue-100 tracking-wider uppercase">
              CRACK BPSC OFFICIAL PASS
            </span>
            <span className="w-8" />
          </div>

          <div className="text-center text-white mb-5">
            <div className="inline-flex items-center gap-1.5 justify-center">
              <span className="text-2xl sm:text-3xl font-black tracking-tight uppercase">
                CRACK BPSC
              </span>
              <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 font-black text-xs tracking-wider shadow-sm">
                PASS
              </span>
            </div>
            <h1 className="text-lg font-extrabold mt-1.5 text-white">
              One Pass Unlocked ALL Exams
            </h1>
          </div>

        
          <div className="bg-white rounded-2xl p-4 shadow-md border border-blue-100">
            <h2 className="text-center text-sm font-extrabold text-[#13479E] mb-4">
              Get Unlimited Access to
            </h2>
            <div className="grid grid-cols-2 gap-x-3 gap-y-4">
              <div className="flex items-start gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#13479E] flex items-center justify-center text-base shrink-0">
                  📝
                </span>
                <div className="text-xs font-bold text-slate-700 leading-snug">
                  {totalQuestionsLabel} Mock Tests with Re-attempt mode
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center text-base shrink-0">
                  💡
                </span>
                <div className="text-xs font-bold text-slate-700 leading-snug">
                  Realtime Doubt &amp; Solution Support
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center text-base shrink-0">
                  📄
                </span>
                <div className="text-xs font-bold text-slate-700 leading-snug">
                  All Bihar Previous Year Papers
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center text-base shrink-0">
                  🔄
                </span>
                <div className="text-xs font-bold text-slate-700 leading-snug">
                  Unlimited Re-Attempt mode for All Tests
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center text-base shrink-0">
                  🏆
                </span>
                <div className="text-xs font-bold text-slate-700 leading-snug">
                  All-Bihar Live Rank &amp; Percentile
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center text-base shrink-0">
                  📚
                </span>
                <div className="text-xs font-bold text-slate-700 leading-snug">
                  Daily / Weekly Current Affairs &amp; Notes
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

    
      <div className="max-w-xl mx-auto px-4 space-y-5 mt-2">
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-black text-slate-900">Offers for you</h2>
            <button
              type="button"
              onClick={() => setShowCouponBox((v) => !v)}
              className="text-sm font-extrabold text-[#1E63D5] hover:underline"
            >
              {appliedCoupon ? `Applied: ${appliedCoupon}` : "Apply Coupon"}
            </button>
          </div>

          {showCouponBox && (
            <div className="mb-3 bg-white rounded-xl p-3 border border-blue-200 flex gap-2 shadow-sm">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Enter coupon code (e.g. BPSC10)"
                className="flex-1 text-xs font-bold px-3 py-2 rounded-lg border border-slate-200 outline-none focus:border-[#1E63D5]"
              />
              <button
                type="button"
                onClick={() => {
                  if (couponInput.trim()) {
                    setAppliedCoupon(couponInput.trim());
                    setShowCouponBox(false);
                  }
                }}
                className="px-4 py-2 rounded-lg bg-[#1E63D5] text-white text-xs font-extrabold"
              >
                Apply
              </button>
            </div>
          )}

          <div className="space-y-3">
            {plans.map((plan, index) => {
              const isSelected = plan.id === currentPlan?.id;
              const isRecommended = plan.badge || index === 0;
              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`relative rounded-2xl p-4 bg-white cursor-pointer transition shadow-sm ${
                    isSelected
                      ? "border-2 border-[#1E63D5]"
                      : "border border-slate-200 hover:border-blue-300"
                  }`}
                >
                  {isRecommended && (
                    <span className="absolute -top-3 right-3 px-3 py-0.5 rounded-md bg-[#00A859] text-white text-[11px] font-extrabold shadow-sm">
                      {plan.badge || "Recommended"}
                    </span>
                  )}

                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-base font-black text-slate-900">{plan.label}</div>
                      <div className="text-xs text-slate-500 font-semibold mt-1">
                        Valid for {plan.days} days • {p.selSubExam || p.selCat || "All Bihar Exams"}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        *includes unlimited test re-attempts
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      {plan.mrp && plan.mrp > plan.price && (
                        <div className="text-xs text-slate-400 line-through font-bold">
                          ₹{plan.mrp}
                        </div>
                      )}
                      <div className="text-2xl font-black text-slate-900 leading-tight">
                        ₹{plan.price}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-2.5 mt-4">
            <div className="flex -space-x-2">
              <span className="w-7 h-7 rounded-full bg-amber-600 text-white text-[10px] font-black flex items-center justify-center border-2 border-white">
                AK
              </span>
              <span className="w-7 h-7 rounded-full bg-blue-700 text-white text-[10px] font-black flex items-center justify-center border-2 border-white">
                PS
              </span>
              <span className="w-7 h-7 rounded-full bg-emerald-700 text-white text-[10px] font-black flex items-center justify-center border-2 border-white">
                RK
              </span>
            </div>
            <span className="text-sm font-extrabold text-slate-800">
              Trusted by 10,000+ Bihar Aspirants
            </span>
          </div>
        </div>

        
        <div className="pt-2">
          <div className="flex items-start gap-2.5 mb-3">
            <span className="w-1 h-6 rounded-full bg-[#1E63D5] mt-0.5 shrink-0" />
            <div>
              <h2 className="text-base font-black text-slate-900 leading-snug">
                Includes all the Test Series, PYPs &amp; Study Notes
              </h2>
              {(p.selSubExam || p.selCat) && (
                <span className="inline-block mt-1 px-2 py-0.5 rounded bg-blue-50 text-[#1E63D5] text-[11px] font-extrabold">
                  My Exam: {p.selSubExam || p.selCat}
                </span>
              )}
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            <button
              type="button"
              onClick={() => setActiveContentTab("TEST")}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                activeContentTab === "TEST"
                  ? "bg-[#1E63D5] text-white shadow-sm"
                  : "bg-white text-slate-700 border border-slate-200"
              }`}
            >
              Test Series
            </button>
            <button
              type="button"
              onClick={() => setActiveContentTab("PYP")}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                activeContentTab === "PYP"
                  ? "bg-[#1E63D5] text-white shadow-sm"
                  : "bg-white text-slate-700 border border-slate-200"
              }`}
            >
              PYP Test
            </button>
            <button
              type="button"
              onClick={() => setActiveContentTab("NOTES")}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                activeContentTab === "NOTES"
                  ? "bg-[#1E63D5] text-white shadow-sm"
                  : "bg-white text-slate-700 border border-slate-200"
              }`}
            >
              Study Notes
            </button>
          </div>

          <div className="space-y-2.5 mt-2">
            {(p.selSubExam || p.selCat) && (
              <div
                onClick={() => p.onBuyNow(currentPlan)}
                className="bg-white rounded-2xl p-3.5 border-2 border-blue-200 shadow-sm flex items-center justify-between gap-3 cursor-pointer hover:border-[#1E63D5]"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#0A2558] to-[#1E63D5] text-amber-300 font-black text-[10px] flex items-center justify-center shrink-0 border-2 border-amber-300/60">
                    MY EXAM
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 leading-snug">
                      {p.selSubExam || p.selCat}{" "}
                      {activeContentTab === "TEST"
                        ? "Complete Mock Test Series 2026"
                        : activeContentTab === "PYP"
                        ? "Previous Year Official Papers"
                        : "Quick Revision & Study Notes"}
                    </div>
                    <div className="text-xs text-[#1E63D5] font-bold mt-0.5">
                      Connected with your My Exams • Unlimited Access
                    </div>
                  </div>
                </div>
                <span className="text-slate-400 font-bold text-lg">›</span>
              </div>
            )}

            {tabContentMap[activeContentTab].map((item, idx) => (
              <div
                key={idx}
                onClick={() => p.onBuyNow(currentPlan)}
                className="bg-white rounded-2xl p-3.5 border border-slate-200 shadow-sm flex items-center justify-between gap-3 cursor-pointer hover:border-blue-300"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-[#0A2558] to-[#1E63D5] text-amber-300 font-black text-xs flex items-center justify-center shrink-0 border-2 border-amber-300/60">
                    {item.badge}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 leading-snug">
                      {item.title}
                    </div>
                    <div className="text-xs text-slate-500 font-semibold mt-0.5">
                      {item.subtitle}
                    </div>
                  </div>
                </div>
                <span className="text-slate-400 font-bold text-lg">›</span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => p.onBuyNow(currentPlan)}
            className="mt-4 w-full py-3 rounded-full bg-white border-2 border-[#1E63D5] text-[#1E63D5] font-extrabold text-sm flex items-center justify-center gap-2 hover:bg-blue-50 transition shadow-sm"
          >
            <span>🔒 Subscribe to Pass to unlock all</span>
          </button>
        </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setAdminEditOpen((v) => !v)}
          className="text-[11px] font-bold px-3 py-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200"
        >
          {adminEditOpen ? "✕ Close Customize" : "⚙️ Admin Customize"}
        </button>
      </div>

      {adminEditOpen && (
        <div className="bg-slate-900 text-white rounded-2xl p-4 space-y-3 border border-slate-700 shadow-lg">
          <div className="flex items-center justify-between border-b border-slate-700 pb-2">
            <span className="text-xs font-black tracking-wide text-amber-400">ADMIN: STATS & UNLIMITED TOPPERS</span>
            <span className="text-[11px] text-slate-400">Total Toppers: {toppers.length}</span>
          </div>

          <div className="bg-slate-800/80 p-3 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">12,500+ Stats Banner</span>
              <button
                type="button"
                onClick={() => updateSocialCfg({ showStatsBanner: !socialCfg.showStatsBanner })}
                className={`px-3 py-1 rounded-full text-xs font-black ${socialCfg.showStatsBanner ? "bg-emerald-500 text-white" : "bg-rose-500/80 text-white"}`}
              >
                {socialCfg.showStatsBanner ? "ENABLED (Show)" : "DISABLED (Hidden)"}
              </button>
            </div>
            {socialCfg.showStatsBanner && (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <input
                  value={socialCfg.statsCount}
                  onChange={(e) => updateSocialCfg({ statsCount: e.target.value })}
                  placeholder="Count (e.g. 12,500+)"
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  value={socialCfg.statsTitle}
                  onChange={(e) => updateSocialCfg({ statsTitle: e.target.value })}
                  placeholder="Title"
                  className="bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
                <input
                  value={socialCfg.statsSubtitle}
                  onChange={(e) => updateSocialCfg({ statsSubtitle: e.target.value })}
                  placeholder="Subtitle"
                  className="col-span-2 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            )}
          </div>

          <div className="bg-slate-800/80 p-3 rounded-xl space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold">Top Achievers Section</span>
              <button
                type="button"
                onClick={() => updateSocialCfg({ showToppers: !socialCfg.showToppers })}
                className={`px-3 py-1 rounded-full text-xs font-black ${socialCfg.showToppers ? "bg-emerald-500 text-white" : "bg-rose-500/80 text-white"}`}
              >
                {socialCfg.showToppers ? "ENABLED (Show)" : "DISABLED (Hidden)"}
              </button>
            </div>
            <div className="flex gap-2">
              <input
                value={socialCfg.toppersHeading}
                onChange={(e) => updateSocialCfg({ toppersHeading: e.target.value })}
                placeholder="Section Heading"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
              <button
                type="button"
                onClick={handleAddTopper}
                className="bg-[#00A859] hover:bg-[#008f4c] text-white text-xs font-black px-3 py-1.5 rounded-lg whitespace-nowrap"
              >
                + Add Topper
              </button>
            </div>

           
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {toppers.map((t, idx) => (
                <div key={t.id} className="bg-slate-900 p-2 rounded-lg border border-slate-700 grid grid-cols-12 gap-1.5 items-center">
                  <span className="col-span-1 text-[10px] text-slate-400 font-bold">#{idx + 1}</span>
                  <input
                    value={t.name}
                    onChange={(e) => handleUpdateTopperField(t.id, "name", e.target.value)}
                    placeholder="Name"
                    className="col-span-4 bg-slate-800 rounded px-2 py-1 text-xs text-white"
                  />
                  <input
                    value={t.exam}
                    onChange={(e) => handleUpdateTopperField(t.id, "exam", e.target.value)}
                    placeholder="Exam"
                    className="col-span-3 bg-slate-800 rounded px-2 py-1 text-xs text-white"
                  />
                  <input
                    value={t.rank_label}
                    onChange={(e) => handleUpdateTopperField(t.id, "rank_label", e.target.value)}
                    placeholder="Rank"
                    className="col-span-3 bg-slate-800 rounded px-2 py-1 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeleteTopper(t.id)}
                    className="col-span-1 text-rose-400 hover:text-rose-300 font-black text-xs text-center"
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {socialCfg.showStatsBanner && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 text-center shadow-sm">
          <div className="flex items-center justify-center gap-3">
            <span className="text-3xl">🌾</span>
            <div>
              <div className="text-3xl font-black text-amber-500 tracking-tight">{socialCfg.statsCount}</div>
              <div className="text-sm font-extrabold text-slate-800 mt-0.5">{socialCfg.statsTitle}</div>
            </div>
            <span className="text-3xl">🌾</span>
          </div>
          <p className="text-xs text-slate-500 font-medium mt-2.5 max-w-xs mx-auto leading-relaxed">
            {socialCfg.statsSubtitle}
          </p>
          <div className="flex items-center justify-center -space-x-2 mt-3.5">
            {toppers.slice(0, 6).map((t, i) => {
              const init = t.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
              return (
                <span key={i} className="w-8 h-8 rounded-full bg-slate-800 text-white text-[10px] font-black flex items-center justify-center border-2 border-white">
                  {init}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {socialCfg.showToppers && (
        <div className="pb-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="w-1 h-5 rounded-full bg-[#1E63D5]" />
              <h2 className="text-base font-black text-slate-900">{socialCfg.toppersHeading}</h2>
            </div>
            <span className="text-[11px] text-slate-400 font-semibold">📷 फोटो बदलने के लिए टैप करें</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {toppers.map((t) => {
              const initials = t.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
              return (
                <div key={t.id} className="bg-white rounded-2xl p-4 border border-slate-200 text-center shadow-sm">
                  <label className="cursor-pointer block relative w-20 h-20 mx-auto">
                    <div className="w-20 h-20 rounded-full border-[3px] border-amber-400 p-0.5 overflow-hidden">
                      {t.photo_url ? (
                        <img src={t.photo_url} alt={t.name} className="w-full h-full rounded-full object-cover" />
                      ) : (
                        <div className="w-full h-full rounded-full bg-slate-800 text-white font-black flex items-center justify-center">{initials}</div>
                      )}
                    </div>
                    <span title="Upload Photo" className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#1E63D5] text-white text-[11px] flex items-center justify-center shadow">📷</span>
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleTopperPhotoUpload(t.id, e.target.files?.[0])} />
                  </label>
                  <div className="text-sm font-black text-slate-900 mt-3 leading-tight">{t.name}</div>
                  <div className="text-xs font-bold text-[#00A859] mt-1 leading-snug">{t.exam}</div>
                  <div className="text-xs font-extrabold text-[#00A859] mt-0.5">{t.rank_label}</div>
                </div>
              );
            })}
          </div>
        </div>
      )}  
        
      </div>
      {currentPlan && (
        <div className="fixed bottom-14 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow-[0_-6px_20px_rgba(0,0,0,0.10)] select-none">
          <div className="max-w-xl mx-auto">
            {showPaymentPicker && (
              <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-black text-slate-700">
                    Choose UPI App (Tap to Pay):
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPaymentPicker(false)}
                    className="text-[11px] font-extrabold text-slate-500 px-1.5"
                  >
                    ✕ Close
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {PAYMENT_METHODS.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setSelectedPaymentId(m.id);
                        setShowPaymentPicker(false);
                        p.onBuyNow(currentPlan);
                      }}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-extrabold transition active:scale-95 ${
                        selectedPaymentId === m.id
                          ? "border-[#1E63D5] bg-blue-50 text-[#1E63D5]"
                          : "border-slate-200 bg-white text-slate-800 hover:border-blue-300"
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full ${m.color} text-white text-[9px] font-black flex items-center justify-center shrink-0`}
                      >
                        {m.badge}
                      </span>
                      <span>{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            
            <div className="flex items-center justify-between px-4 py-1.5 border-b border-slate-100 bg-slate-50/80">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <span
                  className={`w-5 h-5 rounded-full ${currentPayment.color} text-white text-[10px] font-black flex items-center justify-center`}
                >
                  {currentPayment.badge}
                </span>
                <span>Pay using {currentPayment.label}</span>
              </div>
              <button
                type="button"
                onClick={() => setShowPaymentPicker((v) => !v)}
                className="text-xs font-extrabold text-[#1E63D5] hover:underline"
              >
                {showPaymentPicker ? "Hide ▲" : "Change ›"}
              </button>
            </div>

            <div
              onClick={() => p.onBuyNow(currentPlan)}
              className="flex items-center justify-between gap-3 px-4 py-2.5 cursor-pointer"
            >
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">₹{currentPlan.price}</span>
                {currentPlan.mrp && currentPlan.mrp > currentPlan.price && (
                  <span className="text-xs text-slate-400 line-through font-bold">
                    ₹{currentPlan.mrp}
                  </span>
                )}
              </div>
              
              <style>{`
                @keyframes gentleWiggle {
                  0%, 100% { transform: rotate(0deg) scale(1); }
                  25% { transform: rotate(-3deg) scale(1.03); }
                  75% { transform: rotate(3deg) scale(1.03); }
                }
                .btn-wiggle { animation: gentleWiggle 1.4s ease-in-out infinite; }
              `}</style>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setBuyClicked(true);
                  p.onBuyNow(currentPlan);
                }}
                className={`${buyClicked ? "" : "btn-wiggle"} px-5 py-1.5 rounded-lg bg-[#00A859] hover:bg-[#008f4c] active:scale-95 text-white font-extrabold text-sm shadow-md shadow-emerald-600/30 transition-all`}
              >
                Buy
              </button>

            </div>

            <div className="px-4 pb-2 text-[11px] text-slate-500 font-semibold flex items-center gap-1.5">
              <span>🔄</span>
              <span>Valid for {currentPlan.days} Days • Instant Activation</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

