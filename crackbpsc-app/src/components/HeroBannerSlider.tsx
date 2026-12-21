
"use client";

import React, { useState, useEffect } from "react";

export interface HeroBannerItem {
  id: string;
  badge: string;
  title: string;
  offerHighlight: string;
  offerSubtext: string;
  pills: string[];
  deadlineText: string;
  buttonText: string;
  actionTab: "PASS" | "TESTS" | "FREE" | "PYQ" | "HOME";
  colorId: string;
  posterImageUrl?: string;
}

export const BANNER_COLOR_THEMES: Record<
  string,
  { name: string; gradient: string; swatch: string; badgeBg: string; offerBg: string; btnClass: string }
> = {
  royal_festive: {
    name: "Royal Festive Purple",
    gradient: "from-[#2A0E5C] via-[#4C1D95] to-[#1E1B4B]",
    swatch: "bg-purple-800",
    badgeBg: "bg-amber-400 text-slate-950",
    offerBg: "from-amber-300 via-yellow-400 to-amber-500 text-slate-950",
    btnClass: "bg-amber-400 text-slate-950 hover:bg-amber-300",
  },
  saffron_gold: {
    name: "Saffron Gold",
    gradient: "from-[#7C2D12] via-[#C2410C] to-[#431407]",
    swatch: "bg-orange-600",
    badgeBg: "bg-yellow-300 text-slate-950",
    offerBg: "from-yellow-200 via-amber-300 to-yellow-400 text-red-950",
    btnClass: "bg-white text-orange-950 hover:bg-amber-50",
  },
  royal_indigo: {
    name: "Royal Indigo",
    gradient: "from-[#1E1B4B] via-[#1D4ED8] to-[#0F172A]",
    swatch: "bg-indigo-700",
    badgeBg: "bg-amber-400 text-slate-950",
    offerBg: "from-amber-300 via-yellow-300 to-amber-500 text-indigo-950",
    btnClass: "bg-amber-400 text-slate-950 hover:bg-amber-300",
  },
  emerald_forest: {
    name: "Emerald Forest",
    gradient: "from-[#064E3B] via-[#047857] to-[#022C22]",
    swatch: "bg-emerald-700",
    badgeBg: "bg-amber-300 text-emerald-950",
    offerBg: "from-amber-200 via-yellow-300 to-amber-400 text-emerald-950",
    btnClass: "bg-amber-300 text-emerald-950 hover:bg-amber-200",
  },
  crimson_red: {
    name: "Crimson Red",
    gradient: "from-[#881337] via-[#BE123C] to-[#4C0519]",
    swatch: "bg-red-700",
    badgeBg: "bg-amber-300 text-red-950",
    offerBg: "from-yellow-200 via-amber-300 to-yellow-400 text-red-950",
    btnClass: "bg-amber-300 text-red-950 hover:bg-amber-200",
  },
  ocean_sky: {
    name: "Ocean Sky",
    gradient: "from-[#0C4A6E] via-[#0284C7] to-[#1E1B4B]",
    swatch: "bg-sky-600",
    badgeBg: "bg-yellow-300 text-slate-950",
    offerBg: "from-yellow-200 via-amber-300 to-yellow-400 text-sky-950",
    btnClass: "bg-yellow-300 text-slate-950 hover:bg-yellow-200",
  },
  peacock_teal: {
    name: "Peacock Teal",
    gradient: "from-[#134E4A] via-[#0F766E] to-[#042F2E]",
    swatch: "bg-teal-700",
    badgeBg: "bg-amber-300 text-teal-950",
    offerBg: "from-amber-200 via-yellow-300 to-amber-400 text-teal-950",
    btnClass: "bg-white text-teal-950 hover:bg-teal-50",
  },
  sunset_pink: {
    name: "Sunset Rose",
    gradient: "from-[#831843] via-[#DB2777] to-[#3B0764]",
    swatch: "bg-pink-600",
    badgeBg: "bg-amber-200 text-pink-950",
    offerBg: "from-amber-200 via-yellow-300 to-amber-400 text-pink-950",
    btnClass: "bg-amber-300 text-pink-950 hover:bg-amber-200",
  },
  obsidian_gold: {
    name: "Obsidian Gold",
    gradient: "from-[#09090B] via-[#27272A] to-[#18181B]",
    swatch: "bg-slate-900",
    badgeBg: "bg-amber-400 text-slate-950",
    offerBg: "from-amber-300 via-yellow-400 to-amber-500 text-slate-950",
    btnClass: "bg-amber-400 text-slate-950 hover:bg-amber-300",
  },
  cobalt_blue: {
    name: "Cobalt Blue",
    gradient: "from-[#1E3A8A] via-[#2563EB] to-[#0F172A]",
    swatch: "bg-blue-700",
    badgeBg: "bg-cyan-300 text-blue-950",
    offerBg: "from-cyan-200 via-sky-300 to-cyan-400 text-blue-950",
    btnClass: "bg-white text-blue-950 hover:bg-blue-50",
  },
  olive_army: {
    name: "Olive Defence",
    gradient: "from-[#365314] via-[#14532D] to-[#1C1917]",
    swatch: "bg-lime-800",
    badgeBg: "bg-amber-400 text-stone-950",
    offerBg: "from-amber-300 via-yellow-400 to-amber-500 text-stone-950",
    btnClass: "bg-amber-400 text-stone-950 hover:bg-amber-300",
  },
  maroon_royal: {
    name: "Royal Maroon",
    gradient: "from-[#450A0A] via-[#7F1D1D] to-[#451A03]",
    swatch: "bg-rose-950",
    badgeBg: "bg-amber-300 text-rose-950",
    offerBg: "from-amber-200 via-yellow-300 to-amber-400 text-rose-950",
    btnClass: "bg-amber-300 text-rose-950 hover:bg-amber-200",
  },
  electric_violet: {
    name: "Electric Violet",
    gradient: "from-[#4C1D95] via-[#7C3AED] to-[#1E1B4B]",
    swatch: "bg-violet-700",
    badgeBg: "bg-amber-300 text-violet-950",
    offerBg: "from-amber-200 via-yellow-300 to-amber-400 text-violet-950",
    btnClass: "bg-amber-300 text-violet-950 hover:bg-amber-200",
  },
  coral_amber: {
    name: "Coral Amber",
    gradient: "from-[#B45309] via-[#EA580C] to-[#9F1239]",
    swatch: "bg-amber-500",
    badgeBg: "bg-slate-950 text-white",
    offerBg: "from-white via-amber-100 to-yellow-200 text-orange-950",
    btnClass: "bg-slate-950 text-white hover:bg-slate-800",
  },
  deep_cyan: {
    name: "Deep Cyan",
    gradient: "from-[#164E63] via-[#0E7490] to-[#0F172A]",
    swatch: "bg-cyan-700",
    badgeBg: "bg-emerald-300 text-cyan-950",
    offerBg: "from-emerald-200 via-teal-300 to-cyan-300 text-cyan-950",
    btnClass: "bg-white text-cyan-950 hover:bg-cyan-50",
  },
  magenta_berry: {
    name: "Magenta Berry",
    gradient: "from-[#701A75] via-[#A21CAF] to-[#1E1B4B]",
    swatch: "bg-fuchsia-700",
    badgeBg: "bg-yellow-300 text-fuchsia-950",
    offerBg: "from-yellow-200 via-amber-300 to-yellow-400 text-fuchsia-950",
    btnClass: "bg-yellow-300 text-fuchsia-950 hover:bg-yellow-200",
  },
  bronze_earth: {
    name: "Bronze Earth",
    gradient: "from-[#292524] via-[#78350F] to-[#1C1917]",
    swatch: "bg-amber-900",
    badgeBg: "bg-amber-300 text-stone-950",
    offerBg: "from-amber-200 via-yellow-300 to-amber-400 text-stone-950",
    btnClass: "bg-amber-300 text-stone-950 hover:bg-amber-200",
  },
  mint_jade: {
    name: "Mint Jade",
    gradient: "from-[#065F46] via-[#15803D] to-[#042F2E]",
    swatch: "bg-green-700",
    badgeBg: "bg-yellow-300 text-green-950",
    offerBg: "from-yellow-200 via-amber-300 to-yellow-400 text-green-950",
    btnClass: "bg-white text-green-950 hover:bg-green-50",
  },
};

export const DEFAULT_HERO_BANNERS: HeroBannerItem[] = [
  {
    id: "bn-1",
    badge: "CRACKBPSC SUPER PASS",
    title: "AB TAK KA SABSE BADA OFFER",
    offerHighlight: "EXTRA ₹100 OFF",
    offerSubtext: "For all BPSC, TRE, Police & Railway Aspirants",
    pills: ["52+ Exams", "6,050+ Questions", "Unlimited Attempts"],
    deadlineText: "Limited Period Offer",
    buttonText: "UNLOCK PASS NOW ›",
    actionTab: "PASS",
    colorId: "royal_festive",
  },
  {
    id: "bn-2",
    badge: "72वीं BPSC & TRE 4.0",
    title: "ALL-INDIA LIVE MOCK SERIES",
    offerHighlight: "22+ FREE TESTS",
    offerSubtext: "Latest Pattern • Bilingual Solutions • Instant AIR",
    pills: ["Full-Length Mocks", "Chapter Practice", "PYQs Included"],
    deadlineText: "Start Practicing Today",
    buttonText: "START TEST SERIES ›",
    actionTab: "TESTS",
    colorId: "royal_indigo",
  },
  {
    id: "bn-3",
    badge: "100% FREE PRACTICE ZONE",
    title: "DAILY LIVE QUIZ & FREE MOCKS",
    offerHighlight: "₹0 FREE ACCESS",
    offerSubtext: "BPSC, Bihar SI, BSSC, RRB NTPC & SSC Free Sets",
    pills: ["No Payment Needed", "Detailed Explanations", "Hindi & English"],
    deadlineText: "Open for All Students",
    buttonText: "ATTEMPT FREE ›",
    actionTab: "FREE",
    colorId: "emerald_forest",
  },
];

interface HeroBannerSliderProps {
  examLang: "HI" | "EN";
  onToggleLang: () => void;
  onNavigateTab: (tab: "PASS" | "TESTS" | "FREE" | "PYQ" | "HOME") => void;
  sbUrl?: string;
  sbKey?: string;
}

export default function HeroBannerSlider({
  examLang,
  onToggleLang,
  onNavigateTab,
  sbUrl,
  sbKey,
}: HeroBannerSliderProps) {
  const [banners, setBanners] = useState<HeroBannerItem[]>(DEFAULT_HERO_BANNERS);
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoSpeedSec, setAutoSpeedSec] = useState(4);

  useEffect(() => {
    try {
      const localRaw = localStorage.getItem("cb_hero_banners_v2");
      if (localRaw) {
        const parsed = JSON.parse(localRaw);
        if (Array.isArray(parsed.items) && parsed.items.length > 0) {
          setBanners(parsed.items);
          if (parsed.speedSec) setAutoSpeedSec(Number(parsed.speedSec) || 4);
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
            if (rows[0].value.speedSec) setAutoSpeedSec(Number(rows[0].value.speedSec) || 4);
            try {
              localStorage.setItem("cb_hero_banners_v2", JSON.stringify(rows[0].value));
            } catch {}
          }
        })
        .catch(() => {});
    }
  }, [sbUrl, sbKey]);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % banners.length);
    }, Math.max(2, autoSpeedSec) * 1000);
    return () => clearInterval(timer);
  }, [banners.length, autoSpeedSec]);

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActiveIdx((prev) => (prev + 1) % banners.length);
  };

  const prevIdx = (activeIdx - 1 + banners.length) % banners.length;
  const nextIdx = (activeIdx + 1) % banners.length;

  const renderBannerCard = (item: HeroBannerItem, isCenter: boolean) => {
    const theme = BANNER_COLOR_THEMES[item.colorId] || BANNER_COLOR_THEMES.royal_festive;

    if (item.posterImageUrl && item.posterImageUrl.trim().startsWith("http")) {
      return (
        <div
          onClick={() => isCenter && onNavigateTab(item.actionTab || "PASS")}
          className={`relative overflow-hidden rounded-2xl border border-white/20 shadow-lg cursor-pointer select-none transition-all duration-300 ${
            isCenter ? "w-full scale-100 opacity-100" : "w-full scale-95 opacity-65"
          }`}
        >
          <img
            src={item.posterImageUrl.trim()}
            alt={item.title}
            className="w-full h-[142px] sm:h-[168px] object-cover"
          />
        </div>
      );
    }

    return (
      <div
        onClick={() => isCenter && onNavigateTab(item.actionTab || "PASS")}
        className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${theme.gradient} text-white p-3.5 sm:p-4 shadow-lg border border-amber-300/30 cursor-pointer select-none transition-all duration-300 ${
          isCenter ? "w-full scale-100 opacity-100" : "w-full scale-95 opacity-60 pointer-events-none"
        }`}
      >
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 opacity-85" />
        <div className="absolute -right-8 -bottom-8 w-36 h-36 rounded-full bg-amber-400/15 blur-xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between gap-2.5">
          <div className="flex-1 min-w-0 space-y-1">
            {item.badge && (
              <span
                className={`inline-block text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md shadow-2xs ${theme.badgeBg}`}
              >
                {item.badge}
              </span>
            )}
            <h2 className="text-sm sm:text-lg font-black uppercase leading-tight tracking-tight text-white drop-shadow-xs line-clamp-2">
              {item.title}
            </h2>
            {item.offerSubtext && (
              <p className="text-[10px] sm:text-xs text-white/85 line-clamp-1">
                {item.offerSubtext}
              </p>
            )}
          </div>

          {item.offerHighlight && (
            <div
              className={`shrink-0 rounded-xl bg-gradient-to-b ${theme.offerBg} px-2.5 py-2 sm:px-3.5 sm:py-2.5 text-center shadow-md border border-white/60`}
            >
              <div className="text-[8px] font-black uppercase tracking-widest opacity-80">
                SPECIAL OFFER
              </div>
              <div className="text-xs sm:text-base font-black leading-tight tracking-tight">
                {item.offerHighlight}
              </div>
            </div>
          )}
        </div>

        {Array.isArray(item.pills) && item.pills.length > 0 && (
          <div className="relative z-10 mt-2.5 bg-black/35 border border-white/15 rounded-lg px-2 py-1 flex items-center justify-around text-[9.5px] sm:text-[11px] font-bold text-amber-200">
            {item.pills.slice(0, 3).map((pill, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-white/30">|</span>}
                <span className="truncate px-1">{pill}</span>
              </React.Fragment>
            ))}
          </div>
        )}

        <div className="relative z-10 mt-2.5 flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 bg-white/15 border border-white/20 rounded-full px-2.5 py-0.5 text-[9.5px] sm:text-[11px] font-semibold text-white/95 truncate">
            <span>⏳</span>
            <span className="truncate">{item.deadlineText || "Limited Time Offer"}</span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onNavigateTab(item.actionTab || "PASS");
            }}
            className={`shrink-0 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full font-black text-[10px] sm:text-xs uppercase tracking-wide shadow-md transition active:scale-95 ${theme.btnClass}`}
          >
            {item.buttonText || "UNLOCK NOW ›"}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onToggleLang}
          title="Change Language (भाषा बदलें)"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 transition"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
            <path
              d="M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0014.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04z"
              fill="#4285F4"
            />
            <path
              d="M18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"
              fill="#34A853"
            />
          </svg>
          <span className="text-xs font-extrabold text-slate-800">
            {examLang === "HI" ? "हिन्दी" : "English"}
          </span>
          <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded-full">
            {examLang === "HI" ? "Switch to EN" : "हिन्दी में"}
          </span>
        </button>

        <span className="text-[10px] font-bold text-slate-400">
          Tap banner to explore
        </span>
      </div>

      <div className="relative w-full overflow-hidden py-0.5">
        <div className="flex items-center justify-center gap-2">
          {banners.length > 1 && (
            <div className="hidden sm:block w-14 shrink-0 -ml-10">
              {renderBannerCard(banners[prevIdx], false)}
            </div>
          )}

          <div className="flex-1 min-w-0">
            {renderBannerCard(banners[activeIdx] || banners[0], true)}
          </div>

          {banners.length > 1 && (
            <div className="w-8 sm:w-14 shrink-0 -mr-5 sm:-mr-10">
              {renderBannerCard(banners[nextIdx], false)}
            </div>
          )}
        </div>

        {banners.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous Banner"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-white text-slate-800 shadow-md border border-slate-200 flex items-center justify-center font-black text-sm transition active:scale-90"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next Banner"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-white text-slate-800 shadow-md border border-slate-200 flex items-center justify-center font-black text-sm transition active:scale-90"
            >
              ›
            </button>
          </>
        )}
      </div>

      {banners.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 pt-0.5">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setActiveIdx(i)}
              aria-label={`Banner ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === activeIdx ? "w-5 bg-indigo-600" : "w-1.5 bg-slate-300"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

