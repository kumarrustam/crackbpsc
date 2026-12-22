
"use client";
import React, { useState } from "react";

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

