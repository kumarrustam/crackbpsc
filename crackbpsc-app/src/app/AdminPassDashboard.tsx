"use client";
import React, { useState, useEffect, useMemo } from "react";

interface UserPassRow {
  id: string;
  user_id?: string;
  user_email?: string;
  user_name?: string;
  state?: string;
  district?: string;
  exam_name?: string;
  pass_name?: string;
  plan_type?: string;
  expires_at?: string;
  is_active?: boolean;
  payment_order_id?: string;
  created_at?: string;
}

interface PassPlanRow {
  id?: string;
  name: string;
  subtitle?: string;
  exam_scope?: string;
  price_inr: number;
  duration_hours: number;
  is_active?: boolean;
}

interface CouponRow {
  id?: string;
  code: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  max_uses: number;
  used_count?: number;
  is_active?: boolean;
}
export function AdminPassDashboard() {  
  const [tab, setTab] = useState<"students" | "plans" | "coupons">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("cb_admin_active_tab");
      if (saved === "students" || saved === "plans" || saved === "coupons") return saved;
    }
    return "students";
  });
  const [passes, setPasses] = useState<UserPassRow[]>([]);
  const [plans, setPlans] = useState<PassPlanRow[]>([]);
  const [coupons, setCoupons] = useState<CouponRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [stateFilter, setStateFilter] = useState("ALL");
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [examFilter, setExamFilter] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [newPlan, setNewPlan] = useState<PassPlanRow>({
    name: "",
    subtitle: "",
    exam_scope: "All Bihar Exams",
    price_inr: 149,
    duration_hours: 720,
    is_active: true,
  });
  const [newCoupon, setNewCoupon] = useState<CouponRow>({
    code: "",
    discount_type: "percent",
    discount_value: 20,
    max_uses: 500,
    is_active: true,
  });
  const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const sbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  
  const loadAll = async () => {
    setLoading(true);
    try {
      const cachedPlans = localStorage.getItem("cb_pass_plans_v1");
      if (cachedPlans) {
        const parsed = JSON.parse(cachedPlans);
        if (Array.isArray(parsed) && parsed.length > 0) setPlans(parsed);
      }
      const cachedCoupons = localStorage.getItem("cb_pass_coupons_v1");
      if (cachedCoupons) {
        const parsedC = JSON.parse(cachedCoupons);
        if (Array.isArray(parsedC) && parsedC.length > 0) setCoupons(parsedC);
      }
    } catch {}

    try {
      const res = await fetch("/api/pass-admin", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        if (Array.isArray(json.passes)) setPasses(json.passes);
        if (Array.isArray(json.plans) && json.plans.length > 0) {
          setPlans(json.plans);
          localStorage.setItem("cb_pass_plans_v1", JSON.stringify(json.plans));
        }
        if (Array.isArray(json.coupons) && json.coupons.length > 0) {
          setCoupons(json.coupons);
          localStorage.setItem("cb_pass_coupons_v1", JSON.stringify(json.coupons));
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };
useEffect(() => {
  loadAll();
},[]);
  
  useEffect(() => {
    try { localStorage.setItem("cb_admin_active_tab", tab); } catch {}
  }, [tab]);

  
  useEffect(() => {
    if (plans.length > 0) {
      try { localStorage.setItem("cb_pass_plans_v1", JSON.stringify(plans)); } catch {}
    }
  }, [plans]);

  useEffect(() => {
    if (coupons.length > 0) {
      try { localStorage.setItem("cb_pass_coupons_v1", JSON.stringify(coupons)); } catch {}
    }
  }, [coupons]);
    
  const states = useMemo(
    () => Array.from(new Set(passes.map((x) => x.state).filter(Boolean))) as string[],
    [passes]
  );
  const districts = useMemo(
    () =>
      Array.from(
        new Set(
          passes
 .map((x) => x.district)
            .filter(Boolean)
        )
      ) as string[],
    [passes, stateFilter]
  );
  const exams = useMemo(
    () => Array.from(new Set(passes.map((x) => x.exam_name).filter(Boolean))) as string[],
    [passes]
  );

  const filteredPasses = useMemo(() => {
    return passes.filter((row) => {
      if (stateFilter !== "ALL" && (row.state || "") !== stateFilter) return false;
      if (districtFilter !== "ALL" && (row.district || "") !== districtFilter) return false;
      if (examFilter !== "ALL" && (row.exam_name || "") !== examFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${row.user_name || ""} ${row.user_email || ""} ${row.district || ""} ${row.pass_name || ""} ${row.exam_name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [passes, stateFilter, districtFilter, examFilter, searchQuery]);

  const districtSummary = useMemo(() => {
    const map: Record<string, number> = {};
    passes.forEach((p) => {
      const key = p.district ? `${p.district} (${p.state || "India"})` : "Unknown Location";
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [passes]);  

  
  const handleAddPlan = async (e?: React.FormEvent) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    if (!newPlan.name.trim()) {
      alert("कृपया पहले Pass Name भरें!");
      return;
    }
    try {
      const res = await fetch("/api/pass-admin", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table: "pass_plans", payload: newPlan }),
      });
      const json = await res.json();
      if (!res.ok) {
        alert("Error: " + (json.error || "Save failed"));
        return;
      }
      if (Array.isArray(json.data) && json.data.length > 0) {
        setPlans((prev) => [json.data[0], ...prev]);
      }
      setNewPlan({
        name: "",
        subtitle: "",
        exam_scope: "All Bihar Exams",
        price_inr: 149,
        duration_hours: 720,
        is_active: true,
      });
    } catch (err: unknown) {
      alert("Network Error: " + String(err));
    }
  };


  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) return;
    await fetch(`${sbUrl}/rest/v1/coupons`, {
      method: "POST",
      headers: {
        apikey: sbKey,
        Authorization: `Bearer ${sbKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ ...newCoupon, code: newCoupon.code.toUpperCase().trim() }),
    });
    setNewCoupon({
      code: "",
      discount_type: "percent",
      discount_value: 20,
      max_uses: 500,
      is_active: true,
    });
    loadAll();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5 shadow-sm">
      <div className="flex flex-wrap justify-between items-center gap-3 border-b pb-3">
        <div>
          <h2 className="text-lg font-black text-slate-900">Pass & Student Location Analytics</h2>
          <p className="text-xs text-slate-500">
            किस राज्य व जिले के छात्र ने किस परीक्षा के लिए कौन-सा पास लिया है
          </p>
        </div>
        <div className="flex gap-2">
          {(["students", "plans", "coupons"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize ${
                tab === t ? "bg-[#0084FF] text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              {t === "students" ? `Students (${passes.length})` : t === "plans" ? `Plans (${plans.length})` : `Coupons (${coupons.length})`}
            </button>
          ))}
        </div>
      </div>

      {tab === "students" && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl bg-blue-50 border border-blue-100">
              <div className="text-[11px] font-bold text-blue-600">Total Active Passes</div>
              <div className="text-xl font-black text-slate-900">{passes.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100">
              <div className="text-[11px] font-bold text-emerald-600">Top District</div>
              <div className="text-sm font-black text-slate-900 truncate">
                {districtSummary[0] ? `${districtSummary[0][0]} (${districtSummary[0][1]})` : "No Data"}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-100">
              <div className="text-[11px] font-bold text-amber-600">Total Districts</div>
              <div className="text-xl font-black text-slate-900">{districts.length}</div>
            </div>
            <div className="p-3 rounded-xl bg-purple-50 border border-purple-100">
              <div className="text-[11px] font-bold text-purple-600">Target Exams</div>
              <div className="text-xl font-black text-slate-900">{exams.length}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
            <input
              type="text"
              placeholder="Search student / district / exam..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="px-3 py-2 border rounded-lg text-xs"
            />
            <select
              value={stateFilter}
              onChange={(e) => {
                setStateFilter(e.target.value);
                setDistrictFilter("ALL");
              }}
              className="px-3 py-2 border rounded-lg text-xs"
            >
              <option value="ALL">All States</option>
              {states.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="px-3 py-2 border rounded-lg text-xs"
            >
              <option value="ALL">All Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
            <select
              value={examFilter}
              onChange={(e) => setExamFilter(e.target.value)}
              className="px-3 py-2 border rounded-lg text-xs"
            >
              <option value="ALL">All Exams</option>
              {exams.map((ex) => (
                <option key={ex} value={ex}>{ex}</option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto border rounded-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b text-slate-600 font-bold">
                <tr>
                  <th className="p-2.5">Student</th>
                  <th className="p-2.5">State & District</th>
                  <th className="p-2.5">Target Exam</th>
                  <th className="p-2.5">Pass Purchased</th>
                  <th className="p-2.5">Valid Till</th>
                  <th className="p-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={6} className="p-4 text-center text-slate-400">Loading data...</td></tr>
                ) : filteredPasses.length === 0 ? (
                  <tr><td colSpan={6} className="p-4 text-center text-slate-400">अभी कोई पास रिकॉर्ड नहीं है</td></tr>
                ) : (
                  filteredPasses.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50">
                      <td className="p-2.5">
                        <div className="font-bold text-slate-900">{row.user_name || "Student"}</div>
                        <div className="text-[11px] text-slate-500">{row.user_email || row.user_id}</div>
                      </td>
                      <td className="p-2.5">
                        <span className="font-bold text-slate-800">{row.district || "—"}</span>
                        <div className="text-[11px] text-slate-500">{row.state || "—"}</div>
                      </td>
                      <td className="p-2.5 font-semibold text-blue-700">{row.exam_name || "All Exams"}</td>
                      <td className="p-2.5 font-bold">{row.pass_name || "Pass"}</td>
                      <td className="p-2.5 text-slate-600">
                        {row.expires_at ? new Date(row.expires_at).toLocaleDateString("en-IN") : "—"}
                      </td>
                      <td className="p-2.5">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700">
                          {row.is_active ? "Active" : "Expired"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "plans" && (
        <div className="space-y-4">     
          <div className="bg-slate-50 p-3 rounded-xl border space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 mr-1">Quick Preset:</span>
              {[
                { label: "1 Day", name: "1 Day Trial Pass", price: 19, hours: 24 },
                { label: "Weekly (7d)", name: "Weekly Pro Pass", price: 49, hours: 168 },
                { label: "Monthly (30d)", name: "Monthly Pro Pass", price: 149, hours: 720 },
                { label: "Quarterly (90d)", name: "Quarterly Pro Pass", price: 299, hours: 2160 },
                { label: "Half-Yearly (180d)", name: "Half-Yearly Pro Pass", price: 449, hours: 4320 },
                { label: "Yearly (365d)", name: "Yearly All-Exam Pass", price: 599, hours: 8760 },
                { label: "18 Months (540d)", name: "18 Months Super Pass", price: 799, hours: 12960 },
                { label: "2 Years (730d)", name: "2 Years Master Pass", price: 999, hours: 17520 },
                { label: "Custom", name: "", price: 99, hours: 48 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() =>
                    setNewPlan({
                      ...newPlan,
                      name: p.name || newPlan.name,
                      price_inr: p.price,
                      duration_hours: p.hours,
                    })
                  }
                  className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white border border-slate-200 hover:border-[#0084FF] hover:text-[#0084FF] active:bg-blue-50"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2">
              <input
                type="text"
                placeholder="Pass Name (e.g. Monthly Pro)"
                value={newPlan.name}
                onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
                className="px-3 py-2 border rounded-lg text-xs font-semibold bg-white"
              />
              <input
                type="text"
                placeholder="Exam Scope (e.g. All Bihar Exams)"
                value={newPlan.exam_scope}
                onChange={(e) => setNewPlan({ ...newPlan, exam_scope: e.target.value })}
                className="px-3 py-2 border rounded-lg text-xs bg-white"
              />
              <input
                type="number"
                placeholder="Price (₹)"
                value={newPlan.price_inr}
                onChange={(e) => setNewPlan({ ...newPlan, price_inr: Number(e.target.value) })}
                className="px-3 py-2 border rounded-lg text-xs font-bold bg-white"
              />
              <input
                type="number"
                placeholder="Hours (24=1d, 720=30d)"
                value={newPlan.duration_hours}
                onChange={(e) => setNewPlan({ ...newPlan, duration_hours: Number(e.target.value) })}
                className="px-3 py-2 border rounded-lg text-xs bg-white"
              />
              <button
                type="button"
                onClick={(e) => handleAddPlan(e as unknown as React.FormEvent)}
                className="bg-[#0084FF] active:bg-blue-700 text-white font-bold rounded-lg text-xs py-2.5 cursor-pointer"
              >
                + Create Pass
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {plans.map((pl) => {
              const hrs = pl.duration_hours || 720;
              const validityText = hrs < 24 ? `${hrs} Hours` : `${Math.round(hrs / 24)} Days (${hrs}h)`;
              return (
                <div key={pl.id} className="p-3 border rounded-xl bg-white shadow-sm flex flex-col justify-between gap-2">
                  <div className="flex justify-between items-start gap-2">
                    <div>
                      <div className="font-bold text-xs text-slate-900">{pl.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {pl.exam_scope || "All Bihar Exams"} • {validityText}
                      </div>
                    </div>
                    <div className="font-black text-sm text-[#0084FF]">₹{pl.price_inr}</div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={async () => {
                        const nextName = window.prompt("Edit Pass Name:", pl.name);
                        if (nextName === null) return;
                        const nextScope = window.prompt("Edit Exam Scope:", pl.exam_scope || "All Bihar Exams");
                        if (nextScope === null) return;
                        const nextPrice = window.prompt("Edit Price (₹):", String(pl.price_inr));
                        if (nextPrice === null) return;
                        const nextHours = window.prompt("Edit Hours (24=1d, 168=7d, 720=30d, 8760=365d, 12960=18m, 17520=2y):", String(hrs));
                        if (nextHours === null) return;
                        const updated = {
                          name: nextName.trim() || pl.name,
                          exam_scope: nextScope.trim() || "All Bihar Exams",
                          price_inr: Number(nextPrice) || pl.price_inr,
                          duration_hours: Number(nextHours) || hrs,
                        };
                        setPlans((prev) => prev.map((item) => (item.id === pl.id ? { ...item, ...updated } : item)));
                        await fetch("/api/pass-admin", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ table: "pass_plans", id: pl.id, payload: updated }),
                        });
                      }}
                      className="flex-1 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 text-[11px] font-bold active:bg-amber-100"
                    >
                      ✏️ Edit / Customize
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm(`Delete "${pl.name}"?`)) return;
                        setPlans((prev) => prev.filter((item) => item.id !== pl.id));
                        await fetch("/api/pass-admin", {
                          method: "DELETE",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ table: "pass_plans", id: pl.id }),
                        });
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 text-[11px] font-bold active:bg-rose-100"
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "coupons" && (
        <div className="space-y-4">
          <form onSubmit={handleAddCoupon} className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-slate-50 p-3 rounded-xl">
            <input
              type="text"
              required
              placeholder="Code (e.g. BPSC20)"
              value={newCoupon.code}
              onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
              className="px-3 py-2 border rounded-lg text-xs uppercase"
            />
            <select
              value={newCoupon.discount_type}
              onChange={(e) => setNewCoupon({ ...newCoupon, discount_type: e.target.value as "percent" | "flat" })}
              className="px-3 py-2 border rounded-lg text-xs"
            >
              <option value="percent">Percent (%)</option>
              <option value="flat">Flat (₹)</option>
            </select>
            <input
              type="number"
              required
              placeholder="Discount Value"
              value={newCoupon.discount_value}
              onChange={(e) => setNewCoupon({ ...newCoupon, discount_value: Number(e.target.value) })}
              className="px-3 py-2 border rounded-lg text-xs"
            />
            <button type="submit" className="bg-[#0084FF] text-white font-bold rounded-lg text-xs py-2">
              + Add Coupon
            </button>
          </form>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {coupons.map((c) => (
              <div key={c.id} className="p-3 border rounded-xl bg-white shadow-sm flex flex-col justify-between gap-2">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-black text-xs text-emerald-700">{c.code}</div>
                    <div className="text-[11px] text-slate-500">Used: {c.used_count || 0} / {c.max_uses || 100}</div>
                  </div>
                  <div className="font-bold text-xs">
                    {c.discount_type === "percent" ? `${c.discount_value}% OFF` : `₹${c.discount_value} OFF`}
                  </div>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={async () => {
                      const nextCode = window.prompt("Edit Coupon Code:", c.code);
                      if (nextCode === null) return;
                      const nextVal = window.prompt("Edit Discount Value:", String(c.discount_value));
                      if (nextVal === null) return;
                      const nextMax = window.prompt("Edit Max Uses:", String(c.max_uses || 100));
                      if (nextMax === null) return;
                      const updated = {
                        code: nextCode.trim().toUpperCase() || c.code,
                        discount_value: Number(nextVal) || c.discount_value,
                        max_uses: Number(nextMax) || c.max_uses || 100,
                      };
                      setCoupons((prev) => prev.map((item) => (item.id === c.id ? { ...item, ...updated } : item)));
                      await fetch("/api/pass-admin", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ table: "pass_coupons", id: c.id, payload: updated }),
                      });
                    }}
                    className="flex-1 py-1.5 rounded-lg bg-amber-50 text-amber-700 border border-amber-200 font-bold text-[11px]"
                  >
                    ✏️ Edit / Customize
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!window.confirm(`Delete coupon "${c.code}"?`)) return;
                      setCoupons((prev) => prev.filter((item) => item.id !== c.id));
                      await fetch("/api/pass-admin", {
                        method: "DELETE",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ table: "pass_coupons", id: c.id }),
                      });
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 font-bold text-[11px]"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="font-black text-xs text-slate-800">⚙️ Platform Fee & GST Settings (Editable & Customizable)</div>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold">Live Checkout Control</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 items-end">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">Platform Fee (₹)</label>
                <input
                  id="adminPlatformFeeInput"
                  type="number"
                  defaultValue={typeof window !== "undefined" ? localStorage.getItem("cb_platform_fee") || "5" : "5"}
                  className="w-full px-3 py-2 border rounded-xl text-xs font-bold bg-white"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-600 mb-1">GST Percentage (%)</label>
                <input
                  id="adminGstPercentInput"
                  type="number"
                  defaultValue={typeof window !== "undefined" ? localStorage.getItem("cb_gst_percent") || "18" : "18"}
                  className="w-full px-3 py-2 border rounded-xl text-xs font-bold bg-white"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const feeVal = (document.getElementById("adminPlatformFeeInput") as HTMLInputElement)?.value || "0";
                    const gstVal = (document.getElementById("adminGstPercentInput") as HTMLInputElement)?.value || "18";
                    const currGst = localStorage.getItem("cb_gst_enabled") === "true";
                    const nextGst = !currGst;
                    localStorage.setItem("cb_platform_fee", feeVal);
                    localStorage.setItem("cb_gst_percent", gstVal);
                    localStorage.setItem("cb_gst_enabled", String(nextGst));
                    alert(`GST अब ${nextGst ? "ON (" + gstVal + "%)" : "OFF"} कर दिया गया है और Platform Fee ₹${feeVal} सेव है!`);
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 text-white font-bold text-xs"
                >
                  🔄 Toggle GST ON/OFF
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const feeVal = (document.getElementById("adminPlatformFeeInput") as HTMLInputElement)?.value || "0";
                    const gstVal = (document.getElementById("adminGstPercentInput") as HTMLInputElement)?.value || "18";
                    localStorage.setItem("cb_platform_fee", feeVal);
                    localStorage.setItem("cb_gst_percent", gstVal);
                    alert(`सेव हो गया! Platform Fee: ₹${feeVal} | GST: ${localStorage.getItem("cb_gst_enabled") === "true" ? "ON (" + gstVal + "%)" : "OFF"}`);
                  }}
                  className="py-2 px-3 rounded-xl bg-[#0084FF] text-white font-bold text-xs"
                >
                  💾 Save
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

