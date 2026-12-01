
"use client";
import React, { useState, useEffect } from "react";
import Home from "../page";
import { AdminPassDashboard } from "../AdminPassDashboard";
const ALLOWED_ADMIN_EMAILS = ["kumarrustam9661@gmail.com"];
const SECRET_MASTER_KEY = "cb-kr-1996@∆";

export default function SecretAdminPortal() {
  const [unlocked, setUnlocked] = useState(false);
  const [emailInput, setEmailInput] = useState("");
  const [keyInput, setKeyInput] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    try {
      if (sessionStorage.getItem("cb_hq_verified_v1") === "YES") setUnlocked(true);
    } catch {}
  }, []);

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = emailInput.trim().toLowerCase();
    if (!ALLOWED_ADMIN_EMAILS.includes(cleanEmail)) {
      setErr("❌ अनधिकृत ईमेल ID! केवल अधिकृत एडमिन ही प्रवेश कर सकते हैं।");
      return;
    }
    if (keyInput.trim() !== SECRET_MASTER_KEY) {
      setErr("❌ गलत मास्टर सुरक्षा कोड! कृपया सही कोड डालें।");
      return;
    }
    try {
      sessionStorage.setItem("cb_hq_verified_v1", "YES");
    } catch {}
    setUnlocked(true);
  };

  if (unlocked) {
    return (
      <div>
        <div className="max-w-6xl mx-auto px-4 pt-4">
          <AdminPassDashboard />
        </div>
        <Home />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <form onSubmit={handleVerify} className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 text-white shadow-2xl">
        <div className="text-center space-y-1">
          <div className="text-xs font-extrabold text-emerald-400 uppercase tracking-widest">🔒 Restricted HQ Portal</div>
          <h1 className="text-lg font-black">Crack BPSC — Admin Verification</h1>
          <p className="text-[11px] text-slate-400">केवल अधिकृत एडमिन Gmail और गुप्त मास्टर की से प्रवेश करें</p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Authorized Admin Gmail ID</label>
            <input
              type="email"
              required
              placeholder="kumarrustam9661@gmail.com"
              value={emailInput}
              onChange={(e) => { setEmailInput(e.target.value); setErr(""); }}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Secret Master Passkey</label>
            <input
              type="password"
              required
              placeholder="••••••••••"
              value={keyInput}
              onChange={(e) => { setKeyInput(e.target.value); setErr(""); }}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {err && <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-700 text-rose-200 text-xs font-bold">{err}</div>}

        <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-sm transition">
          Verify &amp; Open Admin HQ →
        </button>
      </form>
    </div>
  );
}

