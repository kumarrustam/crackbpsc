
"use client";
import React, { useState, useEffect } from "react";
import {
  AdminPassBannerConfig,
  DEFAULT_PASS_BANNER_CONFIG,
  getAdminPassBannerConfig,
  saveAdminPassBannerConfig,
} from "./testSeriesEngine";

export function AdminBannerControlStudio() {
  const [cfg, setCfg] = useState<AdminPassBannerConfig>(DEFAULT_PASS_BANNER_CONFIG);
  const [savedMsg, setSavedMsg] = useState(false);

  useEffect(() => {
    setCfg(getAdminPassBannerConfig());
  }, []);

  const updateField = <K extends keyof AdminPassBannerConfig>(key: K, val: AdminPassBannerConfig[K]) => {
    setCfg((prev) => ({ ...prev, [key]: val }));
    setSavedMsg(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateField("imageUrl", reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  
  const handleSave = async () => {
    saveAdminPassBannerConfig(cfg);
    setSavedMsg(true);
    try {
      await fetch("https://ffarodxdqwxtjfvuylsj" + ".supabase.co/rest/v1/app_global_config?on_conflict=key", {
        method: "POST",
        headers: {
          apikey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmYXJvZHhkcXd4dGpmdnV5bHNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2Mzc2MjQsImV4cCI6MjExMDIxMzYyNH0.cz7lgLllFdEHEMrA9B_PYauYBUWyxHMCW8lA7VipqlE",
          Authorization: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmYXJvZHhkcXd4dGpmdnV5bHNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2Mzc2MjQsImV4cCI6MjExMDIxMzYyNH0.cz7lgLllFdEHEMrA9B_PYauYBUWyxHMCW8lA7VipqlE",
          "Content-Type": "application/json",
          Prefer: "resolution=merge-duplicates",
        },
        body: JSON.stringify({ key: "admin_pass_banner_cfg", value: cfg }),
      });
    } catch {}
    setTimeout(() => setSavedMsg(false), 3000);
  };



  const themeClass =
    cfg.theme === "INDIGO"
      ? "from-indigo-600 via-purple-600 to-indigo-700"
      : cfg.theme === "EMERALD"
      ? "from-emerald-600 via-teal-600 to-emerald-700"
      : cfg.theme === "CRIMSON"
      ? "from-rose-600 via-red-600 to-rose-700"
      : "from-amber-500 via-orange-500 to-amber-600";

  return (
    <div className="p-4 bg-white rounded-2xl border-2 border-indigo-200 shadow-sm space-y-4 text-slate-900">
      <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
        <div>
          <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 text-[10px] font-black uppercase">
            ADMIN REMOTE CONTROL
          </span>
          <h3 className="font-black text-base text-slate-900 mt-0.5">
            Test Series &amp; Pass पट्टी (Banner) कंट्रोल
          </h3>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-sm active:scale-95 transition"
        >
          {savedMsg ? "✓ सेव हो गया!" : "Save & Live करें"}
        </button>
      </div>

      {/* 1. ओवरऑल एग्जाम्स Free/Pro नियम */}
      <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
        <div className="font-extrabold text-xs text-slate-800">
          1. सभी परीक्षाओं पर Free टेस्ट की संख्या (बाकी अपने आप PRO 🔒 होंगे):
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "0 Free (सब Paid)", val: 0 },
            { label: "पहला 1 Free", val: 1 },
            { label: "पहले 2 Free", val: 2 },
            { label: "पहले 3 Free", val: 3 },
            { label: "सभी Free (100%)", val: 99 },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => updateField("globalFreeCount", opt.val)}
              className={`px-3 py-1.5 rounded-lg text-xs font-extrabold border transition ${
                cfg.globalFreeCount === opt.val
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-white text-slate-700 border-slate-200"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

     
      {/* 2. पट्टी की जगह और आकार */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <div className="font-extrabold text-xs text-slate-800">2. Pass पट्टी कहाँ दिखे (Position):</div>
          <div className="flex flex-wrap gap-1.5">
            {(["TOP", "BOTTOM", "BOTH", "NONE"] as const).map((pos) => (
              <button
                key={pos}
                type="button"
                onClick={() => updateField("position", pos)}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border ${
                  cfg.position === pos
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                {pos === "TOP" ? "ऊपर (Top)" : pos === "BOTTOM" ? "नीचे (Bottom)" : pos === "BOTH" ? "दोनों जगह" : "बंद (Hide)"}
              </button>
            ))}
          </div>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <div className="font-extrabold text-xs text-slate-800">3. पट्टी का साइज़ और रंग:</div>
          <div className="flex flex-wrap gap-1.5">
            {(["SLIM", "MODERATE", "LARGE"] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => updateField("size", sz)}
                className={`px-2.5 py-1 rounded-lg text-xs font-extrabold border ${
                  cfg.size === sz ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                {sz === "SLIM" ? "पतली (Slim)" : sz === "MODERATE" ? "मध्यम" : "बड़ा बैनर"}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5 pt-1">
            {(["AMBER", "INDIGO", "EMERALD", "CRIMSON"] as const).map((th) => (
              <button
                key={th}
                type="button"
                onClick={() => updateField("theme", th)}
                className={`px-2 py-0.5 rounded text-[10px] font-black border ${
                  cfg.theme === th ? "ring-2 ring-slate-900 bg-slate-900 text-white" : "bg-white text-slate-700 border-slate-300"
                }`}
              >
                {th}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 3. कट-कुट (✕) और सेकंड टाइमर */}
      <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200 space-y-2.5">
        <div className="font-extrabold text-xs text-amber-900">
          4. कट-कुट (✕) बटन और Auto-Hide टाइमर (सेकंड में):
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">कट-कुट (✕) बटन:</label>
            <button
              type="button"
              onClick={() => updateField("showCloseButton", !cfg.showCloseButton)}
              className={`w-full py-1.5 px-3 rounded-lg text-xs font-black ${
                cfg.showCloseButton ? "bg-emerald-600 text-white" : "bg-rose-600 text-white"
              }`}
            >
              {cfg.showCloseButton ? "✕ चालू है (ON)" : "✕ बंद है (OFF)"}
            </button>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">
              कितने सेकंड बाद अपने आप हटे (0 = हमेशा रहे):
            </label>
            <input
              type="number"
              min={0}
              max={600}
              value={cfg.autoHideSeconds}
              onChange={(e) => updateField("autoHideSeconds", Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-extrabold"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-slate-600 mb-1">✕ दबाने के बाद दोबारा कब दिखे:</label>
            <select
              value={cfg.reappearMode}
              onChange={(e) => updateField("reappearMode", e.target.value as any)}
              className="w-full px-2 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-bold"
            >
              <option value="ON_RELOAD">अगली बार पेज खोलने पर</option>
              <option value="TIMED_MINS">तय मिनटों बाद (नीचे भरें)</option>
              <option value="PERMANENT">परमानेंट बंद रहे</option>
            </select>
          </div>
        </div>
        {cfg.reappearMode === "TIMED_MINS" && (
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[11px] font-bold text-slate-700">कितने मिनट बाद वापस दिखे:</span>
            <input
              type="number"
              min={1}
              value={cfg.reappearMinutes}
              onChange={(e) => updateField("reappearMinutes", Math.max(1, Number(e.target.value) || 60))}
              className="w-24 px-2 py-1 rounded border border-slate-300 bg-white text-xs font-extrabold"
            />
          </div>
        )}
      </div>

   
      {/* 4. टेक्स्ट और वैकल्पिक फ़ोटो */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold text-slate-600">मुख्य हेडलाइन टेक्स्ट:</label>
          <input
            type="text"
            value={cfg.text}
            onChange={(e) => updateField("text", e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
          />
          <label className="block text-[11px] font-bold text-slate-600">सब-टेक्स्ट (मध्यम/बड़े बैनर के लिए):</label>
          <input
            type="text"
            value={cfg.subText}
            onChange={(e) => updateField("subText", e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="block text-[11px] font-bold text-slate-600">बैज टैग:</label>
              <input
                type="text"
                value={cfg.badgeText}
                onChange={(e) => updateField("badgeText", e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-black"
              />
            </div>
            <div className="flex-1">
              <label className="block text-[11px] font-bold text-slate-600">बटन टेक्स्ट:</label>
              <input
                type="text"
                value={cfg.buttonText}
                onChange={(e) => updateField("buttonText", e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-black"
              />
            </div>
          </div>

          <label className="block text-[11px] font-bold text-slate-600">वैकल्पिक फ़ोटो / लोगो (Gallery या URL):</label>
          <div className="flex items-center gap-2">
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="text-[11px] flex-1" />
            {cfg.imageUrl && (
              <button
                type="button"
                onClick={() => updateField("imageUrl", "")}
                className="px-2 py-1 rounded bg-rose-100 text-rose-700 text-[10px] font-black"
              >
                फ़ोटो हटाएं
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live Preview */}
      <div className="space-y-1">
        <div className="text-[10px] font-black text-slate-400 uppercase">Live Preview (छात्र को ऐसा दिखेगा):</div>
        <div className={`p-3 rounded-xl bg-gradient-to-r ${themeClass} text-white flex items-center justify-between gap-2 shadow-sm`}>
          <div className="flex items-center gap-2.5 min-w-0">
            {cfg.imageUrl && (
              <img src={cfg.imageUrl} alt="Banner" className="w-10 h-10 rounded-lg object-cover shrink-0 border border-white/30" />
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded bg-black/30 text-[10px] font-black">{cfg.badgeText}</span>
                <span className="text-xs font-extrabold truncate">{cfg.text}</span>
              </div>
              {cfg.size !== "SLIM" && <div className="text-[11px] text-white/90 truncate mt-0.5">{cfg.subText}</div>}
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="px-2.5 py-1 rounded-lg bg-white text-slate-900 text-[11px] font-black">{cfg.buttonText}</span>
            {cfg.showCloseButton && (
              <span className="w-6 h-6 rounded-full bg-black/30 flex items-center justify-center text-xs font-black">✕</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

