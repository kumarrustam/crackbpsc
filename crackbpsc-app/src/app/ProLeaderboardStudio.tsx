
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

  const studentNames = useMemo(() => {
    if (typeof window === "undefined") return { en: "Candidate", hi: "अभ्यर्थी" };
    const raw =
      localStorage.getItem("cb_user_name") ||
      localStorage.getItem("username") ||
      localStorage.getItem("cb_student_name") ||
      "";
    return resolveNames(raw, 0);
  }, []);

  const studentDistricts = useMemo(() => {
    if (typeof window === "undefined") return { en: "Patna", hi: "पटना" };
    const raw =
      localStorage.getItem("cb_user_district") ||
      localStorage.getItem("cb_district") ||
      "";
    return resolveDistrict(raw, 0);
  }, []);

  const studentPhoto = useMemo(() => {
    if (typeof window === "undefined") return "";
    return (
      localStorage.getItem("cb_user_photo") ||
      localStorage.getItem("cb_profile_photo") ||
      localStorage.getItem("userPhoto") ||
      ""
    );
  }, []);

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

        
