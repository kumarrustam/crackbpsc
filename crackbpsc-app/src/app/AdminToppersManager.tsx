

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
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">PASS</p>
            <h1 className="text-lg font-bold">Toppers & Results Showcase</h1>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button
                onClick={handleAddTopper}
                disabled={saving}
                className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                + Add Topper
              </button>
            )}
            <button
              onClick={handleAdminToggle}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {isAdmin ? "Exit Admin" : "Admin Login"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {loading ? (
          <p className="text-center text-slate-500">Loading toppers...</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {toppers.map((t) => (
              <div key={t.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-indigo-100 flex items-center justify-center font-bold text-indigo-700">
                    {t.photo_url ? (
                      <img src={t.photo_url} alt={t.name} className="h-full w-full object-cover" />
                    ) : (
                      t.name.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    {isAdmin ? (
                      <div className="space-y-1.5">
                        <input
                          value={t.name}
                          onChange={(e) => handleUpdateField(t.id, "name", e.target.value)}
                          className="w-full rounded border border-slate-300 px-2 py-1 text-sm font-semibold"
                          placeholder="Student Name"
                        />
                        <input
                          value={t.exam}
                          onChange={(e) => handleUpdateField(t.id, "exam", e.target.value)}
                          className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                          placeholder="Exam"
                        />
                        <input
                          value={t.rank_label}
                          onChange={(e) => handleUpdateField(t.id, "rank_label", e.target.value)}
                          className="w-full rounded border border-slate-300 px-2 py-1 text-xs font-semibold text-emerald-700"
                          placeholder="Rank / Selected"
                        />
                      </div>
                    ) : (
                      <>
                        <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          {t.rank_label}
                        </span>
                        <h2 className="mt-1 truncate text-base font-bold">{t.name}</h2>
                        <p className="text-sm text-slate-600">{t.exam}</p>
                      </>
                    )}
                  </div>
                </div>

                {isAdmin && (
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <label className="cursor-pointer font-medium text-indigo-600 hover:underline">
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handlePhotoUpload(t.id, e.target.files?.[0])}
                      />
                    </label>
                    <button
                      onClick={() => handleDeleteTopper(t.id)}
                      className="font-medium text-rose-600 hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

