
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

