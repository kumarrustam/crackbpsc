
"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { EXAM_SEARCH_DATA, ExamSearchItem } from "@/data/searchKeywords";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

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

  const filteredExams = EXAM_SEARCH_DATA.filter((exam) => {
    const searchTerm = query.toLowerCase().trim();
    if (!searchTerm) return false;

    const matchName = exam.examName.toLowerCase().includes(searchTerm);
    const matchFull = exam.fullName.toLowerCase().includes(searchTerm);
    const matchCategory = exam.category.toLowerCase().includes(searchTerm);
    const matchKeywords = exam.keywords.some(
      (kw) => kw.toLowerCase().startsWith(searchTerm) || kw.toLowerCase().includes(searchTerm)
    );

    return matchName || matchFull || matchCategory || matchKeywords;
  }).sort((a, b) => {
    const searchTerm = query.toLowerCase().trim();
    const aStarts =
      a.examName.toLowerCase().startsWith(searchTerm) ||
      a.keywords.some((kw) => kw.toLowerCase() === searchTerm || kw.toLowerCase().startsWith(searchTerm));
    const bStarts =
      b.examName.toLowerCase().startsWith(searchTerm) ||
      b.keywords.some((kw) => kw.toLowerCase() === searchTerm || kw.toLowerCase().startsWith(searchTerm));

    if (aStarts && !bStarts) return -1;
    if (!aStarts && bStarts) return 1;
    return 0;
  });

  const handleSelectExam = (url: string) => {
    setIsExpanded(false);
    setQuery("");
    setActiveIndex(-1);
    router.push(url);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev < filteredExams.length - 1 ? prev + 1 : prev));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : -1));
    } else if (e.key === "Enter") {
      if (activeIndex >= 0 && filteredExams[activeIndex]) {
        handleSelectExam(filteredExams[activeIndex].url);
      } else if (filteredExams.length > 0) {
        handleSelectExam(filteredExams[0].url);
      }
    }
  };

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

      {/* 1. बंद अवस्था (हेडर के बीच में): हल्का-हल्का हिलता हुआ काला 'C' लोगो */}
      <button
        type="button"
        onClick={() => setIsExpanded(true)}
        className="flex items-center justify-between w-full max-w-md mx-auto bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 rounded-full px-3.5 py-2 shadow-xs transition-all duration-200"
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
          <span className="text-xs sm:text-sm text-slate-400 truncate">
            परीक्षा खोजें...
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

      {/* 2. खुली अवस्था (क्लिक करते ही): यहां से 'C' लोगो गायब है और सीधा कीवर्ड लिखा जाएगा */}
      {isExpanded && (
        <div className="fixed inset-0 z-[9999] bg-white flex flex-col">
          <div className="w-full border-b border-slate-100 px-3 sm:px-6 py-3 bg-white">
            <div className="max-w-3xl mx-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setIsExpanded(false);
                  setQuery("");
                }}
                className="p-2 text-slate-600 hover:text-slate-950 hover:bg-slate-100 rounded-full transition shrink-0"
                aria-label="Back"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>

              <div className="flex items-center flex-1 bg-white border border-slate-200 shadow-sm rounded-full px-4 py-2.5">
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onKeyDown={handleKeyDown}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setActiveIndex(-1);
                  }}
                  placeholder="परीक्षा खोजें..."
                  className="w-full bg-transparent text-slate-900 placeholder-slate-400 text-base font-medium outline-none"
                />

                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                    className="ml-2 p-1 text-slate-400 hover:text-slate-800 rounded-full hover:bg-slate-100 transition"
                    aria-label="Clear"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 bg-white">
            <div className="max-w-3xl mx-auto">
              {query.trim() === "" ? (
                <div>
                  <p className="text-xs font-semibold text-slate-400 mb-3 px-1">
                    प्रमुख परीक्षाएं
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {EXAM_SEARCH_DATA.map((exam) => (
                      <button
                        key={exam.id}
                        type="button"
                        onClick={() => handleSelectExam(exam.url)}
                        className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 bg-slate-50/70 hover:bg-slate-900 hover:text-white text-left transition group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="w-8 h-8 rounded-xl bg-white text-slate-900 font-bold text-xs flex items-center justify-center shadow-2xs shrink-0">
                            {exam.examName.charAt(0)}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 group-hover:text-white truncate">
                              {exam.examName}
                            </p>
                            <p className="text-[11px] text-slate-500 group-hover:text-slate-300 truncate">
                              {exam.category}
                            </p>
                          </div>
                        </div>
                        <span className="text-slate-400 group-hover:text-white text-sm ml-2">
                          ↗
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : filteredExams.length > 0 ? (
                <ul className="divide-y divide-slate-100">
                  {filteredExams.map((exam: ExamSearchItem, index: number) => {
                    const isSelected = index === activeIndex;
                    return (
                      <li key={exam.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectExam(exam.url)}
                          onMouseEnter={() => setActiveIndex(index)}
                          className={`w-full text-left py-3.5 px-3 rounded-2xl transition flex items-center justify-between gap-3 group ${
                            isSelected ? "bg-slate-100" : "hover:bg-slate-50"
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <span className="w-10 h-10 rounded-2xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center shrink-0">
                              {exam.examName.charAt(0)}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="text-base font-semibold text-slate-900 group-hover:text-blue-600 transition truncate">
                                  {exam.examName}
                                </p>
                                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full shrink-0">
                                  {exam.category}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm text-slate-500 mt-0.5 truncate">
                                {exam.fullName}
                              </p>
                            </div>
                          </div>
                          <span className="text-xs font-semibold text-slate-600 bg-slate-100 group-hover:bg-blue-600 group-hover:text-white px-3 py-1.5 rounded-full shrink-0 transition">
                            खोलें →
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <div className="py-12 text-center">
                  <p className="text-base font-medium text-slate-600">
                    &ldquo;{query}&rdquo; से जुड़ी कोई परीक्षा नहीं मिली
                  </p>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">
                    BPSC, UPSC, UPPCS, JPSC, AEDO, SSC या RRB लिखकर खोजें
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

