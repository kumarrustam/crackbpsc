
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
    return Object.entries(map).sort((a, b) => b - a);
  }, [passes]);

