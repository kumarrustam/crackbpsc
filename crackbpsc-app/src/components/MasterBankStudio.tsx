
"use client";
import React, { useState, useEffect } from "react";
import { ALL_HISTORY_MASTER_QUESTIONS } from "../data/historyMasterBank";
interface MasterBankStudioProps {
  open: boolean;
  onClose: () => void;
  sbUrl: string;
  sbKey: string;
}
const ALL_SUBJECTS = [
  { code: "History", label: "भारत एवं विश्व का इतिहास (History)", target: 18000, biharOnly: false },
  { code: "Science & Tech", label: "सामान्य विज्ञान एवं प्रौद्योगिकी (Science & Tech)", target: 22000, biharOnly: false },
  { code: "Geography & Environment", label: "भूगोल एवं पर्यावरण (Geography & Env)", target: 15000, biharOnly: false },
  { code: "Polity", label: "भारतीय राजव्यवस्था एवं संविधान (Polity)", target: 13000, biharOnly: false },
  { code: "Economy", label: "अर्थव्यवस्था एवं बजट/सर्वे (Economy)", target: 10000, biharOnly: false },
  { code: "Math & Reasoning", label: "गणित एवं तार्किक योग्यता (Math & Reasoning)", target: 11000, biharOnly: false },
  { code: "Bihar Special", label: "बिहार स्पेशल Static GK (केवल बिहार परीक्षाएँ)", target: 4500, biharOnly: true },
  { code: "National & Intl Current Affairs", label: "राष्ट्रीय एवं अंतरराष्ट्रीय करंट अफेयर्स (Jan–Dec 2026)", target: 4500, biharOnly: false },
  { code: "Bihar Current Affairs", label: "बिहार करंट अफेयर्स (2025–2026 Very Important)", target: 2000, biharOnly: true },
];
const DIFFICULTY_LEVELS = ["Easy", "Moderate", "Tough", "Very Tough"];
const PYQ_KEYWORD_DIRECTORY = [
  { exam: "BPSC CCE Prelims", years: ["72nd BPSC (2026)", "71st BPSC (2025)", "70th BPSC (2024)", "69th BPSC (2023)", "68th BPSC (2023)", "67th BPSC (2022)", "66th BPSC (2020)", "65th BPSC (2019)", "64th BPSC (2018)", "63rd BPSC (2018)", "60th-62nd BPSC (2017)", "56th-59th BPSC (2015)"] },
  { exam: "BPSC TRE 4.0 / 3.0", years: ["BPSC TRE 4.0 (2026)", "BPSC TRE 3.0 (2024)", "BPSC TRE 2.0 (2023)", "BPSC TRE 1.0 (2023)"] },
  { exam: "UPSC CSE Prelims", years: ["UPSC 2026", "UPSC 2025", "UPSC 2024", "UPSC 2023", "UPSC 2022", "UPSC 2021", "UPSC 2020", "UPSC 2019", "UPSC 2018"] },
  { exam: "BSSC CGL / Inter", years: ["BSSC CGL-4 (2026)", "BSSC Inter Level (2025)", "BSSC CGL-3 (2022)"] },
  { exam: "Bihar Police SI", years: ["Bihar SI (2025)", "Bihar SI (2023)", "Bihar SI (2021)", "Bihar SI (2019)"] },
  { exam: "SSC CGL / CHSL", years: ["SSC CGL 2026", "SSC CGL 2025", "SSC CGL 2024", "SSC CHSL 2025"] },
  { exam: "RRB NTPC / ALP", years: ["RRB NTPC 2025", "RRB ALP 2024", "RRB Group-D 2022"] },
  { exam: "Defence (AFCAT / CDS / NDA)", years: ["AFCAT 1 2026", "CDS 1 2026", "NDA 1 2026", "Agniveer 2025"] },
];
export default function MasterBankStudio({ open, onClose, sbUrl, sbKey }: MasterBankStudioProps) {
  const [tab, setTab] = useState<"DASHBOARD" | "UPLOAD" | "PYQ" | "BUILDER" | "EXAMS">("DASHBOARD");
  const [exams, setExams] = useState<any[]>([]);
  const [bankStats, setBankStats] = useState<{ total: number; bySubject: Record<string, number> }>({ total: 0, bySubject: {} });
  const [loadingStats, setLoadingStats] = useState(false);
  const [allQuestionsList, setAllQuestionsList] = useState<any[]>([]);
  const [selectedSubjectCode, setSelectedSubjectCode] = useState<string | null>(null);
  const [selectedChapterCode, setSelectedChapterCode] = useState<string | null>(null);
  const [activeQuestion, setActiveQuestion] = useState<any | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<any | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    const prevOverscroll = document.body.style.overscrollBehavior;
    document.body.style.overflow = "hidden";
    document.body.style.overscrollBehavior = "none";
    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.overscrollBehavior = prevOverscroll;
    };
  }, [open]);  
  const [upSubject, setUpSubject] = useState("History");
  const [upPeriodTag, setUpPeriodTag] = useState("");
  const [upPyqExam, setUpPyqExam] = useState("");
  const [upPyqYear, setUpPyqYear] = useState("");
  const [jsonInput, setJsonInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [pyqExamSel, setPyqExamSel] = useState("BPSC");
  const [pyqYearSel, setPyqYearSel] = useState("");
  const [pyqPreview, setPyqPreview] = useState<any[]>([]);
  const [buildingPyq, setBuildingPyq] = useState(false);
  const [selExamCode, setSelExamCode] = useState("BPSC_CCE");
  const [setNumber, setSetNumber] = useState(1);
  const [customTitle, setCustomTitle] = useState("");
  const [caPeriodFilter, setCaPeriodFilter] = useState("ALL_2026");
  const [subjectCounts, setSubjectCounts] = useState<Record<string, number>>({
    History: 30,
    "Science & Tech": 25,
    "Geography & Environment": 15,
    Polity: 15,
    Economy: 10,
    "Math & Reasoning": 15,
    "Bihar Special": 20,
    "National & Intl Current Affairs": 12,
    "Bihar Current Affairs": 8,
  });
  const [diffMix, setDiffMix] = useState<{ Easy: number; Moderate: number; Tough: number; "Very Tough": number }>({
    Easy: 30,
    Moderate: 40,
    Tough: 20,
    "Very Tough": 10,
  });
  const [generatingSet, setGeneratingSet] = useState(false);

  
  const loadData = async () => {
    setLoadingStats(true);
    const localHistCount = Array.isArray(ALL_HISTORY_MASTER_QUESTIONS)
      ? ALL_HISTORY_MASTER_QUESTIONS.length
      : 0;

    const defaultExams = [
      { exam_code: "BPSC_CCE", exam_name: "71st / 72nd BPSC CCE Prelims", exam_category: "Bihar State", total_questions: 150, duration_mins: 120, option_count: 5, fifth_option_mode: "E_UNATTEMPTED", negative_mark: 0.33, unattempted_penalty: 0.33 },
      { exam_code: "BPSC_TRE", exam_name: "BPSC TRE 4.0 / 3.0", exam_category: "Bihar State", total_questions: 150, duration_mins: 150, option_count: 5, fifth_option_mode: "E_UNATTEMPTED", negative_mark: 0, unattempted_penalty: 0 },
      { exam_code: "BIHAR_SI", exam_name: "Bihar Police SI Prelims", exam_category: "Bihar State", total_questions: 100, duration_mins: 120, option_count: 4, negative_mark: 0.2, unattempted_penalty: 0 },
      { exam_code: "BSSC_CGL", exam_name: "BSSC CGL / Inter Level", exam_category: "Bihar State", total_questions: 150, duration_mins: 135, option_count: 4, negative_mark: 1.0, unattempted_penalty: 0 },
      { exam_code: "UPSC_CSE", exam_name: "UPSC CSE Prelims GS-1", exam_category: "Central", total_questions: 100, duration_mins: 120, option_count: 4, negative_mark: 0.66, unattempted_penalty: 0 },
      { exam_code: "UPPCS_PCS", exam_name: "UPPCS PCS Prelims", exam_category: "State PCS", total_questions: 150, duration_mins: 120, option_count: 4, negative_mark: 0.66, unattempted_penalty: 0 },
      { exam_code: "SSC_CGL", exam_name: "SSC CGL / CHSL Tier-1", exam_category: "Central", total_questions: 100, duration_mins: 60, option_count: 4, negative_mark: 0.5, unattempted_penalty: 0 },
      { exam_code: "RRB_NTPC", exam_name: "RRB NTPC / ALP CBT-1", exam_category: "Railway", total_questions: 100, duration_mins: 90, option_count: 4, negative_mark: 0.33, unattempted_penalty: 0 },
    ];

    try {
      const exRes = await fetch(`${sbUrl}/rest/v1/exam_profiles?order=display_order.asc,exam_name.asc`, {
        headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      });
      if (exRes.ok) {
        const exRows = await exRes.json();
        setExams(Array.isArray(exRows) && exRows.length > 0 ? exRows : defaultExams);
      } else {
        setExams(defaultExams);
      }

      const qRes = await fetch(`${sbUrl}/rest/v1/master_question_bank?select=subject`, {
        headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` },
      });
      const map: Record<string, number> = {
        History: localHistCount,
      };
      let dbTotal = 0;

      if (qRes.ok) {
        const qRows = await qRes.json();
        if (Array.isArray(qRows)) {
          dbTotal = qRows.length;
          qRows.forEach((r: any) => {
            const s = String(r.subject || "Other");
            map[s] = (map[s] || 0) + 1;
          });
        }
      }
      setBankStats({ total: dbTotal + localHistCount, bySubject: map });
    } catch {
      setExams(defaultExams);
      setBankStats({
        total: localHistCount,
        bySubject: { History: localHistCount },
      });
    }
    setLoadingStats(false);
  };



  useEffect(() => {
    if (open) loadData();
  }, [open]);

  if (!open) return null;

  const activeExamObj = exams.find((e) => e.exam_code === selExamCode) || {
    exam_code: "BPSC_CCE",
    exam_category: "Bihar State",
    exam_title: "71st / 72nd BPSC CCE Prelims (5-Opt: E=अनुत्तरित)",
    total_questions: 150,
    duration_mins: 120,
    option_count: 5,
    fifth_option_mode: "E_UNATTEMPTED",
    negative_mark: 0.33,
    unattempted_penalty: 0.33,
  };

  const isBiharExam = activeExamObj.exam_category === "Bihar State";
  const visibleSubjects = ALL_SUBJECTS.filter((s) => (isBiharExam ? true : !s.biharOnly));
  const selectedTotalQ = visibleSubjects.reduce((acc, s) => acc + (Number(subjectCounts[s.code]) || 0), 0);

  const handleBulkUpload = async () => {
    setUploadStatus(null);
    let parsed: any[] = [];
    try {
      const cleanRaw = jsonInput.trim().replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      parsed = JSON.parse(cleanRaw);
      if (!Array.isArray(parsed) || parsed.length === 0) throw new Error("JSON एक Array ([...]) होना चाहिए।");
    } catch (err: any) {
      setUploadStatus(`❌ JSON फॉर्मेट त्रुटि: ${err.message}`);
      return;
    }

    setUploading(true);
    try {
      const rowsToInsert = parsed.map((q: any, i: number) => ({
        exam_tags: Array.isArray(q.exam_tags || q.examTags) ? (q.exam_tags || q.examTags) : ["BPSC_CCE", "UPSC_CSE"],
        pyq_exam: String(q.pyq_exam || q.pyqExam || upPyqExam || "").trim(),
        pyq_year: String(q.pyq_year || q.pyqYear || upPyqYear || "").trim(),
        pyq_qno: Number(q.pyq_qno || q.pyqQno || i + 1),
        subject: String(q.subject || upSubject).trim(),
        sub_subject: String(q.sub_subject || q.subSubject || "").trim(),
        chapter_code: String(q.chapter_code || q.chapterCode || "GEN-01").trim(),
        chapter_name: String(q.chapter_name || q.chapterName || "").trim(),
        topic_name: String(q.topic_name || q.topicName || "General Topic").trim(),
        period_tag: String(q.period_tag || q.periodTag || upPeriodTag || "").trim(),
        difficulty: DIFFICULTY_LEVELS.includes(q.difficulty) ? q.difficulty : "Moderate",
        pattern_type: String(q.pattern_type || q.patternType || "SIMPLE_4_OPT").trim(),
        option_count: Number(q.option_count || (Array.isArray(q.options_hi) ? q.options_hi.length : 4)),
        question_hi: String(q.question_hi || q.q_hi || "").trim(),
        question_en: String(q.question_en || q.q_en || q.question_hi || q.q_hi || "").trim(),
        options_hi: Array.isArray(q.options_hi) ? q.options_hi : [],
        options_en: Array.isArray(q.options_en) && q.options_en.length > 0 ? q.options_en : (Array.isArray(q.options_hi) ? q.options_hi : []),
        correct_index: typeof (q.correct_index ?? q.correctIndex) === "number" ? (q.correct_index ?? q.correctIndex) : 0,
        explanation_hi: String(q.explanation_hi || q.exp_hi || "").trim(),
        explanation_en: String(q.explanation_en || q.exp_en || q.explanation_hi || q.exp_hi || "").trim(),
        exam_point_hi: String(q.exam_point_hi || q.examPointHi || "").trim(),
        exam_point_en: String(q.exam_point_en || q.examPointEn || "").trim(),
        reference_source: String(q.reference_source || q.referenceSource || "NCERT & Standard Reference").trim(),
      }));

      const res = await fetch(`${sbUrl}/rest/v1/master_question_bank`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify(rowsToInsert),
      });

      if (!res.ok) {
        const errTxt = await res.text();
        setUploadStatus(`❌ अपलोड विफल: ${errTxt}`);
      } else {
        setUploadStatus(`✅ सफलतापूर्वक ${rowsToInsert.length} प्रश्न Master Question Bank में जुड़ गए!`);
        setJsonInput("");
        loadData();
      }
    } catch (e: any) {
      setUploadStatus(`❌ नेटवर्क त्रुटि: ${e.message}`);
    }
    setUploading(false);
  };

  const publishPyqPaper = async () => {
    if (pyqPreview.length === 0) return;
    setBuildingPyq(true);
    try {
      const isBpscPyq = pyqExamSel.toUpperCase().includes("BPSC");
      const formattedQs = pyqPreview.map((q: any, idx: number) => {
        let optsHi = Array.isArray(q.options_hi) ? [...q.options_hi] : [];
        let optsEn = Array.isArray(q.options_en) && q.options_en.length > 0 ? [...q.options_en] : [...optsHi];
        if (isBpscPyq && optsHi.length === 4) {
          optsHi.push("अनुत्तरित प्रश्न (Question Not Attempted)");
          optsEn.push("Question Not Attempted");
        }
        return {
          id: q.id,
          qNo: q.pyq_qno || idx + 1,
          q_hi: q.question_hi,
          q_en: q.question_en || q.question_hi,
          options_hi: optsHi,
          options_en: optsEn,
          correctIndex: q.correct_index,
          unattemptedIndex: isBpscPyq ? 4 : -1,
          exp_hi: q.explanation_hi,
          exp_en: q.explanation_en || q.explanation_hi,
          examPointHi: q.exam_point_hi,
          examPointEn: q.exam_point_en,
          subject: q.subject,
          chapterCode: q.chapter_code,
          chapterName: q.chapter_name,
          topicName: q.topic_name,
          patternType: q.pattern_type,
          difficulty: q.difficulty,
        };
      });

      const res = await fetch(`${sbUrl}/rest/v1/published_test_sets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          exam_name: pyqExamSel,
          set_number: 1,
          set_title: `${pyqYearSel} — Official PYQ Paper (${formattedQs.length} Q)`,
          total_questions: formattedQs.length,
          duration_mins: formattedQs.length >= 140 ? 120 : 90,
          negative_mark: 0.33,
          unattempted_penalty: isBpscPyq ? 0.33 : 0,
          option_count: isBpscPyq ? 5 : 4,
          fifth_option_mode: isBpscPyq ? "E_UNATTEMPTED" : "STANDARD",
          questions: formattedQs,
          is_live: true,
        }),
      });
      if (res.ok) {
        alert(`✅ ${pyqYearSel} का पूरा PYQ पेपर (${formattedQs.length} प्रश्न) लाइव पब्लिश हो गया!`);
      }
    } catch {}
    setBuildingPyq(false);
  };

  const handleGenerateCustomSet = async () => {
    if (selectedTotalQ <= 0) {
      alert("कृपया कम से कम 1 विषय में प्रश्नों की संख्या चुनें।");
      return;
    }
    setGeneratingSet(true);
    try {
      const collected: any[] = [];
      const isBpscUnattemptedMode = activeExamObj.fifth_option_mode === "E_UNATTEMPTED" || activeExamObj.exam_code.startsWith("BPSC");
      const need5Opt = activeExamObj.option_count === 5 || isBpscUnattemptedMode;

      for (const subj of visibleSubjects) {
        const countNeeded = Number(subjectCounts[subj.code]) || 0;
        if (countNeeded <= 0) continue;

        let url = `${sbUrl}/rest/v1/master_question_bank?subject=eq.${encodeURIComponent(subj.code)}&limit=${countNeeded * 3}`;
        if (subj.code === "National & Intl Current Affairs" && caPeriodFilter !== "ALL_2026") {
          url += `&period_tag=eq.${encodeURIComponent(caPeriodFilter)}`;
        }

        const res = await fetch(url, { headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` } });
        if (res.ok) {
          const pool: any[] = await res.json();
          const shuffled = [...pool].sort(() => Math.random() - 0.5);
          const picked = shuffled.slice(0, countNeeded).map((q: any) => {
            let optsHi = Array.isArray(q.options_hi) ? [...q.options_hi] : [];
            let optsEn = Array.isArray(q.options_en) && q.options_en.length > 0 ? [...q.options_en] : [...optsHi];
            if (need5Opt && optsHi.length === 4) {
              if (isBpscUnattemptedMode) {
                optsHi.push("अनुत्तरित प्रश्न (Question Not Attempted)");
                optsEn.push("Question Not Attempted");
              } else {
                optsHi.push("उपर्युक्त में से कोई नहीं / एक से अधिक");
                optsEn.push("None of the above / More than one of the above");
              }
            }
            return {
              id: q.id,
              q_hi: q.question_hi,
              q_en: q.question_en || q.question_hi,
              options_hi: optsHi,
              options_en: optsEn,
              correctIndex: q.correct_index,
              unattemptedIndex: isBpscUnattemptedMode ? 4 : -1,
              exp_hi: q.explanation_hi,
              exp_en: q.explanation_en || q.explanation_hi,
              examPointHi: q.exam_point_hi,
              examPointEn: q.exam_point_en,
              subject: q.subject,
              chapterCode: q.chapter_code,
              chapterName: q.chapter_name,
              topicName: q.topic_name,
              patternType: q.pattern_type,
              difficulty: q.difficulty,
            };
          });
          collected.push(...picked);
        }
      }

      if (collected.length === 0) {
        alert("⚠️ अभी बैंक में इन विषयों के पर्याप्त प्रश्न अपलोड नहीं हुए हैं। पहले 'Bulk Batch Uploader' से प्रश्न अपलोड करें।");
        setGeneratingSet(false);
        return;
      }

      const finalTitle = customTitle.trim() || `${activeExamObj.exam_title} — Full Mock Set ${String(setNumber).padStart(2, "0")}`;
      const pubRes = await fetch(`${sbUrl}/rest/v1/published_test_sets`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: sbKey,
          Authorization: `Bearer ${sbKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          exam_name: activeExamObj.exam_title,
          set_number: setNumber,
          set_title: finalTitle,
          total_questions: collected.length,
          duration_mins: activeExamObj.duration_mins || 120,
          negative_mark: activeExamObj.negative_mark ?? 0.33,
          unattempted_penalty: isBpscUnattemptedMode ? 0.33 : (activeExamObj.unattempted_penalty ?? 0),
          option_count: need5Opt ? 5 : 4,
          fifth_option_mode: isBpscUnattemptedMode ? "E_UNATTEMPTED" : "STANDARD",
          blueprint_summary: { subjectCounts, diffMix },
          questions: collected,
          is_live: true,
        }),
      });

      if (pubRes.ok) {
        alert(`✅ "${finalTitle}" (${collected.length} प्रश्न) सफलतापूर्वक जनरेट और लाइव हो गया!`);
        setSetNumber((n) => n + 1);
      }
    } catch {}
    setGeneratingSet(false);
  };

  return (      

    <div
      style={{ overscrollBehavior: "none", touchAction: "pan-y" }}
      className="fixed inset-0 z-[65] bg-[#F1F5F9] text-slate-800 overflow-y-auto overscroll-none flex flex-col"
    >
      {/* टॉप हेडर + Back Button */}
      <div className="bg-slate-900 text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white flex items-center gap-1"
          >
            ← Back to Admin
          </button>
          <div>
            <h2 className="font-extrabold text-sm sm:text-base">📚 Master Question Bank &amp; 68-Exam Studio</h2>
            <p className="text-[11px] text-emerald-300">
              कुल बैंक प्रगति: {bankStats.total.toLocaleString()} / 1,00,000 प्रश्न • {exams.length} परीक्षाएं सक्रिय
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white"
        >
          ✕ Close
        </button>
      </div>

      {/* टैब पट्टी */}
      <div className="bg-white border-b border-slate-200 px-3 py-2 flex flex-wrap gap-2 sticky top-0 z-10">
        <button
          type="button"
          onClick={() => {
            setTab("DASHBOARD");
            setSelectedSubjectCode(null);
            setSelectedChapterCode(null);
            setActiveQuestion(null);
          }}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
            tab === "DASHBOARD" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
          }`}
        >
          📊 1 Lakh Progress
        </button>
        <button
          type="button"
          onClick={() => setTab("UPLOAD")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
            tab === "UPLOAD" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
          }`}
        >
          📤 Bulk Batch Uploader
        </button>
        <button
          type="button"
          onClick={() => setTab("PYQ")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
            tab === "PYQ" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
          }`}
        >
          🔑 Keyword PYQ (2000-2026)
        </button>
        <button
          type="button"
          onClick={() => setTab("BUILDER")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
            tab === "BUILDER" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
          }`}
        >
          ⚙️ Custom Set Builder
        </button>
        <button
          type="button"
          onClick={() => setTab("EXAMS")}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
            tab === "EXAMS" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
          }`}
        >
          📋 Exam Order ({exams.length})
        </button>
      </div>

      <div className="max-w-4xl w-full mx-auto p-3 sm:p-4 space-y-4 flex-1 pb-24">
        
        {tab === "DASHBOARD" && (() => {
          const mergedQuestions = (() => {
            const localHist = Array.isArray(ALL_HISTORY_MASTER_QUESTIONS)
              ? ALL_HISTORY_MASTER_QUESTIONS.map((q: any) => ({ ...q, _normSubject: "History" }))
              : [];
            const dbOthers = allQuestionsList
              .filter((q: any) => !String(q.id || "").startsWith("HIST_"))
              .map((q: any) => ({ ...q, _normSubject: String(q.subject || "Other") }));
            return [...localHist, ...dbOthers];
          })();
          const subjectQuestions = selectedSubjectCode
            ? mergedQuestions.filter(
                (q) => q._normSubject.toLowerCase() === selectedSubjectCode.toLowerCase()
              )
            : [];
          const getSubSectionName = (q: any) => {
            const raw = String(q.subSubject || q.sub_subject || q.chapterCode || q.id || "").toLowerCase();
            if (raw.includes("ancient") || raw.includes("प्राचीन") || raw.includes("_a") || raw.includes("-a")) {
              return "प्राचीन भारत का इतिहास (Ancient History)";
            }
            if (raw.includes("medieval") || raw.includes("मध्य") || raw.includes("_m") || raw.includes("-m")) {
              return "मध्यकालीन भारत का इतिहास (Medieval History)";
            }
            if (raw.includes("modern") || raw.includes("आधुनिक") || raw.includes("_mod") || raw.includes("-mod")) {
              return "आधुनिक भारत का इतिहास (Modern History)";
            }
            if (raw.includes("world") || raw.includes("विश्व") || raw.includes("_w") || raw.includes("-w")) {
              return "विश्व इतिहास (World History)";
            }
            return String(q.subSubject || q.sub_subject || "मुख्य सेक्शन");
          };
          const sectionGroups: Record<string, any[]> = {
            "प्राचीन भारत का इतिहास (Ancient History)": [],
            "मध्यकालीन भारत का इतिहास (Medieval History)": [],
            "आधुनिक भारत का इतिहास (Modern History)": [],
            "विश्व इतिहास (World History)": [],
          };
          subjectQuestions.forEach((q) => {
            const sec = selectedSubjectCode === "History" ? getSubSectionName(q) : String(q.subSubject || "मुख्य सेक्शन");
            if (!sectionGroups[sec]) sectionGroups[sec] = [];
            sectionGroups[sec].push(q);
          });
          const activeSectionQuestions =
            selectedChapterCode && selectedChapterCode.startsWith("SEC:")
              ? sectionGroups[selectedChapterCode.replace("SEC:", "")] || []
              : subjectQuestions;
          const chapterGroups: Record<string, { code: string; name: string; subSubject: string; items: any[] }> = {};
          activeSectionQuestions.forEach((q) => {
            const cCode = String(q.chapterCode || q.chapter_code || "HIST-A01");
            const cName = String(q.chapterName || q.chapter_name || "पाषाण काल (Stone Age)");
            const sSub = getSubSectionName(q);
            if (!chapterGroups[cCode]) {
              chapterGroups[cCode] = { code: cCode, name: cName, subSubject: sSub, items: [] };
            }
            chapterGroups[cCode].items.push(q);
          });
          const chapterQuestions =
            selectedChapterCode && !selectedChapterCode.startsWith("SEC:") && chapterGroups[selectedChapterCode]
              ? chapterGroups[selectedChapterCode].items
              : [];
      
          const handleSaveEditedQuestion = async () => {
            if (!editingQuestion) return;
            setSavingEdit(true);
            const updatedList = allQuestionsList.map((item) =>
              item.id === editingQuestion.id ? editingQuestion : item
            );
            setAllQuestionsList(updatedList);
            setActiveQuestion(editingQuestion);

            try {
              await fetch(`${sbUrl}/rest/v1/master_question_bank?id=eq.${editingQuestion.id}`, {
                method: "PATCH",
                headers: {
                  "Content-Type": "application/json",
                  apikey: sbKey,
                  Authorization: `Bearer ${sbKey}`,
                },
                body: JSON.stringify({
                  question_hi: editingQuestion.q_hi || editingQuestion.question_hi,
                  question_en: editingQuestion.q_en || editingQuestion.question_en,
                  options_hi: editingQuestion.options_hi,
                  options_en: editingQuestion.options_en,
                  correct_index: Number(editingQuestion.correctIndex ?? editingQuestion.correct_index ?? 0),
                  explanation_hi: editingQuestion.exp_hi || editingQuestion.explanation_hi,
                  explanation_en: editingQuestion.exp_en || editingQuestion.explanation_en,
                  difficulty: editingQuestion.difficulty,
                }),
              });
            } catch {}

            setSavingEdit(false);
            setEditingQuestion(null);
            alert("✅ प्रश्न सफलतापूर्वक अपडेट हो गया!");
          };

          return (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-2">
                <div className="flex justify-between items-center text-xs sm:text-sm font-extrabold">
                  <span>🎯 कुल 1,00,000 प्रश्न निर्माण प्रगति</span>
                  <span className="text-[#27AE60]">{((bankStats.total / 100000) * 100).toFixed(2)}% पूर्ण</span>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden border">
                  <div
                    className="h-full bg-[#27AE60] transition-all"
                    style={{ width: `${Math.min(100, (bankStats.total / 100000) * 100)}%` }}
                  />
                </div>
              </div>

              {/* 1. सभी विषयों के कार्ड्स */}
              {!selectedSubjectCode && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-600 px-1">
                    👇 किसी भी विषय पर क्लिक करके देखें कि किस सेक्शन व चैप्टर में कितने प्रश्न सेव हैं:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {ALL_SUBJECTS.map((s) => {
                      const curCnt = bankStats.bySubject[s.code] || 0;
                      const pct = Math.min(100, (curCnt / s.target) * 100);
                      return (
                        <button
                          key={s.code}
                          type="button"
                          onClick={() => {
                            setSelectedSubjectCode(s.code);
                            setSelectedChapterCode(null);
                            setActiveQuestion(null);
                          }}
                          className="bg-white p-3.5 rounded-xl border border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30 shadow-sm space-y-2 text-left transition"
                        >
                          <div className="flex justify-between items-center gap-2 text-xs font-extrabold">
                            <span className="text-slate-900">{s.label}</span>
                            <span className="text-emerald-700 shrink-0">
                              {curCnt} / {s.target.toLocaleString()} →
                            </span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div className="h-full bg-emerald-500" style={{ width: `${pct}%` }} />
                          </div>
                          {s.biharOnly && (
                            <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                              केवल बिहार राज्य परीक्षाओं हेतु
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              
              {/* 2A. History के 4 मुख्य सेक्शन (प्राचीन, मध्यकालीन, आधुनिक, विश्व इतिहास) */}
              {selectedSubjectCode === "History" && !selectedChapterCode && (
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b pb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        📚 भारत एवं विश्व का इतिहास — सेक्शन चुनें ({subjectQuestions.length} प्रश्न)
                      </h3>
                      <p className="text-xs text-slate-500">
                        किसी भी सेक्शन पर क्लिक करके उसके चैप्टर और सेव किए गए प्रश्न देखें
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedSubjectCode(null)}
                      className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 rounded-lg"
                    >
                      ← सभी विषय
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {Object.entries(sectionGroups).map(([secTitle, items]) => (
                      <button
                        key={secTitle}
                        type="button"
                        onClick={() => setSelectedChapterCode(`SEC:${secTitle}`)}
                        className={`p-3.5 rounded-xl border text-left space-y-1.5 transition ${
                          items.length > 0
                            ? "border-indigo-300 bg-indigo-50/70 hover:bg-indigo-100"
                            : "border-slate-200 bg-slate-50/50 hover:bg-slate-100"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-slate-900">{secTitle}</span>
                          <span className="text-xs font-extrabold text-emerald-700 shrink-0">
                            {items.length} प्रश्न →
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          {items.length > 0 ? "चैप्टर व प्रश्न देखने के लिए क्लिक करें" : "अभी कोई प्रश्न सेव नहीं है"}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 2B. सेक्शन के अंदर चैप्टर की लिस्ट */}
              {selectedSubjectCode && (selectedSubjectCode !== "History" || (selectedChapterCode && selectedChapterCode.startsWith("SEC:"))) && (!selectedChapterCode || selectedChapterCode.startsWith("SEC:")) && (
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex items-center justify-between border-b pb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        📂 {selectedChapterCode ? selectedChapterCode.replace("SEC:", "") : selectedSubjectCode} — चैप्टर विवरण ({activeSectionQuestions.length} प्रश्न)
                      </h3>
                      <p className="text-xs text-slate-500">
                        किसी भी चैप्टर पर क्लिक करके उसके सभी प्रश्न, उत्तर और एक्सप्लेनेशन देखें
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (selectedChapterCode && selectedChapterCode.startsWith("SEC:")) setSelectedChapterCode(null);
                        else setSelectedSubjectCode(null);
                      }}
                      className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 rounded-lg"
                    >
                      ← वापस जाएं
                    </button>
                  </div>

                  {Object.keys(chapterGroups).length === 0 ? (
                    <div className="text-center py-8 text-xs text-slate-500">
                      इस सेक्शन में अभी कोई प्रश्न सेव नहीं है।
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {Object.values(chapterGroups).map((grp) => (
                        <button
                          key={grp.code}
                          type="button"
                          onClick={() => {
                            setSelectedChapterCode(grp.code);
                            setActiveQuestion(null);
                          }}
                          className="p-3.5 rounded-xl border border-indigo-200 bg-indigo-50/50 hover:bg-indigo-100/70 text-left space-y-1.5 transition"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-extrabold px-2 py-0.5 rounded bg-indigo-600 text-white">
                              {grp.code}
                            </span>
                            <span className="text-xs font-extrabold text-emerald-700">
                              {grp.items.length} प्रश्न →
                            </span>
                          </div>
                          <div className="text-xs font-bold text-slate-900">{grp.name}</div>
                          <div className="text-[11px] text-slate-600">सेक्शन: {grp.subSubject}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              {/* 3. चैप्टर के अंदर सभी प्रश्नों की लिस्ट */}                            
{selectedSubjectCode && selectedChapterCode && !selectedChapterCode.startsWith("SEC:") && !activeQuestion && (            
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b pb-3">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        📝 चैप्टर {selectedChapterCode} — कुल {chapterQuestions.length} प्रश्न
                      </h3>
                      <p className="text-xs text-slate-500">
                        किसी भी प्रश्न पर क्लिक करके उसका सही उत्तर, एक्सप्लेनेशन देखें या एडिट करें
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedChapterCode(null)}
                      className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 rounded-lg"
                    >
                      ← सभी चैप्टर
                    </button>
                  </div>

                  <div className="divide-y">
                    {chapterQuestions.map((q, idx) => (
                      <button
                        key={q.id || idx}
                        type="button"
                        onClick={() => {
                          setActiveQuestion(q);
                          setEditingQuestion(null);
                        }}
                        className="w-full py-3 px-2 hover:bg-slate-50 text-left flex items-start justify-between gap-3 transition"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-extrabold text-indigo-700">
                              Q.{idx + 1} ({q.id})
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 font-semibold text-slate-700">
                              {q.difficulty || "Moderate"}
                            </span>
                            {q.pyqExam && (
                              <span className="text-[10px] px-2 py-0.5 rounded bg-amber-100 font-semibold text-amber-800">
                                {q.pyqExam} {q.pyqYear}
                              </span>
                            )}
                          </div>
                          <p className="text-xs font-semibold text-slate-800 line-clamp-2">
                            {q.q_hi || q.question_hi || q.q_en || q.question_en}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-indigo-600 shrink-0">देखें / Edit →</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}


              {/* 4. चुने गए प्रश्न का पूरा विवरण + उत्तर + एक्सप्लेनेशन + एडिट एडिटर */}
              {activeQuestion && (() => {
                const qHi = activeQuestion.q_hi || activeQuestion.question_hi || "";
                const qEn = activeQuestion.q_en || activeQuestion.question_en || "";
                const optsHi: string[] = activeQuestion.options_hi || [];
                const optsEn: string[] = activeQuestion.options_en || [];
                const corrIdx = Number(activeQuestion.correctIndex ?? activeQuestion.correct_index ?? 0);
                const expHi = activeQuestion.exp_hi || activeQuestion.explanation_hi || "";
                const expEn = activeQuestion.exp_en || activeQuestion.explanation_en || "";

                return (
                  <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold px-2.5 py-1 rounded bg-indigo-600 text-white">
                          {activeQuestion.id}
                        </span>
                        <span className="text-xs font-bold text-slate-600">
                          {activeQuestion.chapterCode || activeQuestion.chapter_code} • {activeQuestion.difficulty}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {!editingQuestion && (
                          <button
                            type="button"
                            onClick={() => setEditingQuestion({ ...activeQuestion })}
                            className="px-3 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-lg"
                          >
                            ✏️ Edit / सुधारें
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setActiveQuestion(null);
                            setEditingQuestion(null);
                          }}
                          className="px-3 py-1.5 text-xs font-bold bg-slate-100 hover:bg-slate-200 rounded-lg"
                        >
                          ← प्रश्न सूची
                        </button>
                      </div>
                    </div>

                    {editingQuestion ? (
                      <div className="space-y-3 bg-amber-50/40 p-3 rounded-xl border border-amber-200">
                        <h4 className="text-xs font-extrabold text-amber-900">✏️ प्रश्न एवं उत्तर कस्टमाइज करें</h4>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">प्रश्न (हिंदी):</label>
                          <textarea
                            rows={3}
                            value={editingQuestion.q_hi ?? editingQuestion.question_hi ?? ""}
                            onChange={(e) =>
                              setEditingQuestion({ ...editingQuestion, q_hi: e.target.value, question_hi: e.target.value })
                            }
                            className="w-full p-2 text-xs border rounded-lg bg-white"
                          />
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">प्रश्न (English):</label>
                          <textarea
                            rows={2}
                            value={editingQuestion.q_en ?? editingQuestion.question_en ?? ""}
                            onChange={(e) =>
                              setEditingQuestion({ ...editingQuestion, q_en: e.target.value, question_en: e.target.value })
                            }
                            className="w-full p-2 text-xs border rounded-lg bg-white"
                          />
                        </div>

                        <div className="space-y-2">
                          <label className="text-[11px] font-bold text-slate-700 block">विकल्प (Options - हिंदी):</label>
                          {(editingQuestion.options_hi || []).map((opt: string, i: number) => (
                            <div key={i} className="flex items-center gap-2">
                              <span className="text-xs font-bold w-6">({String.fromCharCode(65 + i)})</span>
                              <input
                                type="text"
                                value={opt}
                                onChange={(e) => {
                                  const nextOpts = [...(editingQuestion.options_hi || [])];
                                  nextOpts[i] = e.target.value;
                                  setEditingQuestion({ ...editingQuestion, options_hi: nextOpts });
                                }}
                                className="flex-1 p-1.5 text-xs border rounded bg-white"
                              />
                            </div>
                          ))}
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">सही उत्तर (Correct Option):</label>
                          <select
                            value={Number(editingQuestion.correctIndex ?? editingQuestion.correct_index ?? 0)}
                            onChange={(e) =>
                              setEditingQuestion({
                                ...editingQuestion,
                                correctIndex: Number(e.target.value),
                                correct_index: Number(e.target.value),
                              })
                            }
                            className="p-2 text-xs font-bold border rounded-lg bg-white"
                          >
                            {(editingQuestion.options_hi || []).map((_: any, i: number) => (
                              <option key={i} value={i}>
                                विकल्प ({String.fromCharCode(65 + i)}) सही है
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 block mb-1">एक्सप्लेनेशन (हिंदी):</label>
                          <textarea
                            rows={3}
                            value={editingQuestion.exp_hi ?? editingQuestion.explanation_hi ?? ""}
                            onChange={(e) =>
                              setEditingQuestion({
                                ...editingQuestion,
                                exp_hi: e.target.value,
                                explanation_hi: e.target.value,
                              })
                            }
                            className="w-full p-2 text-xs border rounded-lg bg-white"
                          />
                        </div>

                        <div className="flex items-center gap-2 pt-2">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={handleSaveEditedQuestion}
                            className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                          >
                            {savingEdit ? "सेव हो रहा है..." : "✅ बदलाव सेव करें"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingQuestion(null)}
                            className="px-3 py-2 text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg"
                          >
                            रद्द करें
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-1.5 bg-slate-50 p-3 rounded-xl border">
                          <p className="text-xs sm:text-sm font-bold text-slate-900 whitespace-pre-line">{qHi}</p>
                          {qEn && <p className="text-xs text-slate-600 whitespace-pre-line pt-1 border-t">{qEn}</p>}
                        </div>

                        <div className="space-y-2">
                          <div className="text-xs font-extrabold text-slate-700">विकल्प (Options):</div>
                          {optsHi.map((opt, idx) => {
                            const isCorrect = idx === corrIdx;
                            return (
                              <div
                                key={idx}
                                className={`p-2.5 rounded-lg border text-xs flex items-center justify-between ${
                                  isCorrect
                                    ? "bg-emerald-50 border-emerald-400 text-emerald-950 font-bold"
                                    : "bg-white border-slate-200 text-slate-700"
                                }`}
                              >
                                <div>
                                  <span className="font-extrabold mr-2">({String.fromCharCode(65 + idx)})</span>
                                  <span>{opt}</span>
                                  {optsEn[idx] && <span className="text-slate-500 ml-2">/ {optsEn[idx]}</span>}
                                </div>
                                {isCorrect && (
                                  <span className="px-2 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold shrink-0">
                                    ✓ सही उत्तर
                                  </span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                        <div className="p-3 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-1.5">
                          <div className="text-xs font-extrabold text-indigo-900">💡 विस्तृत व्याख्या (Explanation):</div>
                          <p className="text-xs text-slate-800 whitespace-pre-line">{expHi || "उपलब्ध नहीं"}</p>
                          {expEn && <p className="text-xs text-slate-600 whitespace-pre-line pt-1 border-t border-indigo-200">{expEn}</p>}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {loadingStats && <p className="text-center text-xs text-slate-500">डेटा लोड हो रहा है...</p>}
            </div>
          );
        })()}


    
 
    {tab === "UPLOAD" && (
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900">📥 द्विभाषी प्रश्न बैच अपलोड करें (JSON Batch Importer)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">डिफ़ॉल्ट विषय (Subject):</label>
                <select value={upSubject} onChange={(e) => setUpSubject(e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                  {ALL_SUBJECTS.map((s) => (
                    <option key={s.code} value={s.code}>{s.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">करंट अफेयर्स अवधि (2026 / Bihar 2025-26):</label>
                <select value={upPeriodTag} onChange={(e) => setUpPeriodTag(e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                  <option value="">-- लागू नहीं (Static Subject) --</option>
                  <option value="Jan 2026">January 2026</option>
                  <option value="Feb 2026">February 2026</option>
                  <option value="Mar 2026">March 2026</option>
                  <option value="Apr 2026">April 2026</option>
                  <option value="May 2026">May 2026</option>
                  <option value="Jun 2026">June 2026</option>
                  <option value="Jul 2026">July 2026</option>
                  <option value="Aug 2026">August 2026</option>
                  <option value="Sep 2026">September 2026</option>
                  <option value="Oct 2026">October 2026</option>
                  <option value="Nov 2026">November 2026</option>
                  <option value="Dec 2026">December 2026</option>
                  <option value="Yearly 2026">Yearly Compilation 2026</option>
                  <option value="Bihar 2025-2026">Bihar Very Important (2025–2026)</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">PYQ परीक्षा टैग (वैकल्पिक):</label>
                <input type="text" value={upPyqExam} onChange={(e) => setUpPyqExam(e.target.value)} placeholder="उदा: BPSC CCE Prelims या UPSC CSE" className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">PYQ वर्ष / संस्करण टैग (वैकल्पिक):</label>
                <input type="text" value={upPyqYear} onChange={(e) => setUpPyqYear(e.target.value)} placeholder="उदा: 69th BPSC (2023) या UPSC 2024" className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50" />
              </div>
            </div>

            <textarea
              rows={8}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              placeholder='यहाँ तैयार प्रश्नों का JSON Array ([ { "question_hi": "...", ... } ]) पेस्ट करें...'
              className="w-full p-3 rounded-lg border border-slate-300 bg-slate-50 font-mono text-xs focus:outline-none focus:border-emerald-500"
            />

            {uploadStatus && <p className="text-xs font-extrabold p-2.5 rounded-lg bg-slate-100 text-slate-900">{uploadStatus}</p>}

            <button
              type="button"
              disabled={uploading}
              onClick={handleBulkUpload}
              className="w-full py-3 rounded-xl bg-[#27AE60] hover:bg-emerald-700 text-white font-extrabold text-sm shadow-sm"
            >
              {uploading ? "Uploading Batch..." : "✓ Upload Batch to Master Bank"}
            </button>
          </div>
        )}

        {tab === "PYQ" && (
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900">📜 Smart Keyword PYQ Assembler (2000–2026)</h3>
            <div className="space-y-1.5 text-xs">
              <label className="font-bold text-slate-700 block">परीक्षा का कीवर्ड लिखें (जैसे: BPSC, UPSC, Bihar SI, SSC, RRB, Defence):</label>
              <input
                type="text"
                value={pyqExamSel}
                onChange={(e) => setPyqExamSel(e.target.value)}
                placeholder="BPSC या UPSC लिखें..."
                className="w-full p-2.5 rounded-lg border-2 border-indigo-300 bg-indigo-50/40 font-extrabold text-sm focus:outline-none focus:border-indigo-600"
              />
            </div>

            {pyqExamSel.trim().length > 0 && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <p className="text-[11px] font-extrabold text-indigo-800">⚡ मिलते-जुलते PYQ पेपर्स (जिस पर क्लिक करेंगे, सारे प्रश्न तुरंत आ जाएंगे):</p>
                {PYQ_KEYWORD_DIRECTORY.filter((item) =>
                  item.exam.toLowerCase().includes(pyqExamSel.trim().toLowerCase()) ||
                  item.years.some((y) => y.toLowerCase().includes(pyqExamSel.trim().toLowerCase()))
                ).map((grp) => (
                  <div key={grp.exam} className="space-y-1.5">
                    <span className="text-xs font-extrabold text-slate-800 block">📌 {grp.exam}</span>
                    <div className="flex flex-wrap gap-1.5">
                      {grp.years.map((yr) => (
                        <button
                          key={yr}
                          type="button"
                          onClick={async () => {
                            setPyqExamSel(grp.exam);
                            setPyqYearSel(yr);
                            setBuildingPyq(true);
                            try {
                              const res = await fetch(
                                `${sbUrl}/rest/v1/master_question_bank?pyq_year=eq.${encodeURIComponent(yr)}&order=pyq_qno.asc`,
                                { headers: { apikey: sbKey, Authorization: `Bearer ${sbKey}` } }
                              );
                              if (res.ok) {
                                const rows = await res.json();
                                setPyqPreview(Array.isArray(rows) ? rows : []);
                              }
                            } catch {}
                            setBuildingPyq(false);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                            pyqYearSel === yr
                              ? "bg-indigo-600 text-white border-indigo-600"
                              : "bg-white hover:bg-indigo-50 text-indigo-900 border-indigo-200"
                          }`}
                        >
                          {yr}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {buildingPyq && <p className="text-xs font-bold text-indigo-600">🔍 प्रश्न इकट्ठा किए जा रहे हैं...</p>}

            {!buildingPyq && pyqYearSel && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-extrabold text-emerald-950">📄 चुना गया पेपर: {pyqYearSel}</p>
                    <p className="text-emerald-800">उपलब्ध प्रश्न: <strong>{pyqPreview.length} प्रश्न</strong> (सभी चैप्टर्स से एक साथ जुड़े हुए)</p>
                  </div>
                  {pyqPreview.length > 0 && (
                    <button type="button" onClick={publishPyqPaper} className="px-4 py-2 rounded-lg bg-[#27AE60] hover:bg-emerald-700 text-white font-extrabold shadow-xs">
                      ✓ Publish Full Paper ({pyqPreview.length} Q)
                    </button>
                  )}
                </div>
                {pyqPreview.length > 0 && (
                  <div className="max-h-48 overflow-y-auto space-y-1.5 pt-1">
                    {pyqPreview.map((pq: any, i: number) => (
                      <div key={pq.id || i} className="p-2 rounded bg-white border border-emerald-200 flex items-center justify-between gap-2">
                        <span className="truncate font-semibold">Q.{pq.pyq_qno || i + 1}: {pq.question_hi}</span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px] shrink-0">{pq.subject}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {tab === "BUILDER" && (
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900">⚙️ Custom Exam Blueprint &amp; Multi-Set Generator</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">1. परीक्षा चुनें ({exams.length} उपलब्ध):</label>
                <select value={selExamCode} onChange={(e) => setSelExamCode(e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50 font-bold">
                  {exams.map((ex) => (
                    <option key={ex.exam_code} value={ex.exam_code}>
                      #{ex.display_order || ""} [{ex.exam_category}] {ex.exam_title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">2. सेट नंबर (Set 1, 2, 3...):</label>
                <input type="number" min={1} value={setNumber} onChange={(e) => setSetNumber(Number(e.target.value) || 1)} className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50 font-bold" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">3. करंट अफेयर्स फ़िल्टर (2026):</label>
                <select value={caPeriodFilter} onChange={(e) => setCaPeriodFilter(e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50 font-semibold">
                  <option value="ALL_2026">संपूर्ण 2026 (Jan–Dec 2026)</option>
                  <option value="Yearly 2026">Yearly Compilation 2026</option>
                  <option value="Dec 2026">December 2026</option>
                  <option value="Nov 2026">November 2026</option>
                </select>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-700">
                नियम: <strong>{activeExamObj.total_questions} Q</strong> • <strong>{activeExamObj.duration_mins} Min</strong> • <strong>{activeExamObj.option_count} विकल्प</strong> • गलत: <strong>-{activeExamObj.negative_mark}</strong>
                {(activeExamObj.fifth_option_mode === "E_UNATTEMPTED" || activeExamObj.exam_code.startsWith("BPSC")) && (
                  <span className="ml-1.5 px-2 py-0.5 rounded bg-emerald-100 text-emerald-900 font-extrabold">E: अनुत्तरित (0) | खाली: -0.33</span>
                )}
              </span>
              <span className={`px-2.5 py-1 rounded font-extrabold ${selectedTotalQ === activeExamObj.total_questions ? "bg-[#27AE60] text-white" : "bg-amber-100 text-amber-900"}`}>
                चुने गए कुल प्रश्न: {selectedTotalQ} / {activeExamObj.total_questions}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-extrabold text-slate-800">विषय-वार प्रश्नों की संख्या तय करें {isBiharExam ? "(बिहार स्पेशल व बिहार करंट सक्रिय)" : "(केंद्रीय परीक्षा — बिहार स्पेशल स्वतः छिपा हुआ)"}:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {visibleSubjects.map((s) => (
                  <div key={s.code} className="p-2.5 rounded-lg border border-slate-200 flex items-center justify-between gap-2 text-xs bg-white">
                    <span className="font-semibold text-slate-800">{s.label}</span>
                    <input
                      type="number"
                      min={0}
                      max={150}
                      value={subjectCounts[s.code] ?? 0}
                      onChange={(e) => setSubjectCounts((p) => ({ ...p, [s.code]: Number(e.target.value) || 0 }))}
                      className="w-16 p-1.5 rounded border border-slate-300 text-center font-extrabold bg-slate-50"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-slate-800">कठिनाई स्तर अनुपात (Difficulty Mix %):</p>
              <div className="grid grid-cols-4 gap-2 text-xs text-center">
                {DIFFICULTY_LEVELS.map((lvl) => (
                  <div key={lvl} className="p-2 rounded-lg border border-slate-200 bg-slate-50">
                    <span className="block font-bold text-slate-700 mb-1">{lvl} (%)</span>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={diffMix[lvl as keyof typeof diffMix]}
                      onChange={(e) => setDiffMix((p) => ({ ...p, [lvl]: Number(e.target.value) || 0 }))}
                      className="w-full p-1 rounded border border-slate-300 text-center font-extrabold bg-white"
                    />
                  </div>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              placeholder={`सेट का नाम (खाली छोड़ने पर: ${activeExamObj.exam_title} — Full Mock Set 0${setNumber})`}
              className="w-full p-2.5 rounded-lg border border-slate-300 bg-slate-50 text-xs"
            />

            <button
              type="button"
              disabled={generatingSet}
              onClick={handleGenerateCustomSet}
              className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-extrabold text-sm shadow-sm"
            >
              {generatingSet ? "Generating Set..." : `⚡ Generate & Publish Set ${setNumber} (${selectedTotalQ} Q)`}
            </button>
          </div>
        )}

     
        {tab === "EXAMS" && (
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <div>
                <h3 className="font-extrabold text-sm sm:text-base text-slate-900">🗂️ अपनी पसंद के अनुसार परीक्षाओं का क्रम (Order) सेट करें</h3>
                <p className="text-xs text-slate-500">जिस परीक्षा को #1, #2, #3 पर रखना चाहें उसका क्रम नंबर बदलें या ↑ ↓ बटन दबाएं।</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const title = prompt("नई परीक्षा का पूरा नाम लिखें:");
                  if (!title || !title.trim()) return;
                  const code = title.trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_").slice(0, 24);
                  const cat = prompt("श्रेणी लिखें (Bihar State / UPSC / SSC / Railway / Banking / Defence (Non-UPSC) / Other States):", "Bihar State") || "Bihar State";
                  const qCnt = Number(prompt("कुल प्रश्न (100 या 150):", "150")) || 150;
                  const mins = Number(prompt("कुल समय मिनट में (120 या 150):", "120")) || 120;
                  const opts = Number(prompt("विकल्पों की संख्या (4 या 5):", "5")) === 5 ? 5 : 4;
                  const isBpscStyle = opts === 5 && confirm("क्या इसमें 5वाँ विकल्प E 'अनुत्तरित प्रश्न' रहेगा और खाली छोड़ने पर -0.33 कटेगा?");
                  const neg = Number(prompt("गलत उत्तर पर नेगेटिव मार्किंग (उदा: 0.33 या 0.25 या 0):", "0.33")) || 0;
                  await fetch(`${sbUrl}/rest/v1/exam_profiles`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", apikey: sbKey, Authorization: `Bearer ${sbKey}`, Prefer: "return=minimal" },
                    body: JSON.stringify({
                      exam_code: code,
                      exam_category: cat.trim(),
                      exam_title: title.trim(),
                      total_questions: qCnt,
                      duration_mins: mins,
                      option_count: opts,
                      fifth_option_mode: isBpscStyle ? "E_UNATTEMPTED" : "STANDARD",
                      negative_mark: neg,
                      unattempted_penalty: isBpscStyle ? 0.33 : 0,
                      display_order: exams.length + 1,
                    }),
                  });
                  loadData();
                }}
                className="px-3.5 py-2 rounded-lg bg-purple-700 hover:bg-purple-800 text-white text-xs font-extrabold shrink-0"
              >
                + नई परीक्षा जोड़ें
              </button>
            </div>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              {exams.map((ex, idx) => (
                <div key={ex.exam_code} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2.5 min-w-[200px]">
                    <input
                      type="number"
                      min={1}
                      value={ex.display_order ?? idx + 1}
                      onChange={async (e) => {
                        const newOrd = Number(e.target.value) || 1;
                        setExams((prev) => prev.map((it) => it.exam_code === ex.exam_code ? { ...it, display_order: newOrd } : it).sort((a, b) => (a.display_order ?? 999) - (b.display_order ?? 999)));
                        await fetch(`${sbUrl}/rest/v1/exam_profiles?exam_code=eq.${encodeURIComponent(ex.exam_code)}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json", apikey: sbKey, Authorization: `Bearer ${sbKey}` },
                          body: JSON.stringify({ display_order: newOrd }),
                        });
                      }}
                      className="w-14 p-1.5 rounded border border-purple-300 bg-white text-center font-extrabold text-purple-900"
                    />
                    <div>
                      <p className="font-extrabold text-slate-900">{ex.exam_title}</p>
                      <p className="text-[11px] text-slate-500">
                        {ex.exam_category} • {ex.total_questions} Q • {ex.duration_mins} Min • <strong>{ex.option_count} Opt</strong> • Neg: -{ex.negative_mark}
                        {ex.unattempted_penalty > 0 && ` • खाली: -${ex.unattempted_penalty}`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={async () => {
                        const prevEx = exams[idx - 1];
                        const curOrd = ex.display_order ?? idx + 1;
                        const prevOrd = prevEx.display_order ?? idx;
                        await Promise.all([
                          fetch(`${sbUrl}/rest/v1/exam_profiles?exam_code=eq.${encodeURIComponent(ex.exam_code)}`, { method: "PATCH", headers: { "Content-Type": "application/json", apikey: sbKey, Authorization: `Bearer ${sbKey}` }, body: JSON.stringify({ display_order: prevOrd }) }),
                          fetch(`${sbUrl}/rest/v1/exam_profiles?exam_code=eq.${encodeURIComponent(prevEx.exam_code)}`, { method: "PATCH", headers: { "Content-Type": "application/json", apikey: sbKey, Authorization: `Bearer ${sbKey}` }, body: JSON.stringify({ display_order: curOrd }) }),
                        ]);
                        loadData();
                      }}
                      className="px-2.5 py-1 rounded bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-40 font-extrabold"
                    >
                      ↑ ऊपर
                    </button>
                    <button
                      type="button"
                      disabled={idx === exams.length - 1}
                      onClick={async () => {
                        const nextEx = exams[idx + 1];
                        const curOrd = ex.display_order ?? idx + 1;
                        const nextOrd = nextEx.display_order ?? idx + 2;
                        await Promise.all([
                          fetch(`${sbUrl}/rest/v1/exam_profiles?exam_code=eq.${encodeURIComponent(ex.exam_code)}`, { method: "PATCH", headers: { "Content-Type": "application/json", apikey: sbKey, Authorization: `Bearer ${sbKey}` }, body: JSON.stringify({ display_order: nextOrd }) }),
                          fetch(`${sbUrl}/rest/v1/exam_profiles?exam_code=eq.${encodeURIComponent(nextEx.exam_code)}`, { method: "PATCH", headers: { "Content-Type": "application/json", apikey: sbKey, Authorization: `Bearer ${sbKey}` }, body: JSON.stringify({ display_order: curOrd }) }),
                        ]);
                        loadData();
                      }}
                      className="px-2.5 py-1 rounded bg-white border border-slate-300 hover:bg-slate-100 disabled:opacity-40 font-extrabold"
                    >
                      ↓ नीचे
                    </button>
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

   
