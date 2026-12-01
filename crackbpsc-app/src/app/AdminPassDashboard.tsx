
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
  const [tab, setTab] = useState<"students" | "plans" | "coupons">("students");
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
    if (!sbUrl || !sbKey) return;
    setLoading(true);
    try {
      const headers = { apikey: sbKey, Authorization: `Bearer ${sbKey}` };
      const [pRes, plRes, cRes] = await Promise.all([
        fetch(`${sbUrl}/rest/v1/user_passes?select=*&order=created_at.desc`, { headers }),
        fetch(`${sbUrl}/rest/v1/pass_plans?select=*&order=price_inr.asc`, { headers }),
        fetch(`${sbUrl}/rest/v1/coupons?select=*&order=code.asc`, { headers }),
      ]);
      if (pRes.ok) setPasses(await pRes.json());
      if (plRes.ok) setPlans(await plRes.json());
      if (cRes.ok) setCoupons(await cRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const states = useMemo(
    () => Array.from(new Set(passes.map((x) => x.state).filter(Boolean))) as string[],
    [passes]
  );
  const districts = useMemo(
    () =>
      Array.from(
        new Set(
          passes
            .filter((x) => stateFilter === "ALL" || x.state === stateFilter)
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
    if (!sbUrl || !sbKey) {
      alert("Vercel में Supabase Key सेट नहीं है!");
      return;
    }
    try {
      const res = await fetch(`${sbUrl}/rest/v1/pass_plans`, {
        method: "POST",
        headers: {
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
          "Content-Type": "application/json",
          Prefer: "return=representation",
        },
        body: JSON.stringify(newPlan),
      });
      if (!res.ok) {
        const errText = await res.text();
        alert("Supabase Error: " + errText);
        return;
      }
      const saved = await res.json();
      if (Array.isArray(saved) && saved.length > 0) {
        setPlans((prev) => [saved[0], ...prev]);
      }
      setNewPlan({
        name: "",
        subtitle: "",
        exam_scope: "All Bihar Exams",
        price_inr: 149,
        duration_hours: 720,
        is_active: true,
      });
      loadAll();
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
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 bg-slate-50 p-3 rounded-xl border">
            <input
              type="text"
              placeholder="Pass Name (e.g. 71st BPSC Pro)"
              value={newPlan.name}
              onChange={(e) => setNewPlan({ ...newPlan, name: e.target.value })}
              className="px-3 py-2 border rounded-lg text-xs"
            />
            <input
              type="text"
              placeholder="Exam Name (e.g. BPSC TRE 4.0)"
              value={newPlan.exam_scope}
              onChange={(e) => setNewPlan({ ...newPlan, exam_scope: e.target.value })}
              className="px-3 py-2 border rounded-lg text-xs"
            />
            <input
              type="number"
              placeholder="Price (₹)"
              value={newPlan.price_inr}
              onChange={(e) => setNewPlan({ ...newPlan, price_inr: Number(e.target.value) })}
              className="px-3 py-2 border rounded-lg text-xs"
            />
            <input
              type="number"
              placeholder="Hours (720 = 30d)"
              value={newPlan.duration_hours}
              onChange={(e) => setNewPlan({ ...newPlan, duration_hours: Number(e.target.value) })}
              className="px-3 py-2 border rounded-lg text-xs"
            />
            <button
              type="button"
              onClick={(e) => handleAddPlan(e as unknown as React.FormEvent)}
              className="bg-[#0084FF] active:bg-blue-700 text-white font-bold rounded-lg text-xs py-2.5 cursor-pointer"
            >
              + Create Pass
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {plans.map((pl) => (
              <div key={pl.id} className="p-3 border rounded-xl flex justify-between items-center">
                <div>
                  <div className="font-bold text-xs">{pl.name}</div>
                  <div className="text-[11px] text-slate-500">
                    {pl.exam_scope || "All Exams"} • {Math.round((pl.duration_hours || 720) / 24)} Days
                  </div>
                </div>
                <div className="font-black text-sm text-[#0084FF]">₹{pl.price_inr}</div>

                
              </div>
            ))}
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
              <div key={c.id} className="p-3 border rounded-xl flex justify-between items-center">
                <div>
                  <div className="font-black text-xs text-emerald-700">{c.code}</div>
                  <div className="text-[11px] text-slate-500">Used: {c.used_count || 0} / {c.max_uses}</div>
                </div>
                <div className="font-bold text-xs">
                  {c.discount_type === "percent" ? `${c.discount_value}% OFF` : `₹${c.discount_value} OFF`}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


