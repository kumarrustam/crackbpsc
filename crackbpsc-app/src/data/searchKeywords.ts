
export interface ExamSearchItem {
  id: string;
  examName: string;
  fullName: string;
  category: string;
  keywords: string[];
  url: string;
}

export const EXAM_SEARCH_DATA: ExamSearchItem[] = [
  {
    id: "bpsc-72",
    examName: "72nd BPSC CCE",
    fullName: "बिहार लोक सेवा आयोग (72वीं संयुक्त प्रतियोगिता परीक्षा)",
    category: "State PCS",
    keywords: ["b", "bpsc", "72", "72nd", "bihar pcs", "ब", "बीपीएससी", "बिहार"],
    url: "/exams/72nd-bpsc",
  },
  {
    id: "bpsc-aedo",
    examName: "BPSC AEDO",
    fullName: "सहायक शिक्षा विकास पदाधिकारी (Assistant Education Development Officer)",
    category: "BPSC Special",
    keywords: ["a", "aedo", "bpsc aedo", "ए", "एडू", "एईडीओ"],
    url: "/exams/bpsc-aedo",
  },
  {
    id: "bpsc-tre",
    examName: "BPSC TRE 4.0",
    fullName: "बिहार शिक्षक भर्ती परीक्षा (TRE 4.0)",
    category: "Teaching",
    keywords: ["b", "t", "tre", "tre 4.0", "teacher", "शिक्षक", "ट", "टीआरई"],
    url: "/exams/bpsc-tre-4",
  },
  {
    id: "upsc",
    examName: "UPSC Civil Services (IAS)",
    fullName: "संघ लोक सेवा आयोग (सिविल सेवा प्रारंभिक एवं मुख्य परीक्षा)",
    category: "Central Exam",
    keywords: ["u", "upsc", "ias", "ips", "civil services", "य", "यूपीएससी", "आईएएस"],
    url: "/exams/upsc",
  },
  {
    id: "uppcs",
    examName: "UPPCS / UPPSC",
    fullName: "उत्तर प्रदेश लोक सेवा आयोग (UPPCS Prelims & Mains)",
    category: "State PCS",
    keywords: ["u", "uppcs", "uppsc", "up pcs", "य", "यूपीपीसीएस", "यूपी"],
    url: "/exams/uppcs",
  },
  {
    id: "jpsc",
    examName: "JPSC Civil Services",
    fullName: "झारखंड लोक सेवा आयोग (JPSC संयुक्त सिविल सेवा)",
    category: "State PCS",
    keywords: ["j", "jpsc", "jharkhand", "ज", "झ", "जेपीएससी", "झारखंड"],
    url: "/exams/jpsc",
  },
  {
    id: "ssc",
    examName: "SSC (CGL / CHSL / MTS / GD)",
    fullName: "कर्मचारी चयन आयोग (Staff Selection Commission)",
    category: "Central Exam",
    keywords: ["s", "ssc", "cgl", "chsl", "mts", "स", "एसएससी"],
    url: "/exams/ssc",
  },
  {
    id: "rrb-railway",
    examName: "RRB Railway (NTPC & Group D)",
    fullName: "रेलवे भर्ती बोर्ड (RRB NTPC, ALP एवं Group D परीक्षा)",
    category: "Railway",
    keywords: ["r", "g", "rrb", "railway", "group d", "ntpc", "र", "रेलवे", "ग्रुप डी"],
    url: "/exams/rrb-railway",
  },
  {
    id: "banking",
    examName: "Banking (IBPS / SBI PO & Clerk)",
    fullName: "बैंकिंग परीक्षा (IBPS, SBI और RBI)",
    category: "Banking",
    keywords: ["b", "bank", "banking", "ibps", "sbi", "बैंकिंग", "बैंक"],
    url: "/exams/banking",
  },
  {
    id: "bihar-police",
    examName: "बिहार दरोगा (SI) एवं पुलिस कांस्टेबल",
    fullName: "BPSSC Bihar Police Sub-Inspector & CSBC Constable",
    category: "State Police",
    keywords: ["b", "p", "police", "daroga", "si", "bpssc", "दरोगा", "पुलिस"],
    url: "/exams/bihar-police",
  },
];

