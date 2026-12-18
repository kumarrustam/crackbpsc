
"use client";
import React, { useState, useEffect } from "react";

interface ExplanationReactionBarProps {
  questionId: string | number;
  lang?: "HI" | "EN";
}

const REACTIONS = [
  { key: "like", emoji: "👍", hi: "उपयोगी", en: "Like", color: "text-blue-600 bg-blue-50 border-blue-300" },
  { key: "love", emoji: "❤️", hi: "बेहतरीन", en: "Love", color: "text-rose-600 bg-rose-50 border-rose-300" },
  { key: "wow", emoji: "😮", hi: "Wow!", en: "Wow!", color: "text-amber-600 bg-amber-50 border-amber-300" },
  { key: "fire", emoji: "🔥", hi: "नेक्स्ट लेवल", en: "Fire", color: "text-orange-600 bg-orange-50 border-orange-300" },
  { key: "sad", emoji: "😢", hi: "कठिन", en: "Tough", color: "text-yellow-700 bg-yellow-50 border-yellow-300" },
  { key: "dislike", emoji: "👎", hi: "सुधार", en: "Dislike", color: "text-slate-700 bg-slate-200 border-slate-400" },
];

export default function ExplanationReactionBar({
  questionId,
  lang = "HI",
}: ExplanationReactionBarProps) {
  const storageKey = `cb_exp_react_${questionId}`;
  const [selected, setSelected] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) setSelected(saved);
    } catch {}
  }, [storageKey]);

  const handleSelect = (key: string) => {
    const nextVal = selected === key ? null : key;
    setSelected(nextVal);
    setPickerOpen(false);
    try {
      if (nextVal) localStorage.setItem(storageKey, nextVal);
      else localStorage.removeItem(storageKey);
    } catch {}
  };

  const activeObj = REACTIONS.find((r) => r.key === selected);

  return (
    <div className="mt-2.5 pt-2 border-t border-slate-200/80 flex items-center justify-end relative select-none">
      {/* Facebook-style Floating 6-Emoji Reaction Tray */}
      {pickerOpen && (
        <div className="absolute bottom-9 right-0 z-30 flex items-center gap-1 px-2 py-1.5 bg-white border border-slate-300 rounded-full shadow-xl animate-bounce">
          {REACTIONS.map((r) => (
            <button
              key={r.key}
              type="button"
              onClick={() => handleSelect(r.key)}
              title={lang === "HI" ? r.hi : r.en}
              className={`w-8 h-8 flex items-center justify-center rounded-full text-lg transition-transform hover:scale-125 active:scale-95 ${
                selected === r.key ? "bg-indigo-100 ring-2 ring-indigo-400" : "hover:bg-slate-100"
              }`}
            >
              {r.emoji}
            </button>
          ))}
        </div>
      )}

      {/* Main Pill Bar (Right-Aligned under Explanation) */}
      <div className="inline-flex items-center rounded-full border border-slate-300 bg-white shadow-sm overflow-hidden text-[11px] font-extrabold">
        <button
          type="button"
          onClick={() => handleSelect(selected && selected !== "dislike" ? selected : "like")}
          className={`px-2.5 py-1 flex items-center gap-1 transition ${
            activeObj && activeObj.key !== "dislike"
              ? activeObj.color
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          <span className="text-sm leading-none">
            {activeObj && activeObj.key !== "dislike" ? activeObj.emoji : "👍"}
          </span>
          <span>
            {activeObj && activeObj.key !== "dislike"
              ? lang === "HI"
                ? activeObj.hi
                : activeObj.en
              : "Like"}
          </span>
        </button>

        <span className="h-4 w-[1px] bg-slate-300" />

        <button
          type="button"
          onClick={() => setPickerOpen((prev) => !prev)}
          title="More Reactions"
          className="px-2 py-1 text-slate-600 hover:bg-amber-50 hover:text-amber-700 transition"
        >
          😍▾
        </button>

        <span className="h-4 w-[1px] bg-slate-300" />

        <button
          type="button"
          onClick={() => handleSelect("dislike")}
          className={`px-2.5 py-1 flex items-center gap-1 transition ${
            selected === "dislike"
              ? "text-red-700 bg-red-50"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <span className="text-sm leading-none">👎</span>
          <span>{lang === "HI" ? "Dislike" : "Dislike"}</span>
        </button>
      </div>
    </div>
  );
}

