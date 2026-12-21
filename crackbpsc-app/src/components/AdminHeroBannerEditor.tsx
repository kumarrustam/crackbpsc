
"use client";

import React, { useState, useEffect } from "react";
import {
  HeroBannerItem,
  BANNER_COLOR_THEMES,
  DEFAULT_HERO_BANNERS,
} from "./HeroBannerSlider";

interface AdminHeroBannerEditorProps {
  sbUrl: string;
  sbKey: string;
}

export default function AdminHeroBannerEditor({ sbUrl, sbKey }: AdminHeroBannerEditorProps) {
  const [banners, setBanners] = useState<HeroBannerItem[]>(DEFAULT_HERO_BANNERS);
  const [speedSec, setSpeedSec] = useState<number>(4);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>("");

  useEffect(() => {
    try {
      const localRaw = localStorage.getItem("cb_hero_banners_v2");
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (Array.isArray(parsed.items) && parsed.items.length > 0) {
          setBanners(parsed.items);
          if (parsed.speedSec) setSpeedSec(Number(parsed.speedSec) || 4);
        }
      }
    } catch {}

    if (sbUrl && sbKey) {
      fetch(`${sbUrl}/rest/v1/app_settings?key=eq.hero_banners&select=value`, {
        headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((rows) => {
          if (Array.isArray(rows) && rows[0]?.value?.items?.length > 0) {
            setBanners(rows[0].value.items);
            if (rows[0].value.speedSec) setSpeedSec(Number(rows[0].value.speedSec) || 4);
          }
        })
        .catch(() => {});
    }
  }, [sbUrl, sbKey]);

  const current = banners[selectedIdx] || banners[0];

  const updateField = <K extends keyof HeroBannerItem>(key: K, val: HeroBannerItem[K]) => {
    setBanners((prev) =>
      prev.map((item, i) => (i === selectedIdx ? { ...item, [key]: val } : item))
    );
  };

  const updatePill = (pillIdx: number, val: string) => {
    const nextPills = [...(current.pills || [])];
    nextPills[pillIdx] = val;
    updateField("pills", nextPills);
  };

  const handleAddPill = () => {
    const nextPills = [...(current.pills || []), "New Highlight"];
    updateField("pills", nextPills);
  };

  const handleRemovePill = (pillIdx: number) => {
    const nextPills = (current.pills || []).filter((_, i) => i !== pillIdx);
    updateField("pills", nextPills);
  };

  const handleAddBanner = () => {
    const newItem: HeroBannerItem = {
      id: `bn-${Date.now()}`,
      badge: "NEW SPECIAL OFFER",
      title: "नया बैनर शीर्षक यहाँ लिखें",
      offerHighlight: "EXTRA ₹100 OFF",
      offerSubtext: "सभी परीक्षाओं के मॉक टेस्ट व PYQs उपलब्ध",
      pills: ["52+ Exams", "6,050+ Questions", "Unlimited Attempts"],
      deadlineText: "Limited Time Offer",
      buttonText: "UNLOCK PASS NOW ›",
      actionTab: "PASS",
      colorId: "royal_festive",
    };
    const updated = [...banners, newItem];
    setBanners(updated);
    setSelectedIdx(updated.length - 1);
  };

  const handleMoveBanner = (dir: -1 | 1) => {
    const target = selectedIdx + dir;
    if (target < 0 || target >= banners.length) return;
    const copy = [...banners];
    const [moved] = copy.splice(selectedIdx, 1);
    copy.splice(target, 0, moved);
    setBanners(copy);
    setSelectedIdx(target);
  };

  const handleDeleteBanner = (idx: number) => {
    if (banners.length <= 1) {
      setStatusMsg("⚠️ कम से कम 1 बैनर होना ज़रूरी है।");
      return;
    }
    const updated = banners.filter((_, i) => i !== idx);
    setBanners(updated);
    setSelectedIdx(Math.max(0, idx - 1));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    setStatusMsg("");
    const payload = { items: banners, speedSec };
    try {
      localStorage.setItem("cb_hero_banners_v2", JSON.stringify(payload));
    } catch {}

    if (sbUrl && sbKey) {
      try {
        const res = await fetch(`${sbUrl}/rest/v1/app_settings`, {
          method: "POST",
          headers: {
            apikey: sbKey,
            Authorization: `Bearer ${sbKey}`,
            "Content-Type": "application/json",
            Prefer: "resolution=merge-duplicates",
          },
          body: JSON.stringify({ key: "hero_banners", value: payload }),
        });
        if (res.ok) {
          setStatusMsg("✅ सभी बैनर लाइव सेव हो गए! अब सभी छात्रों को दिखेंगे।");
        } else {
          setStatusMsg("✅ लोकल सेव हो गया (Supabase पर सेव के लिए app_settings जांचें)।");
        }
      } catch {
        setStatusMsg("✅ लोकल डिवाइस पर सेव हो गया।");
      }
    } else {
      setStatusMsg("✅ सभी बैनर सेव हो गए!");
    }
    setSaving(false);
  };

  const activeTheme =
    BANNER_COLOR_THEMES[current?.colorId] || BANNER_COLOR_THEMES.royal_festive;

  return (
    <div className="bg-white rounded-2xl border-2 border-indigo-200 p-4 shadow-sm space-y-4">
      {/* हेडर बार */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-black text-sm sm:text-base text-slate-900">
            🎨 Home Scrolling Banners &amp; Offers Studio
          </h3>
          <p className="text-[11px] text-slate-500">
            मल्टीपल बैनर जोड़ें (+), 18 रंगों में से चुनें और पास/टेस्ट पेज से जोड़ें
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddBanner}
            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-xs"
          >
            + Add Banner
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs shadow-xs"
          >
            {saving ? "Saving..." : "💾 Save & Publish Live"}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold px-3 py-2 rounded-xl">
          {statusMsg}
        </div>
      )}

      {/* बैनर स्लाइड टैब्स + स्क्रॉल स्पीड */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedIdx(i)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                selectedIdx === i
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              Slide #{i + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={handleAddBanner}
            title="नया स्लाइड जोड़ें"
            className="w-8 h-8 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 font-black text-sm flex items-center justify-center shrink-0"
          >
            +
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="font-bold text-slate-600">Speed:</span>
          <select
            value={speedSec}
            onChange={(e) => setSpeedSec(Number(e.target.value))}
            className="border border-slate-300 rounded-lg px-2 py-1 font-bold text-slate-800 bg-white"
          >
            <option value={3}>3 Sec</option>
            <option value={4}>4 Sec</option>
            <option value={5}>5 Sec</option>
            <option value={7}>7 Sec</option>
          </select>
        </div>
      </div>

      {current && (
        <div className="space-y-3">
          {/* लाइव प्रीव्यू कार्ड */}
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
              Live Preview (Slide #{selectedIdx + 1}):
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleMoveBanner(-1)}
                disabled={selectedIdx === 0}
                className="px-2 py-0.5 rounded bg-slate-100 text-xs font-bold disabled:opacity-40"
              >
                ← Move Left
              </button>
              <button
                type="button"
                onClick={() => handleMoveBanner(1)}
                disabled={selectedIdx === banners.length - 1}
                className="px-2 py-0.5 rounded bg-slate-100 text-xs font-bold disabled:opacity-40"
              >
                Move Right →
              </button>
            </div>
          </div>

          <div
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${activeTheme.gradient} text-white p-3.5 shadow-md border border-amber-300/30`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="space-y-1">
                <span
                  className={`inline-block text-[9px] font-black uppercase px-2 py-0.5 rounded ${activeTheme.badgeBg}`}
                >
                  {current.badge || "OFFER"}
                </span>
                <h4 className="text-sm sm:text-base font-black uppercase leading-tight">
                  {current.title || "Banner Title"}
                </h4>
                <p className="text-[10px] text-white/85">{current.offerSubtext}</p>
              </div>
              {current.offerHighlight && (
                <div
                  className={`shrink-0 rounded-xl bg-gradient-to-b ${activeTheme.offerBg} px-3 py-2 text-center shadow`}
                >
                  <div className="text-[8px] font-black uppercase opacity-80">SPECIAL OFFER</div>
                  <div className="text-xs sm:text-sm font-black">{current.offerHighlight}</div>
                </div>
              )}
            </div>
            <div className="mt-2 bg-black/35 rounded-lg px-2 py-1 flex items-center justify-around text-[10px] font-bold text-amber-200">
              {(current.pills || []).map((p, idx) => (
                <span key={idx}>{p}</span>
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[10px] bg-white/15 px-2.5 py-0.5 rounded-full">
                ⏳ {current.deadlineText}
              </span>
              <span className={`px-3 py-1 rounded-full font-black text-[10px] ${activeTheme.btnClass}`}>
                {current.buttonText}
              </span>
            </div>
          </div>

          {/* 18 मल्टी-कलर थीम पिकर */}
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-800">
                🎨 बैनर का रंग चुनें (18 Multi-Color Themes):
              </span>
              <span className="text-[11px] font-bold text-indigo-600">{activeTheme.name}</span>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
              {Object.entries(BANNER_COLOR_THEMES).map(([id, t]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => updateField("colorId", id)}
                  title={t.name}
                  className={`h-8 rounded-lg bg-gradient-to-r ${t.gradient} border-2 transition flex items-center justify-center ${
                    current.colorId === id
                      ? "border-slate-950 scale-105 ring-2 ring-indigo-500"
                      : "border-white/70 opacity-85 hover:opacity-100"
                  }`}
                >
                  {current.colorId === id && (
                    <span className="text-white text-xs font-black drop-shadow">✓</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* कस्टमाइज़ेबल टेक्स्ट बॉक्स + एक्स्ट्रा बिंदु जोड़ने के लिए + बटन */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">ऊपर का बैज (Top Badge)</label>
              <input
                type="text"
                value={current.badge}
                onChange={(e) => updateField("badge", e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                बड़ा ऑफर बॉक्स (जैसे EXTRA ₹100 OFF)
              </label>
              <input
                type="text"
                value={current.offerHighlight}
                onChange={(e) => updateField("offerHighlight", e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">
                मुख्य शीर्षक (Main Title)
              </label>
              <input
                type="text"
                value={current.title}
                onChange={(e) => updateField("title", e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="font-bold text-slate-700 block mb-1">
                उप-शीर्षक / विवरण (Subtitle)
              </label>
              <input
                type="text"
                value={current.offerSubtext}
                onChange={(e) => updateField("offerSubtext", e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
              />
            </div>

            {/* बीच की हाइलाइट पट्टी में एक्स्ट्रा बिंदु जोड़ने का + बटन */}
            <div className="sm:col-span-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-extrabold text-slate-700 text-xs">
                  बीच की हाइलाइट पट्टी के बिंदु (Highlights)
                </span>
                <button
                  type="button"
                  onClick={handleAddPill}
                  className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold text-[11px]"
                >
                  + Add Point
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(current.pills || []).map((pillText, pIdx) => (
                  <div key={pIdx} className="flex items-center gap-1">
                    <input
                      type="text"
                      value={pillText}
                      onChange={(e) => updatePill(pIdx, e.target.value)}
                      className="flex-1 border border-slate-300 rounded-lg px-2 py-1 text-[11px] bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePill(pIdx)}
                      title="हटाएं"
                      className="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 font-bold text-xs shrink-0"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                नीचे डेडलाइन टेक्स्ट (Deadline)
              </label>
              <input
                type="text"
                value={current.deadlineText}
                onChange={(e) => updateField("deadlineText", e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">बटन का नाम (Button Text)</label>
              <input
                type="text"
                value={current.buttonText}
                onChange={(e) => updateField("buttonText", e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                बैनर दबाने पर कौन-सा सेक्शन खुले? (100% Connected)
              </label>
              <select
                value={current.actionTab}
                onChange={(e) =>
                  updateField("actionTab", e.target.value as HeroBannerItem["actionTab"])
                }
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold bg-white"
              >
                <option value="PASS">PASS (पास खरीदने वाला पेज)</option>
                <option value="TESTS">TESTS (सभी टेस्ट सीरीज पेज)</option>
                <option value="FREE">FREE (फ्री टेस्ट पेज)</option>
                <option value="PYQ">PYQ (पिछले वर्षों के प्रश्नपत्र)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">
                कस्टम पोस्टर इमेज URL (वैकल्पिक)
              </label>
              <input
                type="text"
                placeholder="https://... (खाली छोड़ें तो डिज़ाइन कार्ड दिखेगा)"
                value={current.posterImageUrl || ""}
                onChange={(e) => updateField("posterImageUrl", e.target.value)}
                className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-[11px]"
              />
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={() => handleDeleteBanner(selectedIdx)}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 px-3 py-1 rounded-lg bg-rose-50 border border-rose-200"
            >
              🗑️ इस बैनर को हटाएं
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

      
