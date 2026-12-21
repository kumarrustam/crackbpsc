"use client";
import React, { useState, useEffect, useRef } from "react";

export type BannerTextStyle =
  | "blockbuster"
  | "festive"
  | "neon"
  | "hindi"
  | "stamp"
  | "sunset"
  | "chrome"
  | "fire"
  | "emerald"
  | "cyber"
  | "editorial"
  | "impact"
  | "hollow"
  | "retro"
  | "goldleaf"
  | "cinematic"
  | "badgepill"
  | "speed"
  | "modern"
  | "navy_gold";

export type Direction9 =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "center"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export type OfferBoxSide = "right" | "left" | "hidden";

export interface BannerTextLine {
  id: string;
  text: string;
  style: BannerTextStyle;
}

export interface HeroBannerItem {
  id: string;
  badge: string;
  title: string;
  titleStyle?: BannerTextStyle;
  extraLines: BannerTextLine[];
  offerTopLabel: string;
  offerHighlight: string;
  offerSubtext: string;
  pills: string[];
  deadlineText: string;
  buttonText: string;
  actionTab: "PASS" | "TESTS" | "FREE" | "PYQ" | "HOME";
  targetExam?: string;
  customUrl?: string;
  colorId: string;
  artId?: string;
  direction?: Direction9;
  offerSide?: OfferBoxSide;
  posterImageUrl?: string;
}

export const TEXT_STYLE_LIST: { id: BannerTextStyle; label: string; className: string }[] = [
  { id: "blockbuster", label: "1. Blockbuster 3D Gold", className: "font-black italic uppercase tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white via-amber-100 to-amber-400 drop-shadow-[0_2px_6px_rgba(0,0,0,0.75)]" },
  { id: "festive", label: "2. Festive Sparkle Bold", className: "font-black uppercase tracking-tight text-white drop-shadow-[0_2px_5px_rgba(0,0,0,0.7)]" },
  { id: "neon", label: "3. Neon Electric Glow", className: "font-black uppercase tracking-wide text-cyan-100 drop-shadow-[0_0_12px_rgba(34,211,238,0.85)]" },
  { id: "hindi", label: "4. Royal Hindi Devanagari", className: "font-extrabold leading-snug text-amber-100 drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]" },
  { id: "stamp", label: "5. Super Sale Stamp Box", className: "font-black uppercase bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded-md inline-block shadow" },
  { id: "sunset", label: "6. Gradient Sunset Glow", className: "font-black uppercase text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-pink-200 to-amber-300 drop-shadow" },
  { id: "chrome", label: "7. Metallic Silver 3D", className: "font-black uppercase tracking-wide text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-200 to-slate-400 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" },
  { id: "fire", label: "8. Fire Red & Yellow", className: "font-black uppercase text-yellow-300 drop-shadow-[0_2px_0_#991b1b]" },
  { id: "emerald", label: "9. Emerald Mint Glow", className: "font-black uppercase text-emerald-200 drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]" },
  { id: "cyber", label: "10. Cyber Cyan 3D", className: "font-black uppercase tracking-wider text-sky-200 drop-shadow-[2px_2px_0_#0369a1]" },
  { id: "editorial", label: "11. Classic Royal Serif", className: "font-serif font-black tracking-normal text-amber-100 drop-shadow" },
  { id: "impact", label: "12. Cinema Poster Impact", className: "font-black uppercase tracking-tighter scale-y-110 text-white drop-shadow-[0_3px_6px_rgba(0,0,0,0.8)]" },
  { id: "hollow", label: "13. Highlighted Ribbon", className: "font-black uppercase bg-black/45 border border-amber-300/60 text-amber-200 px-2.5 py-0.5 rounded-lg inline-block" },
  { id: "retro", label: "14. Double Shadow Retro", className: "font-black uppercase text-white drop-shadow-[2px_2px_0_#f59e0b]" },
  { id: "goldleaf", label: "15. Luxury Gold Leaf", className: "font-black uppercase text-amber-300 drop-shadow-[0_2px_8px_rgba(251,191,36,0.75)]" },
  { id: "cinematic", label: "16. Wide Cinematic", className: "font-extrabold uppercase tracking-[0.14em] text-white/95 drop-shadow" },
  { id: "badgepill", label: "17. White Pill Contrast", className: "font-black uppercase bg-white text-slate-950 px-3 py-0.5 rounded-full inline-block shadow-md" },
  { id: "speed", label: "18. Speed Action Italic", className: "font-black italic uppercase tracking-wide text-yellow-200 drop-shadow" },
  { id: "modern", label: "19. Clean Modern Bold", className: "font-bold tracking-normal text-white/95" },
  { id: "navy_gold", label: "20. Royal Dark & Gold", className: "font-black uppercase bg-slate-950/80 border border-amber-400 text-amber-300 px-2.5 py-0.5 rounded-md inline-block" },
];

export const getTextStyleClass = (style?: BannerTextStyle) => {
  const found = TEXT_STYLE_LIST.find((s) => s.id === style);
  return found ? found.className : TEXT_STYLE_LIST[1].className;
};

const BASE_GRADIENTS: [string, string, string][] = [
  ["Royal Festive Purple", "from-[#22094E] via-[#4C1D95] to-[#170F38]", "#f59e0b"],
  ["Saffron Blockbuster", "from-[#6B1D0A] via-[#C2410C] to-[#3B0D06]", "#fde047"],
  ["Blockbuster Blue", "from-[#0C1D4A] via-[#1D4ED8] to-[#08122E]", "#38bdf8"],
  ["Emerald Royal", "from-[#043927] via-[#047857] to-[#022118]", "#6ee7b7"],
  ["Crimson Festival", "from-[#6E0D25] via-[#BE123C] to-[#3B0412]", "#fda4af"],
  ["Ocean Electric", "from-[#083344] via-[#0284C7] to-[#172554]", "#7dd3fc"],
  ["Peacock Jewel", "from-[#0D3B38] via-[#0F766E] to-[#042321]", "#5eead4"],
  ["Magenta Sparkle", "from-[#6B1137] via-[#DB2777] to-[#2E064E]", "#f472b6"],
  ["Black & Gold VIP", "from-[#09090B] via-[#27272A] to-[#09090B]", "#fbbf24"],
  ["Cobalt Super", "from-[#172554] via-[#2563EB] to-[#090D16]", "#60a5fa"],
  ["Olive Defence", "from-[#2A400F] via-[#14532D] to-[#141210]", "#bef264"],
  ["Royal Maroon", "from-[#3B0707] via-[#7F1D1D] to-[#361302]", "#fca5a5"],
  ["Neon Violet", "from-[#3B0764] via-[#7C3AED] to-[#1E1B4B]", "#c084fc"],
  ["Fire Coral", "from-[#9A3412] via-[#EA580C] to-[#881337]", "#fdba74"],
  ["Deep Turquoise", "from-[#0E3A47] via-[#0E7490] to-[#081226]", "#22d3ee"],
  ["Berry Glow", "from-[#58105C] via-[#A21CAF] to-[#17123B]", "#e879f9"],
  ["Imperial Bronze", "from-[#1F1C1B] via-[#78350F] to-[#141210]", "#fbbf24"],
  ["Jade Victory", "from-[#044735] via-[#15803D] to-[#03241E]", "#4ade80"],
];

const VARIANT_MODIFIERS: { suffix: string; dir: string; extra: string }[] = [
  { suffix: "3D Spotlight", dir: "bg-gradient-to-br", extra: "" },
  { suffix: "Radial Glow", dir: "bg-gradient-to-r", extra: " saturate-125" },
  { suffix: "Deep Velour", dir: "bg-gradient-to-tr", extra: " contrast-125" },
  { suffix: "Stage Beam", dir: "bg-gradient-to-b", extra: " brightness-110" },
  { suffix: "Festive Shine", dir: "bg-gradient-to-tl", extra: " saturate-150" },
  { suffix: "Midnight Luxe", dir: "bg-gradient-to-l", extra: " contrast-110" },
];

export interface PosterColorTheme {
  id: string;
  name: string;
  bgClass: string;
  glowHex: string;
}

export const POSTER_108_THEMES: PosterColorTheme[] = VARIANT_MODIFIERS.flatMap((mod, mIdx) =>
  BASE_GRADIENTS.map(([baseName, grad, glowHex], bIdx) => ({
    id: `theme_${mIdx}_${bIdx}`,
    name: `${baseName} (${mod.suffix})`,
    bgClass: `${mod.dir} ${grad}${mod.extra}`,
    glowHex,
  }))
);

export const getPosterTheme = (colorId?: string): PosterColorTheme => {
  return POSTER_108_THEMES.find((t) => t.id === colorId) || POSTER_108_THEMES[0];
};

export interface PosterArtItem {
  id: string;
  category: string;
  label: string;
  symbol: string;
  svgKind:
    | "none"
    | "krishna_flute"
    | "only_flute"
    | "peacock_feather"
    | "flute_feather"
    | "dahi_handi"
    | "shiva_trishul"
    | "trishul_damru"
    | "only_damru"
    | "only_trishul"
    | "shivling"
    | "saraswati_veena"
    | "only_veena"
    | "swan_lotus"
    | "books_lamp"
    | "diwali_fireworks"
    | "diya_row"
    | "single_diya"
    | "lakshmi_lotus"
    | "ganesha"
    | "swastik_kalash"
    | "rangoli"
    | "chhath_sun"
    | "durga_trishul"
    | "ram_bow"
    | "only_bow"
    | "hanuman_gada"
    | "only_gada"
    | "bhagwa_flag"
    | "holi_splash"
    | "pichkari"
    | "kites"
    | "eid_moon"
    | "ramadan_lantern"
    | "mosque_dome"
    | "crescent_star"
    | "christmas_tree"
    | "snowfall"
    | "new_year"
    | "confetti"
    | "tiranga"
    | "ashoka_chakra"
    | "trophy"
    | "crown"
    | "stars_shower"
    | "lightning";
}

const CORE_ARTS: Omit<PosterArtItem, "id">[] = [
  { category: "सामान्य (Plain)", label: "None (कोई नहीं)", symbol: "∅", svgKind: "none" },
  { category: "श्री कृष्ण", label: "कृष्ण जी बांसुरी बजाते हुए", symbol: "🪈", svgKind: "krishna_flute" },
  { category: "श्री कृष्ण", label: "केवल सुनहरी बांसुरी", symbol: "🎶", svgKind: "only_flute" },
  { category: "श्री कृष्ण", label: "केवल मोरपंख", symbol: "🪶", svgKind: "peacock_feather" },
  { category: "श्री कृष्ण", label: "बांसुरी + मोरपंख जोड़ी", symbol: "✨", svgKind: "flute_feather" },
  { category: "श्री कृष्ण", label: "दही हांडी उत्सव", symbol: "🏺", svgKind: "dahi_handi" },
  { category: "महादेव", label: "महादेव त्रिशूल के साथ", symbol: "🔱", svgKind: "shiva_trishul" },
  { category: "महादेव", label: "केवल त्रिशूल व डमरू", symbol: "🥁", svgKind: "trishul_damru" },
  { category: "महादेव", label: "केवल डमरू", symbol: "⏳", svgKind: "only_damru" },
  { category: "महादेव", label: "केवल त्रिशूल", symbol: "⚡", svgKind: "only_trishul" },
  { category: "महादेव", label: "शिवलिंग व बेलपत्र", symbol: "🕉️", svgKind: "shivling" },
  { category: "मां सरस्वती", label: "मां सरस्वती वीणा सहित", symbol: "🪕", svgKind: "saraswati_veena" },
  { category: "मां सरस्वती", label: "केवल वीणा", symbol: "🎵", svgKind: "only_veena" },
  { category: "मां सरस्वती", label: "राजहंस व कमल", symbol: "🪷", svgKind: "swan_lotus" },
  { category: "मां सरस्वती", label: "ज्ञान दीपक व पुस्तक", symbol: "📚", svgKind: "books_lamp" },
  { category: "दीपावली व छठ", label: "फूटते सुनहरे पटाखे", symbol: "🎆", svgKind: "diwali_fireworks" },
  { category: "दीपावली व छठ", label: "दीयों की जगमग कतार", symbol: "🪔", svgKind: "diya_row" },
  { category: "दीपावली व छठ", label: "केवल एक शुभ दीया", symbol: "🕯️", svgKind: "single_diya" },
  { category: "दीपावली व छठ", label: "मां लक्ष्मी कमल आसन", symbol: "🌸", svgKind: "lakshmi_lotus" },
  { category: "दीपावली व छठ", label: "श्री गणेश जी", symbol: "🐘", svgKind: "ganesha" },
  { category: "दीपावली व छठ", label: "शुभ स्वस्तिक व कलश", symbol: "卐", svgKind: "swastik_kalash" },
  { category: "दीपावली व छठ", label: "रंगोली कला", symbol: "💠", svgKind: "rangoli" },
  { category: "दीपावली व छठ", label: "छठ महापर्व उगता सूर्य", symbol: "🌅", svgKind: "chhath_sun" },
  { category: "दुर्गा व राम", label: "मां दुर्गा त्रिशूल आभा", symbol: "🦁", svgKind: "durga_trishul" },
  { category: "दुर्गा व राम", label: "श्री राम धनुष-बाण", symbol: "🏹", svgKind: "ram_bow" },
  { category: "दुर्गा व राम", label: "केवल धनुष-बाण", symbol: "🎯", svgKind: "only_bow" },
  { category: "दुर्गा व राम", label: "श्री हनुमान गदा सहित", symbol: "🚩", svgKind: "hanuman_gada" },
  { category: "दुर्गा व राम", label: "केवल गदा", symbol: "🏆", svgKind: "only_gada" },
  { category: "दुर्गा व राम", label: "भगवा ध्वज", symbol: "🟧", svgKind: "bhagwa_flag" },
  { category: "होली व संक्रांति", label: "होली रंगों की बौछार", symbol: "🎨", svgKind: "holi_splash" },
  { category: "होली व संक्रांति", label: "पिचकारी व गुलाल", symbol: "💦", svgKind: "pichkari" },
  { category: "होली व संक्रांति", label: "उड़ती रंग-बिरंगी पतंगें", symbol: "🪁", svgKind: "kites" },
  { category: "ईद व रमज़ान", label: "ईद का चाँद व सितारा", symbol: "☪️", svgKind: "eid_moon" },
  { category: "ईद व रमज़ान", label: "शाही फानूस (Lanterns)", symbol: "🏮", svgKind: "ramadan_lantern" },
  { category: "ईद व रमज़ान", label: "मस्जिद गुंबद व मीनार", symbol: "🕌", svgKind: "mosque_dome" },
  { category: "ईद व रमज़ान", label: "केवल अर्धचंद्र", symbol: "🌙", svgKind: "crescent_star" },
  { category: "क्रिसमस व न्यू ईयर", label: "क्रिसमस ट्री व सितारा", symbol: "🎄", svgKind: "christmas_tree" },
  { category: "क्रिसमस व न्यू ईयर", label: "गिरती हुई बर्फ़ (Snow)", symbol: "❄️", svgKind: "snowfall" },
  { category: "क्रिसमस व न्यू ईयर", label: "न्यू ईयर आतिशबाज़ी", symbol: "🎉", svgKind: "new_year" },
  { category: "क्रिसमस व न्यू ईयर", label: "गोल्डन कन्फेटी बारिश", symbol: "🎊", svgKind: "confetti" },
  { category: "राष्ट्रीय व जीत", label: "तिरंगा लहराता हुआ", symbol: "🇮🇳", svgKind: "tiranga" },
  { category: "राष्ट्रीय व जीत", label: "अशोक चक्र", symbol: "☸️", svgKind: "ashoka_chakra" },
  { category: "राष्ट्रीय व जीत", label: "गोल्डन विक्ट्री ट्रॉफी", symbol: "🏅", svgKind: "trophy" },
  { category: "राष्ट्रीय व जीत", label: "टॉपर क्राउन (Crown)", symbol: "👑", svgKind: "crown" },
  { category: "राष्ट्रीय व जीत", label: "चमकते सितारों की बारिश", symbol: "🌟", svgKind: "stars_shower" },
  { category: "राष्ट्रीय व जीत", label: "लाइटनिंग एनर्जी किरणें", symbol: "⚡", svgKind: "lightning" },
];

export const POSTER_105_ARTS: PosterArtItem[] = [
  ...CORE_ARTS.map((a, idx) => ({ ...a, id: `art_main_${idx}` })),
  ...CORE_ARTS.slice(1, 31).map((a, idx) => ({
    ...a,
    id: `art_glow_${idx}`,
    label: `${a.label} (Golden Glow)`,
  })),
  ...CORE_ARTS.slice(1, 31).map((a, idx) => ({
    ...a,
    id: `art_sparkle_${idx}`,
    label: `${a.label} (+ Sparkle Stars)`,
  })),
];

export const getPosterArt = (artId?: string): PosterArtItem => {
  return POSTER_105_ARTS.find((a) => a.id === artId) || POSTER_105_ARTS[0];
};

function RenderBackdropVector({ art }: { art: PosterArtItem }) {
  if (!art || art.svgKind === "none") return null;
  const isGolden = art.id.startsWith("art_glow_");
  const hasSparkles = art.id.startsWith("art_sparkle_");

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
      <div
        className={`absolute right-3 bottom-1 w-44 h-44 sm:w-52 sm:h-52 flex items-center justify-center transition-all ${
          isGolden ? "opacity-35 drop-shadow-[0_0_18px_rgba(253,224,71,0.85)]" : "opacity-25"
        }`}
      >
        {art.svgKind === "krishna_flute" || art.svgKind === "only_flute" || art.svgKind === "flute_feather" ? (
          <svg viewBox="0 0 200 200" className="w-full h-full text-amber-200" fill="none" stroke="currentColor">
            <path d="M25 135 L175 65" strokeWidth="10" strokeLinecap="round" />
            <circle cx="65" cy="116" r="3" fill="currentColor" />
            <circle cx="85" cy="107" r="3" fill="currentColor" />
            <circle cx="105" cy="98" r="3" fill="currentColor" />
            <circle cx="125" cy="89" r="3" fill="currentColor" />
            {art.svgKind !== "only_flute" && (
              <>
                <ellipse cx="135" cy="48" rx="18" ry="30" transform="rotate(25 135 48)" strokeWidth="4" className="text-emerald-300" />
                <circle cx="135" cy="48" r="8" fill="currentColor" className="text-sky-300" />
              </>
            )}
            {art.svgKind === "krishna_flute" && (
              <path d="M75 165 C75 125, 115 125, 115 165" strokeWidth="6" />
            )}
          </svg>
        ) : art.svgKind === "peacock_feather" ? (
          <svg viewBox="0 0 200 200" className="w-full h-full text-emerald-300" fill="none" stroke="currentColor">
            <path d="M60 175 Q100 110 130 40" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="122" cy="58" rx="32" ry="48" transform="rotate(20 122 58)" strokeWidth="5" />
            <ellipse cx="122" cy="58" rx="18" ry="28" transform="rotate(20 122 58)" strokeWidth="4" className="text-amber-300" />
            <circle cx="122" cy="58" r="10" fill="currentColor" className="text-indigo-400" />
          </svg>
        ) : art.svgKind === "shiva_trishul" || art.svgKind === "trishul_damru" || art.svgKind === "only_trishul" || art.svgKind === "only_damru" ? (
          <svg viewBox="0 0 200 200" className="w-full h-full text-amber-200" fill="none" stroke="currentColor">
            {art.svgKind !== "only_damru" && (
              <>
                <path d="M100 20 L100 185" strokeWidth="7" strokeLinecap="round" />
                <path d="M65 55 Q65 95 100 95 Q135 95 135 55" strokeWidth="7" strokeLinecap="round" />
                <path d="M65 55 L60 40 M135 55 L140 40 M100 20 L93 36 M100 20 L107 36" strokeWidth="5" />
              </>
            )}
            {(art.svgKind === "trishul_damru" || art.svgKind === "only_damru") && (
              <path d="M72 115 L128 145 L128 115 L72 145 Z" strokeWidth="5" fill="rgba(251,191,36,0.25)" />
            )}
          </svg>
        ) : art.svgKind === "diwali_fireworks" || art.svgKind === "new_year" ? (
          <svg viewBox="0 0 200 200" className="w-full h-full text-amber-300" fill="none" stroke="currentColor">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
              <line
                key={deg}
                x1="100"
                y1="95"
                x2={100 + 75 * Math.cos((deg * Math.PI) / 180)}
                y2={95 + 75 * Math.sin((deg * Math.PI) / 180)}
                strokeWidth="3.5"
                strokeDasharray="8 6"
                strokeLinecap="round"
              />
            ))}
            <circle cx="100" cy="95" r="10" fill="currentColor" />
          </svg>
        ) : art.svgKind === "diya_row" || art.svgKind === "single_diya" ? (
          <svg viewBox="0 0 200 200" className="w-full h-full text-amber-300" fill="currentColor">
            <path d="M100 45 C115 70, 118 85, 100 95 C82 85, 85 70, 100 45 Z" className="text-yellow-200" />
            <path d="M45 105 Q100 165 155 105 Q100 122 45 105 Z" />
          </svg>
        ) : art.svgKind === "eid_moon" || art.svgKind === "crescent_star" || art.svgKind === "ramadan_lantern" ? (
          <svg viewBox="0 0 200 200" className="w-full h-full text-amber-200" fill="currentColor">
            <path d="M125 35 A65 65 0 1 0 165 145 A52 52 0 1 1 125 35 Z" />
            <polygon points="145,65 150,78 164,78 153,86 157,99 145,91 133,99 137,86 126,78 140,78" />
          </svg>
        ) : (
          <span className="text-8xl sm:text-9xl filter drop-shadow-lg">{art.symbol}</span>
        )}
      </div>

      {(hasSparkles || art.svgKind === "diwali_fireworks" || art.svgKind === "stars_shower") && (
        <>
          <span className="absolute top-3 left-1/4 text-amber-300/75 text-sm animate-pulse">✦</span>
          <span className="absolute top-8 right-1/3 text-yellow-200/80 text-base animate-ping">✦</span>
          <span className="absolute bottom-12 left-10 text-amber-200/75 text-sm">✦</span>
          <span className="absolute top-1/2 right-12 text-white/70 text-xs animate-pulse">★</span>
        </>
      )}
    </div>
  );
}

export const DEFAULT_HERO_BANNERS: HeroBannerItem[] = [
  {
    id: "bn-1",
    badge: "CRACKBPSC SUPER PASS",
    title: "AB TAK KA SABSE BADA OFFER",
    titleStyle: "festive",
    extraLines: [
      { id: "ln-1", text: "BPSC • TRE 4.0 • Police • Railway • SSC", style: "goldleaf" },
    ],
    offerTopLabel: "EXTRA",
    offerHighlight: "₹100 OFF",
    offerSubtext: "For all annual & pro pass unlocks",
    pills: ["52+ Exams", "6,050+ Questions", "Unlimited Attempts"],
    deadlineText: "Limited Period Offer",
    buttonText: "UNLOCK PASS NOW ›",
    actionTab: "PASS",
    colorId: "theme_0_0",
    artId: "art_sparkle_14",
    direction: "middle-left",
    offerSide: "right",
  },
  {
    id: "bn-2",
    badge: "DECEMBER BLOCKBUSTER SALE",
    title: "BUY 1 YEAR CRACKBPSC PASS",
    titleStyle: "blockbuster",
    extraLines: [
      { id: "ln-2", text: "ALL-INDIA LIVE RANK • BILINGUAL SOLUTIONS", style: "neon" },
    ],
    offerTopLabel: "GET 2 YEARS",
    offerHighlight: "VALIDITY",
    offerSubtext: "Double validity at same price",
    pills: ["Full-Length Mocks", "Chapter Practice", "PYQs Included"],
    deadlineText: "Offer Ends Tonight",
    buttonText: "CLAIM OFFER NOW ›",
    actionTab: "PASS",
    colorId: "theme_0_2",
    artId: "art_glow_37",
    direction: "middle-left",
    offerSide: "right",
  },
  {
    id: "bn-3",
    badge: "100% FREE PRACTICE ZONE",
    title: "DAILY LIVE QUIZ & FREE MOCKS",
    titleStyle: "neon",
    extraLines: [
      { id: "ln-3", text: "72वीं BPSC CCE • Bihar SI • BSSC • RRB", style: "hindi" },
    ],
    offerTopLabel: "FREE ACCESS",
    offerHighlight: "₹0 TODAY",
    offerSubtext: "Start practicing without any payment",
    pills: ["No Payment Needed", "Detailed Explanations", "Hindi & English"],
    deadlineText: "Open for All Students",
    buttonText: "ATTEMPT FREE ›",
    actionTab: "FREE",
    colorId: "theme_0_3",
    artId: "art_main_41",
    direction: "middle-left",
    offerSide: "right",
  },
];

export function SinglePosterBannerCard({
  item,
  onClick,
}: {
  item: HeroBannerItem;
  onClick?: () => void;
}) {
  const theme = getPosterTheme(item.colorId);
  const art = getPosterArt(item.artId);
  const dir = item.direction || "middle-left";
  const oSide = item.offerSide || "right";

  const hAlignClass = dir.endsWith("center")
    ? "text-center items-center"
    : dir.endsWith("right")
    ? "text-right items-end"
    : "text-left items-start";

  const vJustifyClass = dir.startsWith("top")
    ? "justify-start"
    : dir.startsWith("bottom")
    ? "justify-end"
    : "justify-between";

  if (item.posterImageUrl && item.posterImageUrl.trim().startsWith("http")) {
    return (
      <div
        onClick={onClick}
        className="relative overflow-hidden rounded-2xl border border-amber-300/40 shadow-xl cursor-pointer select-none"
      >
        <img
          src={item.posterImageUrl.trim()}
          alt={item.title}
          className="w-full h-[225px] sm:h-[255px] object-cover"
        />
      </div>
    );
  }

  const offerBoxElement = item.offerHighlight && oSide !== "hidden" && (
    <div className="shrink-0 rounded-2xl bg-gradient-to-b from-amber-200 via-yellow-300 to-amber-500 text-slate-950 px-3.5 py-3 sm:px-4 sm:py-3.5 text-center shadow-xl border-2 border-white/85">
      <div className="text-[9px] font-black uppercase tracking-widest opacity-85">
        {item.offerTopLabel || "EXTRA"}
      </div>
      <div className="text-base sm:text-xl font-black leading-tight tracking-tight">
        {item.offerHighlight}
      </div>
    </div>
  );

  return (
    <div
      onClick={onClick}
      style={{ boxShadow: `0 14px 30px -8px ${theme.glowHex}55` }}
      className={`relative overflow-hidden rounded-2xl ${theme.bgClass} text-white p-4 sm:p-5 min-h-[225px] sm:min-h-[255px] flex flex-col ${vJustifyClass} border border-amber-300/40 cursor-pointer select-none`}
    >
      <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-amber-400 via-yellow-200 to-amber-400 opacity-95" />
      <div
        className="absolute inset-0 pointer-events-none opacity-35"
        style={{
          background: `radial-gradient(circle at 75% 35%, ${theme.glowHex}, transparent 58%)`,
        }}
      />
      <RenderBackdropVector art={art} />

      <div className="relative z-10 flex items-center justify-between gap-3 pt-1">
        {oSide === "left" && offerBoxElement}

        <div className={`flex-1 min-w-0 flex flex-col ${hAlignClass} space-y-1.5`}>
          {item.badge && (
            <span className="inline-block text-[10px] sm:text-xs font-black uppercase tracking-wider px-2.5 py-0.5 rounded-md shadow bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950">
              {item.badge}
            </span>
          )}

          {item.title && (
            <h2 className={`text-base sm:text-xl leading-tight ${getTextStyleClass(item.titleStyle)}`}>
              {item.title}
            </h2>
          )}

          {Array.isArray(item.extraLines) &&
            item.extraLines
              .filter((l) => l.text && l.text.trim())
              .map((line) => (
                <p
                  key={line.id}
                  className={`text-xs sm:text-sm leading-snug ${getTextStyleClass(line.style)}`}
                >
                  {line.text}
                </p>
              ))}

          {item.offerSubtext && (
            <p className="text-[11px] sm:text-xs text-white/90 font-medium line-clamp-1">
              {item.offerSubtext}
            </p>
          )}
        </div>

        {oSide === "right" && offerBoxElement}
      </div>

      {Array.isArray(item.pills) && item.pills.filter((p) => p.trim()).length > 0 && (
        <div className="relative z-10 mt-3 bg-black/40 backdrop-blur-2xs border border-amber-300/30 rounded-xl px-2.5 py-1.5 flex items-center justify-around text-[10.5px] sm:text-xs font-extrabold text-amber-200">
          {item.pills
            .filter((p) => p.trim())
            .map((pill, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-white/30">|</span>}
                <span className="truncate px-1">{pill}</span>
              </React.Fragment>
            ))}
        </div>
      )}

      <div className="relative z-10 mt-3 flex items-center justify-between gap-2">
        {item.deadlineText ? (
          <div className="inline-flex items-center gap-1.5 bg-white/15 border border-white/25 rounded-full px-3 py-1 text-[10.5px] sm:text-xs font-bold text-white truncate">
            <span>⏳</span>
            <span className="truncate">{item.deadlineText}</span>
          </div>
        ) : (
          <span />
        )}

        {item.buttonText && (
          <span className="shrink-0 px-4 py-1.5 sm:px-5 sm:py-2 rounded-full font-black text-[11px] sm:text-xs uppercase tracking-wide shadow-lg bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950">
            {item.buttonText}
          </span>
        )}
      </div>
    </div>
  );
}

interface HeroBannerSliderProps {
  examLang: "HI" | "EN";
  onToggleLang: () => void;
  onNavigateTab: (tab: "PASS" | "TESTS" | "FREE" | "PYQ" | "HOME", targetExam?: string) => void;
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
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    try {
      const localRaw = localStorage.getItem("cb_hero_banners_v4");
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
              localStorage.setItem("cb_hero_banners_v4", JSON.stringify(rows[0].value));
            } catch {}
          }
        })
        .catch(() => {});
    }
  }, [sbUrl, sbKey]);

  useEffect(() => {
    if (banners.length <= 1 || isPaused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % banners.length);
    }, Math.max(2, autoSpeedSec) * 1000);
    return () => clearInterval(timer);
  }, [banners.length, autoSpeedSec, isPaused]);

  const goPrev = () => setActiveIdx((prev) => (prev - 1 + banners.length) % banners.length);
  const goNext = () => setActiveIdx((prev) => (prev + 1) % banners.length);

  const onTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true);
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current !== null) {
      const diff = touchStartX.current - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 35) {
        if (diff > 0) goNext();
        else goPrev();
      }
      touchStartX.current = null;
    }
    setTimeout(() => setIsPaused(false), 1800);
  };

  const handleBannerAction = (item: HeroBannerItem) => {
    if (item.customUrl && item.customUrl.trim().startsWith("http")) {
      window.open(item.customUrl.trim(), "_blank", "noopener,noreferrer");
      return;
    }
    onNavigateTab(item.actionTab || "PASS", item.targetExam);
  };


  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as any;
    w.googleTranslateElementInit = () => {
      if (w.google?.translate?.TranslateElement) {
        new w.google.translate.TranslateElement(
          { pageLanguage: "en", includedLanguages: "hi,en", autoDisplay: false },
          "cb_google_translate_hidden"
        );
      }
    };
    if (!document.getElementById("cb-gt-script")) {
      const s = document.createElement("script");
      s.id = "cb-gt-script";
      s.src = "https://google.com";
      s.async = true;
      document.body.appendChild(s);
    }
  }, []);

  const handleLanguageSwitch = () => {
    const nextIsHindi = examLang !== "HI";
    onToggleLang();
    if (typeof document !== "undefined") {
      const targetCode = nextIsHindi ? "/en/hi" : "/en/en";
      document.cookie = `googtrans=${targetCode}; path=/`;
      document.cookie = `googtrans=${targetCode}; domain=${window.location.hostname}; path=/`;
      const combo = document.querySelector(".goog-te-combo") as HTMLSelectElement | null;
      if (combo) {
        combo.value = nextIsHindi ? "hi" : "en";
        combo.dispatchEvent(new Event("change"));
      } else {
        window.location.reload();
      }
    }
  };

  const prevIdx = (activeIdx - 1 + banners.length) % banners.length;
  const nextIdx = (activeIdx + 1) % banners.length;
  const current = banners[activeIdx] || banners[0];

  return (
    <div className="space-y-3">
      <div id="cb_google_translate_hidden" className="hidden" />
      <style jsx global>{`
        .goog-te-banner-frame.skiptranslate,
        body > .skiptranslate {
          display: none !important;
        }
        body {
          top: 0px !important;
        }
      `}</style>

      <div className="flex items-center justify-start">
        <button
          type="button"
          onClick={handleLanguageSwitch}
          title="Change Language (भाषा बदलें)"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 shadow-2xs hover:bg-slate-50 transition active:scale-95"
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
      </div>

      <div
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative w-full overflow-hidden py-1.5"
      >
        {banners.length === 1 ? (
          <SinglePosterBannerCard item={current} onClick={() => handleBannerAction(current)} />
        ) : (
          <div className="flex items-stretch justify-center">
            <div className="w-[88%] sm:w-[82%] shrink-0 -ml-[82%] sm:-ml-[72%] mr-2.5 translate-y-3 scale-[0.94] opacity-70 transition-all duration-700 ease-out">
              <SinglePosterBannerCard item={banners[prevIdx]} onClick={goPrev} />
            </div>

            <div className="w-[90%] sm:w-[82%] shrink-0 z-10 translate-y-0 scale-100 opacity-100 transition-all duration-700 ease-out">
              <SinglePosterBannerCard item={current} onClick={() => handleBannerAction(current)} />
            </div>

            <div className="w-[88%] sm:w-[82%] shrink-0 ml-2.5 -mr-[82%] sm:-mr-[72%] translate-y-3 scale-[0.94] opacity-70 transition-all duration-700 ease-out">
              <SinglePosterBannerCard item={banners[nextIdx]} onClick={goNext} />
            </div>
          </div>
        )}

        {banners.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              aria-label="Previous Banner"
              className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white text-slate-900 shadow-lg border border-slate-200 flex items-center justify-center font-black text-lg hover:bg-slate-50 active:scale-90 transition"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              aria-label="Next Banner"
              className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white text-slate-900 shadow-lg border border-slate-200 flex items-center justify-center font-black text-lg hover:bg-slate-50 active:scale-90 transition"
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
              className={`h-2 rounded-full transition-all ${
                i === activeIdx ? "w-6 bg-indigo-600" : "w-2 bg-slate-300"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

