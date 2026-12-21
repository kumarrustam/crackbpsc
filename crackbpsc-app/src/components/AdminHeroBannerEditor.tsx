"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  HeroBannerItem,
  BannerTextStyle,
  Direction9,
  OfferBoxSide,
  TEXT_STYLE_LIST,
  POSTER_108_THEMES,
  POSTER_105_ARTS,
  DEFAULT_HERO_BANNERS,
  SinglePosterBannerCard,
} from "./HeroBannerSlider";


interface AdminHeroBannerEditorProps {
  sbUrl: string;
  sbKey: string;
}

const DIRECTION_9_GRID: { id: Direction9; label: string; arrow: string }[] = [
  { id: "top-left", label: "ऊपर-बाएं", arrow: "↖" },
  { id: "top-center", label: "ऊपर-बीच", arrow: "↑" },
  { id: "top-right", label: "ऊपर-दाएं", arrow: "↗" },
  { id: "middle-left", label: "बीच-बाएं", arrow: "←" },
  { id: "center", label: "ठीक बीच", arrow: "◎" },
  { id: "middle-right", label: "बीच-दाएं", arrow: "→" },
  { id: "bottom-left", label: "नीचे-बाएं", arrow: "↙" },
  { id: "bottom-center", label: "नीचे-बीच", arrow: "↓" },
  { id: "bottom-right", label: "नीचे-दाएं", arrow: "↘" },
];

export default function AdminHeroBannerEditor({ sbUrl, sbKey }: AdminHeroBannerEditorProps) {
  const [banners, setBanners] = useState<HeroBannerItem[]>(DEFAULT_HERO_BANNERS);
  const [speedSec, setSpeedSec] = useState<number>(4);
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [artCategoryFilter, setArtCategoryFilter] = useState<string>("ALL");
  const [saving, setSaving] = useState<boolean>(false);
  const [statusMsg, setStatusMsg] = useState<string>("");

  const allRealExams = useMemo(
    () => [
      { category: "BPSC", examName: "72वीं BPSC CCE (Prelims + Mains)" },
      { category: "BPSC", examName: "BPSC TRE 4.0 (Primary 1-5)" },
      { category: "BPSC", examName: "BPSC TRE 4.0 (Middle 6-8)" },
      { category: "BPSC", examName: "BPSC TRE 4.0 (TGT 9-10)" },
      { category: "BPSC", examName: "BPSC TRE 4.0 (PGT 11-12)" },
      { category: "BPSC", examName: "BPSC Head Teacher & Headmaster" },
      { category: "BPSC", examName: "BPSC AEDO / Block Agriculture Officer" },
      { category: "Bihar Police", examName: "Bihar Police Daroga (SI)" },
      { category: "Bihar Police", examName: "Bihar Police Constable (सिपाही)" },
      { category: "Bihar Police", examName: "Bihar Prohibition SI & Constable" },
      { category: "Bihar SSC", examName: "BSSC Inter Level (10+2)" },
      { category: "Bihar SSC", examName: "BSSC CGL-4 (सहायक प्रशाखा पदाधिकारी)" },
      { category: "Bihar State", examName: "Bihar Civil Court (Clerk / Peon / Steno)" },
      { category: "Bihar State", examName: "Patna High Court Assistant" },
      { category: "Bihar State", examName: "Bihar STET Paper 1 & Paper 2" },
      { category: "Bihar State", examName: "Bihar D.El.Ed / B.Ed Entrance" },
      { category: "Railway", examName: "RRB NTPC (Graduate & Under Graduate)" },
      { category: "Railway", examName: "RRB Group D (Level-1)" },
      { category: "Railway", examName: "RRB ALP & Technician" },
      { category: "Railway", examName: "RPF Constable & Sub-Inspector" },
      { category: "SSC", examName: "SSC CGL (Tier-1 & Tier-2)" },
      { category: "SSC", examName: "SSC CHSL (10+2)" },
      { category: "SSC", examName: "SSC MTS & Havaldar" },
      { category: "SSC", examName: "SSC GD Constable" },
      { category: "Teaching", examName: "CTET Paper 1 & Paper 2" },
      { category: "Banking", examName: "IBPS PO / Clerk & SBI PO / Clerk" },
    ],
    []
  );

  const artCategories = useMemo(() => {
    const set = new Set<string>(["ALL"]);
    POSTER_105_ARTS.forEach((a) => set.add(a.category));
    return Array.from(set);
  }, []);

  const filteredArts = useMemo(() => {
    if (artCategoryFilter === "ALL") return POSTER_105_ARTS;
    return POSTER_105_ARTS.filter((a) => a.category === artCategoryFilter);
  }, [artCategoryFilter]);

  useEffect(() => {
    try {
      const localRaw = localStorage.getItem("cb_hero_banners_v4");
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

  const handleInsertLineAfter = (afterIndex: number) => {
    const existing = Array.isArray(current.extraLines) ? [...current.extraLines] : [];
    const newLine = {
      id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      text: "नई लाइन यहाँ लिखें...",
      style: "goldleaf" as BannerTextStyle,
    };
    if (afterIndex < 0) {
      existing.unshift(newLine);
    } else {
      existing.splice(afterIndex + 1, 0, newLine);
    }
    updateField("extraLines", existing);
  };

  const handleUpdateLine = (lineIdx: number, text: string, style?: BannerTextStyle) => {
    const existing = Array.isArray(current.extraLines) ? [...current.extraLines] : [];
    if (!existing[lineIdx]) return;
    existing[lineIdx] = {
      ...existing[lineIdx],
      text,
      style: style ?? existing[lineIdx].style,
    };
    updateField("extraLines", existing);
  };

  const handleRemoveLine = (lineIdx: number) => {
    const existing = (current.extraLines || []).filter((_, i) => i !== lineIdx);
    updateField("extraLines", existing);
  };

  const handleAddPill = () => {
    const nextPills = [...(current.pills || []), "New Highlight"];
    updateField("pills", nextPills);
  };

  const handleUpdatePill = (pillIdx: number, val: string) => {
    const nextPills = [...(current.pills || [])];
    nextPills[pillIdx] = val;
    updateField("pills", nextPills);
  };

  const handleRemovePill = (pillIdx: number) => {
    const nextPills = (current.pills || []).filter((_, i) => i !== pillIdx);
    updateField("pills", nextPills);
  };

  const handleResetCurrentToZero = () => {
    setBanners((prev) =>
      prev.map((item, i) =>
        i === selectedIdx
          ? {
              ...item,
              badge: "",
              title: "",
              titleStyle: "festive",
              extraLines: [],
              offerTopLabel: "",
              offerHighlight: "",
              offerSubtext: "",
              pills: [],
              deadlineText: "",
              buttonText: "",
              customUrl: "",
              posterImageUrl: "",
              artId: "art_main_0",
              direction: "middle-left",
              offerSide: "right",
            }
          : item
      )
    );
    setStatusMsg("0️⃣ वर्तमान बैनर शून्य (Clear) कर दिया गया है—अब आप शुरू से नया लिख सकते हैं।");
  };

 
  const handleAddBanner = () => {
    const newItem: HeroBannerItem = {
      id: `bn-${Date.now()}`,
      badge: "NEW SPECIAL OFFER",
      title: "नया बैनर शीर्षक यहाँ लिखें",
      titleStyle: "festive",
      extraLines: [
        { id: `ln-${Date.now()}`, text: "सभी 52+ परीक्षाओं के मॉक टेस्ट व PYQs", style: "goldleaf" },
      ],
      offerTopLabel: "EXTRA",
      offerHighlight: "₹100 OFF",
      offerSubtext: "Limited Time Special Discount",
      pills: ["52+ Exams", "6,050+ Questions", "Unlimited Attempts"],
      deadlineText: "Limited Period Offer",
      buttonText: "UNLOCK PASS NOW ›",
      actionTab: "PASS",
      targetExam: "",
      customUrl: "",
      colorId: "theme_0_0",
      artId: "art_sparkle_14",
      direction: "middle-left",
      offerSide: "right",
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
      localStorage.setItem("cb_hero_banners_v4", JSON.stringify(payload));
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
          setStatusMsg("✅ सभी बैनर लाइव सेव हो गए! अब सभी छात्रों को हूबहू ऐसा ही दिखेगा।");
        } else {
          setStatusMsg("✅ लोकल डिवाइस पर सेव हो गया।");
        }
      } catch {
        setStatusMsg("✅ लोकल डिवाइस पर सेव हो गया।");
      }
    } else {
      setStatusMsg("✅ सभी बैनर सेव हो गए!");
    }
    setSaving(false);
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-indigo-200 p-4 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-black text-sm sm:text-base text-slate-900">
            🎨 VIP Poster &amp; Banner Designer Studio (108 Colors • 20 Styles • 105+ Arts)
          </h3>
          <p className="text-[11px] text-slate-500">
            हर लाइन के नीचे (+) से नई लाइन जोड़ें, 9 दिशाओं में सेट करें और नीचे लाइव प्रिव्यू देखें
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetCurrentToZero}
            title="सब कुछ शून्य (खाली) करके शुरू से लिखें"
            className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-950 font-black text-xs border border-amber-300"
          >
            0 (Clear / Reset)
          </button>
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

      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedIdx(i)}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition ${
                selectedIdx === i
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              Slide #{i + 1}
            </button>
          ))}
          <button
            type="button"
            onClick={handleAddBanner}
            className="w-8 h-8 rounded-xl bg-indigo-600 text-white font-black text-sm flex items-center justify-center shrink-0"
          >
            +
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleMoveBanner(-1)}
            disabled={selectedIdx === 0}
            className="px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold disabled:opacity-40"
          >
            ← Left
          </button>
          <button
            type="button"
            onClick={() => handleMoveBanner(1)}
            disabled={selectedIdx === banners.length - 1}
            className="px-2 py-1 rounded-lg bg-white border border-slate-200 font-bold disabled:opacity-40"
          >
            Right →
          </button>
          <select
            value={speedSec}
            onChange={(e) => setSpeedSec(Number(e.target.value))}
            className="border border-slate-300 rounded-lg px-2 py-1 font-bold text-slate-800 bg-white"
          >
            <option value={3}>3s Speed</option>
            <option value={4}>4s Speed</option>
            <option value={5}>5s Speed</option>
            <option value={7}>7s Speed</option>
          </select>
        </div>
      </div>

      {current && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 p-3.5 space-y-3 bg-slate-50/60">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center">
                1
              </span>
              <h4 className="font-black text-xs sm:text-sm text-slate-900">
                दिशा और लेआउट सेट करें (9 Directions &amp; Offer Box Side)
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] font-bold text-slate-600 mb-1.5">
                  🧭 लिखावट की दिशा चुनें (ऊपर / नीचे / बाएं / दाएं / बीच):
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {DIRECTION_9_GRID.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => updateField("direction", d.id)}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold border transition flex items-center justify-center gap-1 ${
                        (current.direction || "middle-left") === d.id
                          ? "bg-indigo-600 text-white border-indigo-700 shadow-2xs"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      <span>{d.arrow}</span>
                      <span>{d.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold text-slate-600 mb-1.5">
                  🎁 ऑफर बॉक्स (EXTRA ₹100 OFF) कहाँ दिखे?
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: "left", label: "बाएं तरफ (Left)" },
                      { id: "right", label: "दाएं तरफ (Right)" },
                      { id: "hidden", label: "छिपाएं (Hide)" },
                    ] as { id: OfferBoxSide; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField("offerSide", opt.id)}
                      className={`py-2 px-2 rounded-lg text-[11px] font-extrabold border transition ${
                        (current.offerSide || "right") === opt.id
                          ? "bg-amber-500 text-slate-950 border-amber-600 shadow-2xs"
                          : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-3.5 space-y-3 bg-slate-50/60">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center">
                2
              </span>
              <h4 className="font-black text-xs sm:text-sm text-slate-900">
                108 3D रंगीन थीम और 105+ पर्व / देवी-देवता / आतिशबाज़ी चुनें
              </h4>
            </div>

            <div>
              <div className="text-[11px] font-bold text-slate-600 mb-1.5">
                🌈 108 3D-Glow पोस्टर रंग (एक क्लिक में रंग बदलें):
              </div>
              <div className="max-h-32 overflow-y-auto grid grid-cols-9 sm:grid-cols-12 gap-1.5 p-2 bg-white rounded-xl border border-slate-200">
                {POSTER_108_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => updateField("colorId", t.id)}
                    title={t.name}
                    className={`h-7 rounded-lg ${t.bgClass} border transition flex items-center justify-center ${
                      current.colorId === t.id
                        ? "border-slate-950 scale-110 ring-2 ring-indigo-600 z-10"
                        : "border-white/60 opacity-90 hover:opacity-100"
                    }`}
                  >
                    {current.colorId === t.id && (
                      <span className="text-white text-[10px] font-black drop-shadow">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-1.5">
                <span className="text-[11px] font-bold text-slate-600">
                  🪔 105+ पर्व, देवी-देवता और बैकग्राउंड प्रतीक (क्लिक करते ही पीछे दिखेगा):
                </span>
                <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-0.5">
                  {artCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setArtCategoryFilter(cat)}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold whitespace-nowrap ${
                        artCategoryFilter === cat
                          ? "bg-indigo-600 text-white"
                          : "bg-white text-slate-600 border border-slate-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-40 overflow-y-auto grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-2 bg-white rounded-xl border border-slate-200">
                {filteredArts.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => updateField("artId", art.id)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-left text-[11px] font-bold border transition ${
                      (current.artId || "art_main_0") === art.id
                        ? "bg-amber-50 border-amber-500 text-amber-950 shadow-2xs"
                        : "bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    <span className="text-base shrink-0">{art.symbol}</span>
                    <span className="truncate">{art.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

         
          <div className="rounded-2xl border border-slate-200 p-3.5 space-y-3 bg-slate-50/60">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center">
                  3
                </span>
                <h4 className="font-black text-xs sm:text-sm text-slate-900">
                  शीर्षक, 20 लिखने के स्टाइल और हर लाइन के नीचे (+) बटन
                </h4>
              </div>
              <button
                type="button"
                onClick={() => handleInsertLineAfter((current.extraLines?.length || 0) - 1)}
                className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-extrabold text-[11px]"
              >
                + Add Extra Line
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  ऊपर का बैज (Top Badge)
                </label>
                <input
                  type="text"
                  value={current.badge}
                  onChange={(e) => updateField("badge", e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold bg-white"
                />
              </div>

              <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <label className="font-extrabold text-slate-800">
                    मुख्य शीर्षक (Main Title)
                  </label>
                  <select
                    value={current.titleStyle || "festive"}
                    onChange={(e) => updateField("titleStyle", e.target.value as BannerTextStyle)}
                    className="border border-indigo-200 rounded-lg px-2 py-1 text-[11px] font-bold text-indigo-800 bg-indigo-50"
                  >
                    {TEXT_STYLE_LIST.map((st) => (
                      <option key={st.id} value={st.id}>
                        {st.label}
                      </option>
                    ))}
                  </select>
                </div>
                <input
                  type="text"
                  value={current.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleInsertLineAfter(-1)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-extrabold text-[11px] border border-indigo-200"
                  >
                    + इसके नीचे नई लाइन जोड़ें
                  </button>
                </div>
              </div>

              {(current.extraLines || []).map((line, lIdx) => (
                <div
                  key={line.id}
                  className="bg-white p-2.5 rounded-xl border border-indigo-100 space-y-1.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="font-bold text-indigo-700 text-[11px]">
                      Extra Line #{lIdx + 1}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <select
                        value={line.style}
                        onChange={(e) =>
                          handleUpdateLine(lIdx, line.text, e.target.value as BannerTextStyle)
                        }
                        className="border border-slate-200 rounded-lg px-2 py-0.5 text-[10.5px] font-bold bg-slate-50"
                      >
                        {TEXT_STYLE_LIST.map((st) => (
                          <option key={st.id} value={st.id}>
                            {st.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRemoveLine(lIdx)}
                        className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[11px]"
                      >
                        × हटाएं
                      </button>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={line.text}
                    onChange={(e) => handleUpdateLine(lIdx, e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-semibold"
                  />
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleInsertLineAfter(lIdx)}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-extrabold text-[11px] border border-indigo-200"
                    >
                      + इसके नीचे नई लाइन जोड़ें
                    </button>
                  </div>
                </div>
              ))}

              <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-1.5">
                <label className="font-bold text-slate-700 block">
                  उप-शीर्षक / विवरण (Subtitle)
                </label>
                <input
                  type="text"
                  value={current.offerSubtext}
                  onChange={(e) => updateField("offerSubtext", e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => handleInsertLineAfter((current.extraLines?.length || 0) - 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-extrabold text-[11px] border border-indigo-200"
                  >
                    + ऊपर एक्स्ट्रा लाइन जोड़ें
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-3.5 space-y-3 bg-slate-50/60">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center">
                4
              </span>
              <h4 className="font-black text-xs sm:text-sm text-slate-900">
                ऑफर बॉक्स और बीच की हाइलाइट पट्टी (+ Points)
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  ऑफर बॉक्स की ऊपर वाली लाइन (जैसे EXTRA)
                </label>
                <input
                  type="text"
                  value={current.offerTopLabel || ""}
                  onChange={(e) => updateField("offerTopLabel", e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  बड़ा ऑफर टेक्स्ट (जैसे ₹100 OFF)
                </label>
                <input
                  type="text"
                  value={current.offerHighlight}
                  onChange={(e) => updateField("offerHighlight", e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-black"
                />
              </div>
            </div>

            <div className="bg-white p-2.5 rounded-xl border border-slate-200 space-y-2">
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
                      onChange={(e) => handleUpdatePill(pIdx, e.target.value)}
                      className="flex-1 border border-slate-300 rounded-lg px-2 py-1 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePill(pIdx)}
                      className="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 font-bold text-xs shrink-0"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 p-3.5 space-y-3 bg-slate-50/60">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs flex items-center justify-center">
                5
              </span>
              <h4 className="font-black text-xs sm:text-sm text-slate-900">
                बटन, असली 52+ परीक्षा / पास कनेक्शन और वेब लिंक
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">नीचे डेडलाइन टेक्स्ट</label>
                <input
                  type="text"
                  value={current.deadlineText}
                  onChange={(e) => updateField("deadlineText", e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">बटन का नाम</label>
                <input
                  type="text"
                  value={current.buttonText}
                  onChange={(e) => updateField("buttonText", e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  🔗 बैनर दबाने पर कौन-सा मुख्य सेक्शन खुले?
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
                  <option value="FREE">FREE (100% फ्री टेस्ट पेज)</option>
                  <option value="PYQ">PYQ (पिछले वर्षों के प्रश्नपत्र)</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  🎯 या किसी खास असली परीक्षा पर सीधे जाएं (52+ Exams):
                </label>
                <select
                  value={current.targetExam || ""}
                  onChange={(e) => {
                    updateField("targetExam", e.target.value);
                    if (e.target.value) updateField("actionTab", "TESTS");
                  }}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 font-bold bg-white"
                >
                  <option value="">-- सामान्य टैब खोलें (कोई खास परीक्षा नहीं) --</option>
                  {allRealExams.map((ex, idx) => (
                    <option key={`${ex.examName}-${idx}`} value={ex.examName}>
                      {ex.examName} ({ex.category})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  🌐 कस्टम बाहरी लिंक URL (वैकल्पिक — YouTube/Telegram/Web)
                </label>
                <input
                  type="text"
                  placeholder="https://... (खाली छोड़ें तो ऊपर चुना गया पेज खुलेगा)"
                  value={current.customUrl || ""}
                  onChange={(e) => updateField("customUrl", e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-[11px]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  🖼️ कस्टम पोस्टर इमेज URL (वैकल्पिक)
                </label>
                <input
                  type="text"
                  placeholder="https://... (खाली छोड़ें तो डिज़ाइन कार्ड दिखेगा)"
                  value={current.posterImageUrl || ""}
                  onChange={(e) => updateField("posterImageUrl", e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-[11px]"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/40 p-3.5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-800">
                👁️ Live Student View Preview (छात्रों को हूबहू ऐसा ही कार्ड दिखेगा):
              </span>
              <button
                type="button"
                onClick={() => handleDeleteBanner(selectedIdx)}
                className="text-xs font-bold text-rose-600 hover:text-rose-700 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200"
              >
                🗑️ यह स्लाइड हटाएं
              </button>
            </div>
            <SinglePosterBannerCard item={current} />
          </div>
        </div>
      )}
    </div>
  );
}

      
