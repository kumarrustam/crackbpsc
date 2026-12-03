
"use client";

import React, { useEffect, useState } from "react";

type TopperItem = {
  id: number;
  name: string;
  exam: string;
  rank_label: string;
  photo_url?: string;
};

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export default function AdminToppersManager() {
  const [toppers, setToppers] = useState<TopperItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [socialCfg, setSocialCfg] = useState({
    showStatsBanner: false,
    statsCount: "12,500+",
    statsTitle: "Students Selected",
    statsSubtitle: "We are proud to help thousands of Bihar students in securing their dream job",
    showToppers: true,
    toppersHeading: "Our Top Achievers",
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("crackbpsc_pass_social_cfg_v1");
      if (saved) setSocialCfg((prev) => ({ ...prev, ...JSON.parse(saved) }));
    } catch {}

    async function loadToppers() {
      if (!SUPABASE_URL || !SUPABASE_KEY) return;
      try {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/pass_toppers?select=*&order=id.asc`, {
          headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
        });
        const data = await res.json();
        if (Array.isArray(data)) setToppers(data);
      } catch {}
    }
    loadToppers();
  }, []);

  const updateSocialCfg = (patch: Partial<typeof socialCfg>) => {
    setSocialCfg((prev) => {
      const next = { ...prev, ...patch };
      try {
        localStorage.setItem("crackbpsc_pass_social_cfg_v1", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleAddTopper = async () => {
    setSaving(true);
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
          setSaving(false);
          return;
        }
      } catch {}
    }
    setToppers((prev) => [...prev, { id: Date.now(), ...newItem }]);
    setSaving(false);
  };

  const handleUpdateField = async (id: number, field: "name" | "exam" | "rank_label" | "photo_url", value: string) => {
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

  const handlePhotoUpload = (id: number, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        handleUpdateField(id, "photo_url", reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteTopper = async (id: number) => {
    setToppers((prev) => prev.filter((t) => t.id !== id));
    if (!SUPABASE_URL || !SUPABASE_KEY) return;
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/pass_toppers?id=eq.${id}`, {
        method: "DELETE",
        headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
      });
    } catch {}
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-5 mt-6">
      <div className="flex items-center justify-between border-b border-gray-100 pb-3">
        <div>
          <h3 className="text-base font-extrabold text-gray-900">Pass Store: Stats Banner & Unlimited Toppers</h3>
          <p className="text-xs text-gray-500">यहीं से 12,500+ बैनर और अनलिमिटेड टॉपर्स को Enable/Disable और Edit करें</p>
        </div>
        <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700">
          Total Toppers: {toppers.length}
        </span>
      </div>

      <div className="bg-gray-50 rounded-xl p-4 space-y-3 border border-gray-200">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-gray-800">12,500+ Students Selected Banner</span>
          <button
            type="button"
            onClick={() => updateSocialCfg({ showStatsBanner: !socialCfg.showStatsBanner })}
            className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition ${
              socialCfg.showStatsBanner ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
            }`}
          >
            {socialCfg.showStatsBanner ? "ENABLED (दिख रहा है)" : "DISABLED (छुपा हुआ है)"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            value={socialCfg.statsCount}
            onChange={(e) => updateSocialCfg({ statsCount: e.target.value })}
            placeholder="Count (जैसे: 12,500+)"
            className="px-3 py-2 rounded-lg border border-gray-300 text-sm font-semibold"
          />
          <input
            value={socialCfg.statsTitle}
            onChange={(e) => updateSocialCfg({ statsTitle: e.target.value })}
            placeholder="Title (जैसे: Students Selected)"
            className="px-3 py-2 rounded-lg border border-gray-300 text-sm font-semibold"
          />
          <input
            value={socialCfg.statsSubtitle}
            onChange={(e) => updateSocialCfg({ statsSubtitle: e.target.value })}
            placeholder="Subtitle description"
            className="sm:col-span-2 px-3 py-2 rounded-lg border border-gray-300 text-sm"
          />
        </div>
      </div>

      <div className="bg-gray-50 rounded-xl p-4 space-y-3 border border-gray-200">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-bold text-gray-800">Our Top Achievers (1 से Infinity टॉपर्स)</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => updateSocialCfg({ showToppers: !socialCfg.showToppers })}
              className={`px-4 py-1.5 rounded-full text-xs font-extrabold transition ${
                socialCfg.showToppers ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
              }`}
            >
              {socialCfg.showToppers ? "ENABLED (दिख रहा है)" : "DISABLED (छुपा हुआ है)"}
            </button>
            <button
              type="button"
              onClick={handleAddTopper}
              disabled={saving}
              className="px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold"
            >
              {saving ? "Adding..." : "+ Add Topper"}
            </button>
          </div>
        </div>

        <input
          value={socialCfg.toppersHeading}
          onChange={(e) => updateSocialCfg({ toppersHeading: e.target.value })}
          placeholder="Section Heading (जैसे: Our Top Achievers)"
          className="w-full px-3 py-2 rounded-lg border border-gray-300 text-sm font-semibold"
        />

        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {toppers.map((t, idx) => (
            <div key={t.id} className="bg-white p-3 rounded-xl border border-gray-200 grid grid-cols-12 gap-2 items-center">
              <div className="col-span-2 sm:col-span-1 flex items-center gap-1">
                <span className="text-xs font-bold text-gray-400">#{idx + 1}</span>
                <label className="cursor-pointer w-8 h-8 rounded-full bg-gray-100 border border-gray-300 flex items-center justify-center overflow-hidden" title="Upload Photo">
                  {t.photo_url ? (
                    <img src={t.photo_url} alt={t.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs">📷</span>
                  )}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handlePhotoUpload(t.id, e.target.files?.[0])} />
                </label>
              </div>
              <input
                value={t.name}
                onChange={(e) => handleUpdateField(t.id, "name", e.target.value)}
                placeholder="Student Name"
                className="col-span-10 sm:col-span-4 px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs font-bold"
              />
              <input
                value={t.exam}
                onChange={(e) => handleUpdateField(t.id, "exam", e.target.value)}
                placeholder="Exam (e.g. 70th BPSC)"
                className="col-span-5 sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs"
              />
              <input
                value={t.rank_label}
                onChange={(e) => handleUpdateField(t.id, "rank_label", e.target.value)}
                placeholder="Rank (e.g. TOPPER 1)"
                className="col-span-5 sm:col-span-3 px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs font-semibold text-emerald-700"
              />
              <button
                type="button"
                onClick={() => handleDeleteTopper(t.id)}
                className="col-span-2 sm:col-span-1 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-black text-xs text-center"
                title="Delete Topper"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

