
"use client";
import React, { useEffect, useMemo, useState } from "react";

export interface CategoryOptionItem {
  code: string;
  label?: string;
  pct: number;
}

export interface ProLeaderboardProps {
  selSubExam: string;
  score: number | string;
  numScore: number;
  maxTotalMarks: number;
  attemptedCount: number;
  correctCount?: number;
  wrongCount?: number;
  activeCategoryCode: string;
  categoryOptions: CategoryOptionItem[];
  estSeats: number;
  lang?: "HI" | "EN" | string;
}

interface StoredAttemptEntry {
  id: string;
  nameEn: string;
  nameHi: string;
  districtEn: string;
  districtHi: string;
  photo?: string;
  score: number;
  accuracy: number;
  cat: string;
  exam: string;
  ts: number;
  isCurrentUser?: boolean;
}

const BIHAR_DISTRICTS = [
  { en: "Patna", hi: "पटना" },
  { en: "Gaya", hi: "गया" },
  { en: "Muzaffarpur", hi: "मुजफ्फरपुर" },
  { en: "Bhagalpur", hi: "भागलपुर" },
  { en: "Darbhanga", hi: "दरभंगा" },
  { en: "Purnia", hi: "पूर्णिया" },
  { en: "Nalanda", hi: "नालंदा" },
  { en: "Saran", hi: "सारण" },
  { en: "Rohtas", hi: "रोहतास" },
  { en: "Begusarai", hi: "बेगूसराय" },
];

const CANDIDATE_NAMES = [
  { en: "Gaurav Kumar", hi: "गौरव कुमार" },
  { en: "Triloki Kumar", hi: "त्रिलोकी कुमार" },
  { en: "Kamlesh Kumar", hi: "कमलेश कुमार" },
  { en: "Jayant Kumar", hi: "जयंत कुमार" },
  { en: "Kumar Rustam", hi: "कुमार रुस्तम" },
  { en: "Priya Kumari", hi: "प्रिया कुमारी" },
  { en: "Amit Raj", hi: "अमित राज" },
  { en: "Neha Singh", hi: "नेहा सिंह" },
  { en: "Vikash Kumar", hi: "विकास कुमार" },
  { en: "Anjali Sharma", hi: "अंजलि शर्मा" },
  { en: "Saurabh Kumar", hi: "सौरभ कुमार" },
  { en: "Pooja Kumari", hi: "पूजा कुमारी" },
];

function resolveNames(rawName: string, idx: number): { en: string; hi: string } {
  const trimmed = (rawName || "").trim();
  if (!trimmed || trimmed === "अभ्यर्थी (Candidate)" || trimmed === "Candidate") {
    return CANDIDATE_NAMES[idx % CANDIDATE_NAMES.length];
  }
  return { en: trimmed, hi: trimmed };
}

function resolveDistrict(rawDist: string, idx: number): { en: string; hi: string } {
  const trimmed = (rawDist || "").trim();
  if (!trimmed) return BIHAR_DISTRICTS[idx % BIHAR_DISTRICTS.length];
  const found = BIHAR_DISTRICTS.find(
    (d) => trimmed.toLowerCase().includes(d.en.toLowerCase()) || trimmed.includes(d.hi)
  );
  return found || { en: trimmed, hi: trimmed };
}

function getInitials(name: string): string {
  const parts = (name || "S").trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0] || "S").slice(0, 2).toUpperCase();
}

function AvatarBadge({
  name,
  photo,
  sizeClass = "w-9 h-9 text-xs",
  ringClass = "border-slate-200 bg-slate-100 text-slate-800",
}: {
  name: string;
  photo?: string;
  sizeClass?: string;
  ringClass?: string;
}) {
  const [imgErr, setImgErr] = useState(false);
  if (photo && !imgErr) {
    return (
      <img
        src={photo}
        alt={name}
        onError={() => setImgErr(true)}
        className={`${sizeClass} rounded-full object-cover border shrink-0 ${ringClass}`}
      />
    );
  }
  return (
    <div
      className={`${sizeClass} rounded-full border flex items-center justify-center font-black shrink-0 ${ringClass}`}
    >
      {getInitials(name)}
    </div>
  );
}

export default function ProLeaderboardStudio({
  selSubExam,
  score,
  numScore,
  maxTotalMarks,
  attemptedCount,
  correctCount = 0,
  activeCategoryCode,
  categoryOptions,
  estSeats,
  lang,
}: ProLeaderboardProps) {
  const [activeFullPage, setActiveFullPage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [allEntries, setAllEntries] = useState<StoredAttemptEntry[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>("");
  const [showRankCardModal, setShowRankCardModal] = useState<boolean>(false);
  const [copiedShare, setCopiedShare] = useState<boolean>(false);

  const isHi = useMemo(() => {
    if (lang) return lang.toUpperCase() === "HI";
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("cb_lang") || localStorage.getItem("lang") || "EN";
      return saved.toUpperCase() === "HI";
    }
    return false;
  }, [lang]);

  const isCatEnabled =
    typeof window !== "undefined" ? localStorage.getItem("cb_admin_cat_mode") !== "OFF" : true;

  const authProfile = useMemo(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem("crackbpsc_student_profile");
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const studentNames = useMemo(() => {
    if (typeof window === "undefined") return { en: "Candidate", hi: "अभ्यर्थी" };
    const raw =
      authProfile?.name ||
      localStorage.getItem("cb_user_name") ||
      localStorage.getItem("username") ||
      localStorage.getItem("cb_student_name") ||
      "";
    return resolveNames(raw, 0);
  }, [authProfile]);

  const studentDistricts = useMemo(() => {
    if (typeof window === "undefined") return { en: "Patna", hi: "पटना" };
    const raw =
      authProfile?.district ||
      localStorage.getItem("cb_user_district") ||
      localStorage.getItem("cb_district") ||
      "";
    return resolveDistrict(raw, 0);
  }, [authProfile]);

  const studentPhoto = useMemo(() => {
    if (typeof window === "undefined") return "";
    return (
      authProfile?.photo ||
      authProfile?.avatar ||
      localStorage.getItem("cb_user_photo") ||
      localStorage.getItem("cb_profile_photo") ||
      localStorage.getItem("userPhoto") ||
      ""
    );
  }, [authProfile]);
  
  const currentAccuracy = useMemo(() => {
    if (attemptedCount <= 0) return 0;
    const right = correctCount > 0 ? correctCount : Math.max(0, Math.round(numScore));
    return Math.min(100, Math.max(0, Math.round((right / attemptedCount) * 100)));
  }, [attemptedCount, correctCount, numScore]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let permMap: Record<string, any[]> = {};
    try {
      const raw = localStorage.getItem("cb_permanent_cat_stats_v2");
      if (raw) permMap = JSON.parse(raw) || {};
    } catch {}

    const mKey = `cb_logged_v2_${selSubExam}_${score}_${attemptedCount}`;
    let activeEntryId = sessionStorage.getItem(`${mKey}_id`) || "";

    if (!activeEntryId) {
      activeEntryId = `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      sessionStorage.setItem(mKey, "1");
      sessionStorage.setItem(`${mKey}_id`, activeEntryId);

      const list = Array.isArray(permMap[activeCategoryCode]) ? [...permMap[activeCategoryCode]] : [];
      list.push({
        id: activeEntryId,
        name: studentNames.en,
        district: studentDistricts.en,
        photo: studentPhoto,
        score: Number(numScore.toFixed(2)),
        accuracy: currentAccuracy,
        ts: Date.now(),
      });
      permMap[activeCategoryCode] = list;
      try {
        localStorage.setItem("cb_permanent_cat_stats_v2", JSON.stringify(permMap));
      } catch {}
    }

    setCurrentUserId(activeEntryId);

    const flat: StoredAttemptEntry[] = [];
    let counter = 0;
    Object.entries(permMap).forEach(([cCode, arr]) => {
      if (Array.isArray(arr)) {
        arr.forEach((item: any) => {
          counter += 1;
          const entryId = item.id || `legacy_${cCode}_${counter}`;
          const isMe = entryId === activeEntryId;
          const namesObj = isMe ? studentNames : resolveNames(item.name, counter);
          const distObj = isMe ? studentDistricts : resolveDistrict(item.district, counter);
          flat.push({
            id: entryId,
            nameEn: namesObj.en,
            nameHi: namesObj.hi,
            districtEn: distObj.en,
            districtHi: distObj.hi,
            photo: isMe ? studentPhoto || item.photo || "" : item.photo || "",
            score: Number(item.score || 0),
            accuracy:
              typeof item.accuracy === "number"
                ? item.accuracy
                : Math.min(99, Math.max(45, Math.round(((item.score || 0) / Math.max(1, maxTotalMarks)) * 100))),
            cat: cCode,
            exam: selSubExam,
            ts: Number(item.ts || counter),
            isCurrentUser: isMe,
          });
        });
      }
    });

    flat.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
      return a.ts - b.ts;
    });

    setAllEntries(flat);
  }, [selSubExam, score, numScore, maxTotalMarks, attemptedCount, activeCategoryCode, studentNames, studentDistricts, studentPhoto, currentAccuracy]);

  const urOpt = categoryOptions.find((x) => x.code === "UR" || x.code === "GEN");
  const urCutoffMarks = urOpt ? Number(((urOpt.pct / 100) * maxTotalMarks).toFixed(2)) : 0;

  const getCatCutoff = (code: string) => {
    const found = categoryOptions.find((x) => x.code === code);
    return found ? Number(((found.pct / 100) * maxTotalMarks).toFixed(2)) : 0;
  };

  const rankedEntries = useMemo(() => {
    const catCounters: Record<string, number> = {};
    return allEntries.map((item, idx) => {
      catCounters[item.cat] = (catCounters[item.cat] || 0) + 1;
      const ownCut = getCatCutoff(item.cat);
      const isUrFight =
        item.cat !== "UR" && item.cat !== "GEN" && urCutoffMarks > 0 && item.score >= urCutoffMarks;
      const isQualified = item.score >= ownCut;
      const gap = Number((ownCut - item.score).toFixed(2));
      return {
        ...item,
        displayName: isHi ? item.nameHi : item.nameEn,
        displayDistrict: isHi ? item.districtHi : item.districtEn,
        overallRank: idx + 1,
        catRank: catCounters[item.cat],
        isUrFight,
        isQualified,
        gap,
      };
    });
  }, [allEntries, categoryOptions, urCutoffMarks, maxTotalMarks, isHi]);

  const myRankedEntry = useMemo(
    () => rankedEntries.find((e) => e.isCurrentUser || e.id === currentUserId) || rankedEntries[0],
    [rankedEntries, currentUserId]
  );


  const pageEntries = useMemo(() => {
    if (!activeFullPage) return [];
    const q = searchQuery.trim().toLowerCase();
    return rankedEntries.filter((item) => {
      const catOk = activeFullPage === "OVERALL" || item.cat === activeFullPage;
      const searchOk =
        !q ||
        item.nameEn.toLowerCase().includes(q) ||
        item.nameHi.toLowerCase().includes(q) ||
        item.districtEn.toLowerCase().includes(q) ||
        item.districtHi.toLowerCase().includes(q) ||
        item.cat.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [rankedEntries, activeFullPage, searchQuery]);

  const topThree = pageEntries.slice(0, 3);
  const restEntries = pageEntries.slice(3);

  const pageTopperScore = pageEntries.length > 0 ? pageEntries[0].score : Number(numScore.toFixed(2));
  const pageLowestScore = pageEntries.length > 0 ? pageEntries[pageEntries.length - 1].score : Number(numScore.toFixed(2));
  const pageAvgScore = useMemo(() => {
    if (pageEntries.length === 0) return Number(numScore.toFixed(2));
    const sum = pageEntries.reduce((acc, x) => acc + x.score, 0);
    return Number((sum / pageEntries.length).toFixed(2));
  }, [pageEntries, numScore]);

  const handleShareRank = () => {
    const rankNum = myRankedEntry?.overallRank || 1;
    const catRankNum = myRankedEntry?.catRank || 1;
    const candName = myRankedEntry?.displayName || (isHi ? studentNames.hi : studentNames.en);
    const candDist = myRankedEntry?.displayDistrict || (isHi ? studentDistricts.hi : studentDistricts.en);
    const statusText = myRankedEntry?.isUrFight
      ? "UR Fight (General Merit Qualified)"
      : myRankedEntry?.isQualified
      ? "Category Qualified"
      : "Attempted";

    const msg = isHi
      ? `CRACK BPSC —  स्कोरकार्ड\nपरीक्षा: ${selSubExam}\nअभ्यर्थी: ${candName} (${candDist})\nप्राप्तांक: ${Number(numScore.toFixed(2))} / ${maxTotalMarks}\nकुल रैंक: #${rankNum} / ${rankedEntries.length}\n${activeCategoryCode} श्रेणी रैंक: #${catRankNum}\nस्थिति: ${statusText}`
      : `CRACK BPSC — Scorecard\nExam: ${selSubExam}\nCandidate: ${candName} (${candDist})\nScore: ${Number(numScore.toFixed(2))} / ${maxTotalMarks}\nOverall Rank: #${rankNum} / ${rankedEntries.length}\n${activeCategoryCode} Category Rank: #${catRankNum}\nStatus: ${statusText}`;

    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(msg).catch(() => {});
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2500);
    }
  };


  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3 text-slate-900">
        <div className="flex items-center justify-between flex-wrap gap-2 border-b border-slate-100 pb-3">
          <div>
            <div className="text-xs font-black text-slate-900">
              {isHi
                ? `📊 श्रेणी-वार कट-ऑफ (${estSeats.toLocaleString()} सीटें)`
                : `📊 Category-Wise Cut-Off (${estSeats.toLocaleString()} Seats)`}
            </div>
            <div className="text-[11px] font-semibold text-slate-500 mt-0.5">
              {isHi
                ? "किसी भी श्रेणी पर टैप करके उसका अलग रैंक पेज खोलें"
                : "Tap any category box to open its dedicated rank page"}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setActiveFullPage("OVERALL");
              }}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs shadow-sm transition"
            >
              {`🏆 Overall Rank (${rankedEntries.length}) →`}
            </button>
            <button
              type="button"
              onClick={() => setShowRankCardModal(true)}
              className="px-3 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-900 border border-slate-300 font-black text-xs transition"
            >
              {isHi ? "🪪 रैंक कार्ड" : "🪪 Rank Card"}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {categoryOptions.map((c) => {
            const cMarks = Number(((c.pct / 100) * maxTotalMarks).toFixed(2));
            const isMine = c.code === activeCategoryCode;
            const passed = numScore >= cMarks;
            const catCount = rankedEntries.filter((e) => e.cat === c.code).length;
            const urFightCnt =
              c.code !== "UR" && c.code !== "GEN"
                ? rankedEntries.filter((e) => e.cat === c.code && e.isUrFight).length
                : 0;

            return (
              <button
                key={c.code}
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setActiveFullPage(c.code);
                }}
                className={`p-2.5 rounded-xl border text-left transition hover:shadow-sm ${
                  isMine ? "bg-slate-50 border-slate-900" : "bg-white hover:bg-slate-50 border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-slate-900">{c.code}</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                    👥 {catCount} →
                  </span>
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-sm font-black text-slate-900">{cMarks}</span>
                  {isCatEnabled && (
                    <span className={`text-[10px] font-extrabold ${passed ? "text-emerald-700" : "text-rose-600"}`}>
                      {passed ? "Pass ✓" : `-${(cMarks - numScore).toFixed(2)}`}
                    </span>
                  )}
                </div>
                {urFightCnt > 0 && (
                  <div className="mt-1 text-[9px] font-extrabold text-amber-700">
                    🔥 UR Fight: {urFightCnt}
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {activeFullPage && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col text-slate-900">
          <div className="px-4 py-3 border-b border-slate-200 bg-white flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setActiveFullPage(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 font-black text-xs shrink-0"
              >
                {isHi ? "← वापस" : "← Back"}
              </button>
              <div className="min-w-0">
                <div className="text-sm font-black text-slate-900 truncate">
                  {activeFullPage === "OVERALL"
                    ? isHi
                      ? "🏆 Overall Rank List (सभी श्रेणियां)"
                      : "🏆 Overall Rank List (All Categories)"
                    : isHi
                    ? `🏅 ${activeFullPage} श्रेणी रैंक सूची`
                    : `🏅 ${activeFullPage} Category Rank List`}
                </div>
                <div className="text-[10px] font-bold text-slate-500 truncate">
                  {selSubExam} • {isHi ? `कुल ${pageEntries.length} परीक्षार्थी` : `Total ${pageEntries.length} Candidates`}
                  {activeFullPage !== "OVERALL" ? ` • Cut-off: ${getCatCutoff(activeFullPage)}` : ""}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowRankCardModal(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-900 text-white font-black text-xs shrink-0"
            >
              {isHi ? "🪪 रैंक कार्ड" : "🪪 Rank Card"}
            </button>
          </div>

      
          <div className="flex-1 overflow-y-auto p-4 max-w-2xl w-full mx-auto space-y-4">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setActiveFullPage("OVERALL")}
                className={`px-3 py-1.5 rounded-xl text-xs font-black border shrink-0 ${
                  activeFullPage === "OVERALL"
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200"
                }`}
              >
                {`Overall (${rankedEntries.length})`}
              </button>
              {categoryOptions.map((c) => {
                const cnt = rankedEntries.filter((e) => e.cat === c.code).length;
                return (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setActiveFullPage(c.code)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black border shrink-0 ${
                      activeFullPage === c.code
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200"
                    }`}
                  >
                    {`${c.code} (${cnt})`}
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-4 gap-2 p-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-center">
              <div>
                <div className="text-[10px] font-bold text-slate-500">{isHi ? "🏆 टॉपर" : "🏆 Topper"}</div>
                <div className="text-xs font-black text-slate-900 mt-0.5">{pageTopperScore}</div>
              </div>
              <div className="border-l border-slate-200">
                <div className="text-[10px] font-bold text-indigo-600">{isHi ? "⭐ आपका" : "⭐ Yours"}</div>
                <div className="text-xs font-black text-indigo-700 mt-0.5">{Number(numScore.toFixed(2))}</div>
              </div>
              <div className="border-l border-slate-200">
                <div className="text-[10px] font-bold text-slate-500">{isHi ? "📈 औसत" : "📈 Average"}</div>
                <div className="text-xs font-black text-slate-900 mt-0.5">{pageAvgScore}</div>
              </div>
              <div className="border-l border-slate-200">
                <div className="text-[10px] font-bold text-slate-500">{isHi ? "📉 न्यूनतम" : "📉 Lowest"}</div>
                <div className="text-xs font-black text-slate-900 mt-0.5">{pageLowestScore}</div>
              </div>
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isHi ? "🔍 नाम या जिला खोजें..." : "🔍 Search candidate name or district..."}
              className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-900"
            />

            {topThree.length > 0 && (
              <div className="space-y-2.5">
                {topThree.map((st, idx) => {
                  const rankPos = idx + 1;
                  const podiumStyle =
                    rankPos === 1
                      ? "bg-amber-50/60 border-amber-300"
                      : rankPos === 2
                      ? "bg-slate-50 border-slate-300"
                      : "bg-orange-50/50 border-orange-200";
                  const badgeLabel = rankPos === 1 ? "👑 1st" : rankPos === 2 ? "🥈 2nd" : "🥉 3rd";
                  const avatarRing =
                    rankPos === 1
                      ? "border-amber-400 bg-amber-100 text-amber-900"
                      : rankPos === 2
                      ? "border-slate-400 bg-slate-200 text-slate-800"
                      : "border-orange-300 bg-orange-100 text-orange-900";

                  return (
                    <div
                      key={st.id}
                      className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 ${podiumStyle}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <AvatarBadge
                          name={st.displayName}
                          photo={st.photo}
                          sizeClass={rankPos === 1 ? "w-12 h-12 text-sm" : "w-10 h-10 text-xs"}
                          ringClass={avatarRing}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[10px] font-black text-slate-900">
                              {badgeLabel}
                            </span>
                            <span className="text-sm font-black text-slate-900 truncate">{st.displayName}</span>
                            {st.isCurrentUser && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[9px] font-black">
                                {isHi ? "⭐ आप" : "⭐ You"}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap mt-1 text-[11px] font-semibold text-slate-600">
                            <span>📍 {st.displayDistrict}</span>
                            <span>•</span>
                            <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-extrabold text-slate-800">
                              {st.cat}
                            </span>
                            {st.isUrFight ? (
                              <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-black">
                                🔥 UR Fight
                              </span>
                            ) : st.isQualified ? (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold">
                                ✅ Qualified
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm font-black text-slate-900">
                          {st.score} {isHi ? "अंक" : "Marks"}
                        </div>
                        <div className="text-[11px] font-bold text-slate-500">{st.accuracy}% Acc</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            {restEntries.length > 0 && (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl bg-white overflow-hidden">
                {restEntries.map((st, rIdx) => {
                  const rankNum = rIdx + 4;
                  return (
                    <div
                      key={st.id}
                      className={`p-3 flex items-center justify-between gap-2.5 ${
                        st.isCurrentUser ? "bg-indigo-50/70" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 text-center text-xs font-black text-slate-700 shrink-0">
                          #{rankNum}
                        </div>
                        <AvatarBadge name={st.displayName} photo={st.photo} sizeClass="w-9 h-9 text-xs" />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-black text-slate-900 truncate">{st.displayName}</span>
                            {st.isCurrentUser && (
                              <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[9px] font-black">
                                {isHi ? "⭐ आप" : "⭐ You"}
                              </span>
                            )}
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[9px] font-extrabold">
                              {st.cat}
                            </span>
                            {st.isUrFight ? (
                              <span className="px-1.5 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-300 text-[9px] font-black">
                                🔥 UR Fight
                              </span>
                            ) : st.isQualified ? (
                              <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9px] font-extrabold">
                                ✅ Own Cat
                              </span>
                            ) : (
                              <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 text-[9px] font-bold">
                                {isHi ? `-${st.gap} पीछे` : `-${st.gap} behind`}
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-slate-500 font-semibold mt-0.5 truncate">
                            📍 {st.displayDistrict} • Overall #{st.overallRank} • {st.cat} #{st.catRank}
                          </div>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-xs font-black text-slate-900">
                          {st.score} {isHi ? "अंक" : "Marks"}
                        </div>
                        <div className="text-[10px] font-bold text-slate-500">{st.accuracy}% Acc</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {pageEntries.length === 0 && (
              <div className="p-6 text-center text-xs font-bold text-slate-500 border border-slate-200 rounded-2xl bg-white">
                {isHi ? "कोई अभ्यर्थी नहीं मिला।" : "No candidates found."}
              </div>
            )}
          </div>

          {myRankedEntry && (
            <div className="px-4 py-3 border-t-2 border-slate-900 bg-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <AvatarBadge
                  name={myRankedEntry.displayName}
                  photo={myRankedEntry.photo}
                  sizeClass="w-9 h-9 text-xs"
                  ringClass="border-slate-900 bg-slate-900 text-white"
                />
                <div className="min-w-0">
                  <div className="text-xs font-black text-slate-900 truncate">
                    {isHi ? `⭐ आपकी रैंक #${myRankedEntry.overallRank}` : `⭐ Your Rank #${myRankedEntry.overallRank}`} • {myRankedEntry.displayName}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-600 truncate">
                    📍 {myRankedEntry.displayDistrict} • {myRankedEntry.cat} #{myRankedEntry.catRank}
                    {myRankedEntry.isUrFight ? " • 🔥 UR Fight" : ""}
                  </div>
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-sm font-black text-slate-900">{myRankedEntry.score} / {maxTotalMarks}</div>
                <div className="text-[10px] font-bold text-slate-600">{myRankedEntry.accuracy}% Acc</div>
              </div>
            </div>
          )}
        </div>
      )}

      {showRankCardModal && myRankedEntry && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden text-slate-900">
            <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <div>
                <div className="text-[10px] font-black uppercase text-slate-500">CRACK BPSC • OFFICIAL SCORECARD</div>
                <div className="text-sm font-black text-slate-900">{selSubExam}</div>
              </div>
              <button
                type="button"
                onClick={() => setShowRankCardModal(false)}
                className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 font-black text-xs"
              >
                ✕
              </button>
            </div>
            <div className="p-5 space-y-4 bg-white">
              <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-3 min-w-0">
                  <AvatarBadge name={myRankedEntry.displayName} photo={myRankedEntry.photo} sizeClass="w-12 h-12 text-sm" />
                  <div className="min-w-0">
                    <div className="text-base font-black text-slate-900 truncate">{myRankedEntry.displayName}</div>
                    <div className="text-xs font-semibold text-slate-500">📍 {myRankedEntry.displayDistrict}</div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-black">{myRankedEntry.cat}</span>
                  <div className="mt-1 text-[11px] font-black text-amber-700">
                    {myRankedEntry.isUrFight ? "🔥 UR Fight" : myRankedEntry.isQualified ? "✅ Qualified" : `-${myRankedEntry.gap}`}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500">{isHi ? "प्राप्तांक" : "Score"}</div>
                  <div className="text-lg font-black">{myRankedEntry.score} / {maxTotalMarks}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500">Overall Rank</div>
                  <div className="text-lg font-black">#{myRankedEntry.overallRank} / {rankedEntries.length}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500">{`${myRankedEntry.cat} Rank`}</div>
                  <div className="text-lg font-black">#{myRankedEntry.catRank}</div>
                </div>
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="text-[10px] font-bold text-slate-500">{isHi ? "सटीकता" : "Accuracy"}</div>
                  <div className="text-lg font-black">{myRankedEntry.accuracy}%</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleShareRank}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 text-white font-black text-xs"
                >
                  {copiedShare ? (isHi ? "✅ कॉपी हो गया!" : "✅ Copied!") : isHi ? "📋 शेयर / कॉपी करें" : "📋 Copy / Share"}
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2.5 rounded-xl bg-white text-slate-900 border border-slate-300 font-black text-xs"
                >
                  🖨️ PDF
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


          
