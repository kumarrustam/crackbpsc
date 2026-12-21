
"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { EXAM_SEARCH_DATA } from "@/data/searchKeywords";

interface CatalogSearchEntry {
  id: string;
  examName: string;
  fullName: string;
  category: string;
  keywords: string[];
  badge?: string;
}

const ALL_CATALOG_EXAMS: CatalogSearchEntry[] = [
  // BPSC & Bihar Teacher
  { id: "bpsc-72", examName: "72वीं BPSC CCE (Prelims + Mains)", fullName: "72nd BPSC Combined Competitive Exam", category: "BPSC", keywords: ["bpsc", "72", "72वीं", "cce", "sdm", "dsp", "prelims", "mains"], badge: "POPULAR" },
  { id: "bpsc-tre4-1-5", examName: "BPSC TRE 4.0 (Primary 1-5)", fullName: "Bihar Teacher Recruitment TRE 4.0 Class 1 to 5", category: "Bihar Teacher", keywords: ["bpsc", "tre", "tre 4", "teacher", "prt", "primary", "1-5", "शिक्षक"] },
  { id: "bpsc-tre4-6-8", examName: "BPSC TRE 4.0 (Middle 6-8)", fullName: "Bihar Teacher Recruitment TRE 4.0 Class 6 to 8", category: "Bihar Teacher", keywords: ["bpsc", "tre", "tre 4", "teacher", "middle", "6-8", "शिक्षक"] },
  { id: "bpsc-tre4-9-10", examName: "BPSC TRE 4.0 (TGT 9-10)", fullName: "Bihar Teacher Recruitment TRE 4.0 TGT 9 to 10", category: "Bihar Teacher", keywords: ["bpsc", "tre", "tre 4", "tgt", "9-10", "teacher"] },
  { id: "bpsc-tre4-11-12", examName: "BPSC TRE 4.0 (PGT 11-12)", fullName: "Bihar Teacher Recruitment TRE 4.0 PGT 11 to 12", category: "Bihar Teacher", keywords: ["bpsc", "tre", "tre 4", "pgt", "11-12", "teacher"] },
  { id: "bpsc-aedo", examName: "BPSC AEDO / Block Agriculture Officer", fullName: "Assistant Education Development Officer & BAO", category: "BPSC", keywords: ["aedo", "ado", "assistant", "block", "agriculture", "bao", "bpsc"], badge: "NEW" },
  { id: "bpsc-hm", examName: "BPSC Head Teacher & Headmaster", fullName: "Pradhan Shikshak & Pradhyapak Exam", category: "BPSC", keywords: ["head", "teacher", "headmaster", "pradhan", "shikshak", "bpsc"] },
  { id: "bpsc-asst", examName: "BPSC Assistant & CDPO / Auditor", fullName: "BPSC Assistant, CDPO & Auditor Combined Exam", category: "BPSC", keywords: ["assistant", "cdpo", "auditor", "bpsc", "aao"] },

  // Bihar Police & BSSC & State
  { id: "bp-si", examName: "Bihar Police Daroga (SI)", fullName: "BPSSC Bihar Police Sub Inspector Daroga", category: "Bihar Police", keywords: ["bihar", "police", "daroga", "si", "sub inspector", "bpssc", "दरोगा"], badge: "HOT" },
  { id: "bp-const", examName: "Bihar Police Constable (सिपाही)", fullName: "CSBC Bihar Police Constable Sipahi", category: "Bihar Police", keywords: ["bihar", "police", "constable", "sipahi", "csbc", "सिपाही"] },
  { id: "bp-proh", examName: "Bihar Prohibition SI & Constable", fullName: "Madhya Nishedh Daroga & Sipahi", category: "Bihar Police", keywords: ["prohibition", "madhya", "nishedh", "excise", "bihar", "police"] },
  { id: "bssc-inter", examName: "BSSC Inter Level (10+2)", fullName: "Bihar Staff Selection Commission 2nd Inter Level", category: "BSSC & State", keywords: ["bssc", "inter", "10+2", "clerk", "panchayat", "sachiv", "बिहार एसएससी"] },
  { id: "bssc-cgl4", examName: "BSSC CGL-4 (सहायक प्रशाखा पदाधिकारी)", fullName: "Bihar SSC 4th Graduate Level Sachivalaya Sahayak", category: "BSSC & State", keywords: ["bssc", "cgl", "cgl 4", "sachivalaya", "aso", "graduate"] },
  { id: "bihar-civil", examName: "Bihar Civil Court (Clerk / Peon / Steno)", fullName: "Patna Civil Court Clerk, Stenographer & Peon", category: "BSSC & State", keywords: ["civil", "court", "clerk", "peon", "steno", "patna", "bihar"] },
  { id: "patna-hc", examName: "Patna High Court Assistant", fullName: "Patna High Court Assistant & Translator", category: "BSSC & State", keywords: ["patna", "high", "court", "assistant", "phc"] },
  { id: "bihar-stet", examName: "Bihar STET Paper 1 & Paper 2", fullName: "BSEB Secondary Teacher Eligibility Test", category: "Teaching", keywords: ["stet", "bihar", "bseb", "paper 1", "paper 2", "teacher"] },
  { id: "bihar-deled", examName: "Bihar D.El.Ed / B.Ed Entrance", fullName: "Bihar D.El.Ed & CET B.Ed Joint Entrance", category: "Teaching", keywords: ["deled", "bed", "b.ed", "entrance", "bihar"] },

  // UPSC & Defence
  { id: "upsc-cse", examName: "UPSC Civil Services (IAS/IPS)", fullName: "Union Public Service Commission CSE Prelims GS & CSAT", category: "UPSC", keywords: ["upsc", "ias", "ips", "ifs", "cse", "civil", "services", "csat"], badge: "TOP" },
  { id: "upsc-epfo", examName: "UPSC EPFO (EO/AO & APFC)", fullName: "UPSC Employees Provident Fund Enforcement Officer", category: "UPSC", keywords: ["upsc", "epfo", "eo", "ao", "apfc"] },
  { id: "upsc-capf", examName: "UPSC CAPF AC (Assistant Commandant)", fullName: "Central Armed Police Forces Assistant Commandant", category: "UPSC", keywords: ["upsc", "capf", "ac", "commandant", "defence"] },
  { id: "def-nda", examName: "NDA & NA (National Defence Academy)", fullName: "UPSC NDA Maths & GAT Mock Series", category: "Defence", keywords: ["nda", "upsc", "defence", "army", "navy", "airforce"] },
  { id: "def-cds", examName: "CDS (Combined Defence Services)", fullName: "UPSC CDS IMA, INA, AFA & OTA", category: "Defence", keywords: ["cds", "upsc", "defence", "ima", "ota"] },
  { id: "def-agniveer", examName: "Agniveer Army / Airforce / Navy", fullName: "Indian Armed Forces Agniveer GD, Clerk & X/Y Group", category: "Defence", keywords: ["agniveer", "army", "airforce", "navy", "defence", "gd"] },

  // Railway
  { id: "rrb-ntpc", examName: "RRB NTPC (Graduate & Under Graduate)", fullName: "Railway Non-Technical Popular Categories CBT-1 & CBT-2", category: "Railway", keywords: ["railway", "rrb", "ntpc", "station master", "goods guard", "रेलवे"], badge: "POPULAR" },
  { id: "rrb-groupd", examName: "RRB Group D (Level-1)", fullName: "Railway Group D Track Maintainer & Pointsman", category: "Railway", keywords: ["railway", "rrb", "group d", "level 1", "रेलवे ग्रुप डी"] },
  { id: "rrb-alp", examName: "RRB ALP & Technician", fullName: "Railway Assistant Loco Pilot & Technician Grade 1/3", category: "Railway", keywords: ["railway", "rrb", "alp", "loco", "pilot", "technician"] },
  { id: "rrb-je", examName: "RRB JE (Junior Engineer)", fullName: "Railway Junior Engineer CBT-1 & Technical", category: "Railway", keywords: ["railway", "rrb", "je", "junior", "engineer"] },
  { id: "rpf-si", examName: "RPF Constable & Sub-Inspector", fullName: "Railway Protection Force SI & Constable", category: "Railway", keywords: ["rpf", "railway", "police", "constable", "si"] },

  // SSC
  { id: "ssc-cgl", examName: "SSC CGL (Tier-1 & Tier-2)", fullName: "Staff Selection Commission Combined Graduate Level", category: "SSC", keywords: ["ssc", "cgl", "tier 1", "tier 2", "inspector", "aso", "income tax"], badge: "POPULAR" },
  { id: "ssc-chsl", examName: "SSC CHSL (10+2)", fullName: "Combined Higher Secondary Level LDC, DEO & JSA", category: "SSC", keywords: ["ssc", "chsl", "10+2", "ldc", "deo"] },
  { id: "ssc-mts", examName: "SSC MTS & Havaldar", fullName: "Multi Tasking Staff & Havaldar CBIC/CBN", category: "SSC", keywords: ["ssc", "mts", "havaldar", "10th"] },
  { id: "ssc-gd", examName: "SSC GD Constable", fullName: "SSC General Duty Constable BSF, CISF, CRPF, SSB", category: "SSC", keywords: ["ssc", "gd", "constable", "bsf", "cisf", "crpf"] },
  { id: "ssc-cpo", examName: "SSC CPO (Delhi Police & CAPF SI)", fullName: "Sub-Inspector in Delhi Police & Central Armed Police Forces", category: "SSC", keywords: ["ssc", "cpo", "delhi police", "si"] },
  { id: "ssc-steno", examName: "SSC Stenographer Grade C & D", fullName: "SSC Stenographer Skill & CBT Mock Tests", category: "SSC", keywords: ["ssc", "stenographer", "steno", "grade c", "grade d"] },

  // Teaching & Banking
  { id: "ctet-1-2", examName: "CTET Paper 1 & Paper 2", fullName: "Central Teacher Eligibility Test Primary & Junior", category: "Teaching", keywords: ["ctet", "central", "teacher", "cdp", "pedagogy", "paper 1", "paper 2"] },
  { id: "bank-ibps", examName: "IBPS PO / Clerk & SBI PO / Clerk", fullName: "Banking Prelims & Mains Mock Test Series", category: "Banking", keywords: ["bank", "banking", "ibps", "sbi", "po", "clerk", "rbi", "rrb po"] },
];

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  // Merge catalog exams with any additional searchKeywords items
  const combinedList = useMemo(() => {
    const seen = new Set<string>();
    const merged: CatalogSearchEntry[] = [];

    ALL_CATALOG_EXAMS.forEach((item) => {
      seen.add(item.examName.toLowerCase());
      merged.push(item);
    });

    if (Array.isArray(EXAM_SEARCH_DATA)) {
      EXAM_SEARCH_DATA.forEach((item, idx) => {
        if (item?.examName && !seen.has(item.examName.toLowerCase())) {
          seen.add(item.examName.toLowerCase());
          merged.push({
            id: `kw-${idx}`,
            examName: item.examName,
            fullName: item.fullName || item.examName,
            category: item.category || "Exam",
            keywords: Array.isArray(item.keywords) ? item.keywords : [],
          });
        }
      });
    }
    return merged;
  }, []);

  useEffect(() => {
    if (isExpanded) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
    }
  }, [isExpanded]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsExpanded(false);
        setQuery("");
      }
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, []);

  // Case-insensitive first-letter, word-prefix & substring matching
  const filteredExams = useMemo(() => {
    const term = query.toLowerCase().trim();
    if (!term) return combinedList.slice(0, 14);

    const matched = combinedList.filter((exam) => {
      const nameL = exam.examName.toLowerCase();
      const fullL = exam.fullName.toLowerCase();
      const catL = exam.category.toLowerCase();
      const kwMatch = exam.keywords.some((k) => k.toLowerCase().includes(term));
      return (
        nameL.includes(term) ||
        fullL.includes(term) ||
        catL.includes(term) ||
        kwMatch
      );
    });

    // Rank items starting with the typed letter/prefix at the very top
    return matched.sort((a, b) => {
      const aName = a.examName.toLowerCase();
      const bName = b.examName.toLowerCase();
      const aCat = a.category.toLowerCase();
      const bCat = b.category.toLowerCase();

      const aDirectStart =
        aName.startsWith(term) ||
        aCat.startsWith(term) ||
        aName.split(/[\s(/\-]+/).some((w) => w.startsWith(term)) ||
        a.keywords.some((k) => k.toLowerCase().startsWith(term));

      const bDirectStart =
        bName.startsWith(term) ||
        bCat.startsWith(term) ||
        bName.split(/[\s(/\-]+/).some((w) => w.startsWith(term)) ||
        b.keywords.some((k) => k.toLowerCase().startsWith(term));

      if (aDirectStart && !bDirectStart) return -1;
      if (!aDirectStart && bDirectStart) return 1;
      return 0;
    });
  }, [query, combinedList]);

  const handleSelectExam = (exam: CatalogSearchEntry) => {
    setIsExpanded(false);
    setQuery("");
    setActiveIndex(-1);

    // 1. Dispatch custom event so main page opens this exact exam catalog/test series immediately
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("cb:open-exam-catalog", {
          detail: { examName: exam.examName, category: exam.category },
        })
      );

      // 2. Also scroll smoothly to the Exam Catalog section on Home if present
      const catalogEl = document.getElementById("cb-exam-catalog-root");
      if (catalogEl) {
        catalogEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < filteredExams.length - 1 ? prev + 1 : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : filteredExams.length - 1));
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && filteredExams[activeIndex]) {
        handleSelectExam(filteredExams[activeIndex]);
      } else if (filteredExams.length > 0) {
        handleSelectExam(filteredExams[0]);
      }
    }
  };

  const QUICK_LETTERS = [
    { key: "B", label: "B (BPSC / Bihar)" },
    { key: "U", label: "U (UPSC)" },
    { key: "R", label: "R (Railway)" },
    { key: "S", label: "S (SSC / STET)" },
    { key: "A", label: "A (AEDO / ALP)" },
    { key: "C", label: "C (CGL / CTET)" },
  ];

  return (
    <>
      <style jsx>{`
        @keyframes gentleWobble {
          0%, 100% {
            transform: rotate(-10deg) scale(1);
          }
          50% {
            transform: rotate(10deg) scale(1.06);
          }
        }
        .animate-logo-wobble {
          animation: gentleWobble 2.2s ease-in-out infinite;
          transform-origin: center;
        }
      `}</style>

      {/* 1. बंद अवस्था (हेडर के बीच में) */}
      <button
        type="button"
        onClick={() => setIsExpanded(true)}
        className="flex items-center justify-between w-full max-w-md mx-auto bg-white hover:bg-slate-50 text-slate-800 px-3.5 py-2 rounded-full shadow-sm border border-slate-200 transition active:scale-[0.99]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <svg
            className="w-5 h-5 text-slate-950 shrink-0 animate-logo-wobble"
            viewBox="0 0 100 100"
            fill="none"
            xmlns="http://w3.org"
            aria-label="CRACKbpsc Logo"
          >
            <path
              d="M74 33C68.5 25.5 60 21 50 21C33.9837 21 21 33.9837 21 50C21 66.0163 33.9837 79 50 79C60 79 68.5 74.5 74 67"
              stroke="currentColor"
              strokeWidth="18"
              strokeLinecap="butt"
            />
          </svg>
          <span className="text-xs sm:text-sm text-slate-500 font-medium truncate">
            परीक्षा खोजें... (BPSC, TRE, SSC, RRB, UPSC)
          </span>
        </div>

        <svg
          className="w-4 h-4 text-slate-600 shrink-0 ml-2"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2.2}
            d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z"
          />
        </svg>
      </button>

      {/* 2. खुली अवस्था (क्लिक करते ही पूरा लाइव परीक्षा कैटलॉग सर्च खुल जाएगा) */}
      {isExpanded && (
        <div className="fixed inset-0 z-[9999] bg-white flex flex-col">
          {/* ऊपरी सर्च पट्टी */}
          <div className="w-full border-b border-slate-200 px-3 sm:px-6 py-3 bg-slate-50">
            <div className="max-w-3xl mx-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsExpanded(false);
                  setQuery("");
                }}
                className="p-2 text-slate-700 hover:text-slate-950 hover:bg-slate-200 rounded-full transition"
                aria-label="Back"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <div className="flex items-center flex-1 bg-white border-2 border-indigo-500 rounded-full px-3.5 py-2 shadow-xs">
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(-1);
                  }}
                  placeholder="पहला अक्षर या नाम लिखें... जैसे B, U, R, S, A, CGL, TRE..."
                  className="flex-1 text-sm font-semibold text-slate-900 placeholder:text-slate-400 outline-none bg-transparent"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    className="text-xs font-black text-slate-500 hover:text-slate-900 px-2"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* त्वरित अक्षर फिल्टर (Quick Letter Chips) */}
            <div className="max-w-3xl mx-auto mt-2.5 flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {QUICK_LETTERS.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => {
                    setQuery(chip.key);
                    inputRef.current?.focus();
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold whitespace-nowrap border transition ${
                    query.toUpperCase() === chip.key
                      ? "bg-indigo-600 text-white border-indigo-600"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-indigo-50"
                  }`}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* नीचे तुरंत खुलने वाली परीक्षाओं की सूची */}
          <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-3 bg-white">
            <div className="max-w-3xl mx-auto space-y-2">
              <div className="flex items-center justify-between text-[11px] font-extrabold text-slate-400 uppercase tracking-wider px-1">
                <span>
                  {query
                    ? `"${query}" से मिलने वाली परीक्षाएं (${filteredExams.length})`
                    : `लोकप्रिय परीक्षाएं (${combinedList.length}+ Exams Available)`}
                </span>
                <span>चुनने के लिए क्लिक करें</span>
              </div>

              {filteredExams.length === 0 ? (
                <div className="text-center py-12 bg-slate-50 rounded-2xl border border-slate-200">
                  <p className="text-sm font-bold text-slate-700">
                    "{query}" से कोई परीक्षा नहीं मिली
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    कृपया पहला अक्षर (B, U, R, S, C) या छोटा नाम लिखकर देखें
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
                  {filteredExams.map((exam, idx) => (
                    <button
                      key={exam.id}
                      type="button"
                      onClick={() => handleSelectExam(exam)}
                      className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition ${
                        idx === activeIndex ? "bg-indigo-50" : "bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-xs sm:text-sm text-slate-900 truncate">
                            {exam.examName}
                          </span>
                          {exam.badge && (
                            
                            <span className="text-[9px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 shrink-0">
                              {exam.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">
                          {exam.fullName}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                          {exam.category}
                        </span>
                        <span className="text-indigo-600 font-black text-sm">›</span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

