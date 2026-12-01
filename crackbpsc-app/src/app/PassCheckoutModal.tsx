
"use client";
import React, { useState, useEffect } from "react";

export interface PassPlanItem {
  id: string;
  label: string;
  days: number;
  price: number;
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
  const [livePlans, setLivePlans] = useState<PassPlanItem[]>(
    p.plans && p.plans.length ? p.plans : DEFAULT_PLANS
  );  
const [picked, setPicked] = useState<PassPlanItem>(livePlans.at(1) || livePlans.at(0)!);
  const [stateVal, setStateVal] = useState(p.userState || "Bihar");
  const [districtVal, setDistrictVal] = useState(p.userDistrict || "");
  const [examVal, setExamVal] = useState(p.targetExam || "");
  const [couponCode, setCouponCode] = useState("");
  const [discountAmt, setDiscountAmt] = useState(0);
  const [couponMsg, setCouponMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");
  useEffect(() => {
    if (p.userState) setStateVal(p.userState);
    if (p.userDistrict) setDistrictVal(p.userDistrict);
    if (p.targetExam) setExamVal(p.targetExam);
  }, [p.userState, p.userDistrict, p.targetExam]);
  useEffect(() => {
    if (typeof window !== "undefined" && !window.Razorpay) {
      const s = document.createElement("script");
      s.src = "https://razorpay.com";
      s.async = true;
      document.body.appendChild(s);
    }
    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (sbUrl && sbKey && (!p.plans || !p.plans.length)) {
      fetch(`${sbUrl}/rest/v1/pass_plans?is_active=eq.true&order=price_inr.asc`, {
        headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      })
        .then((r) => (r.ok ? r.json() : []))
        .then((rows: any[]) => {
          if (Array.isArray(rows) && rows.length > 0) {
            const mapped: PassPlanItem[] = rows.map((r) => ({
              id: r.id,
              label: r.name,
              days: Math.max(1, Math.round(Number(r.duration_hours || 720) / 24)),
              price: Number(r.price_inr || 149),
              examScope: r.exam_scope || "All Bihar Exams",
              tag: r.tag || undefined,
            }));
            setLivePlans(mapped);
            setPicked(mapped[0]);
          }
        })
        .catch(() => {});
    }
  }, []);
  const applyCoupon = async () => {
    const code = couponCode.trim().toUpperCase();
    if (!code) return;
    setCouponMsg("");
    const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!sbUrl || !sbKey) return;
    try {
      const res = await fetch(
        `${sbUrl}/rest/v1/coupons?code=eq.${encodeURIComponent(code)}&is_active=eq.true&select=*`,
        { headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` } }
      );      
    const rows: any[] = await res.json();
    const c: any = Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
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
  const finalPrice = Math.max(1, picked.price - discountAmt);
  const handlePay = async () => {
    if (!stateVal.trim() || !districtVal.trim() || !examVal.trim()) {
      setErrMsg("कृपया राज्य, जिला और लक्ष्य परीक्षा भरें (Mandatory)");
      return;
    }
    try {
      setErrMsg("");
      setLoading(true);
      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: picked.id,
          planName: picked.label,
          amount: finalPrice,
          days: picked.days,
          userId: p.userId || "guest",
          userEmail: p.userEmail || "",
          userName: p.userName || "",
          state: stateVal.trim(),
          district: districtVal.trim(),
          examName: examVal.trim(),
          couponCode: discountAmt > 0 ? couponCode.trim().toUpperCase() : "",
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData?.orderId) {
        throw new Error(orderData?.error || "Order creation failed");
      }
      if (!window.Razorpay) {
        throw new Error("Razorpay SDK लोड नहीं हुआ, कृपया दोबारा प्रयास करें");
      }
      const rzp = new window.Razorpay({
        key: orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "CrackBPSC",
        description: `${picked.label} (${districtVal})`,
        order_id: orderData.orderId,
        prefill: {
          name: p.userName || "",
          email: p.userEmail || "",
        },
        theme: { color: "#0084FF" },
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData?.success) {
              setErrMsg(verifyData?.error || "Payment verification failed");
              return;
            }
            p.onActivate(picked);
          } catch (e: any) {
            setErrMsg(e?.message || "Verification error");
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      });
      rzp.open();
    } catch (e: any) {
      setErrMsg(e?.message || "Payment start nahi ho paya");
      setLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-2xl w-full max-w-md p-5 shadow-2xl space-y-3.5 my-auto">
        <div className="flex justify-between items-center border-b pb-2">
          <div className="text-[11px] font-black text-[#0084FF]">CRACKBPSC PASS CHECKOUT</div>
          <button
            type="button"
            onClick={p.onClose}
            className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 font-bold"
          >
            ✕
          </button>
        </div>
        <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
          {livePlans.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => {
                setPicked(pl);
                setDiscountAmt(0);
                setCouponMsg("");
              }}
              className={`w-full p-3 rounded-xl border-2 flex justify-between items-center text-left transition ${
                picked.id === pl.id
                  ? "border-[#0084FF] bg-blue-50/60"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div>
                <div className="font-black text-xs">
                  {pl.label}{" "}
                  {pl.tag && (
                    <span className="ml-1.5 text-[9px] px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                      {pl.tag}
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-500">
                  {pl.examScope || "All Bihar Exams"} • {pl.days} Days
                </div>
              </div>
              <div className="text-base font-black text-[#0084FF]">₹{pl.price}</div>
            </button>
          ))}
        </div>
        {!hasSavedProfile && (
          <div className="space-y-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <div className="text-[10px] font-bold text-slate-500">
              अपनी लोकेशन और परीक्षा चुनें (अनिवार्य):
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="राज्य (State)*"
                value={stateVal}
                onChange={(e) => setStateVal(e.target.value)}
                className="px-2.5 py-2 border bg-white rounded-lg text-xs"
              />
              <input
                type="text"
                required
                placeholder="जिला (District)*"
                value={districtVal}
                onChange={(e) => setDistrictVal(e.target.value)}
                className="px-2.5 py-2 border bg-white rounded-lg text-xs"
              />
            </div>
            <input
              type="text"
              required
              placeholder="लक्ष्य परीक्षा (जैसे 71st BPSC / TRE 4.0)*"
              value={examVal}
              onChange={(e) => setExamVal(e.target.value)}
              className="w-full px-2.5 py-2 border bg-white rounded-lg text-xs"
            />
          </div>
        )}

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Coupon Code (e.g. BPSC20)"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
            className="flex-1 px-2.5 py-2 border rounded-lg text-xs uppercase"
          />
          <button
            type="button"
            onClick={applyCoupon}
            className="px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-bold"
          >
            Apply
          </button>
        </div>

        {couponMsg && <div className="text-[11px] font-semibold text-emerald-700">{couponMsg}</div>}

        {errMsg && (
          <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2">
            {errMsg}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={handlePay}
          className="w-full py-3 rounded-xl bg-[#0084FF] text-white font-black text-sm disabled:opacity-60"
        >
          {loading ? "Processing..." : `Pay ₹${finalPrice} Now`}
        </button>
      </div>
    </div>
  );
}

