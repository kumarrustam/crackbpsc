
"use client";
import React, { useState } from "react";
import { EXAM_BLUEPRINTS } from "./ExamSyllabusCatalog";
interface GeminiBulkStudioProps {
  geminiKey: string;
  selCat: string;
  selSubExam: string;
  selSection: string;
  targetSeriesNum: number;
  selTier: string;
  selTierSub: string;
  selCaMode: string;
  shareScope: string;
  multiExamTargets: string[];
  optionCount: number;
  patternLabel: string;
  masterPrompt: string;
  onAddQuestions: (newQs: any[]) => void;
}

const QUESTION_PATTERNS = [
  { id: "simple", icon: "1️⃣", label: "साधारण 4/5-ऑप्शन प्रश्न (Simple Factual MCQs)", color: "bg-cyan-700", promptDesc: "Simple 4/5-Option Factual & Conceptual MCQs" },
  { id: "code", icon: "2️⃣", label: "कूट (Code) वाले बहु-कथन प्रश्न (Statement 1, 2, 3)", color: "bg-indigo-700", promptDesc: "Multi-Statement Code MCQs (Statement 1, 2, 3 with combinations like Only 1 & 2)" },
  { id: "reason", icon: "3️⃣", label: "कथन (A) और कारण (R) वाले प्रश्न (Assertion & Reason)", color: "bg-purple-700", promptDesc: "Assertion (A) and Reason (R) MCQs with standard A & R relationship options" },
  { id: "horiz_match", icon: "4️⃣", label: "हॉरिजॉन्टल सूची-I व सूची-II (बाएँ-दाएँ आमने-सामने, शीर्षक सहित)", color: "bg-amber-600", promptDesc: "Horizontal Side-by-Side Match-the-Following Table with explicit topic headers (e.g. सूची-I (शासक / स्थान / नदी / अनुसूची) | सूची-II (राजधानी / शहर / विषय))" },
  { id: "vert_match", icon: "5️⃣", label: "वर्टिकल सूची-I व सूची-II (ऊपर-नीचे, लंबे वाक्यों व शीर्षक सहित)", color: "bg-amber-700", promptDesc: "Vertical Top-to-Bottom Match-the-Following with explicit topic headers on both List-I and List-II" },
  { id: "wrong_pair", icon: "6️⃣", label: "गलत जोड़ा / असत्य कथन पहचानने वाले प्रश्न (Incorrect Pair)", color: "bg-teal-700", promptDesc: "Incorrect Pair / Not True identification MCQs" },
  { id: "passage", icon: "7️⃣", label: "50–500 लाइन गद्यांश / अपठित बोध प्रश्न (Passage Based)", color: "bg-sky-700", promptDesc: "Detailed 60 to 120-line Comprehension Passage starting with 'गद्यांश: ...' followed by 8–10 MCQs based on that passage" },
  { id: "chrono", icon: "8️⃣", label: "कालानुक्रम / सही क्रम सजाने वाले प्रश्न (Chronological Order)", color: "bg-fuchsia-700", promptDesc: "Chronological / Historical & Constitutional Sequence Order MCQs" },
  { id: "fill_blank", icon: "9️⃣", label: "रिक्त स्थान की पूर्ति वाले प्रश्न (Fill in the Blanks)", color: "bg-emerald-700", promptDesc: "Fill in the Blanks MCQs testing exact terms, articles, and formulas" },
  { id: "concept", icon: "🔟", label: "परिभाषा और सिद्धांत आधारित प्रश्न (Concept & Definition)", color: "bg-blue-700", promptDesc: "Core Definition, Scientific Law & Constitutional Principle MCQs" },
  { id: "case_study", icon: "1️⃣1️⃣", label: "केस-स्टडी और प्रशासनिक परिस्थिति आधारित प्रश्न (Case-Study)", color: "bg-orange-700", promptDesc: "Administrative Situation, Pedagogy & Real-World Case-Study MCQs" },
  { id: "compare", icon: "1️⃣2️⃣", label: "तुलनात्मक / अंतर आधारित प्रश्न (Comparison & Difference)", color: "bg-pink-700", promptDesc: "Comparative Analysis & Key Difference MCQs between two rulers, rivers, articles, or laws" },
  { id: "maths_pro", icon: "1️⃣3️⃣", label: "गणित स्पेशल (Class 6–12, IIT, SSC, रेलवे — Basic + Short Trick)", color: "bg-lime-700", promptDesc: "Mathematics MCQs (Class 6–12, IIT, SSC, Railway, Banking) using clean Unicode symbols (√, π, θ, x², ∫, ∑, ∠, △) with BOTH Basic Step-by-Step Method AND 10-Second Exam Short Trick" },
  { id: "reasoning_pro", icon: "1️⃣4️⃣", label: "रीजनिंग स्पेशल (Coding, Series, Blood Relation, Syllogism & Puzzle)", color: "bg-violet-700", promptDesc: "Reasoning & Mental Ability MCQs (Coding-Decoding, Series, Blood Relation, Syllogism, Seating Puzzle) with Step-by-Step Logic" },
  { id: "chem_phys", icon: "1️⃣5️⃣", label: "भौतिकी व रसायन स्पेशल (Class 6–12, NEET/JEE — समीकरण व प्रतीक)", color: "bg-rose-700", promptDesc: "Physics & Chemistry MCQs (Class 6–12, NEET/JEE, State PCS) with clean chemical formulas (H₂SO₄, Fe²⁺, →, ⇌, ΔH, Ω, λ) and balanced reactions" },
];

function cleanMathChemSymbols(raw: string): string {
  const subDigits: Record<string, string> = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
  const supDigits: Record<string, string> = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻" };
  return raw
    .replace(/\$\$/g, "")
    .replace(/\$([^$\n]+)\$/g, "$1")
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, "($1/$2)")
    .replace(/\\sqrt\{([^}]+)\}/g, "√($1)")
    .replace(/\\cbrt\{([^}]+)\}/g, "∛($1)")
    .replace(/\\times/g, "×").replace(/\\div/g, "÷").replace(/\\pm/g, "±")
    .replace(/\\neq/g, "≠").replace(/\\leq/g, "≤").replace(/\\geq/g, "≥").replace(/\\approx/g, "≈")
    .replace(/\\infty/g, "∞").replace(/\\pi/g, "π").replace(/\\theta/g, "θ").replace(/\\alpha/g, "α")
    .replace(/\\beta/g, "β").replace(/\\gamma/g, "γ").replace(/\\Delta/g, "Δ").replace(/\\delta/g, "δ")
    .replace(/\\Omega/g, "Ω").replace(/\\mu/g, "μ").replace(/\\lambda/g, "λ").replace(/\\sigma/g, "σ")
    .replace(/\\int/g, "∫").replace(/\\sum/g, "∑").replace(/\\in/g, "∈").replace(/\\cup/g, "∪").replace(/\\cap/g, "∩")
    .replace(/\\angle/g, "∠").replace(/\\triangle/g, "△").replace(/\\perp/g, "⊥").replace(/\\parallel/g, "∥")
    .replace(/\\rightleftharpoons|<=>/g, "⇌").replace(/\\rightarrow|-->/g, "→").replace(/\\uparrow/g, "↑").replace(/\\downarrow/g, "↓")
    .replace(/\\equiv/g, "≡").replace(/\^\\circ|\\circ/g, "°")
    .replace(/\^\{([0-9+\-]+)\}/g, (_, s) => s.split("").map((c: string) => supDigits[c] || c).join(""))
    .replace(/\^([0-9])/g, (_, d) => supDigits[d] || d)
    .replace(/_\{([0-9]+)\}/g, (_, s) => s.split("").map((c: string) => subDigits[c] || c).join(""))
    .replace(/([A-Za-z\)])_([0-9]+)/g, (_, el, num) => el + num.split("").map((c: string) => subDigits[c] || c).join(""));
}

function normalizeDigitsAndSymbols(txt: string): string {
  const devDigits: Record<string, string> = {
    "०": "0", "१": "1", "२": "2", "३": "3", "४": "4",
    "५": "5", "६": "6", "७": "7", "८": "8", "९": "9",
  };
  return cleanMathChemSymbols(txt)
    .replace(/\r/g, "")
    .replace(/[०-९]/g, (d) => devDigits[d] || d)
    .replace(/🅰️?/g, "A.")
    .replace(/🅱️?/g, "B.")
    .replace(/🅲️?/g, "C.")
    .replace(/🅳️?/g, "D.")
    .replace(/🅴️?/g, "E.");
}

// Flexible Language Rule: Hindi with 1-5 English words stays Hindi; 100% Full English goes to English
function splitBilingualFlexible(raw: string): { hi: string; en: string } {
  const clean = raw.replace(/^\*+|\*+$/g, "").trim();
  if (!clean) return { hi: "", en: "" };

  const sepMatch = clean.match(/\s*(?:\/|\|\|?|—\s*EN:|EN:)\s*/);
  if (sepMatch && sepMatch.index !== undefined) {
    const p0 = clean.slice(0, sepMatch.index).trim();
    const p1 = clean.slice(sepMatch.index + sepMatch[0].length).trim();
    const p0HasHindi = /[\u0900-\u097F]/.test(p0);
    const p1HasHindi = /[\u0900-\u097F]/.test(p1);
    if (p0HasHindi && !p1HasHindi) return { hi: p0, en: p1 };
    if (!p0HasHindi && p1HasHindi) return { hi: p1, en: p0 };
    return { hi: p0, en: p1 };
  }

  return { hi: clean, en: clean };
}

function detectAutoSubject(txt: string, fallbackSec: string): string {
  const s = txt.toLowerCase();
  if (/bihar|बिहार|पटना|मगध|मिथिला|चंपारण|नालंदा|वैशाली|पाटलिपुत्र/.test(s)) return "बिहार विशेष";
  if (/उत्तर प्रदेश|uttar pradesh|झारखंड|jharkhand|मध्य प्रदेश|राजस्थान|महाराष्ट्र|बंगाल/.test(s)) return "राज्य स्पेशल";
  if (/करेंट अफेयर्स|current affairs|2025|2026|सूचकांक|पुरस्कार|नियुक्ति|सम्मेलन/.test(s)) return "करेंट अफेयर्स";
  if (/पियाजे|वाइगोत्सकी|कोहलबर्ग|pedagogy|शिक्षण|बाल विकास|nep 2020|ncf|समावेशी/.test(s)) return "शिक्षण शास्त्र (Pedagogy)";
  if (/संविधान|अनुच्छेद|संसद|राष्ट्रपति|polity|constitution|पंचायती|मौलिक अधिकार|अनुसूची/.test(s)) return "राजव्यवस्था (Polity)";
  if (/इतिहास|history|मुगल|मौर्य|गांधी|1857|हड़प्पा|गुप्त|अशोक|अजातशत्रु|बिंबिसार/.test(s)) return "इतिहास (History)";
  if (/भूगोल|geography|नदी|पर्वत|जलवायु|मिट्टी|अक्षांश|देशांतर|खनिज/.test(s)) return "भूगोल (Geography)";
  if (/अर्थव्यवस्था|economy|बजट|gdp|rbi|मुद्रास्फीति|नीति आयोग|बैंकिंग/.test(s)) return "अर्थव्यवस्था (Economy)";
  if (/पर्यावरण|environment|पारिस्थितिकी|ओजोन|प्रदूषण|उद्यान|जैव विविधता/.test(s)) return "पर्यावरण (Environment)";
  if (/भौतिकी|रसायन|जीवविज्ञान|विटामिन|कोशिका|physics|biology|chemistry|h₂so₄|ω/.test(s)) return "सामान्य विज्ञान (Science)";
  if (/प्रतिशत|औसत|अनुपात|त्रिकोणमिति|गणित|profit|ratio|क्षेत्रमिति|sin|cos|∫|∑/.test(s)) return "गणित (Maths)";
  if (/कोडिंग|रक्त संबंध|श्रृंखला|reasoning|syllogism|दिशा/.test(s)) return "रीजनिंग (Reasoning)";
  if (/संधि|समास|अलंकार|पर्यायवाची|विलोम|मुहावरा|तत्सम/.test(s)) return "हिंदी";
  if (/synonym|antonym|preposition|idiom|tense|narration|voice/.test(s)) return "English";
  return fallbackSec || "सामान्य अध्ययन";
}

function parseAllExamQuestions(rawInput: string) {
  const cleanRaw = normalizeDigitsAndSymbols(rawInput).trim();
  const parsedItems: any[] = [];

  const qStartPattern =
    /(?:#+\s*)?(?:\*\*|__)?(?:[\(\[]?(?:Question\s*No\.?|Ques\.?\s*No\.?|Q\.?\s*No\.?|S\.?\s*No\.?|Question|Ques|Q|प्रश्न\s*संख्या|प्रश्न|प्र|सवाल)[\.\s\-–:=]*\d+[\)\]]?|[\(\[]?\d{1,4}[\)\]]\s*|[\(\[]?\d{1,4}[\.\:\-–]\s+)(?:\*\*|__)?/i;

  const passageSections = cleanRaw.split(
    /\n\s*(?=(?:#+\s*)?(?:\*\*|__)?(?:गद्यांश|अपठित\s*गद्यांश|निर्देश|अनुच्छेद|अवतरण|Passage|Comprehension|Direction|Read\s+the\s+following)\s*[:\-–\d\(])/i
  );

  for (const section of passageSections) {
    let sharedPassageHi = "";
    let sharedPassageEn = "";
    let questionsText = section;

    const splitRegex = new RegExp(`\\n\\s*(?=${qStartPattern.source})`, "i");
    const firstQIdx = section.search(splitRegex);

    if (
      firstQIdx > 40 &&
      /^(?:#+\s*)?(?:\*\*|__)?(?:गद्यांश|अपठित\s*गद्यांश|निर्देश|अनुच्छेद|अवतरण|Passage|Comprehension|Direction|Read\s+the\s+following)/i.test(
        section.trim()
      )
    ) {
      const rawPassage = section.slice(0, firstQIdx).trim();
      const pSplit = rawPassage.split(/\n\s*(?:English\s*Passage|Passage\s*\(English\)|English)\s*[:\-–]?\s*/i);
      sharedPassageHi = pSplit[0].trim();
      sharedPassageEn = (pSplit[1] || pSplit[0]).trim();
      questionsText = section.slice(firstQIdx).trim();
    }

    const rawBlocks = questionsText
      .split(splitRegex)
      .map((b) => b.trim())
      .filter((b) => b.length > 6);

    for (const blk of rawBlocks) {
      const lines = blk.split("\n").map((l) => l.trim()).filter(Boolean);
      if (lines.length < 3) continue;

      const qHiLines: string[] = [];
      const qEnLines: string[] = [];
      const optsHi: string[] = [];
      const optsEn: string[] = [];
      let ansLetter = "A";
      const expHiLines: string[] = [];
      const expEnLines: string[] = [];
      let detectedType: "STD" | "REASON" | "MATCH" = "STD";
      let mode: "Q" | "OPT" | "EXP" = "Q";
      let expLang: "BOTH" | "HI" | "EN" = "BOTH";

      if (/सूची\s*[-–]?\s*(?:I|1)|List\s*[-–]?\s*(?:I|1)/i.test(blk)) detectedType = "MATCH";
      else if (/कथन\s*\(?A\)?|Assertion\s*\(?A\)?|कारण\s*\(?R\)?|Reason\s*\(?R\)?/i.test(blk)) detectedType = "REASON";

      for (const rawLine of lines) {
        const l = rawLine.replace(/^\*+|\*+$/g, "").trim();

        const ansMatch = l.match(
          /^(?:\*\*|__)?(?:👉|✅|✓)?\s*(?:Ans(?:wer)?|Correct(?:\s*Answer|\s*Option)?|Key|Sol(?:ution)?|उत्तर|सही\s*उत्तर|सही\s*विकल्प)(?:\*\*|__)?\s*(?:[:\-–=]|->|=>)\s*[\(\[]?([A-Ea-e1-5कखगघङ])[\)\]]?/i
        );
        if (ansMatch) {
          const ch = ansMatch[1].toUpperCase();
          if (ch === "1" || ch === "क") ansLetter = "A";
          else if (ch === "2" || ch === "ख") ansLetter = "B";
          else if (ch === "3" || ch === "ग") ansLetter = "C";
          else if (ch === "4" || ch === "घ") ansLetter = "D";
          else if (ch === "5" || ch === "ङ") ansLetter = "E";
          else ansLetter = ch;
          mode = "EXP";
          expLang = "BOTH";
          continue;
        }

        const enExpHeader = l.match(/^(?:\*\*|__)?(?:English\s*Explanation|Detailed\s*Explanation\s*\(English\)|Explanation)(?:\*\*|__)?\s*[:\-–=]\s*(.*)/i);
        if (enExpHeader && mode === "EXP") {
          expLang = "EN";
          if (enExpHeader[1].trim()) expEnLines.push(enExpHeader[1].trim());
          continue;
        }

        const expMatch = l.match(
          /^(?:\*\*|__)?(?:💡|📝|👉|🔍|📖)?\s*(?:विस्तृत\s*व्याख्या|व्याख्या|हल|स्पष्टीकरण|विशेष\s*तथ्य|महत्वपूर्ण\s*बिंदु|Exp(?:lanation)?|Solution|Note|Key\s*Facts)(?:\*\*|__)?\s*(?:[:\-–=]|->|=>)\s*(.*)/i
        );
        if (expMatch) {
          mode = "EXP";
          expLang = /विस्तृत\s*व्याख्या|व्याख्या|हल|स्पष्टीकरण|विशेष\s*तथ्य|महत्वपूर्ण\s*बिंदु/.test(l) ? "HI" : "BOTH";
          const body = expMatch[1].trim();
          if (body) {
            const sp = splitBilingualFlexible(body);
            expHiLines.push(sp.hi);
            if (sp.en !== sp.hi) expEnLines.push(sp.en);
            else if (!/[\u0900-\u097F]/.test(body)) expEnLines.push(body);
          }
          continue;
        }

      const isListHeader = /^(?:सूची|List)\s*[-–]?\s*(?:I|II|1|2)/i.test(l);       
      const allQSoFar = [...qHiLines, ...qEnLines].join("\n");
      const hasList1 = /(?:सूची\s*[\-–]?\s*(?:I|1)|List\s*[\-–]?\s*(?:I|1))/i.test(allQSoFar);
      const hasList2 = /(?:सूची\s*[\-–]?\s*(?:II|2)|List\s*[\-–]?\s*(?:II|2))/i.test(allQSoFar);
      const isInsideVerticalList1 = hasList1 && !hasList2 && /^[\(\[]?[a-dक-घ][\)\.\:\-]\s+/i.test(l);

        const optMatch =
          mode !== "EXP" && !isListHeader && !isInsideVerticalList1
            ? l.match(/^(?:\*\*|__)?[\(\[]?([A-Ea-eकखगघङ])[\)\]\.\:\-]\s+(.*)/)
            : null;

        if (optMatch) {
          mode = "OPT";
          const sp = splitBilingualFlexible(optMatch[2]);
          optsHi.push(sp.hi);
          optsEn.push(sp.en);
          continue;
        }
        if (mode === "Q") {          
        const isFirstQLine = qHiLines.length === 0 && qEnLines.length === 0;
        const stripPrefix = new RegExp(`^${qStartPattern.source}`, "i");
        const baseLine = isFirstQLine ? l.replace(stripPrefix, "") : l;
        const cleanedQ = baseLine.replace(/^\*+|\*+$/g, "").trim();
          if (cleanedQ) {
            const sp = splitBilingualFlexible(cleanedQ);
            if (sp.hi !== sp.en) {
              qHiLines.push(sp.hi);
              qEnLines.push(sp.en);
            } else if (/[\u0900-\u097F]/.test(cleanedQ)) {
              qHiLines.push(cleanedQ);
            } else {
              qEnLines.push(cleanedQ);
            }
          }
        } else if (mode === "EXP") {
          const sp = splitBilingualFlexible(l);
          if (expLang === "EN") {
            expEnLines.push(l);
          } else if (sp.hi !== sp.en) {
            expHiLines.push(sp.hi);
            expEnLines.push(sp.en);
          } else if (/[\u0900-\u097F]/.test(l)) {
            expHiLines.push(l);
          } else {
            expEnLines.push(l);
          }
        }
      }

      if ((qHiLines.length > 0 || qEnLines.length > 0) && optsHi.length >= 2) {        
        const cIdx = Math.min(optsHi.length - 1, Math.max(0, ansLetter.charCodeAt(0) - 65));
        // True Dynamic Answer Position Randomizer: A (26%), B (27%), C (25%), D (22%)
        const finalOptsHi = [...optsHi];
        const finalOptsEn = [...optsEn];
        let finalCIdx = cIdx;
        let finalAnsLetter = ansLetter;

        if (finalOptsHi.length >= 4 && finalCIdx < 4) {
          const lastD = (finalOptsHi[3] || "").toLowerCase();
          const hasFixedD = /उपर्युक्त|सभी|कोई नहीं|all of the above|none of the above/.test(lastD);
          if (!hasFixedD) {
            const roll = Math.random() * 100;
            const targetIdx = roll < 26 ? 0 : roll < 53 ? 1 : roll < 78 ? 2 : 3;
            if (targetIdx !== finalCIdx) {
              [finalOptsHi[finalCIdx], finalOptsHi[targetIdx]] = [finalOptsHi[targetIdx], finalOptsHi[finalCIdx]];
              [finalOptsEn[finalCIdx], finalOptsEn[targetIdx]] = [finalOptsEn[targetIdx], finalOptsEn[finalCIdx]];
              finalCIdx = targetIdx;
              finalAnsLetter = String.fromCharCode(65 + finalCIdx);
            }
          }
        }
        const baseQHi = (qHiLines.length > 0 ? qHiLines : qEnLines).join("\n");
        const baseQEn = (qEnLines.length > 0 ? qEnLines : qHiLines).join("\n");
        const qFinal = sharedPassageHi ? `📖 ${sharedPassageHi}\n\n❓ प्रश्न: ${baseQHi}` : baseQHi;
        const qEnFinal = sharedPassageEn ? `📖 ${sharedPassageEn}\n\n❓ Question: ${baseQEn}` : baseQEn;
        const correctOptHi = finalOptsHi[finalCIdx] || "";
        const correctOptEn = finalOptsEn[finalCIdx] || correctOptHi;
        const rawExpHi = expHiLines.join("\n").trim();
        const rawExpEn = expEnLines.join("\n").trim();
        const finalExpHi = rawExpHi
          ? `✅ सही उत्तर: (${finalAnsLetter}) ${correctOptHi}\n\n${rawExpHi}`
          : `✅ सही उत्तर: (${finalAnsLetter}) ${correctOptHi}`;
        const finalExpEn = rawExpEn
          ? `✅ Correct Answer: (${finalAnsLetter}) ${correctOptEn}\n\n${rawExpEn}`
          : rawExpHi
          ? `✅ Correct Answer: (${finalAnsLetter}) ${correctOptEn}\n\n${rawExpHi}`
          : `✅ Correct Answer: (${finalAnsLetter}) ${correctOptEn}`;
        parsedItems.push({
          type: detectedType,
          q: qFinal,
          q_en: qEnFinal,
          opts: finalOptsHi,
          opts_en: finalOptsEn,
          correct: finalCIdx,
          exp: finalExpHi,
          exp_en: finalExpEn,
        });
      }
    }
  }

  return parsedItems;
}

export default function GeminiBulkStudio({
  geminiKey,
  selCat,
  selSubExam,
  selSection,
  targetSeriesNum,
  selTier,
  selTierSub,
  selCaMode,
  shareScope,
  multiExamTargets,
  optionCount,
  patternLabel,
  masterPrompt,
  onAddQuestions,
}: GeminiBulkStudioProps) {
  const [aiTopic, setAiTopic] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [boxHeight, setBoxHeight] = useState(210);
  const [selectedPatterns, setSelectedPatterns] = useState<string[]>(["simple", "code", "horiz_match"]);
  const [lastSummary, setLastSummary] = useState("");

  const togglePattern = (id: string) => {
    setSelectedPatterns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };


  const buildMasterPromptText = (patternInstructions: string, count: number) => {
    const safeBatch = Math.min(count, 10);
    const optLine =
      optionCount >= 5
        ? `\nE. अनुत्तरित प्रश्न / Question not attempted`
        : "";
    return `Generate ${safeBatch} Ultra-High-Level Bilingual (Hindi + English) MCQs for ${selSubExam} (${selSection}) covering: ${patternInstructions}.

MANDATORY RULES (STRICTLY ENFORCED ON EVERY SINGLE QUESTION):
1. TRUE SHUFFLED ANSWER DISTRIBUTION (NO CLUSTERS):
   - Keep option labels strictly in fixed order (A, B, C, D${optionCount >= 5 ? ", E" : ""}), while placing the correct answer in a completely shuffled, non-repeating mix across the batch (e.g. A, C, B, A, D, B, A, C, D, B) matching this exact target ratio: Option A = 26%, Option B = 27%, Option C = 25%, Option D = 22% (Total = 100%).
   - NEVER group all A's together, NEVER all B's together, NEVER repeat the same answer letter more than twice consecutively, and generate a brand-new random sequence for every new set!
   - ${optionCount >= 5 ? 'Option E MUST always remain "अनुत्तरित प्रश्न / Question not attempted" and must NOT be the correct answer.' : 'Use 4 options A, B, C, and D.'}

2. ZERO DRY 5-WORD ONE-LINERS (STORY + CAUSE + EVENT + IMPACT RULE):
   - STRICTLY FORBIDDEN to write short, dry, disconnected 5–10 word stubs (NEVER write fragmented stubs like "अमर सिंह कुँवर सिंह के भाई थे" or "रोहतास में विद्रोह का प्रभाव रहा").
   - EVERY single point across ALL 4 sections MUST be a rich, self-contained, engaging 2–3 sentence narrative connecting WHO, WHEN (exact date/year), WHERE, WHY (cause), and HOW (result/impact), written like a gold-standard Civil Services textbook.

3. STRICT DUAL-LANGUAGE SEPARATION:
   - Separate Hindi and 100% pure English with " / " on question & option lines (keeping 1–4 English terms like UNESCO, GDP, RBI, DNA, H₂SO₄ inside Hindi as Hindi).
   - Write the complete 4-Section Explanation first in pure Hindi under "विस्तृत व्याख्या:" and then the exact same 4-Section Explanation in pure English under "Explanation:".

4. EXACT OUTPUT STRUCTURE FOR EVERY QUESTION:
1. हिंदी प्रश्न / English Question
A. हिंदी विकल्प 1 / English Option 1
B. हिंदी विकल्प 2 / English Option 2
C. हिंदी विकल्प 3 / English Option 3
D. हिंदी विकल्प 4 / English Option 4${optLine}
उत्तर: (Truly shuffled: A 26%, B 27%, C 25%, D 22% — unique order every set!)
विस्तृत व्याख्या:
1️⃣ सही उत्तर एवं प्रत्येक कथन की संपूर्ण ऐतिहासिक/विषयगत व्याख्या (कारण और परिणाम सहित):
(सही विकल्प क्यों सत्य है, इसके पीछे का पूरा घटनाक्रम, कारण, सटीक तिथि/वर्ष, स्थान, प्रमुख शासक/अधिकारी/वैज्ञानिक व उनके प्रभाव को 3–4 सुसंगत, रोचक अनुच्छेदों में समझाएं; यदि प्रश्न कूट/कथन या सूची मिलान वाला है तो प्रत्येक कथन की सत्यता या असत्यता का ठोस कारण स्पष्ट करें; यदि गणित/रीजनिंग है तो बेसिक चरणबद्ध विधि + 10-सेकंड शॉर्ट ट्रिक दोनों दें)
(Exam Trap, तिथियों का कालानुक्रम, अधिकारियों के जोड़े, व समकालीन जुड़ाव) को स्पष्ट करे।

2️⃣ अन्य सभी विकल्पों (शेष तीनों विकल्पों) का समान मज़बूत एवं तुलनात्मक विश्लेषण:
(बाक़ी बचे प्रत्येक विकल्प का अलग उप-शीर्षक बनाकर उसका पूरा ऐतिहासिक/भौगोलिक/वैज्ञानिक परिचय, प्रमुख योगदान और 
(Exam Trap, तिथियों का कालानुक्रम, अधिकारियों के जोड़े, व समकालीन जुड़ाव) को स्पष्ट करे।
यह स्पष्ट करें कि वह इस प्रश्न का सही उत्तर क्यों नहीं है — प्रत्येक विकल्प के लिए 2–3 पूर्ण और मज़बूत वाक्य लिखें)

3️⃣ 📌 सभी परीक्षाओं में पूछे गए महत्वपूर्ण PYQ बिंदु (UPSC • BPSC • BSSC • बिहार दरोगा • SSC • RPSC • JPSC • UPPSC):
(ऊपर के दोनों खंडों की कोई भी बात दोहराए बिना, चारों विकल्पों से जुड़े 12 से 15 वास्तविक परीक्षा-स्तरीय PYQ बिंदु दें — प्रत्येक बिंदु के आगे परीक्षा का नाम जैसे [UPSC IAS], [BPSC], [BSSC], [बिहार दरोगा], [SSC CGL], [RPSC], [JPSC], [UPPSC] लिखकर 2–3 पूर्ण वाक्यों में बताएं कि उस परीक्षा में यह तथ्य किस घटना, तिथि और परिणाम के साथ पूछा गया था)
 (Exam Trap, तिथियों का कालानुक्रम, अधिकारियों के जोड़े, व समकालीन जुड़ाव) को स्पष्ट करे।
4️⃣ 🔮 आगामी परीक्षाओं के लिए संभावित महत्वपूर्ण बिंदु (Next Exam High-Yield Points):
(ऊपर के तीनों खंडों का एक भी बिंदु दोहराए बिना, चारों विकल्पों के दायरे से आने वाली परीक्षाओं के लिए 10 से 15 गहरे व संबंध-युक्त रिवीजन बिंदु दें — केवल साफ़-सुथरे बुलेट पॉइंट्स में, बिना प्रश्न रूप के, जहाँ प्रत्येक बिंदु एक घटना/तथ्य को दूसरे से जोड़ते हुए परीक्षा के संभावित मोड़,(Exam Trap, तिथियों का कालानुक्रम, अधिकारियों के जोड़े, व समकालीन जुड़ाव) को स्पष्ट करे।


Explanation:
(Now write the EXACT SAME 4-Section Context-Rich, Zero-Repetition Encyclopedic Explanation in 100% pure English following the exact same 2–3 sentence narrative depth per point — zero short stubs!)`;
  };



  const handleBulkImport = () => {
    if (!bulkText.trim()) {
      alert("⚠️ पहले बॉक्स में प्रश्न पेस्ट करें!");
      return;
    }
    const parsedItems = parseAllExamQuestions(bulkText);
    if (parsedItems.length === 0) {
      alert("⚠️ कोई मान्य प्रश्न नहीं मिला। कृपया प्रश्न, विकल्प (A-D/E) और उत्तर (उत्तर: A) का प्रारूप जाँचें।");
      return;
    }

    const baseTs = Date.now();
    const added = parsedItems.map((item, i) => ({
      id: baseTs + i,
      cat: selCat,
      subEx: selSubExam,
      sec: selSection,
      sub: detectAutoSubject(item.q + " " + item.q_en, selSection),
      text: item.q,
      type: item.type,
      q: item.q,
      q_en: item.q_en,
      opts: item.opts,
      opts_en: item.opts_en,
      correct: item.correct,
      exp: item.exp,
      exp_en: item.exp_en,
      seriesNum: targetSeriesNum,
      tier: selTier,
      tierSub: selTierSub,
      caMode: selCaMode,
      shareScope: shareScope,
      targetExams: multiExamTargets,
    }));

    onAddQuestions(added);
    setBulkText("");
    const msg = `✅ कुल ${added.length} प्रश्न (शुद्ध हिंदी + English अलग-अलग, साफ़ चिह्न व 4-खंडीय महा-व्याख्या सहित) जुड़ गए!`;
    setLastSummary(msg);
    alert(msg);
  };

  const handleAiGenerate = async () => {
    if (!geminiKey) {
      alert("⚠️ पहले Head Admin पैनल में अपनी Gemini API Key सेव करें!");
      return;
    }
    const chosenDescs = QUESTION_PATTERNS.filter((p) => selectedPatterns.includes(p.id))
      .map((p) => p.promptDesc)
      .join("; ");
    const topicPart = aiTopic.trim() ? ` on topic "${aiTopic.trim()}"` : "";
    const prompt = buildMasterPromptText(
      `${chosenDescs || "Mixed High-Level Exam MCQs"}${topicPart}`,
      10
    );

    setAiLoading(true);
    try {
      const res = await fetch("/api/gemini", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: geminiKey, prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert("❌ Google AI त्रुटि: " + (data.error ? data.error.message : "Key जाँचें"));
        setAiLoading(false);
        return;
      }
      const rawTxt = String(data.candidates?.[0]?.content?.parts?.[0]?.text || "");
      setBulkText((prev) => (prev ? prev + "\n\n" + rawTxt : rawTxt));
      alert("✨ चुने हुए पैटर्न के प्रश्न महा-व्याख्या सहित बॉक्स में आ गए हैं! अब नीचे हरे बटन से इम्पोर्ट करें।");
    } catch (e: any) {
      alert("❌ AI त्रुटि: " + (e.message || "पुनः प्रयास करें"));
    }
    setAiLoading(false);
  };

  const [studioBoard, setStudioBoard] = useState<string>("");
  const [studioExam, setStudioExam] = useState<string>("");
  const [studioSubject, setStudioSubject] = useState<string>("");
  const [studioLesson, setStudioLesson] = useState<string>("");
  const [selectedDestinations, setSelectedDestinations] = useState<
    Array<{ board: string; exam: string; subject: string; lesson: string; label: string }>
  >([]);
  const [extractedPreviewItems, setExtractedPreviewItems] = useState<any[]>([]);
  const [extractStatusMsg, setExtractStatusMsg] = useState<string>("");
  const [previewLang, setPreviewLang] = useState<"HI" | "EN">("HI");
  const [editingPreviewIdx, setEditingPreviewIdx] = useState<number | null>(null);

  const handleUniversalFileExtract = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setAiLoading(true);
    setExtractStatusMsg(`⏳ \({files.length} फ़ाइल पढ़ी जा रही है...`); let combinedRaw = "";  const loadScriptOnce = (src: string, globalCheck: () => any) => new Promise<any>((resolve, reject) => { if (globalCheck()) return resolve(globalCheck()); const existing = document.querySelector(`script[src="\){src}"]`);
        if (existing) {
          existing.addEventListener("load", () => resolve(globalCheck()));
          return;
        }
        const s = document.createElement("script");
        s.src = src;
        s.async = true;
        s.onload = () => resolve(globalCheck());
        s.onerror = () => reject(new Error("Library load failed"));
        document.head.appendChild(s);
      });

    const extractOfflineFromFile = async (file: File): Promise<string> => {
      const ext = (file.name.split(".").pop() || "").toLowerCase();

      if (["txt", "md", "csv", "tsv", "json", "html", "htm", "xml", "rtf", "log"].includes(ext)) {
        const raw = await file.text();
        return raw.replace(/<[^>]+>/g, " ").trim();
      }

    
      if (ext === "docx") {
        const mammoth = await loadScriptOnce(
          ["https:/", "cloudflare.com", "ajax", "libs", "mammoth", "1.8.0", "mammoth.browser.min.js"].join("/"),
          () => (window as any).mammoth
        );
        const buf = await file.arrayBuffer();
        const res = await mammoth.extractRawText({ arrayBuffer: buf });
        return String(res?.value || "").trim();
      }

      if (["xlsx", "xls"].includes(ext)) {
        const XLSX = await loadScriptOnce(
          ["https:/", "cloudflare.com", "ajax", "libs", "xlsx", "0.18.5", "xlsx.full.min.js"].join("/"),
          () => (window as any).XLSX
        );
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array" });
        let sheetTxt = "";
        let qCounter = 1;
        for (const name of wb.SheetNames) {
          const rows: any[][] = XLSX.utils.sheet_to_json(wb.Sheets[name], { header: 1 });
          for (let rIdx = 0; rIdx < rows.length; rIdx++) {
            const cells = (rows[rIdx] || []).map((c) => String(c ?? "").trim());
            const nonEmpty = cells.filter(Boolean);
            if (nonEmpty.length < 3) continue;
            const firstLower = nonEmpty[0].toLowerCase();
            if (rIdx === 0 && (firstLower.includes("question") || firstLower.includes("प्रश्न") || firstLower === "sno" || firstLower === "s.no")) {
              continue;
            }
            const cleanCells = /^\d+[.)]?$/.test(nonEmpty[0]) ? nonEmpty.slice(1) : nonEmpty;
            if (cleanCells.length >= 5) {
              const qText = cleanCells[0];
              const optA = cleanCells[1] || "";
              const optB = cleanCells[2] || "";
              const optC = cleanCells[3] || "";
              const optD = cleanCells[4] || "";
              const hasOptE = cleanCells.length >= 7 && !/^[A-E1-5]$/i.test(cleanCells[5]);
              const optE = hasOptE ? cleanCells[5] : "";
              const ansRaw = (hasOptE ? cleanCells[6] : cleanCells[5]) || "A";
              const expRaw = (hasOptE ? cleanCells[7] : cleanCells[6]) || "";
              const ansMap: Record<string, string> = { "1": "A", "2": "B", "3": "C", "4": "D", "5": "E" };
              const ansClean = ansMap[ansRaw.trim()] || ansRaw.trim().replace(/[^A-Ea-e]/g, "").toUpperCase().slice(0, 1) || "A";
              sheetTxt += qCounter + ". " + qText + "\nA. " + optA + "\nB. " + optB + "\nC. " + optC + "\nD. " + optD + (optE ? "\nE. " + optE : "") + "\nउत्तर: " + ansClean + (expRaw ? "\nविस्तृत व्याख्या:\n" + expRaw : "") + "\n\n";
              qCounter++;
            } else {
              sheetTxt += cleanCells.join("\n") + "\n";
            }
          }
        }
        return sheetTxt.trim();
      }

      if (ext === "pdf" || file.type === "application/pdf") {
        const pdfjsLib = await loadScriptOnce(
          ["https:/", "cloudflare.com", "ajax", "libs", "pdf.js", "3.11.174", "pdf.min.js"].join("/"),
          () => (window as any).pdfjsLib
        );
        pdfjsLib.GlobalWorkerOptions.workerSrc =
          ["https:/", "cloudflare.com", "ajax", "libs", "pdf.js", "3.11.174", "pdf.worker.min.js"].join("/");
        const buf = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        let pdfText = "";

        for (let p = 1; p <= pdf.numPages; p++) {
          setExtractStatusMsg("⏳ PDF पेज " + p + "/" + pdf.numPages + " पढ़ा जा रहा है...");
          const page = await pdf.getPage(p);
          const content = await page.getTextContent();
          const linesMap: Record<number, string[]> = {};
          for (const item of content.items as any[]) {
            const y = Math.round((item.transform?.[5] || 0) / 6) * 6;
            if (!linesMap[y]) linesMap[y] = [];
            linesMap[y].push(item.str || "");
          }
          const sortedYs = Object.keys(linesMap).map(Number).sort((a, b) => b - a);
          const pageLines = sortedYs.map((y) => linesMap[y].join(" ").replace(/\s+/g, " ").trim()).filter(Boolean);
          pdfText += pageLines.join("\n") + "\n\n";
        }

        if (pdfText.replace(/\s+/g, "").length >= 40) {
          return pdfText.trim();
        }

        const Tesseract = await loadScriptOnce(
          ["https:/", "cdn.jsdelivr.net", "npm", "tesseract.js@5", "dist", "tesseract.min.js"].join("/"),
          () => (window as any).Tesseract
        );
        let scannedText = "";
        for (let p = 1; p <= pdf.numPages; p++) {
          setExtractStatusMsg("⏳ स्कैन PDF पेज " + p + "/" + pdf.numPages + " OCR हो रहा है...");
          const page = await pdf.getPage(p);
          const viewport = page.getViewport({ scale: 2.0 });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const ctx = canvas.getContext("2d")!;
          await page.render({ canvasContext: ctx, viewport }).promise;
          const ocrRes = await Tesseract.recognize(canvas, "hin+eng");
          scannedText += (ocrRes?.data?.text || "") + "\n\n";
        }
        return scannedText.trim();
      }

      const Tesseract = await loadScriptOnce(
        ["https:/", "cdn.jsdelivr.net", "npm", "tesseract.js@5", "dist", "tesseract.min.js"].join("/"),
        () => (window as any).Tesseract
      );
      const ocrRes = await Tesseract.recognize(file, "hin+eng");
      return String(ocrRes?.data?.text || "").trim();
    };

  
        

    try {
      for (const file of files) {
        const offlineRawText = await extractOfflineFromFile(file);
        if (!offlineRawText) continue;

        if (geminiKey && offlineRawText.length <= 40000) {
          try {
            setExtractStatusMsg("✨ AI द्वारा हिंदी + English प्रश्न, विकल्प व व्याख्या सजाए जा रहे हैं...");
            const aiFormatPrompt = `Convert this extracted exam text into clean bilingual MCQs (Hindi / English separated by " / " on each line) with Answer (उत्तर: A/B/C/D) and 4-section explanation. Preserve every single question accurately:\n\n\${offlineRawText}`;
            const res = await fetch("/api/gemini", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ apiKey: geminiKey, prompt: aiFormatPrompt }),
            });
            const data = await res.json();
            const aiOut = String(data?.candidates?.[0]?.content?.parts?.[0]?.text || "").trim();
            if (res.ok && aiOut) {
              combinedRaw += (combinedRaw ? "\n\n" : "") + aiOut;
              continue;
            }
          } catch {}
        }

        combinedRaw += (combinedRaw ? "\n\n" : "") + offlineRawText;
      }

      const parsed = parseAllExamQuestions(combinedRaw.trim());
      if (parsed.length > 0) {
        setExtractedPreviewItems((prev) => [...prev, ...parsed]);
        setExtractStatusMsg(`✅ कुल ${parsed.length} प्रश्न हूबहू छात्र व्यू में तैयार हैं! नीचे जांचें या सुधारें।`);
      } else {
        setExtractStatusMsg("⚠️ फ़ाइल से मानक प्रश्न-विकल्प पैटर्न नहीं मिल पाया।");
        alert("⚠️ फ़ाइल से प्रश्न नहीं निकल पाए। कृपया स्पष्ट PDF, फोटो या डॉक्यूमेंट चुनें।");
      }
    } catch (err: any) {
      setExtractStatusMsg("❌ त्रुटि: " + (err?.message || "पुनः प्रयास करें"));
      alert("❌ फ़ाइल पढ़ने में त्रुटि: " + (err?.message || "पुनः प्रयास करें"));
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveExtractedToAllTargets = () => {
    if (extractedPreviewItems.length === 0) return;

    
    const allBoards = Array.from(new Set(EXAM_BLUEPRINTS.map((b) => b.group)));
    const fallbackBoard = studioBoard || selCat || allBoards[0] || "BPSC";
    const boardBlueprints = EXAM_BLUEPRINTS.filter((b) => b.group === fallbackBoard);
    const activeBp =
      boardBlueprints.find((b) => b.name === studioExam) ||
      boardBlueprints.find((b) => b.name === selSubExam) ||
      boardBlueprints[0];
    const fallbackEx = activeBp?.name || studioExam || selSubExam;
    const fallbackSubs = (activeBp?.categories || []).map((c: any) => c.label);
    const fallbackSub = fallbackSubs.includes(studioSubject)
      ? studioSubject
      : fallbackSubs.includes(selSection)
      ? selSection
      : fallbackSubs[0] || selSection;



    const targets =
      selectedDestinations.length > 0
        ? selectedDestinations
        : [
            {
              board: fallbackBoard,
              exam: fallbackEx,
              subject: fallbackSub,
              lesson: studioLesson,
              label: [fallbackBoard, fallbackEx, fallbackSub, studioLesson].filter(Boolean).join(" > "),
            },
          ];

    const primaryTarget = targets[0];
    const allTags = targets.map((t) => t.label).filter(Boolean);
    const allTargetExams = Array.from(new Set(targets.map((t) => t.exam).filter(Boolean)));
    const numMatch = String(primaryTarget.lesson || "").match(/(?:^|\s)0*(\d{1,2})(?:\s|$)/);
    const resolvedSeries = numMatch ? Number(numMatch[1]) : targetSeriesNum || 1;

    const baseTs = Date.now();
    const added = extractedPreviewItems.map((item, i) => ({
      id: baseTs + i,
      cat: primaryTarget.board,
      subEx: primaryTarget.exam,
      exam: primaryTarget.exam,
      sec: primaryTarget.subject,
      section: primaryTarget.subject,
      sub: detectAutoSubject(item.q + " " + item.q_en, primaryTarget.subject),
      text: item.q,
      type: item.type,
      q: item.q,
      q_en: item.q_en,
      opts: item.opts,
      opts_en: item.opts_en,
      correct: item.correct,
      exp: item.exp,
      exp_en: item.exp_en,
      seriesNum: resolvedSeries,
      ...(primaryTarget.lesson ? { testTitle: primaryTarget.lesson, setTitle: primaryTarget.lesson } : {}),
      tags: allTags,
      tier: selTier,
      tierSub: selTierSub,
      caMode: selCaMode,
      shareScope: targets.length > 1 ? "MULTI_EXAM" : shareScope,
      targetExams: allTargetExams,
    }));

    onAddQuestions(added);
    const msg = `🎉 कुल ${added.length} प्रश्न एक साथ ${targets.length} चुनी हुई जगहों (${allTags.join(" | ")}) में सेव हो गए! अब आप अपनी PDF/फोटो डिलीट कर सकते हैं।`;
        
  setLastSummary(msg);
    setExtractedPreviewItems([]);
    setSelectedDestinations([]);
    setEditingPreviewIdx(null);
    setExtractStatusMsg("");
    alert(msg);
  };


  const copyText = (txt: string, label: string) => {
    navigator.clipboard.writeText(txt);
    alert(`📋 ${label} कॉपी हो गया! अब Gemini में पेस्ट करें।`);
  };


  const selectedCount = selectedPatterns.length;

  return (
    <div className="p-3 bg-emerald-950 text-white border-2 border-emerald-400 rounded-xl space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="font-black text-amber-300 text-xs sm:text-sm">
          🤖 AI Studio &amp; 📥 Smart Gemini Bulk Importer (All 15 Types + 4-Section Encyclopedia)
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-800 text-emerald-200 text-[10px] font-extrabold shrink-0">
          {optionCount} Opts • Infinite
        </span>
      </div>

      {/* Exact Student-View Live Preview + Inline Editor + Multi-Destination Picker */}
      {(() => {
        
        const allBoards = Array.from(new Set(EXAM_BLUEPRINTS.map((b) => b.group)));
        const activeBoard = allBoards.includes(studioBoard) ? studioBoard : allBoards.includes(selCat) ? selCat : allBoards[0] || "BPSC";
        const boardBlueprints = EXAM_BLUEPRINTS.filter((b) => b.group === activeBoard);
        const boardExams = boardBlueprints.map((b) => b.name);
        const activeBp =
          boardBlueprints.find((b) => b.name === studioExam) ||
          boardBlueprints.find((b) => b.name === selSubExam) ||
          boardBlueprints[0];
        const activeEx = activeBp?.name || "";
        const subNames = (activeBp?.categories || []).map((c: any) => c.label);
        const activeSub = subNames.includes(studioSubject) ? studioSubject : subNames.includes(selSection) ? selSection : subNames[0] || "";
        const matchedCat: any = (activeBp?.categories || []).find((c: any) => c.label === activeSub);
        const lessonSets = Array.isArray(matchedCat?.subTopics) && matchedCat.subTopics.length > 0
          ? matchedCat.subTopics
          : Array.from({ length: Math.min(Number(matchedCat?.count || 10), 30) }, (_, i) => ({
              id: `set_${i + 1}`,
              title: `${activeSub} - सेट ${String(i + 1).padStart(2, "0")}`,
            }));


        const toggleDestination = (lessonTitle: string) => {
          const fullLabel = [activeBoard, activeEx, activeSub, lessonTitle].filter(Boolean).join(" > ");
          setStudioLesson(lessonTitle);
          setSelectedDestinations((prev) => {
            const exists = prev.some((d) => d.label === fullLabel);
            if (exists) return prev.filter((d) => d.label !== fullLabel);
            return [...prev, { board: activeBoard, exam: activeEx, subject: activeSub, lesson: lessonTitle, label: fullLabel }];
          });
        };

        const renderStudentViewQuestionBody = (rawQText: string) => {
          const lines = String(rawQText || "").split("\n").map((l) => l.trim()).filter(Boolean);
          const l1Idx = lines.findIndex((l) => /^(?:सूची\s*[-–]?\s*(?:I|1)|List\s*[-–]?\s*(?:I|1))/i.test(l));
          const l2Idx = lines.findIndex((l) => /^(?:सूची\s*[-–]?\s*(?:II|2)|List\s*[-–]?\s*(?:II|2))/i.test(l));
          if (l1Idx !== -1 && l2Idx > l1Idx) {
            const headerLines = lines.slice(0, l1Idx);
            const list1 = lines.slice(l1Idx, l2Idx);
            const rest = lines.slice(l2Idx);
            const footerIdx = rest.findIndex((l) => /^(?:कूट|Code|नीचे\s*दिए|Select\s*the\s*correct)/i.test(l));
            const list2 = footerIdx === -1 ? rest : rest.slice(0, footerIdx);
            const footer = footerIdx === -1 ? [] : rest.slice(footerIdx);
            return (
              <div className="space-y-2">
                {headerLines.map((hl, i) => (
                  <div key={i} className="font-semibold text-slate-900">{hl}</div>
                ))}
                <div className="border border-slate-300 rounded-lg overflow-hidden text-xs">
                  <div className="grid grid-cols-2 bg-slate-100 border-b border-slate-300 font-bold text-slate-900">
                    <div className="p-2 border-r border-slate-300">{list1[0] || "सूची-I"}</div>
                    <div className="p-2">{list2[0] || "सूची-II"}</div>
                  </div>
                  {Array.from({ length: Math.max(list1.length - 1, list2.length - 1, 0) }).map((_, rIdx) => (
                    <div key={rIdx} className="grid grid-cols-2 border-b last:border-b-0 border-slate-200 bg-white text-slate-800">
                      <div className="p-2 border-r border-slate-200">{list1[rIdx + 1] || ""}</div>
                      <div className="p-2">{list2[rIdx + 1] || ""}</div>
                    </div>
                  ))}
                </div>
                {footer.map((fl, i) => (
                  <div key={i} className="font-semibold text-slate-900">{fl}</div>
                ))}
              </div>
            );
          }
          return <div className="font-semibold text-slate-900 whitespace-pre-line leading-relaxed">{rawQText}</div>;
        };
        return (
          <div className="p-2.5 bg-slate-900/95 border-2 border-amber-400/80 rounded-xl space-y-2">
            <div className="text-[11px] font-black text-amber-300">
              📂 ऑल-फ़ॉर्मेट फ़ाइल एक्सट्रैक्टर एवं हूबहू छात्र-व्यू प्रीव्यू (PDF, फोटो, स्क्रीनशॉट, Word, Excel, Text)
            </div>

            <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs cursor-pointer text-center shadow">
              <span>
                {aiLoading
                  ? "⏳ फ़ाइल से हिंदी + English प्रश्न, विकल्प व व्याख्या निकाले जा रहे हैं..."
                  : "📤 फ़ाइल डालें (PDF / फोटो / स्क्रीनशॉट / Word / Excel / Text)"}
              </span>
              <input
                type="file"
                multiple
                disabled={aiLoading}
                accept=".pdf,.jpg,.jpeg,.png,.webp,.gif,.bmp,.heic,.svg,.docx,.doc,.xlsx,.xls,.csv,.tsv,.txt,.md,.html,.htm,.xml,.json,.rtf,application/pdf,image/*"
                onChange={handleUniversalFileExtract}
                className="hidden"
              />
            </label>

            {extractStatusMsg && (
              <div className="text-[11px] font-bold text-amber-300 bg-slate-950/70 px-2 py-1 rounded">
                {extractStatusMsg}
              </div>
            )}

            {extractedPreviewItems.length > 0 && (
              <div className="p-2 bg-slate-100 text-slate-900 border-2 border-emerald-500 rounded-xl space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-slate-300 sticky top-0 z-10">
                  <span className="text-xs font-black text-slate-900">
                    👁️ छात्र-व्यू प्रीव्यू ({extractedPreviewItems.length} प्रश्न)
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPreviewLang((l) => (l === "HI" ? "EN" : "HI"))}
                      className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[11px] font-black"
                    >
                      {previewLang === "HI" ? "अ (हिन्दी) ⇄ E" : "E (English) ⇄ अ"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setExtractedPreviewItems([]);
                        setEditingPreviewIdx(null);
                        setExtractStatusMsg("");
                      }}
                      className="px-2 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold"
                    >
                      🗑️ साफ़
                    </button>
                  </div>
                </div>

                <div className="space-y-3 max-h-[28rem] overflow-y-auto pr-1">
                  {extractedPreviewItems.map((it: any, idx: number) => {
                    const isEditing = editingPreviewIdx === idx;
                    const activeQText = previewLang === "EN" && it.q_en ? it.q_en : it.q;
                    const activeOpts = previewLang === "EN" && Array.isArray(it.opts_en) && it.opts_en.length ? it.opts_en : it.opts;
                    const activeExp = previewLang === "EN" && it.exp_en ? it.exp_en : it.exp;

                    return (
                      <div key={idx} className="bg-white rounded-xl border border-slate-300 shadow-sm overflow-hidden">
                        <div className="px-3 py-1.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <span className="w-6 h-6 rounded-full bg-indigo-600 text-white font-black text-xs inline-flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                              +1.0 / -0.33
                            </span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                              {previewLang === "HI" ? "हिन्दी व्यू" : "English View"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setEditingPreviewIdx(isEditing ? null : idx)}
                              className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[10px]"
                            >
                              {isEditing ? "✅ ठीक हो गया" : "✏️ सुधारें"}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setExtractedPreviewItems((prev) => prev.filter((_, pIdx) => pIdx !== idx))
                              }
                              className="px-2 py-0.5 rounded bg-rose-100 text-rose-700 font-bold text-[10px]"
                            >
                              ✕ हटाएं
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="p-3 space-y-2 bg-amber-50/60 text-xs">
                            <div>
                              <label className="font-bold text-slate-700 block mb-0.5">हिन्दी प्रश्न:</label>
                              <textarea
                                rows={3}
                                value={it.q || ""}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setExtractedPreviewItems((prev) =>
                                    prev.map((row, rI) => (rI === idx ? { ...row, q: v } : row))
                                  );
                                }}
                                className="w-full p-1.5 border border-slate-300 rounded bg-white text-slate-900"
                              />
                            </div>
                            <div>
                              <label className="font-bold text-slate-700 block mb-0.5">English Question:</label>
                              <textarea
                                rows={3}
                                value={it.q_en || ""}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setExtractedPreviewItems((prev) =>
                                    prev.map((row, rI) => (rI === idx ? { ...row, q_en: v } : row))
                                  );
                                }}
                                className="w-full p-1.5 border border-slate-300 rounded bg-white text-slate-900"
                              />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {(it.opts || []).map((oVal: string, oIdx: number) => {
                                const lettr = ["A", "B", "C", "D", "E"][oIdx] || "A";
                                return (
                                  <div key={oIdx} className="space-y-1 p-1.5 bg-white rounded border">
                                    <span className="font-black text-[10px] text-indigo-700">विकल्प {lettr} (HI / EN):</span>
                                    <input
                                      value={oVal || ""}
                                      onChange={(e) => {
                                        const v = e.target.value;
                                        setExtractedPreviewItems((prev) =>
                                          prev.map((row, rI) => {
                                            if (rI !== idx) return row;
                                            const nextOpts = [...(row.opts || [])];
                                            nextOpts[oIdx] = v;
                                            return { ...row, opts: nextOpts };
                                          })
                                        );
                                      }}
                                      className="w-full px-1.5 py-1 border rounded text-slate-900"
                                    />
                                    <input
                                      value={it.opts_en?.[oIdx] || ""}
                                      onChange={(e) => {
                                        const v = e.target.value;
                                        setExtractedPreviewItems((prev) =>
                                          prev.map((row, rI) => {
                                            if (rI !== idx) return row;
                                            const nextEn = [...(row.opts_en || row.opts || [])];
                                            nextEn[oIdx] = v;
                                            return { ...row, opts_en: nextEn };
                                          })
                                        );
                                      }}
                                      className="w-full px-1.5 py-1 border rounded text-slate-700"
                                    />
                                  </div>
                                );
                              })}
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="font-bold">सही उत्तर:</span>
                              {["A", "B", "C", "D", "E"].slice(0, (it.opts || []).length).map((ansL) => (
                                <button
                                  key={ansL}
                                  type="button"
                                  onClick={() =>
                                    setExtractedPreviewItems((prev) =>
                                      prev.map((row, rI) => (rI === idx ? { ...row, correct: ansL } : row))
                                    )
                                  }
                                  className={`px-2.5 py-1 rounded font-black ${
                                    String(it.correct || "").toUpperCase() === ansL
                                      ? "bg-emerald-600 text-white"
                                      : "bg-white border text-slate-800"
                                  }`}
                                >
                                  {ansL}
                                </button>
                              ))}
                            </div>
                            <div>
                              <label className="font-bold text-slate-700 block mb-0.5">व्याख्या (Explanation):</label>
                              <textarea
                                rows={3}
                                value={it.exp || ""}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setExtractedPreviewItems((prev) =>
                                    prev.map((row, rI) => (rI === idx ? { ...row, exp: v } : row))
                                  );
                                }}
                                className="w-full p-1.5 border border-slate-300 rounded bg-white text-slate-900"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="p-3 space-y-2.5 text-[13.5px]">
                            {renderStudentViewQuestionBody(activeQText)}

                            <div className="space-y-1.5">
                              {(activeOpts || []).map((optTxt: string, oIdx: number) => {
                                const letter = ["A", "B", "C", "D", "E"][oIdx] || "A";
                                const isAns = String(it.correct || "").toUpperCase() === letter;
                                return (
                                  <div
                                    key={oIdx}
                                    className={`flex items-center gap-2.5 px-3 py-2 rounded-xl border text-xs ${
                                      isAns
                                        ? "bg-emerald-50 border-emerald-500 text-emerald-950 font-bold"
                                        : "bg-white border-slate-200 text-slate-800 font-medium"
                                    }`}
                                  >
                                    <span
                                      className={`w-6 h-6 rounded-full inline-flex items-center justify-center font-black text-xs shrink-0 ${
                                        isAns
                                          ? "bg-emerald-600 text-white"
                                          : "bg-slate-100 border border-slate-300 text-slate-700"
                                      }`}
                                    >
                                      {letter}
                                    </span>
                                    <span className="flex-1">{optTxt}</span>
                                    {isAns && <span className="text-[10px] font-black text-emerald-700">✓ सही उत्तर</span>}
                                  </div>
                                );
                              })}
                            </div>

                            {activeExp && (
                              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                                <div className="font-black text-amber-900 mb-1">💡 विस्तृत व्याख्या एवं एनालिसिस:</div>
                                {activeExp}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="p-2 bg-slate-950/80 border border-indigo-400/60 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-black text-indigo-300">
                  🎯 आप इन प्रश्नों को कहां-कहां डालना चाहते हैं? (जितने चाहें उतने सेक्शन/लेसन जोड़ें)
                </span>
                <button
                  type="button"
                  onClick={() => toggleDestination("")}
                  className="px-2 py-0.5 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-black shrink-0"
                >
                  \+ पूरा {activeSub} जोड़ें
                </button>
              </div>

              <div className="flex flex-wrap gap-1">
                {allBoards.map((b) => (
                  <button
                    key={b}
                    type="button"
                    onClick={() => {
                      setStudioBoard(b);
                      setStudioExam("");
                      setStudioSubject("");
                      setStudioLesson("");
                    }}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      activeBoard === b
                        ? "bg-indigo-600 text-white border-indigo-400"
                        : "bg-slate-800 text-slate-200 border-slate-700"
                    }`}
                  >
                    {b}
                  </button>
                ))}
              </div>

              {boardExams.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-800">
                  {boardExams.map((ex) => (
                    <button
                      key={ex}
                      type="button"
                      onClick={() => {
                        setStudioExam(ex);
                        setStudioSubject("");
                        setStudioLesson("");
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        activeEx === ex
                          ? "bg-emerald-600 text-white border-emerald-400"
                          : "bg-slate-800 text-emerald-200 border-slate-700"
                      }`}
                    >
                      {ex}
                    </button>
                  ))}
                </div>
              )}

              {subNames.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-800">
                  {subNames.map((sb) => (
                    <button
                      key={sb}
                      type="button"
                      onClick={() => {
                        setStudioSubject(sb);
                        setStudioLesson("");
                      }}
                      className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                        activeSub === sb
                          ? "bg-amber-400 text-slate-950 border-amber-300"
                          : "bg-slate-800 text-amber-200 border-slate-700"
                      }`}
                    >
                      {sb}
                    </button>
                  ))}
                </div>
              )}

              {lessonSets.length > 0 && (
                <div className="flex flex-wrap gap-1 pt-1 border-t border-slate-800 max-h-28 overflow-y-auto">
                  {lessonSets.map((ls: any, lIdx: number) => {
                    const lsTitle = String(ls?.title || ls?.name || `Set ${lIdx + 1}`);
                    const fullLabel = [activeBoard, activeEx, activeSub, lsTitle].filter(Boolean).join(" > ");
                    const isPicked = selectedDestinations.some((d) => d.label === fullLabel);
                    return (
                      <button
                        key={ls?.id || lIdx}
                        type="button"
                        onClick={() => toggleDestination(lsTitle)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          isPicked
                            ? "bg-purple-600 text-white border-purple-300"
                            : "bg-slate-800 text-purple-200 border-slate-700"
                        }`}
                      >
                        {isPicked ? `✅ ${lsTitle}` : `+ ${lsTitle}`}
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedDestinations.length > 0 && (
                <div className="p-1.5 bg-slate-900 rounded-lg border border-purple-400/50 space-y-1">
                  <div className="text-[10px] font-black text-purple-300">
                    📌 चुनी हुई जगहें ({selectedDestinations.length}):
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {selectedDestinations.map((dest) => (
                      <span
                        key={dest.label}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-700 text-white text-[10px] font-bold"
                      >
                        {dest.label}
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedDestinations((prev) => prev.filter((d) => d.label !== dest.label))
                          }
                          className="ml-1 text-amber-200 hover:text-white font-black"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {extractedPreviewItems.length > 0 && (
                <button
                  type="button"
                  onClick={handleSaveExtractedToAllTargets}
                  className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs shadow-lg"
                >
                  ✅ इन सभी {extractedPreviewItems.length} प्रश्नों को चुनी हुई {selectedDestinations.length || 1} जगहों पर सेव करें
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Direct AI Topic Box */}
      <div className="space-y-1.5">
        <input
          value={aiTopic}
          onChange={(e) => setAiTopic(e.target.value)}
          placeholder="विषय लिखें (जैसे: अजातशत्रु, बिहार का इतिहास, त्रिकोणमिति, H₂SO₄, संविधान...)"
          className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-emerald-600 text-white text-xs font-bold"
        />
        <button
          type="button"
          disabled={aiLoading}
          onClick={handleAiGenerate}
          className="w-full py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-lg font-black text-xs shadow-sm"
        >
          {aiLoading
            ? "⏳ AI से महा-व्याख्या सहित प्रश्न बन रहे हैं..."
            : `✨ चुने हुए (${selectedCount}) पैटर्न से सीधे AI प्रश्न बनाएं`}
        </button>
      </div>

      {/* Multi-Select Pattern Builder (Tick 3-4 patterns for your exam + Individual Copy buttons) */}
      <div className="p-2.5 bg-slate-900/90 border border-emerald-700 rounded-xl space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-black text-emerald-300">
            🎛️ परीक्षा पैटर्न चुनें (टिक करें या अलग से कॉपी करें):
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSelectedPatterns(QUESTION_PATTERNS.map((p) => p.id))}
              className="px-2 py-0.5 bg-emerald-800 text-emerald-100 rounded text-[10px] font-bold"
            >
              सभी चुनें
            </button>
            <button
              type="button"
              onClick={() => setSelectedPatterns([])}
              className="px-2 py-0.5 bg-slate-800 text-slate-300 rounded text-[10px] font-bold"
            >
              हटाएं
            </button>
          </div>
        </div>

        <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
          {QUESTION_PATTERNS.map((pat) => {
            const checked = selectedPatterns.includes(pat.id);
            return (
              <div
                key={pat.id}
                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border transition ${
                  checked
                    ? "bg-emerald-900/80 border-amber-400"
                    : "bg-slate-950/70 border-slate-800"
                }`}
              >
                <label className="flex items-center gap-2 flex-1 cursor-pointer text-xs font-bold">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePattern(pat.id)}
                    className="w-4 h-4 accent-amber-400 rounded shrink-0"
                  />
                  <span>
                    {pat.icon} {pat.label}
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    copyText(
                      buildMasterPromptText(pat.promptDesc, 25),
                      `${pat.label} Prompt`
                    )
                  }
                  className={`px-2 py-1 ${pat.color} text-white rounded text-[10px] font-black shrink-0`}
                >
                  📋 कॉपी
                </button>
              </div>
            );
          })}
        </div>
        {/* Custom & Merged Combo Prompt Buttons */}
        <div className="space-y-1.5 pt-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (selectedCount === 0) {
                  alert("⚠️ पहले ऊपर कम से कम 1 पैटर्न पर टिक करें!");
                  return;
                }
                const descs = QUESTION_PATTERNS.filter((p) => selectedPatterns.includes(p.id))
                  .map((p) => p.promptDesc)
                  .join(" + ");
                copyText(
                  buildMasterPromptText(descs, 40),
                  `चुने हुए ${selectedCount} पैटर्न का Custom Prompt`
                );
              }}
              className="w-full py-2 px-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-black text-xs shadow-sm"
            >
              💥 चुने हुए ({selectedCount}) पैटर्न का Custom Prompt कॉपी करें
            </button>

            <button
              type="button"
              onClick={() =>
                copyText(
                  `${masterPrompt}\n\n${buildMasterPromptText(
                    "All Mixed Patterns matching official exam blueprint",
                    50
                  )}`,
                  `${patternLabel} Master Blueprint Prompt`
                )
              }
              className="w-full py-2 px-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-black text-xs shadow-sm"
            >
              🎯 {patternLabel} का Master Pattern Prompt ({optionCount} Opts)
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (selectedCount === 0) {
                alert("⚠️ पहले ऊपर कम से कम 1 पैटर्न पर टिक करें!");
                return;
              }
              const descs = QUESTION_PATTERNS.filter((p) => selectedPatterns.includes(p.id))
                .map((p) => p.promptDesc)
                .join(" + ");
              const mergedPrompt = `OFFICIAL EXAM BLUEPRINT (${patternLabel} - ${optionCount} Options):\n${masterPrompt}\n\nSELECTED QUESTION PATTERNS (${selectedCount} Types):\n${buildMasterPromptText(
                descs,
                50
              )}`;
              copyText(
                mergedPrompt,
                `चुने हुए (${selectedCount}) पैटर्न + ${patternLabel} संयुक्त Prompt`
              );
            }}
            className="w-full py-2.5 px-3 bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 text-slate-950 rounded-lg font-black text-xs shadow-md"
          >
            🔗 चुने हुए ({selectedCount}) पैटर्न + {patternLabel} जोड़कर संयुक्त Prompt कॉपी करें
          </button>
        </div>
      </div>

      {/* Resizable Draggable Infinite Paste Box (500+ line Passage & 200-line Explanation support) */}
      <div className="space-y-1">
        <div className="flex items-center justify-between text-[10px] font-bold text-emerald-300 px-1">
          <span>📥 असीमित पेस्ट बॉक्स (500+ लाइन गद्यांश व 4-खंडीय महा-व्याख्या)</span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setBoxHeight((h) => Math.max(140, h - 100))}
              className="px-2 py-0.5 rounded bg-emerald-800 hover:bg-emerald-700 text-white"
            >
              ▲ छोटा करें
            </button>
            <button
              type="button"
              onClick={() => setBoxHeight((h) => Math.min(950, h + 140))}
              className="px-2 py-0.5 rounded bg-emerald-800 hover:bg-emerald-700 text-white"
            >
              ▼ बड़ा करें
            </button>
          </div>
        </div>
        <textarea
          style={{ height: `${boxHeight}px` }}
          value={bulkText}
          onChange={(e) => setBulkText(e.target.value)}
          placeholder="📥 किसी भी प्रारूप (1., Q1, (1), प्रश्न 1, १२३, A), (A), क., ख.) में लिखे 1 से लेकर 1,000+ प्रश्न यहाँ पेस्ट करें—नीचे से खींचकर बॉक्स बड़ा या छोटा करें..."
          className="w-full p-2.5 rounded-lg bg-slate-900 border border-emerald-500 text-white text-xs font-medium leading-relaxed resize-y"
        />
        <div className="text-center text-[10px] text-emerald-300/90 font-bold select-none">
          ⇕ बॉक्स के निचले कोने या ऊपर दिए बटन से इसे ऊपर-नीचे खींचकर बड़ा/छोटा करें
        </div>
      </div>

      {lastSummary && (
        <div className="px-2.5 py-1.5 rounded-lg bg-emerald-900/90 border border-emerald-400 text-emerald-200 text-xs font-extrabold">
          {lastSummary}
        </div>
      )}

      <button
        type="button"
        onClick={handleBulkImport}
        className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl font-black text-xs shadow-md transition active:scale-98"
      >
        ⚡ सभी प्रकार के प्रश्न एक साथ ऑटो-इम्पोर्ट करें (Infinite Bilingual Catch-All)
      </button>
    </div>
  );
}

