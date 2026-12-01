"use client";
import React, { useState, useEffect } from "react";

export interface PassPlanItem {
  id: string;
  label: string;
  days: number;
  price: number;
  tag?: string;
}

export const DEFAULT_PLANS: PassPlanItem[] = [
  { id: "w1", label: "Weekly Starter Pass", days: 7, price: 49 },
  { id: "m1", label: "Monthly Pro Pass", days: 30, price: 149, tag: "POPULAR" },
  { id: "y1", label: "Yearly All-Exam Pass", days: 365, price: 399, tag: "BEST VALUE" },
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
}) {
  const list = p.plans && p.plans.length ? p.plans : DEFAULT_PLANS;
  const [picked, setPicked] = useState<PassPlanItem>(list.at(1) || list[0]);
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined" && !window.Razorpay) {
      const s = document.createElement("script");
      s.src = "https://razorpay.com";
      s.async = true;
      document.body.appendChild(s);
    }
  }, []);

  const handlePay = async () => {
    try {
      setErrMsg("");
      setLoading(true);

      const orderRes = await fetch("/api/razorpay/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: picked.id,
          planName: picked.label,
          amount: picked.price,
          days: picked.days,
          userId: p.userId || "guest",
          userEmail: p.userEmail || "",
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData?.orderId) {
        throw new Error(orderData?.error || "Order creation failed");
      }

    
      if (!window.Razorpay) {
        throw new Error("Razorpay SDK load nahi hua, dobara try karein");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "CrackBPSC",
        description: picked.label,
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
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white text-slate-900 rounded-2xl w-full max-w-md p-5 shadow-2xl space-y-4">
        <div className="flex justify-between items-center border-b pb-2">
          <div className="text-[10px] font-black text-[#0084FF]">CRACKBPSC ALL-EXAM PASS</div>
          <button
            type="button"
            onClick={p.onClose}
            className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 font-bold"
          >
            ✕
          </button>
        </div>

        <div className="space-y-2">
          {list.map((pl) => (
            <button
              key={pl.id}
              type="button"
              onClick={() => setPicked(pl)}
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
                <div className="text-[11px] text-slate-500">{pl.days} Days Validity</div>
              </div>
              <div className="text-base font-black text-[#0084FF]">₹{pl.price}</div>
            </button>
          ))}
        </div>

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
          {loading ? "Processing..." : `Pay ₹${picked.price} Now`}
        </button>
      </div>
    </div>
  );
}


