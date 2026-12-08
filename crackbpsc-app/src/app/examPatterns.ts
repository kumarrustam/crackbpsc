// src/app/examPatterns.ts
// संपूर्ण भारतीय परीक्षाओं का पैटर्न, शीर्षक-सहित वर्टिकल कूट नियम, सभी प्रकार के प्रश्नों का पार्सर एवं 360-डिग्री व्याख्या इंजन

export interface ExamPatternRule {
  id: string;
  label: string;
  matchKeywords: string[];
  optionCount: 4 | 5;
  fifthOptionHi?: string;
  fifthOptionEn?: string;
  negativeMark: number;
  styleNote: string;
}

export const EXAM_PATTERN_BANK: ExamPatternRule[] = [
  {
    id: "BPSC_CCE_MAIN",
    label: "72वीं BPSC CCE (Pre) / CDPO / Auditor",
    matchKeywords: ["72वीं bpsc", "bpsc cce", "cdpo", "auditor", "सिविल सेवा", "bpsc"],
    optionCount: 5,
    fifthOptionHi: "अनुत्तरित प्रश्न",
    fifthOptionEn: "Question not attempted",
    negativeMark: 0.33,
    styleNote: "BPSC नवीनतम पैटर्न: 5 विकल्प (E: अनुत्तरित प्रश्न), वर्टिकल बहु-कथन (1, 2, 3), शीर्षक-सहित वर्टिकल सुमेलित जोड़े (जैसे सूची-I [शासक] व सूची-II [राजधानी/अभिलेख]) एवं वर्टिकल कूट, कथन-कारण (A & R) तथा बिहार विशेष।",
  },
  {
    id: "BPSC_AEDO_ADMIN",
    label: "BPSC AEDO एवं बिहार प्रशासनिक पद",
    matchKeywords: ["aedo", "सहायक शिक्षा विकास", "assistant education"],
    optionCount: 5,
    fifthOptionHi: "अनुत्तरित प्रश्न",
    fifthOptionEn: "Question not attempted",
    negativeMark: 0.33,
    styleNote: "BPSC AEDO पैटर्न: 5 विकल्प (E: अनुत्तरित प्रश्न), शैक्षिक प्रशासन, NEP-2020, शीर्षक-सहित वर्टिकल सुमेलित जोड़े व वर्टिकल कूट।",
  },
  {
    id: "BPSC_TRE_ALL",
    label: "BPSC TRE 4.0 (PRT / 6-8 / TGT / PGT) & प्रधान शिक्षक",
    matchKeywords: ["tre", "prt", "6-8", "9-10", "11-12", "tgt", "pgt", "head teacher", "प्रधान शिक्षक"],
    optionCount: 5,
    fifthOptionHi: "अनुत्तरित प्रश्न",
    fifthOptionEn: "Question not attempted",
    negativeMark: 0.25,
    styleNote: "BPSC शिक्षक भर्ती पैटर्न: 5 विकल्प (E: अनुत्तरित प्रश्न), SCERT/NCERT आधारित वर्टिकल कथन प्रश्न, शीर्षक-सहित वर्टिकल कूट मिलान एवं शिक्षण शास्त्र।",
  },
  {
    id: "BSSC_CGL_INTER",
    label: "BSSC CGL-4 (सचिवालय सहायक) & BSSC Inter Level",
    matchKeywords: ["bssc", "cgl-4", "cgl 4", "inter level", "सचिवालय सहायक"],
    optionCount: 4,
    negativeMark: 0.25,
    styleNote: "BSSC पैटर्न: 4 विकल्प, पड़ोसी देशों (देश-राजधानी-मुद्रा-संसद) के शीर्षक-सहित वर्टिकल सुमेलित जोड़े, पंचायती राज, बिहार विशेष एवं व्यावहारिक विज्ञान।",
  },
  {
    id: "BIHAR_POLICE_SI",
    label: "Bihar Police SI (दरोगा), Prohibition SI & Constable",
    matchKeywords: ["police", "si", "दरोगा", "prohibition", "constable", "bpssc", "csbc", "daroga"],
    optionCount: 4,
    negativeMark: 0.2,
    styleNote: "बिहार दरोगा (BPSSC SI) पैटर्न: 4 विकल्प, शीर्षक-सहित वर्टिकल सुमेलित जोड़े (जैसे सूची-I [शासक/नदी/देश] व सूची-II [राजधानी/उद्गम/मुद्रा]) एवं वर्टिकल कूट, संविधान व आधुनिक इतिहास।",
  },
  {
    id: "BIHAR_STET_EXAM",
    label: "Bihar STET (Paper 1 & 2 - BSEB पैटर्न)",
    matchKeywords: ["stet", "bihar stet", "bseb"],
    optionCount: 4,
    negativeMark: 0,
    styleNote: "Bihar STET CBT पैटर्न: 4 विकल्प, कोई नेगेटिव मार्किंग नहीं, विषयगत गहराई + शिक्षण कला (Art of Teaching) एवं शीर्षक-सहित वर्टिकल कूट।",
  },
  {
    id: "UPSC_CSE_PRELIMS",
    label: "UPSC Civil Services (IAS / IPS Prelims)",
    matchKeywords: ["upsc", "ias", "ips", "civil services", "cse"],
    optionCount: 4,
    negativeMark: 0.33,
    styleNote: "UPSC IAS Prelims नवीनतम पैटर्न: 4 विकल्प, वर्टिकल युग्म-आधारित ('केवल एक / केवल दो / सभी तीन / कोई नहीं') तथा वर्टिकल कथन-I एवं कथन-II व्याख्या शैली।",
  },
  {
    id: "UPSC_DEFENCE_CAPF",
    label: "UPSC CDS / NDA / CAPF / EPFO",
    matchKeywords: ["cds", "nda", "capf", "epfo"],
    optionCount: 4,
    negativeMark: 0.33,
    styleNote: "UPSC रक्षा एवं केंद्रीय परीक्षा पैटर्न: 4 विकल्प, NCERT कक्षा 9-12 वर्टिकल कथन प्रश्न, Assertion (A) & Reason (R) एवं शीर्षक-सहित वर्टिकल कूट।",
  },
  {
    id: "SSC_RRB_EXAMS",
    label: "SSC (CGL/CHSL/MTS/GD) & RRB (NTPC/Group-D/ALP)",
    matchKeywords: ["ssc", "cgl", "chsl", "mts", "gd", "rrb", "ntpc", "railway", "group-d", "alp"],
    optionCount: 4,
    negativeMark: 0.33,
    styleNote: "SSC & Railway CBT पैटर्न: 4 विकल्प, Static GK (नृत्य, वाद्ययंत्र, उत्सव, देश-राजधानी), NCERT विज्ञान एवं शीर्षक-सहित वर्टिकल सुमेलित जोड़े।",
  },
  {
    id: "TEACHING_OTHER_STATES",
    label: "CTET / UGC NET / EMRS / DSSSB / KVS & State PSCs",
    matchKeywords: ["ctet", "net", "jrf", "emrs", "dsssb", "kvs", "nvs", "uppsc", "jpsc", "mppsc", "rpsc", "delhi"],
    optionCount: 4,
    negativeMark: 0.25,
    styleNote: "शिक्षण पात्रता एवं राज्य PSC पैटर्न: 4 विकल्प, NEP-2020 कक्षा-परिस्थिति प्रश्न, शीर्षक-सहित वर्टिकल कूट मिलान एवं राज्य विशेष तथ्य।",
  },
];

export function getExamPatternRule(examName: string): ExamPatternRule {
  const low = (examName || "").toLowerCase().trim();
  let best: ExamPatternRule | null = null;
  let score = 0;
  for (const rule of EXAM_PATTERN_BANK) {
    for (const kw of rule.matchKeywords) {
      if (low.includes(kw) && kw.length > score) {
        best = rule;
        score = kw.length;
      }
    }
  }
  return best || EXAM_PATTERN_BANK[0];
}

// किसी भी चुनी गई परीक्षा के लिए अपने-आप पूरा Master Prompt बनाने वाला फंक्शन
export function buildExamGeminiPrompt(examName: string): string {
  const rule = getExamPatternRule(examName);
  const fifthLine =
    rule.optionCount === 5
      ? '5. 5वाँ विकल्प अनिवार्य: हर प्रश्न में 5वाँ विकल्प E अवश्य जोड़ें: "E. ' +
        (rule.fifthOptionHi || "अनुत्तरित प्रश्न") +
        " / " +
        (rule.fifthOptionEn || "Question not attempted") +
        '"\n'
      : "5. विकल्प: हर प्रश्न में 4 विकल्प (A, B, C, D) दें और हर विकल्प में हिंदी / English दोनों लिखें।\n";

  return (
    "तुम " +
    rule.label +
    " परीक्षा के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से नवीनतम परीक्षा पैटर्न पर उच्च-स्तरीय द्विभाषी (Hindi + English) MCQs तैयार करो।\n\n" +
    "परीक्षा विशेष पैटर्न: " +
    rule.styleNote +
    "\n\n" +
    "सख्त नियम (इनका अक्षरशः पालन करें):\n" +
    "1. प्रश्न प्रकारों का संतुलन: परीक्षा के स्तर के अनुसार सीधे तथ्यात्मक, बहु-कथन (1, 2, 3), युग्म-आधारित (केवल एक/दो युग्म), सुमेलित जोड़े (सूची-I व सूची-II) तथा कथन-कारण (A & R) सभी प्रकार के प्रश्न शामिल करें।\n" +
    "2. प्रश्न संख्या व भाषा: 'प्रश्न 1:', 'प्रश्न 2:' से शुरू करें। पहले शुद्ध हिंदी में प्रश्न लिखें और ठीक नीचे या ' / ' देकर शुद्ध English अनुवाद लिखें।\n" +
    "3. उत्तरों का रैंडम वितरण: सभी प्रश्नों के उत्तर कभी भी लगातार एक ही विकल्प न रखें। उत्तरों को पूरी तरह रैंडम क्रम में रखें (जैसे: C, D, A, C, A, B, D, A, D, B...)।\n" +
    "4. शीर्षक-सहित वर्टिकल सूची व वर्टिकल कूट (Mandatory Vertical Format): सुमेलित करने वाले प्रश्नों में सूची-I और सूची-II के ऊपर स्पष्ट श्रेणी-शीर्षक लिखें—जैसे:\n" +
    "   सूची-I (शासक / देश / नदी / आंदोलन):\n" +
    "   (a) ...\n" +
    "   (b) ...\n" +
    "   (c) ...\n" +
    "   (d) ...\n" +
    "   सूची-II (राजधानी / मुद्रा / उद्गम स्थल / वर्ष):\n" +
    "   1. ...\n" +
    "   2. ...\n" +
    "   3. ...\n" +
    "   4. ...\n" +
    "   तथा सभी कथन (1, 2, 3) और कूट विकल्प (A, B, C, D) हमेशा वर्टिकल (ऊपर से नीचे अलग-अलग पंक्तियों में) लिखें—कभी भी एक लाइन में आड़ा (Horizontal) न लिखें।\n" +
    fifthLine +
    "6. उत्तर: विकल्पों के ठीक नीचे 'उत्तर: C' (या A/B/D) लिखें।\n" +
    "7. 360-डिग्री विस्तृत व्याख्या (~100 शब्द हिंदी + ~100 शब्द English प्रति विकल्प): 'विस्तृत व्याख्या:' लिखकर चारों विकल्पों (A, B, C, D) का अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर गहन विश्लेषण करें। चाहे विकल्प सही हो या गलत, उसमें दिए गए व्यक्ति, स्थान, अधिनियम या अवधारणा के सभी परीक्षा-उपयोगी तथ्यों पर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।\n\n" +
    "अब नीचे दिए गए विषय/सामग्री पर प्रश्न तैयार करें:\n"
  );
}

// हिंदी और अंग्रेज़ी को बिना बिखराए अलग-अलग व्यवस्थित सजाने वाला इंजन
export function splitBilingualClean(rawText: string): { hi: string; en: string } {
  const clean = (rawText || "").replace(/\r/g, "").trim();
  if (!clean) return { hi: "", en: "" };

  const paragraphs = clean.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (paragraphs.length > 1) {
    const hiParas: string[] = [];
    const enParas: string[] = [];
    paragraphs.forEach((para) => {
      const { hi, en } = splitBilingualClean(para);
      if (hi) hiParas.push(hi);
      if (en) enParas.push(en);
    });
    return {
      hi: hiParas.join("\n\n").trim(),
      en: (enParas.length > 0 ? enParas : hiParas).join("\n\n").trim(),
    };
  }

  if (clean.includes(" / ") && !clean.includes("\n")) {
    const slashIdx = clean.indexOf(" / ");
    const left = clean.slice(0, slashIdx).trim();
    const right = clean.slice(slashIdx + 3).trim();
    if (/[\u0900-\u097F]/.test(left) && /[A-Za-z]{2,}/.test(right)) {
      return { hi: left, en: right };
    }
  }

  const lines = clean.split("\n").map((l) => l.trim()).filter(Boolean);
  const hiLines: string[] = [];
  const enLines: string[] = [];

  lines.forEach((line) => {
    const hasHi = /[\u0900-\u097F]/.test(line);
    const hasEn = /[A-Za-z]{3,}/.test(line);
    if (hasHi && hasEn && line.includes(" / ")) {
      const idx = line.indexOf(" / ");
      hiLines.push(line.slice(0, idx).trim());
      enLines.push(line.slice(idx + 3).trim());
    } else if (hasHi && !hasEn) {
      hiLines.push(line);
    } else if (!hasHi && hasEn) {
      enLines.push(line);
    } else {
      hiLines.push(line);
    }
  });

  const finalHi = hiLines.join("\n").trim();
  const finalEn = enLines.join("\n").trim();
  return { hi: finalHi || finalEn, en: finalEn || finalHi };
}

const RANDOM_ANSWER_SEQUENCE: number[] = [
  2, 3, 0, 2, 0, 1, 3, 0, 3, 1, 0, 1, 2, 2, 1, 0, 2, 0, 2, 0, 1, 3, 0, 2, 3, 1, 0, 3, 2, 1,
];

export interface ParsedMCQItem {
  q: string;
  q_en: string;
  opts: string[];
  opts_en: string[];
  correct: number;
  exp: string;
  exp_en: string;
  type: "STD" | "AR" | "MATCH" | "STMT" | "PAIR";
}

// सभी प्रकार के प्रश्नों को पहचान कर पार्स करने वाला यूनिवर्सल इंजन
export function parseUniversalExamQuestions(
  rawBulkText: string,
  examName: string,
  forceFifthOption = false
): ParsedMCQItem[] {

  const cleanRaw = (rawBulkText || "").replace(/\r/g, "").trim();
  if (!cleanRaw) return [];

  const rule = getExamPatternRule(examName);
  const blocks = cleanRaw.split(
    /\n(?=(?:Q|Que|Question|प्रश्न|प्र\.|सवाल)\s*[\.\:\-\)]?\s*\d+|\d+[\.\)]\s+)/i
  );
  const optRe = /^\s*[\(\[\{]?\s*([A-Ea-e1-5क-ङ])\s*[\)\]\}\.\:\-]\s*(.+)$/;
  const ansRe =
    /^\s*(?:[*#\s]*)(?:Ans(?:wer)?|Correct(?:\s*Answer)?|Right\s*Answer|Key|उत्तर|सही\s*उत्तर)\s*[\:\-\=\)]\s*[\(\[\{]?\s*([A-Ea-e1-5क-ङ])/i;
  const expRe =
    /^\s*(?:[*#\s]*)(?:Exp(?:lanation|lain)?|Sol(?:ution)?|Details?|Note|व्याख्या|विस्तृत\s*व्याख्या|स्पष्टीकरण|हल)\s*[\:\-\=]\s*(.*)$/i;

  const ansMap: Record<string, number> = {
    A: 0, B: 1, C: 2, D: 3, E: 4,
    "1": 0, "2": 1, "3": 2, "4": 3, "5": 4,
    "क": 0, "ख": 1, "ग": 2, "घ": 3, "ङ": 4,
  };

  const results: ParsedMCQItem[] = [];

  blocks.forEach((block, qIndex) => {
    const lines = block.split("\n").map((l) => l.replace(/^[*#>\u2022]+\s*/, ""));
    if (lines.filter((l) => l.trim()).length < 3) return;

    const qLines: string[] = [];
    const optsRaw: string[] = [];
    let rawAns = "";
    const expLines: string[] = [];
    let inExp = false;

    lines.forEach((ln, idx) => {
      const trimmed = ln.trim();
      if (!trimmed) {
        if (inExp) expLines.push("");
        return;
      }
      const am = trimmed.match(ansRe);
      const em = trimmed.match(expRe);
      const om = trimmed.match(optRe);

      if (am && am[1]) {
        rawAns = am[1].toUpperCase();
        inExp = true;
      } else if (em) {
        if (em[1] && em[1].trim()) expLines.push(em[1].trim());
        inExp = true;
      } else if (inExp) {
        expLines.push(trimmed);
      } else if (om && om[2] && idx > 0 && !trimmed.includes("|") && optsRaw.length < 5) {
        const marker = om[1].toUpperCase();
        const isAlpha = ["A", "B", "C", "D", "E", "क", "ख", "ग", "घ", "ङ"].includes(marker);
        if (isAlpha || optsRaw.length > 0 || marker === "1") {
          optsRaw.push(om[2].trim());
        } else {
          qLines.push(trimmed);
        }
      } else if (optsRaw.length === 0) {
        const cleanedQ =
          idx === 0
            ? trimmed.replace(
                /^(?:Q|Que|Question|प्रश्न|प्र\.|सवाल)\s*[\.\:\-\)]?\s*\d+[\.\:\-\)]?\s*|^\d+[\.\)]\s+/i,
                ""
              )
            : trimmed;
        if (cleanedQ) qLines.push(cleanedQ);
      }
    });

    if (qLines.length > 0 && optsRaw.length >= 2) {
      const qBi = splitBilingualClean(qLines.join("\n"));
      const expBi = splitBilingualClean(expLines.join("\n"));
      const optsHi: string[] = [];
      const optsEn: string[] = [];

      optsRaw.forEach((optText) => {
        const oBi = splitBilingualClean(optText);
        optsHi.push(oBi.hi);
        optsEn.push(oBi.en);
      });

      let cIdx = ansMap[rawAns] !== undefined ? ansMap[rawAns] : 0;
      const isCodeOption = optsHi.some((o) => /a-\d|b-\d|केवल|only|दोनों|both|युग्म|pair/i.test(o));
      if (optsHi.length >= 4 && cIdx < 4 && !isCodeOption) {
        const desiredIdx = RANDOM_ANSWER_SEQUENCE[qIndex % RANDOM_ANSWER_SEQUENCE.length];
        if (desiredIdx !== cIdx && desiredIdx < 4) {
          const tHi = optsHi[cIdx];
          optsHi[cIdx] = optsHi[desiredIdx];
          optsHi[desiredIdx] = tHi;

          const tEn = optsEn[cIdx];
          optsEn[cIdx] = optsEn[desiredIdx];
          optsEn[desiredIdx] = tEn;
          cIdx = desiredIdx;
        }
      }

      if (optsHi.length === 4 && (rule.optionCount === 5 || forceFifthOption)) {
        optsHi.push(rule.fifthOptionHi || "अनुत्तरित प्रश्न");
        optsEn.push(rule.fifthOptionEn || "Question not attempted");
      }

      const low = (qBi.hi + " " + qBi.en).toLowerCase();
      let qType: "STD" | "AR" | "MATCH" | "STMT" | "PAIR" = "STD";
      if (low.includes("कारण") && (low.includes("कथन") || low.includes("assertion") || low.includes("reason"))) {
        qType = "AR";
      } else if (low.includes("सुमेलित") || low.includes("सूची-i") || low.includes("match list")) {
        qType = "MATCH";
      } else if (low.includes("कितने युग्म") || low.includes("how many of the pairs") || low.includes("केवल एक युग्म")) {
        qType = "PAIR";
      } else if (low.includes("कथनों पर विचार") || low.includes("consider the following statements") || low.includes("कथन-i")) {
        qType = "STMT";
      }

      results.push({
        q: qBi.hi,
        q_en: qBi.en,
        opts: optsHi,
        opts_en: optsEn,
        correct: cIdx,
        exp: expBi.hi,
        exp_en: expBi.en,
        type: qType,
      });
    }
  });

  return results;
}

