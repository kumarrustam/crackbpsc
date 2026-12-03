
"use client";
import React, { useState, useEffect } from "react";

export interface PassPlanItem {
  id: string;
  label: string;
  days: number;
  price: number;
  mrp?: number;
  examScope?: string;
  tag?: string;
}

export const DEFAULT_PLANS: PassPlanItem[] = [
  { id: "w1", label: "Weekly Starter Pass", days: 7, price: 49, examScope: "All Bihar Exams" },
  { id: "m1", label: "Monthly Pro Pass", days: 30, price: 149, examScope: "All Bihar Exams", tag: "POPULAR" },
  { id: "y1", label: "Yearly All-Exam Pass", days: 365, price: 399, examScope: "All Bihar Exams", tag: "BEST VALUE" },
];

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function PassCheckoutModal(p: {
  plans?: PassPlanItem[];
  onActivate: (plan: PassPlanItem) => void;
  onClose: () => void;
  userId?: string;
  userEmail?: string;
  userName?: string;
  userState?: string;
  userDistrict?: string;
  targetExam?: string;
}) {
  const hasSavedProfile = Boolean(
    p.userState?.trim() && p.userDistrict?.trim() && p.targetExam?.trim()
  );

  const [livePlans, setLivePlans] = useState<PassPlanItem[]>(DEFAULT_PLANS);
  const [picked, setPicked] = useState<PassPlanItem>(DEFAULT_PLANS[0]);
  const [couponCode, setCouponCode] = useState("");
  const [discountAmt, setDiscountAmt] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  const [stateVal, setStateVal] = useState(p.userState || "Bihar");
  const [districtVal, setDistrictVal] = useState(p.userDistrict || "Patna");

  
  const [examVal, setExamVal] = useState(p.targetExam || "All Bihar Exams");
  const [livePlatformFee, setLivePlatformFee] = useState<number>(0);
  const [liveGstEnabled, setLiveGstEnabled] = useState<boolean>(false);
  const [liveGstPercent, setLiveGstPercent] = useState<number>(18);

  useEffect(() => {
    if (p.userState) setStateVal(p.userState);
    if (p.userDistrict) setDistrictVal(p.userDistrict);
    if (p.targetExam) setExamVal(p.targetExam);
  }, [p.userState, p.userDistrict, p.targetExam]);

  useEffect(() => {
    fetch("/api/pass-admin", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : {}))
      .then((json: { plans?: any[]; settings?: any }) => {
        const rows: any[] = Array.isArray(json.plans)
          ? json.plans.filter((x: any) => x.is_active !== false && x.active !== false)
          : [];
        if (rows.length > 0) {
          const mapped: PassPlanItem[] = rows.map((r: any) => ({
            id: String(r.id),
            label: r.label || r.name || r.code || "Super Pass",
            days: Number(r.days || r.duration_days || r.validity_days || (r.duration_hours ? Math.round(Number(r.duration_hours) / 24) : 365)),
            price: Number(r.price ?? r.price_inr ?? 149),
            mrp: Number(r.mrp ?? r.original_price ?? 0) || undefined,
            examScope: r.exam_scope || "All Bihar Exams",
            tag: r.badge || r.tag || undefined,
          }));
          setLivePlans(mapped);
          setPicked(mapped[0]);
        }
        if (json.settings) {
          const s = json.settings;
          if (s.platform_fee_enabled !== false && Number(s.platform_fee || 0) > 0) {
            setLivePlatformFee(Number(s.platform_fee));
          } else {
            setLivePlatformFee(0);
          }
          setLiveGstEnabled(Boolean(s.gst_enabled));
          setLiveGstPercent(Number(s.gst_percent || 18));
        }
      })
      .catch(() => {});
  }, []);

  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    setCouponMsg("");
    try {
      const res = await fetch("/api/pass-admin", { cache: "no-store" });
      const json = await res.json();
      const rows: any[] = Array.isArray(json.coupons) ? json.coupons : [];
      const c = rows.find((item) => String(item.code || "").toUpperCase() === code && item.is_active !== false && item.active !== false);
      if (!c) {
        setDiscountAmt(0);
        setCouponMsg("❌ अमान्य या एक्सपायर्ड कूपन कोड");
        return;
      }
      const disc =
        c.discount_type === "percent"
          ? Math.round((picked.price * Number(c.discount_value || 0)) / 100)
          : Number(c.discount_value || 0);
      setDiscountAmt(Math.min(picked.price - 1, Math.max(0, disc)));
      setCouponMsg(`✅ कूपन लागू! ₹${disc} की छूट मिली`);
    } catch {
      setCouponMsg("कूपन चेक नहीं हो पाया");
    }
  };

  const baseAfterDiscount = Math.max(1, picked.price - discountAmt);
  const platformFee = livePlatformFee || (typeof window !== "undefined" ? Number(localStorage.getItem("cb_platform_fee") || 0) : 0);
  const gstEnabled = liveGstEnabled || (typeof window !== "undefined" ? localStorage.getItem("cb_gst_enabled") === "true" : false);
  const gstPercent = liveGstEnabled ? liveGstPercent : (typeof window !== "undefined" ? Number(localStorage.getItem("cb_gst_percent") || 18) : 18);
  const gstAmount = gstEnabled ? Math.round((baseAfterDiscount + platformFee) * (gstPercent / 100)) : 0;  
  const finalPrice = baseAfterDiscount + platformFee + gstAmount;
  const handlePay = async () => {
    if (!stateVal.trim() || !districtVal.trim() || !examVal.trim()) {
      setErrMsg("कृपया राज्य, जिला और लक्ष्य परीक्षा भरें (Mandatory)");
      return;
    }
    try {
      setErrMsg("");
      setLoading(true);
      const orderRes = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: finalPrice,
          planName: picked.label,
          student: p.userName || "Student",
        }),
      });
      const orderData = await orderRes.json();
      const razorpayOrderId = orderData?.id || orderData?.orderId;
      if (!orderRes.ok || !razorpayOrderId) {
        throw new Error(orderData?.error || "Order creation failed");
      }

      if (!window.Razorpay) {
        throw new Error("Razorpay SDK लोड नहीं हुआ, कृपया दोबारा प्रयास करें");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount || Math.round(finalPrice * 100),
        currency: orderData.currency || "INR",
        name: "CrackBPSC",
        description: `${picked.label} (${districtVal})`,
        order_id: razorpayOrderId,
        prefill: { name: p.userName || "", email: p.userEmail || "" },
        theme: { color: "#F59E0B" },
        handler: async function (response: any) {
          try {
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
              setErrMsg(verifyData?.error || "Payment verification failed");
              return;
            }
            const validDays = Number(picked.days) || 365;
            const expiryDate = new Date(Date.now() + validDays * 24 * 60 * 60 * 1000).toISOString();
            await fetch("/api/pass-admin", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                table: "user_passes",
                payload: {
                  user_name: p.userName || "Student",
                  user_email: p.userEmail || response.razorpay_payment_id || "",
                  state: stateVal.trim(),
                  district: districtVal.trim(),
                  exam_name: examVal.trim(),
                  pass_name: picked.label,
                  amount_paid: finalPrice,
                  payment_id: response.razorpay_payment_id || "",
                  expires_at: expiryDate,
                  is_active: true,
                },
              }),
            });
            p.onActivate(picked);
          } catch (e: any) {
            setErrMsg(e?.message || "Verification error");
          } finally {
            setLoading(false);
          }
        },
        modal: { ondismiss: function () { setLoading(false); } },
      });
      rzp.open();
    } catch (e: any) {
      setErrMsg(e?.message || "Payment start nahi ho paya");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
      <div className="relative bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white w-full max-w-md rounded-3xl border border-amber-500/30 shadow-2xl p-4 my-auto">
        <div className="flex justify-between items-center border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <span className="inline-block animate-bounce text-base">👑</span>
            <div>
              <div className="text-xs font-black tracking-wider text-amber-400 uppercase">CRACKBPSC SUPER PASS</div>
              <div className="text-[10px] text-slate-400">Bihar&apos;s #1 All-Exam Test Series Pass</div>
            </div>
          </div>
          <button type="button" onClick={p.onClose} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-sm font-bold">✕</button>
        </div>

        <div className="mt-3 mb-2 flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-300">अपना पसंदीदा पास चुनें ({livePlans.length} उपलब्ध):</span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">⚡ Instant Unlock</span>
        </div>

        <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
          {livePlans.map((pl) => {
            const isSelected = picked.id === pl.id;
            return (
              <button
                key={pl.id}
                type="button"
                onClick={() => { setPicked(pl); setDiscountAmt(0); setCouponMsg(""); }}
                className={`w-full p-3 rounded-2xl border-2 flex justify-between items-center transition ${
                  isSelected ? "border-amber-400 bg-gradient-to-r from-amber-500/20 via-amber-500/10 to-transparent" : "border-white/10 bg-white/5 hover:border-white/20"
                }`}
              >
                <div className="text-left">
                  <div className="font-black text-sm text-white flex items-center gap-1.5 flex-wrap">
                    <span>{isSelected ? "✅" : "⭕"} {pl.label}</span>
                    {pl.tag && <span className="text-[9px] px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black uppercase">{pl.tag}</span>}
                  </div>
                  <div className="text-[11px] text-slate-300 mt-0.5">🎯 {pl.examScope || "All Bihar Exams"} • ⏳ {pl.days} Days Validity</div>
                </div>
                <div className="text-right">
                  {pl.mrp && pl.mrp > pl.price && (
                    <div className="text-[10px] text-slate-400 line-through">₹{pl.mrp}</div>
                  )}
                  <div className="text-lg font-black text-amber-400">₹{pl.price}</div>
                  <div className="text-[9px] text-slate-400">Inclusive of GST</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-3 p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
          <div className="text-[10px] font-black text-amber-300 uppercase tracking-wide">✨ इस पास में क्या-क्या मिलेगा (ALL INCLUDED):</div>
          <div className="grid grid-cols-2 gap-1.5 text-[10px] text-slate-200 font-semibold">
            <div>✓ 72वीं BPSC CCE Tests</div>
            <div>✓ BPSC TRE 4.0 Series</div>
            <div>✓ Bihar SI (दरोगा) Mocks</div>
            <div>✓ BSSC CGL-4 &amp; Inter</div>
            <div>✓ Unlimited Re-Attempts</div>
            <div>✓ All-Bihar Live Rank</div>
          </div>
        </div>

        {!hasSavedProfile && (
          <div className="mt-3 space-y-2 bg-white/5 p-2.5 rounded-2xl border border-white/10">
            <div className="text-[10px] font-bold text-amber-300">📍 अपनी लोकेशन और परीक्षा चुनें (अनिवार्य):</div>
            <div className="grid grid-cols-2 gap-2">
              <input type="text" required placeholder="राज्य (State)*" value={stateVal} onChange={(e) => setStateVal(e.target.value)} className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white" />
              <input type="text" required placeholder="जिला (District)*" value={districtVal} onChange={(e) => setDistrictVal(e.target.value)} className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white" />
            </div>
            <input type="text" required placeholder="लक्ष्य परीक्षा (जैसे 72nd BPSC / TRE 4.0)*" value={examVal} onChange={(e) => setExamVal(e.target.value)} className="w-full px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white" />
          </div>
        )}

        <div className="mt-3 flex gap-2">
          <input type="text" placeholder="COUPON CODE (E.G. BPSC10)" value={couponCode} onChange={(e) => setCouponCode(e.target.value)} className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-bold uppercase text-white" />
          <button type="button" onClick={applyCoupon} className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs">Apply</button>
        </div>

        {couponMsg && <div className="mt-2 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-1.5">{couponMsg}</div>}
        {errMsg && <div className="mt-2 text-xs text-red-300 bg-red-500/15 border border-red-500/30 rounded-xl px-3 py-2">{errMsg}</div>}

        <div className="mt-3 p-3 rounded-2xl bg-slate-900/90 border border-amber-400/30 space-y-1 text-xs">
          <div className="flex justify-between text-slate-300">
            <span>Pass Price ({picked.label})</span>
            <span>₹{picked.price}</span>
          </div>
          {discountAmt > 0 && (
            <div className="flex justify-between text-emerald-400 font-semibold">
              <span>Coupon Discount ({couponCode})</span>
              <span>- ₹{discountAmt}</span>
            </div>
          )}
          {platformFee > 0 && (
            <div className="flex justify-between text-slate-300">
              <span>Platform Fee</span>
              <span>+ ₹{platformFee}</span>
            </div>
          )}
          {gstEnabled && gstAmount > 0 && (
            <div className="flex justify-between text-slate-300">
              <span>GST ({gstPercent}%)</span>
              <span>+ ₹{gstAmount}</span>
            </div>
          )}
          <div className="border-t border-white/10 pt-1.5 mt-1 flex justify-between font-black text-sm text-white">
            <span>Total Payable</span>
            <span className="text-amber-400">₹{finalPrice}</span>
          </div>
        </div>

        <button type="button" disabled={loading} onClick={handlePay} className="mt-4 w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-sm shadow-lg transition">
          {loading ? "Processing Payment..." : `🚀 Pay ₹${finalPrice} & Unlock Pass Now →`}
        </button>

        <div className="mt-2 text-center text-[10px] text-slate-400">🔒 100% Secure Payment via UPI, Cards &amp; NetBanking (Razorpay)</div>
      </div>
    </div>
  );
}
