
"use client";
import React, { useState, useEffect } from "react";

const SB_URL = "https://ffarodxdqwxtjfvuylsj" + ".supabase.co";
const SB_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZmYXJvZHhkcXd4dGpmdnV5bHNqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2Mzc2MjQsImV4cCI6MjExMDIxMzYyNH0.cz7lgLllFdEHEMrA9B_PYauYBUWyxHMCW8lA7VipqlE";

export interface CustomFieldRow {
  label: string;
  value: string;
}

export interface JobAlertItem {
  id: string;
  region: "BIHAR" | "CENTRAL";
  category: string;
  tag: string;
  title: string;
  date: string;
  customRows?: CustomFieldRow[];
  articleHeading?: string;
  details?: string;
  applyLink?: string; 
  mockButtons?: { label: string; exam: string }[];
}
linkButtons?: { label: string; url: string }[];

export interface ArticleAdsConfig {
  extEnabled: boolean;
  extBadge: string;
  extTitle: string;
  extDesc: string;
  extBtnText: string;
  extLink: string;
  selfEnabled: boolean;
  selfBadge: string;
  selfTitle: string;
  selfDesc: string;
  selfBtnText: string;
  selfAction: "TESTS" | "PASS" | "LINK";
  selfLink: string;
}

const DEFAULT_ADS_CFG: ArticleAdsConfig = {
  extEnabled: false,
  extBadge: "SPONSORED",
  extTitle: "विशेष अध्ययन सामग्री / प्रायोजित विज्ञापन",
  extDesc: "यहाँ किसी भी बाहरी संस्था, पुस्तक या बैच का विज्ञापन लगाएं।",
  extBtnText: "विवरण देखें ↗",
  extLink: "https://",
  selfEnabled: true,
  selfBadge: "CRACKBPSC SPECIAL",
  selfTitle: "🔥 72वीं BPSC व बिहार परीक्षाओं के लिए All-India Test Series",
  selfDesc: "नवीनतम आयोग पैटर्न पर आधारित द्विभाषी मॉक टेस्ट व PYQs अभी हल करें।",
  selfBtnText: "अभी टेस्ट शुरू करें →",
  selfAction: "TESTS",
  selfLink: "",
};

async function syncAlertsAndAdsToCloud(updatedAlerts?: JobAlertItem[], updatedAds?: ArticleAdsConfig) {
  if (updatedAlerts) {
    try {
      localStorage.setItem("cb_job_alerts_v1", JSON.stringify(updatedAlerts));
    } catch {}
  }
  if (updatedAds) {
    try {
      localStorage.setItem("cb_article_ads_v1", JSON.stringify(updatedAds));
    } catch {}
  }
  try {
    const getRes = await fetch(`${SB_URL}/rest/v1/kv_store?id=eq.main&select=data`, {
      headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
    });
    const rows = await getRes.json();
    const curData = Array.isArray(rows) && rows[0]?.data ? rows[0].data : {};
    const mergedData = {
      ...curData,
      ...(updatedAlerts ? { jobAlerts: updatedAlerts } : {}),
      ...(updatedAds ? { articleAds: updatedAds } : {}),
    };

    await fetch(`${SB_URL}/rest/v1/kv_store?on_conflict=id`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Prefer: "resolution=merge-duplicates",
        apikey: SB_KEY,
        Authorization: `Bearer ${SB_KEY}`,
      },
      body: JSON.stringify({ id: "main", data: mergedData }),
    });
    return true;
  } catch {
    return false;
  }
}
export function JobAlertsFullPage({
  alerts,
  initialSelected,
  onBack,
  onStartMockTest,
  onOpenPass,
}: {
  alerts: JobAlertItem[];
  initialSelected: JobAlertItem | null;
  onBack: () => void;  
  onStartMockTest: (targetExam?: string) => void;
  onOpenPass?: () => void;
}) {
  const [selected, setSelected] = useState<JobAlertItem | null>(initialSelected);
  const [regionTab, setRegionTab] = useState<"ALL" | "BIHAR" | "CENTRAL">("ALL");
  const [activeCat, setActiveCat] = useState<string>("All");
  const [adsCfg, setAdsCfg] = useState<ArticleAdsConfig>(() => {
    try {
      const saved = typeof window !== "undefined" ? localStorage.getItem("cb_article_ads_v1") : null;
      return saved ? { ...DEFAULT_ADS_CFG, ...JSON.parse(saved) } : DEFAULT_ADS_CFG;
    } catch {
      return DEFAULT_ADS_CFG;
    }
  });

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch(`${SB_URL}/rest/v1/kv_store?id=eq.main&select=data`, {
          headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
        });
        const rows = await res.json();
        const remoteAds = Array.isArray(rows) && rows[0]?.data?.articleAds ? rows[0].data.articleAds : null;
        if (active && remoteAds) {
          const merged = { ...DEFAULT_ADS_CFG, ...remoteAds };
          setAdsCfg(merged);
          try {
            localStorage.setItem("cb_article_ads_v1", JSON.stringify(merged));
          } catch {}
        }
      } catch {}
    })();
    return () => {
      active = false;
    };
  }, []);

  const safeAlerts = Array.isArray(alerts) ? alerts : [];
  const dynamicCats = Array.from(
    new Set([
      "All",
      ...safeAlerts
        .filter((a) => regionTab === "ALL" || (a.region || "BIHAR") === regionTab)
        .map((a) => a.category || a.tag)
        .filter(Boolean),
    ])
  );

  const visibleList = safeAlerts.filter((item) => {
    const reg = item.region || "BIHAR";
    if (regionTab !== "ALL" && reg !== regionTab) return false;
    if (activeCat !== "All" && (item.category || item.tag) !== activeCat) return false;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-50 text-slate-900 overflow-y-auto overscroll-contain">
      <div className="sticky top-0 z-30 bg-slate-900 text-white px-4 py-3 border-b border-slate-800 shadow-md">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => (selected ? setSelected(null) : onBack())}
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white font-black text-base shrink-0 transition"
            >
              ←
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="px-2 py-0.5 bg-amber-400 text-slate-950 rounded text-[10px] font-black uppercase">
                  CRACKBPSC SPECIAL PORTAL
                </span>
                <span className="text-[11px] text-slate-300 hidden sm:inline">• भर्ती व परीक्षा विशेष पृष्ठ</span>
              </div>
              <h1 className="font-black text-sm sm:text-base text-white truncate mt-0.5">
                {selected ? selected.title : `सभी बिहार व केंद्रीय भर्ती अलर्ट (${visibleList.length})`}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {selected && (
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-extrabold"
              >
                सभी अलर्ट्स
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black"
            >
              🏠 Home
            </button>
          </div>
        </div>
      </div>
      <div className="max-w-5xl mx-auto p-3 sm:p-6 pb-24 space-y-5">
        {selected ? (
          <>
            <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-8 space-y-6">
              <div className="space-y-3 border-b border-slate-100 pb-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 rounded-lg text-xs font-black bg-indigo-600 text-white">
                    {selected.region === "CENTRAL" ? "🇮🇳 Central भर्ती" : "🏛️ Bihar भर्ती"}
                  </span>
                  {selected.category && (
                    <span className="px-3 py-1 rounded-lg text-xs font-black bg-slate-100 text-slate-800 border border-slate-200">
                      {selected.category}
                    </span>
                  )}
                  <span className="px-3 py-1 bg-amber-400 text-slate-950 rounded-lg text-xs font-black">{selected.tag}</span>
                  <span className="text-xs font-bold text-slate-500 ml-auto">📅 अपडेट तिथि: {selected.date}</span>
                </div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-slate-900 leading-snug">
                  {selected.title}
                </h2>
              </div>

              {Array.isArray(selected.customRows) && selected.customRows.filter((r) => r.label.trim() || r.value.trim()).length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs sm:text-sm">
                  {selected.customRows
                    .filter((r) => r.label.trim() || r.value.trim())
                    .map((row, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-1">
                        <div className="text-[11px] font-extrabold text-indigo-600 uppercase tracking-wide">{row.label}</div>
                        <div className="font-black text-sm sm:text-base text-slate-900">{row.value}</div>
                      </div>
                    ))}
                </div>
              )}

              <div className="p-5 sm:p-6 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-3">
                <h3 className="font-black text-base sm:text-lg text-slate-900 border-b border-slate-200 pb-2.5">
                  📰 {selected.articleHeading?.trim() || "संबंधित विस्तृत लेख एवं संपूर्ण विवरण (Detailed Article)"}
                </h3>
                <div className="whitespace-pre-line text-sm sm:text-base font-medium text-slate-800 leading-relaxed">
                  {selected.details ||
                    `${selected.title}\n\n• आवेदन प्रक्रिया: ऑनलाइन (आधिकारिक आयोग वेबसाइट के माध्यम से)\n• महत्वपूर्ण निर्देश: अभ्यर्थी अंतिम तिथि से पूर्व अपना आवेदन व शुल्क भुगतान सुनिश्चित करें।\n• अभ्यास एवं तैयारी: नीचे दिए गए बटन से इस परीक्षा के नवीनतम पैटर्न पर आधारित मॉक टेस्ट हल करें।`}
                </div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border-2 border-emerald-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-black uppercase text-emerald-700">🔗 आधिकारिक लिंक (Official Link)</div>
                  <div className="text-xs sm:text-sm font-bold text-slate-700 break-all">
                    {selected.applyLink || "आधिकारिक आयोग पोर्टल पर उपलब्ध"}
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
                  {selected.applyLink && (
                    <a
                      href={selected.applyLink.startsWith("http") ? selected.applyLink : `https://${selected.applyLink}`}
                      target="_blank"
                      rel="noreferrer"
                      className="py-3 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm text-center shadow-md transition"
                    >
                      🔗 आधिकारिक लिंक खोलें ↗
                    </a>
                  )}                
                {Array.isArray(selected.linkButtons) && selected.linkButtons.map((lBtn, lIdx) =>
                  lBtn.url?.trim() ? (
                    <a
                      key={lIdx}
                      href={lBtn.url.startsWith("http") ? lBtn.url : `https://${lBtn.url}`}
                      target="_blank"
                      rel="noreferrer"
                      className="py-3 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs sm:text-sm shadow-lg shadow-emerald-200 transition text-center"
                    >
                      🔗 {lBtn.label || "आधिकारिक लिंक खोलें"} ↗
                    </a>
                  ) : null
                )}    
                {Array.isArray(selected.mockButtons) && selected.mockButtons.length > 0 ? (
                  selected.mockButtons.map((btn, bIdx) => (
                    <button
                      key={bIdx}
                      type="button"
                      onClick={() => onStartMockTest(btn.exam)}
                      className="py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm shadow-lg shadow-indigo-200 transition text-center"
                    >
                      📝 {btn.label || btn.exam} →
                    </button>
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={() => onStartMockTest(selected.title)}
                    className="py-3 px-5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs sm:text-sm shadow-lg shadow-indigo-200 transition text-center"
                  >
                    📝 मॉक टेस्ट हल करें →
                  </button>
                )}
                </div>
              </div>
            </article>

            {(adsCfg.extEnabled || adsCfg.selfEnabled) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {adsCfg.extEnabled && adsCfg.extTitle.trim() && (
                  <div className="p-4 sm:p-5 rounded-3xl bg-white border-2 border-amber-300 shadow-sm flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-black uppercase">
                          📢 {adsCfg.extBadge || "SPONSORED AD"}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">Partner Offer</span>
                      </div>
                      <h4 className="font-black text-base text-slate-900 leading-snug">{adsCfg.extTitle}</h4>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{adsCfg.extDesc}</p>
                    </div>
                    {adsCfg.extLink && adsCfg.extLink !== "https://" && (
                      <a
                        href={adsCfg.extLink.startsWith("http") ? adsCfg.extLink : `https://${adsCfg.extLink}`}
                        target="_blank"
                        rel="noreferrer"
                        className="w-full py-2.5 px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm text-center shadow-xs transition"
                      >
                        {adsCfg.extBtnText || "विवरण देखें ↗"}
                      </a>
                    )}
                  </div>
                )}

                {adsCfg.selfEnabled && adsCfg.selfTitle.trim() && (
                  <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white border-2 border-indigo-500/40 shadow-md flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-500 text-white text-[10px] font-black uppercase">
                          ⚡ {adsCfg.selfBadge || "CRACKBPSC SPECIAL"}
                        </span>
                        <span className="text-[10px] font-bold text-amber-300">Official App</span>
                      </div>
                      <h4 className="font-black text-base text-white leading-snug">{adsCfg.selfTitle}</h4>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{adsCfg.selfDesc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (adsCfg.selfAction === "PASS" && onOpenPass) {
                          onOpenPass();
                        } else if (adsCfg.selfAction === "LINK" && adsCfg.selfLink) {
                          window.open(adsCfg.selfLink.startsWith("http") ? adsCfg.selfLink : `https://${adsCfg.selfLink}`, "_blank");
                        } else {
                          onStartMockTest();
                        }
                      }}
                      className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm text-center shadow-sm transition"
                    >
                      {adsCfg.selfBtnText || "अभी जुड़ें →"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </>
        ) : (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-3 shadow-xs">
              <div className="grid grid-cols-3 gap-2 text-xs sm:text-sm font-black">
                <button
                  type="button"
                  onClick={() => { setRegionTab("ALL"); setActiveCat("All"); }}
                  className={`py-2.5 rounded-xl border transition ${regionTab === "ALL" ? "bg-slate-900 text-white border-slate-900" : "bg-slate-50 text-slate-700 border-slate-200"}`}
                >
                  🌐 सभी भर्तियाँ
                </button>
                <button
                  type="button"
                  onClick={() => { setRegionTab("BIHAR"); setActiveCat("All"); }}
                  className={`py-2.5 rounded-xl border transition ${regionTab === "BIHAR" ? "bg-amber-400 text-slate-950 border-amber-500" : "bg-slate-50 text-slate-700 border-slate-200"}`}
                >
                  🏛️ Bihar राज्य
                </button>
                <button
                  type="button"
                  onClick={() => { setRegionTab("CENTRAL"); setActiveCat("All"); }}
                  className={`py-2.5 rounded-xl border transition ${regionTab === "CENTRAL" ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 text-slate-700 border-slate-200"}`}
                >
                  🇮🇳 Central केंद्र
                </button>
              </div>

              <div className="flex gap-2 overflow-x-auto pb-1 text-xs font-extrabold">
                {dynamicCats.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCat(cat)}
                    className={`px-3.5 py-1.5 rounded-full whitespace-nowrap border transition ${
                      activeCat === cat ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {visibleList.map((al) => (
                <div
                  key={al.id}
                  onClick={() => setSelected(al)}
                  className="p-4 sm:p-5 bg-white hover:bg-sky-50/40 rounded-2xl border border-slate-200 shadow-xs space-y-3 cursor-pointer transition flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black ${al.region === "CENTRAL" ? "bg-indigo-100 text-indigo-700" : "bg-emerald-100 text-emerald-700"}`}>
                          {al.region === "CENTRAL" ? "🇮🇳 Central" : "🏛️ Bihar"}
                        </span>
                        {al.category && <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-extrabold">{al.category}</span>}
                        <span className="px-2 py-0.5 bg-amber-400 text-slate-950 rounded text-[10px] font-black">{al.tag}</span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-500">📅 {al.date}</span>
                    </div>
                    <h3 className="font-black text-base text-slate-900 leading-snug">{al.title}</h3>
                    {Array.isArray(al.customRows) && al.customRows.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-bold pt-1">
                        {al.customRows.slice(0, 3).map((r, i) => (
                          <span key={i} className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                            {r.label}: {r.value}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-extrabold">
                    <span className="text-emerald-700">{al.applyLink ? "🔗 आधिकारिक लिंक उपलब्ध" : "📋 विवरण उपलब्ध"}</span>
                    <span className="text-indigo-600">पूरा लेख पढ़ें →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function JobAlertsAdminStudio({
  alerts,
  setAlerts,
}: {
  alerts: JobAlertItem[];
  setAlerts: React.Dispatch<React.SetStateAction<any[]>>;
}) {
  const [region, setRegion] = useState<"BIHAR" | "CENTRAL">("BIHAR");
  const [biharCats, setBiharCats] = useState<string[]>(["BPSC", "Bihar Teacher", "BSSC", "Bihar Police"]);
  const [centralCats, setCentralCats] = useState<string[]>(["UPSC", "SSC", "Railway", "Banking"]);
  const [category, setCategory] = useState<string>("BPSC");
  const [tag, setTag] = useState<string>("NEW");
  const [title, setTitle] = useState<string>("");
  const [customRows, setCustomRows] = useState<CustomFieldRow[]>([
    { label: "कुल पद", value: "" },
    { label: "प्रारंभिक तिथि", value: "" },    
{ label: "आवेदन शुल्क की अंतिम तिथि", value: "" },
    { label: "अंतिम तिथि", value: "" },
    { label: "योग्यता", value: "" },
  ]);
  const [articleHeading, setArticleHeading] = useState<string>("");
  const [details, setDetails] = useState<string>("");
  const [applyLink, setApplyLink] = useState<string>("");
  const [editId, setEditId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [mockButtons, setMockButtons] = useState<{ label: string; exam: string }[]>([]);
  const [linkButtons, setLinkButtons] = useState<{ label: string; url: string }[]>([]);
  const [adsCfg, setAdsCfg] = useState<ArticleAdsConfig>(() => {
    try {
      const saved = typeof window !== "undefined" ? localStorage.getItem("cb_article_ads_v1") : null;
      return saved ? { ...DEFAULT_ADS_CFG, ...JSON.parse(saved) } : DEFAULT_ADS_CFG;
    } catch {
      return DEFAULT_ADS_CFG;
    }
  });
  const [savingAds, setSavingAds] = useState<boolean>(false);
  const currentCatList = region === "BIHAR" ? biharCats : centralCats;
  const handleAddCategory = () => {
    const newCat = prompt(`${region === "BIHAR" ? "Bihar" : "Central"} के लिए नई कैटेगरी का नाम लिखें:`);
    if (!newCat || !newCat.trim()) return;
    const clean = newCat.trim();
    if (region === "BIHAR") {
      if (!biharCats.includes(clean)) setBiharCats([...biharCats, clean]);
    } else {
      if (!centralCats.includes(clean)) setCentralCats([...centralCats, clean]);
    }
    setCategory(clean);
  };

  const handleEditCategory = () => {
    const renamed = prompt(`"${category}" का नया नाम लिखें:`, category);
    if (!renamed || !renamed.trim()) return;
    const clean = renamed.trim();
    if (region === "BIHAR") {
      setBiharCats(biharCats.map((c) => (c === category ? clean : c)));
    } else {
      setCentralCats(centralCats.map((c) => (c === category ? clean : c)));
    }
    setCategory(clean);
  };

  const updateRow = (index: number, field: "label" | "value", val: string) => {
    setCustomRows((prev) => prev.map((r, i) => (i === index ? { ...r, [field]: val } : r)));
  };

  const resetForm = () => {
    setEditId(null);
    setTitle("");
    setCustomRows([
      { label: "कुल पद", value: "" },
      { label: "प्रारंभिक तिथि", value: "" },      
      { label: "आवेदन शुल्क की अंतिम तिथि", value: "" },      
      { label: "अंतिम तिथि", value: "" },
      { label: "योग्यता", value: "" },
    ]);
    setArticleHeading("");
    setDetails("");
    setMockButtons([]);
    setLinkButtons([]);
    setApplyLink("");
  };

  const handleSaveAndSync = async () => {
    if (!title.trim()) {
      alert("⚠️ कृपया भर्ती का मुख्य शीर्षक लिखें!");
      return;
    }
    setSyncing(true);
    const cleanedRows = customRows.filter((r) => r.label.trim() || r.value.trim());
    const itemObj: JobAlertItem = {
      id: editId || "ja_" + Date.now(),
      region,
      category,
      tag: tag.trim() || "NEW",
      title: title.trim(),
      date: new Date().toLocaleDateString("hi-IN"),
      customRows: cleanedRows,
      articleHeading: articleHeading.trim(),
      details: details.trim(),
      applyLink: applyLink.trim(),      
mockButtons: mockButtons.filter((b) => b.label.trim() || b.exam.trim()),  
linkButtons: linkButtons.filter((b) => b.label.trim() || b.url.trim()),
    };
    const nextList = editId
      ? (Array.isArray(alerts) ? alerts : []).map((x) => (x.id === editId ? itemObj : x))
      : [itemObj, ...(Array.isArray(alerts) ? alerts : [])];

    setAlerts(nextList);
    await syncAlertsAndAdsToCloud(nextList, adsCfg);
    setSyncing(false);
    resetForm();
    alert("✅ भर्ती नोटिफिकेशन और पूरा लेख हर मोबाइल व लैपटॉप पर लाइव हो गया!");
  };

  const handleSaveAds = async () => {
    setSavingAds(true);
    await syncAlertsAndAdsToCloud(undefined, adsCfg);
    setSavingAds(false);
    alert("✅ लेख के नीचे दिखने वाले दोनों स्पेशल विज्ञापन हर मोबाइल पर लाइव हो गए!");
  };

  const handleDeleteExtAd = async () => {
    if (!confirm("क्या आप बाहरी / प्रायोजित विज्ञापन को डिलीट करना चाहते हैं?")) return;
    const cleared: ArticleAdsConfig = {
      ...adsCfg,
      extEnabled: false,
      extBadge: "SPONSORED",
      extTitle: "",
      extDesc: "",
      extBtnText: "",
      extLink: "",
    };
    setAdsCfg(cleared);
    await syncAlertsAndAdsToCloud(undefined, cleared);
    alert("🗑️ बाहरी विज्ञापन डिलीट कर दिया गया है!");
  };

  const handleDeleteSelfAd = async () => {
    if (!confirm("क्या आप खुद के ऐप का स्पेशल प्रमोशन डिलीट करना चाहते हैं?")) return;
    const cleared: ArticleAdsConfig = {
      ...adsCfg,
      selfEnabled: false,
      selfBadge: "CRACKBPSC SPECIAL",
      selfTitle: "",
      selfDesc: "",
      selfBtnText: "",
      selfLink: "",
    };
    setAdsCfg(cleared);
    await syncAlertsAndAdsToCloud(undefined, cleared);
    alert("🗑️ खुद के ऐप का प्रमोशन डिलीट कर दिया गया है!");
  };

  const handleDelete = async (idToRemove: string) => {
    const nextList = (Array.isArray(alerts) ? alerts : []).filter((x: any) => x.id !== idToRemove);
    setAlerts(nextList);
    await syncAlertsAndAdsToCloud(nextList, undefined);
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => { setRegion("BIHAR"); setCategory(biharCats[0] || "BPSC"); }}
          className={`px-3 py-1.5 rounded-xl font-black ${region === "BIHAR" ? "bg-amber-400 text-slate-950" : "bg-slate-950 text-slate-300 border border-slate-700"}`}
        >
          🏛️ Bihar राज्य
        </button>
        <button
          type="button"
          onClick={() => { setRegion("CENTRAL"); setCategory(centralCats[0] || "UPSC"); }}
          className={`px-3 py-1.5 rounded-xl font-black ${region === "CENTRAL" ? "bg-indigo-600 text-white" : "bg-slate-950 text-slate-300 border border-slate-700"}`}
        >
          🇮🇳 Central केंद्र
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-1.5 bg-slate-950 p-2 rounded-xl border border-slate-800">
        {currentCatList.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-2.5 py-1 rounded-lg font-bold ${category === cat ? "bg-sky-500 text-slate-950" : "bg-slate-900 text-slate-300"}`}
          >
            {cat}
          </button>
        ))}
        <button type="button" onClick={handleAddCategory} className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-black">
          + नई कैटेगरी
        </button>
        <button type="button" onClick={handleEditCategory} className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-bold">
          ✏️ Edit नाम
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
        <input
          value={tag}
          onChange={(e) => setTag(e.target.value)}
          placeholder="Tag (NEW)"
          className="p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-amber-300 font-black"
        />
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="भर्ती का मुख्य शीर्षक लिखें..."
          className="sm:col-span-3 p-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white font-bold"
        />
      </div>

      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-bold text-slate-300">📌 मुख्य बिंदु (पद, तिथि, योग्यता — कोई भी कस्टम नाम बदलें या नया जोड़ें):</span>
          <button
            type="button"
            onClick={() => setCustomRows([...customRows, { label: "", value: "" }])}
            className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-black text-[11px]"
          >
            + पंक्ति जोड़ें
          </button>
        </div>
        {customRows.map((row, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <input
              value={row.label}
              onChange={(e) => updateRow(idx, "label", e.target.value)}
              placeholder="शीर्षक (जैसे: कुल पद)"
              className="w-1/3 p-2 rounded-lg bg-slate-900 border border-slate-700 text-amber-300 font-bold"
            />
            <input
              value={row.value}
              onChange={(e) => updateRow(idx, "value", e.target.value)}
              placeholder="विवरण (जैसे: 1,950 पद)"
              className="flex-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
            />
            <button
              type="button"
              onClick={() => setCustomRows(customRows.filter((_, i) => i !== idx))}
              className="px-2 py-2 rounded-lg bg-rose-500/20 text-rose-300 font-black"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
        <div className="font-bold text-amber-300">📰 संबंधित लेख लिखने का स्थान (Related Article & Full Info):</div>
        <input
          value={articleHeading}
          onChange={(e) => setArticleHeading(e.target.value)}
          placeholder="लेख का उप-शीर्षक (वैकल्पिक — जैसे: 72वीं BPSC पद विवरण, पाठ्यक्रम व चयन प्रक्रिया)"
          className="w-full p-2 rounded-lg bg-slate-900 border border-slate-700 text-sky-300 font-bold"
        />
        <textarea
          rows={5}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="यहाँ पूरा लेख लिखें या पेस्ट करें — कौन-कौन से पद हैं, विभागवार सीटें, आयु सीमा, परीक्षा पैटर्न और महत्वपूर्ण निर्देश..."
          className="w-full p-2.5 rounded-lg bg-slate-900 border border-slate-700 text-white leading-relaxed"
        />
      </div>   
      <div className="p-2.5 rounded-xl bg-slate-950 border border-indigo-500/40 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-bold text-indigo-300">📝 डायरेक्ट मॉक टेस्ट बटन (1, 2, 3, 4... जितने चाहें जोड़ें)</span>
          <button
            type="button"
            onClick={() => setMockButtons([...mockButtons, { label: "", exam: "" }])}
            className="px-2.5 py-1 rounded-lg bg-indigo-500 text-white font-black text-[11px]"
          >
            + बटन जोड़ें
          </button>
        </div>
        {mockButtons.map((btn, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <input
              value={btn.label}
              onChange={(e) => {
                const next = [...mockButtons];
                next[idx] = { ...next[idx], label: e.target.value };
                setMockButtons(next);
              }}
              placeholder="बटन नाम (जैसे: 72वीं BPSC मॉक टेस्ट)"
              className="w-1/2 p-2 rounded-lg bg-slate-900 border border-slate-700 text-amber-300 font-bold"
            />
            <input
              value={btn.exam}
              onChange={(e) => {
                const next = [...mockButtons];
                next[idx] = { ...next[idx], exam: e.target.value };
                setMockButtons(next);
              }}
              placeholder="परीक्षा/विषय नाम (जैसे: 72वीं BPSC CCE)"
              className="flex-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
            />
            <button
              type="button"
              onClick={() => setMockButtons(mockButtons.filter((_, i) => i !== idx))}
              className="px-2 py-2 rounded-lg bg-rose-500/20 text-rose-300 font-black"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
      <div className="p-2.5 rounded-xl bg-slate-950 border border-emerald-500/40 space-y-2">
        <div className="flex items-center justify-between">
          <span className="font-bold text-emerald-300">🔗 रजिस्ट्रेशन, अप्लाई व आधिकारिक लिंक बटन (1, 2, 3... जितने चाहें जोड़ें)</span>
          <button
            type="button"
            onClick={() => setLinkButtons([...linkButtons, { label: "", url: "" }])}
            className="px-2.5 py-1 rounded-lg bg-emerald-500 text-slate-950 font-black text-[11px]"
          >
            + लिंक बटन जोड़ें
          </button>
        </div>
        {linkButtons.map((lBtn, idx) => (
          <div key={idx} className="flex items-center gap-1.5">
            <input
              value={lBtn.label}
              onChange={(e) => {
                const next = [...linkButtons];
                next[idx] = { ...next[idx], label: e.target.value };
                setLinkButtons(next);
              }}
              placeholder="बटन नाम (जैसे: Apply Online / Registration)"
              className="w-1/2 p-2 rounded-lg bg-slate-900 border border-slate-700 text-emerald-300 font-bold"
            />
            <input
              value={lBtn.url}
              onChange={(e) => {
                const next = [...linkButtons];
                next[idx] = { ...next[idx], url: e.target.value };
                setLinkButtons(next);
              }}
              placeholder="https://... लिंक पेस्ट करें"
              className="flex-1 p-2 rounded-lg bg-slate-900 border border-slate-700 text-white"
            />
            <button
              type="button"
              onClick={() => setLinkButtons(linkButtons.filter((_, i) => i !== idx))}
              className="px-2 py-2 rounded-lg bg-rose-500/20 text-rose-300 font-black"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="p-2.5 rounded-xl bg-slate-950 border border-emerald-500/40 space-y-2">
        <div className="font-bold text-emerald-300">🔗 आधिकारिक लिंक (Official Website / Apply Link):</div>
        <div className="flex flex-col sm:flex-row gap-2">
          <input           
            value={applyLink}
            onChange={(e) => setApplyLink(e.target.value)}
            placeholder="यहाँ संबंधित परीक्षा का आधिकारिक लिंक पेस्ट करें (जैसे: https://bihar.gov.in)"
            className="flex-1 p-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sky-300"
          />
          <button
            type="button"
            disabled={syncing}
            onClick={handleSaveAndSync}
            className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl font-black"
          >
            {syncing ? "⏳ लाइव हो रहा है..." : editId ? "💾 अपडेट व लाइव करें" : "🚀 सेव व सभी मोबाइल पर लाइव करें"}
          </button>
          {editId && (
            <button type="button" onClick={resetForm} className="px-3 py-2.5 bg-slate-800 text-white rounded-xl font-bold">
              रद्द करें
            </button>
          )}
        </div>
      </div>
      <div className="p-3 rounded-2xl bg-slate-950 border-2 border-indigo-500/40 space-y-3">
        <div className="font-black text-amber-300 text-sm">📣 लेख के अंत में स्पेशल एड सेक्शन (बंद/चालू और डिलीट कंट्रोल सहित)</div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-2.5 rounded-xl bg-slate-900 border border-amber-500/30 space-y-2">
            <div className="flex items-center justify-between gap-1">
              <span className="font-bold text-amber-300">1️⃣ बाहरी / प्रायोजित विज्ञापन</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setAdsCfg({ ...adsCfg, extEnabled: !adsCfg.extEnabled })}
                  className={`px-2 py-1 rounded-lg font-black text-[10px] ${adsCfg.extEnabled ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-slate-200"}`}
                >
                  {adsCfg.extEnabled ? "✅ चालू (ON)" : "⏸️ बंद (OFF)"}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteExtAd}
                  className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px]"
                >
                  🗑️ डिलीट
                </button>
              </div>
            </div>
            <input
              value={adsCfg.extBadge}
              onChange={(e) => setAdsCfg({ ...adsCfg, extBadge: e.target.value })}
              placeholder="बैज (जैसे: SPONSORED)"
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-amber-300 font-bold"
            />
            <input
              value={adsCfg.extTitle}
              onChange={(e) => setAdsCfg({ ...adsCfg, extTitle: e.target.value })}
              placeholder="विज्ञापन शीर्षक..."
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-bold"
            />
            <textarea
              rows={2}
              value={adsCfg.extDesc}
              onChange={(e) => setAdsCfg({ ...adsCfg, extDesc: e.target.value })}
              placeholder="विज्ञापन का विवरण..."
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
            <div className="grid grid-cols-2 gap-1.5">
              <input
                value={adsCfg.extBtnText}
                onChange={(e) => setAdsCfg({ ...adsCfg, extBtnText: e.target.value })}
                placeholder="बटन नाम"
                className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-amber-300"
              />
              <input
                value={adsCfg.extLink}
                onChange={(e) => setAdsCfg({ ...adsCfg, extLink: e.target.value })}
                placeholder="बाहरी लिंक (https://...)"
                className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-sky-300"
              />
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-900 border border-indigo-500/40 space-y-2">
            <div className="flex items-center justify-between gap-1">
              <span className="font-bold text-sky-300">2️⃣ खुद के ऐप का प्रमोशन</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setAdsCfg({ ...adsCfg, selfEnabled: !adsCfg.selfEnabled })}
                  className={`px-2 py-1 rounded-lg font-black text-[10px] ${adsCfg.selfEnabled ? "bg-emerald-500 text-slate-950" : "bg-slate-700 text-slate-200"}`}
                >
                  {adsCfg.selfEnabled ? "✅ चालू (ON)" : "⏸️ बंद (OFF)"}
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSelfAd}
                  className="px-2 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-black text-[10px]"
                >
                  🗑️ डिलीट
                </button>
              </div>
            </div>
            <input
              value={adsCfg.selfBadge}
              onChange={(e) => setAdsCfg({ ...adsCfg, selfBadge: e.target.value })}
              placeholder="बैज (जैसे: CRACKBPSC PRO)"
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-sky-300 font-bold"
            />
            <input
              value={adsCfg.selfTitle}
              onChange={(e) => setAdsCfg({ ...adsCfg, selfTitle: e.target.value })}
              placeholder="अपने कोर्स / मॉक टेस्ट का शीर्षक..."
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-bold"
            />
            <textarea
              rows={2}
              value={adsCfg.selfDesc}
              onChange={(e) => setAdsCfg({ ...adsCfg, selfDesc: e.target.value })}
              placeholder="अपने ऐप के ऑफ़र का विवरण..."
              className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
            <div className="grid grid-cols-2 gap-1.5">
              <input
                value={adsCfg.selfBtnText}
                onChange={(e) => setAdsCfg({ ...adsCfg, selfBtnText: e.target.value })}
                placeholder="बटन नाम"
                className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-emerald-300"
              />
              <select
                value={adsCfg.selfAction}
                onChange={(e) => setAdsCfg({ ...adsCfg, selfAction: e.target.value as any })}
                className="p-2 rounded-lg bg-slate-950 border border-slate-700 text-white font-bold"
              >
                <option value="TESTS">📝 Test Series खोलें</option>
                <option value="PASS">👑 Pass Store खोलें</option>
                <option value="LINK">🔗 कस्टम लिंक खोलें</option>
              </select>
            </div>
            {adsCfg.selfAction === "LINK" && (
              <input
                value={adsCfg.selfLink}
                onChange={(e) => setAdsCfg({ ...adsCfg, selfLink: e.target.value })}
                placeholder="कस्टम लिंक यहाँ लिखें..."
                className="w-full p-2 rounded-lg bg-slate-950 border border-slate-700 text-sky-300"
              />
            )}
          </div>
        </div>

        <button
          type="button"
          disabled={savingAds}
          onClick={handleSaveAds}
          className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-black shadow-sm"
        >
          {savingAds ? "⏳ लाइव हो रहा है..." : "📣 दोनों स्पेशल विज्ञापन सेव व सभी मोबाइल पर लाइव करें"}
        </button>
      </div>

      <div className="space-y-1.5 max-h-48 overflow-y-auto pt-1">
        {(Array.isArray(alerts) ? alerts : []).map((al: any) => (
          <div key={al.id} className="p-2.5 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <span className="text-sky-400 font-black mr-1">[{al.region === "CENTRAL" ? "Central" : "Bihar"} • {al.category || al.tag}]</span>
              <span className="text-white font-semibold">{al.title}</span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setEditId(al.id);
                  setRegion(al.region || "BIHAR");
                  setCategory(al.category || "BPSC");
                  setTag(al.tag || "NEW");
                  setTitle(al.title || "");
                  setCustomRows(
                    Array.isArray(al.customRows) && al.customRows.length > 0
                      ? al.customRows
                      : [
                          { label: "कुल पद", value: "" },
                          { label: "प्रारंभिक तिथि", value: "" },
                          { label: "अंतिम तिथि", value: "" },
                          { label: "योग्यता", value: "" },
                        ]
                  );
                  setArticleHeading(al.articleHeading || "");
                  setDetails(al.details || "");
                  setApplyLink(al.applyLink || "");
                }}
                className="px-2 py-1 bg-sky-500/20 text-sky-300 rounded font-black text-[10px]"
              >
                ✏️ Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(al.id)}
                className="px-2 py-1 bg-rose-500/20 text-rose-300 rounded font-black text-[10px]"
              >
                हटाएं
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

              
