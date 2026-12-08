
// src/app/examPatterns.ts
// संपूर्ण भारतीय केंद्रीय एवं राज्य स्तरीय परीक्षाओं का नवीनतम पैटर्न (वर्टिकल कूट, रैंडम उत्तर एवं 360-डिग्री व्याख्या इंजन सहित)

export interface ExamPatternRule {
  id: string;
  category:
    | "BIHAR"
    | "CENTRAL_UPSC"
    | "CENTRAL_DEFENCE"
    | "CENTRAL_SSC_RRB"
    | "CENTRAL_TEACHING"
    | "OTHER_STATE";
  label: string;
  matchKeywords: string[];
  optionCount: 4 | 5;
  fifthOptionHi?: string;
  fifthOptionEn?: string;
  totalQuestions: number;
  durationMinutes: number;
  negativeMark: number;
  latestSyllabusHighlights: string[];
  dominantQuestionStyles: string[];
  geminiPrompt: string;
}

// हिंदी और अंग्रेज़ी को बिना बिखराए (वर्टिकल कूट व पैराग्राफ़ के क्रम में) अलग-अलग सजाने वाला कोर इंजन
export function splitBilingualClean(rawText: string): { hi: string; en: string } {
  const clean = (rawText || "").replace(/\r/g, "").trim();
  if (!clean) return { hi: "", en: "" };

  // पैराग्राफ़ के आधार पर अलग-अलग सजाना (ताकि व्याख्या के चारों विकल्प और वर्टिकल सूची बिखरे नहीं)
  const paragraphs = clean
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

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

  // यदि एक ही पंक्ति में " / " से हिंदी और अंग्रेज़ी अलग हैं
  if (clean.includes(" / ") && !clean.includes("\n")) {
    const slashIdx = clean.indexOf(" / ");
    const left = clean.slice(0, slashIdx).trim();
    const right = clean.slice(slashIdx + 3).trim();
    if (/[\u0900-\u097F]/.test(left) && /[A-Za-z]{2,}/.test(right)) {
      return { hi: left, en: right };
    }
  }

  // वर्टिकल सूची, कथनों और ऊपर-नीचे लिखी हिंदी-इंग्लिश पंक्तियों को अलग-अलग क्रम में सजाना
  const lines = clean
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const hiLines: string[] = [];
  const enLines: string[] = [];

  lines.forEach((line) => {
    const hasDevanagari = /[\u0900-\u097F]/.test(line);
    const hasLatin = /[A-Za-z]{3,}/.test(line);

    if (hasDevanagari && hasLatin && line.includes(" / ")) {
      const idx = line.indexOf(" / ");
      hiLines.push(line.slice(0, idx).trim());
      enLines.push(line.slice(idx + 3).trim());
    } else if (hasDevanagari && !hasLatin) {
      hiLines.push(line);
    } else if (!hasDevanagari && hasLatin) {
      enLines.push(line);
    } else if (hasDevanagari && hasLatin) {
      hiLines.push(line);
    } else {
      hiLines.push(line);
      enLines.push(line);
    }
  });

  const finalHi = hiLines.join("\n").trim();
  const finalEn = enLines.join("\n").trim();

  return {
    hi: finalHi || finalEn,
    en: finalEn || finalHi,
  };
}

export const EXAM_PATTERN_BANK: ExamPatternRule[] = [


  // ==================== भाग 2: 72वीं BPSC CCE (Pre) / CDPO / Auditor ====================
  {
    id: "BPSC_CCE_MAIN",
    category: "BIHAR",
    label: "72वीं BPSC CCE (Pre) / CDPO / Auditor",
    matchKeywords: ["72वीं bpsc", "bpsc cce", "cdpo", "auditor", "सिविल सेवा", "bpsc"],
    optionCount: 5,
    fifthOptionHi: "अनुत्तरित प्रश्न",
    fifthOptionEn: "Question not attempted",
    totalQuestions: 150,
    durationMinutes: 120,
    negativeMark: 0.33,
    latestSyllabusHighlights: [
      "कुल 150 प्रश्न (150 अंक), समय 2 घंटे, 1/3 (0.33) नेगेटिव मार्किंग",
      "नया OMR पैटर्न: 5वाँ विकल्प E = अनुत्तरित प्रश्न / Question not attempted",
      "इतिहास (बिहार विशेष सहित), सामान्य विज्ञान, करेंट अफेयर्स, राजव्यवस्था, भूगोल, अर्थव्यवस्था एवं गणित/रीज़निंग",
    ],
    dominantQuestionStyles: [
      "शैली 1: बहु-कथन आधारित (Statement 1, 2, 3 — वर्टिकल क्रम में)",
      "शैली 2: सुमेलित करने वाले जोड़े (Match List-I with List-II — वर्टिकल सूची)",
      "शैली 3: कथन (A) और कारण (R) आधारित विश्लेषणात्मक प्रश्न",
    ],
    geminiPrompt: `तुम BPSC (72वीं संयुक्त प्रारंभिक परीक्षा - CCE) के वरिष्ठ परीक्षा-नियंत्रक और प्रश्न-निर्माता हो। नीचे दिए गए विषय से BPSC के नवीनतम पैटर्न पर अत्यंत स्तरीय द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम (इनका अक्षरशः पालन करें):
1. उत्तरों का रैंडम वितरण (Mandatory): सभी प्रश्नों के उत्तर कभी भी लगातार एक ही विकल्प (जैसे 1 से 50 तक A या B) न रखें। उत्तरों को पूरी तरह रैंडम और संतुलित क्रम में रखें (जैसे: C, D, A, C, A, B, D, A, D, B, A, B, C, C, B, A...)।
2. वर्टिकल सूची: सभी कथन तथा सुमेलित करने वाले जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें, कभी भी एक ही लाइन में आड़ा (Horizontal) न लिखें।
3. 5वाँ विकल्प अनिवार्य: हर प्रश्न में 5वाँ विकल्प E अवश्य जोड़ें: "E. अनुत्तरित प्रश्न / Question not attempted"
4. 360-डिग्री विस्तृत व्याख्या (~100 शब्द हिंदी + ~100 शब्द English प्रति विकल्प): चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (इसी हूबहू वर्टिकल साँचे में हर प्रश्न बनाएं):

[शैली 1: कथन-आधारित नमूना]
प्रश्न 1: गुप्त शासक समुद्रगुप्त के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:
1. उसके दरबारी कवि हरिषेण ने इलाहाबाद स्तंभ लेख (प्रयाग प्रशस्ति) की रचना संस्कृत में की थी।
2. उसने आर्यावर्त के नौ शासकों को पराजित कर उनके राज्यों को सीधे गुप्त साम्राज्य में मिला लिया था।
3. उसने 'अश्वमेध पराक्रम' और 'कविराज' की उपाधियाँ धारण की थीं।
उपर्युक्त कथनों में से कौन-सा/से सही है/हैं?
With reference to the Gupta ruler Samudragupta, consider the following statements:
1. His court poet Harishena composed the Allahabad Pillar Inscription (Prayag Prashasti) in Sanskrit.
2. He defeated nine rulers of Aryavarta and directly annexed their territories into the Gupta Empire.
3. He assumed titles such as 'Ashvamedha Parakrama' and 'Kaviraja'.
Which of the statements given above is/are correct?
A. केवल 1 और 2 / 1 and 2 only
B. केवल 2 और 3 / 2 and 3 only
C. 1, 2 और 3 / 1, 2 and 3
D. केवल 1 और 3 / 1 and 3 only
E. अनुत्तरित प्रश्न / Question not attempted
उत्तर: C
विस्तृत व्याख्या:
विकल्प A (केवल 1 और 2) आंशिक रूप से सत्य है, लेकिन इसमें तीसरा कथन छूट गया है जो पूर्णतः प्रामाणिक है। समुद्रगुप्त केवल एक महान विजेता ही नहीं बल्कि कला और साहित्य का भी संरक्षक था। इलाहाबाद स्तंभ लेख में उसे संगीत और काव्य में निपुण बताया गया है तथा उसके स्वर्ण सिक्कों पर उसे वीणा बजाते हुए दर्शाया गया है, जो उसकी 'कविराज' उपाधि की पुष्टि करता है। परीक्षा में गुप्तकालीन सांस्कृतिक उपलब्धियों से जुड़े प्रश्नों में यह तथ्य बार-बार पूछा जाता है। / Option A (1 and 2 only) is partially true but omits the third statement, which is historically authenticated. Samudragupta was not merely a military conqueror but also an accomplished patron of arts and literature. The Allahabad Pillar Inscription praises his poetic and musical brilliance, and his gold coins depict him playing the Veena, directly confirming his title 'Kaviraja'. Cultural achievements of the Gupta Age are frequently tested in BPSC Prelims.

विकल्प B (केवल 2 और 3) अधूरा है क्योंकि कथन 1 भी पूर्णतः सत्य है। प्रयाग प्रशस्ति मूल रूप से अशोक द्वारा कौशाम्बी में स्थापित स्तंभ पर उत्कीर्ण है, जिसे बाद में अकबर के काल में इलाहाबाद किले में लाया गया। हरिषेण समुद्रगुप्त का संधिविग्रहिक (विदेश मंत्री) और महादंडनायक था, जिसने चंपू शैली (गद्य और पद्य मिश्रित) में समुद्रगुप्त की दिग्विजयों का सजीव वर्णन किया है। / Option B (2 and 3 only) is incomplete because Statement 1 is also completely accurate. The Prayag Prashasti was engraved on an Ashokan pillar originally erected at Kaushambi and later shifted to Allahabad Fort. Harishena, who served as Samudragupta's Sandhivigrahika (Minister of Peace and War) and Mahadandanayaka, composed this eulogy in classical Sanskrit Champu style (a blend of prose and verse).

विकल्प C (1, 2 और 3) पूर्णतः सही उत्तर है। समुद्रगुप्त (335–375 ई.) को इतिहासकार वी. ए. स्मिथ ने अपनी कृति 'अर्ली हिस्ट्री ऑफ इंडिया' में 'भारत का नेपोलियन' कहा है। प्रयाग प्रशस्ति के अनुसार उसने आर्यावर्त के 9 शासकों, दक्षिणापथ के 12 शासकों, सीमावर्ती राज्यों तथा गणराज्यों को पराजित किया। दिग्विजय के उपरांत उसने अश्वमेध यज्ञ किया और 'अश्वमेध पराक्रम' तथा 'कविराज' की उपाधियाँ धारण कीं। / Option C (1, 2 and 3) is the completely correct answer. Samudragupta (335–375 CE) was famously termed the 'Napoleon of India' by historian V. A. Smith in his book 'Early History of India'. According to the Prayag Prashasti, he subjugated 9 rulers of Aryavarta, 12 rulers of Dakshinapatha, frontier kingdoms, and republican clans, performing the Ashvamedha sacrifice and assuming the titles 'Ashvamedha Parakrama' and 'Kaviraja'.

विकल्प D (केवल 1 और 3) गलत है क्योंकि कथन 2 भी सही है। समुद्रगुप्त ने उत्तर भारत (आर्यावर्त) के 9 राजाओं के प्रति 'प्रसभोद्धरण' (जड़ से उखाड़ फेंकने) की नीति अपनाई और उनके राज्यों को साम्राज्य में मिला लिया, जबकि दक्षिण भारत (दक्षिणापथ) के 12 राजाओं के प्रति 'ग्रहण-मोक्षानुग्रह' की नीति अपनाते हुए उन्हें जीतकर राज्य लौटा दिए। / Option D (1 and 3 only) is incorrect because Statement 2 is also valid. Toward the nine kings of North India (Aryavarta), Samudragupta followed the policy of 'Prasabhoddharana' (violent extermination and direct annexation), whereas toward the twelve rulers of South India (Dakshinapatha), he adopted 'Grahana-Mokshanugraha'—capturing, liberating, and reinstating them as tributaries.

[शैली 2: वर्टिकल सुमेलित जोड़े (Match List-I & List-II) नमूना]
प्रश्न 2: सूची-I (बिहार के किसान आंदोलन) को सूची-II (नेतृत्वकर्ता) से सुमेलित कीजिए:
सूची-I:
(a) चंपारण सत्याग्रह (1917)
(b) बकाश्त आंदोलन (1936-39)
(c) दरभंगा किसान आंदोलन (1919)
(d) बिहार प्रांतीय किसान सभा (1929)
सूची-II:
1. स्वामी विद्यानंद
2. राजकुमार शुक्ल एवं महात्मा गांधी
3. स्वामी सहजानंद सरस्वती
4. कार्यानंद शर्मा
कूट:
Match List-I (Peasant Movements of Bihar) with List-II (Leaders):
List-I:
(a) Champaran Satyagraha (1917)
(b) Bakasht Movement (1936-39)
(c) Darbhanga Peasant Movement (1919)
(d) Bihar Provincial Kisan Sabha (1929)
List-II:
1. Swami Vidyanand
2. Rajkumar Shukla & Mahatma Gandhi
3. Swami Sahajanand Saraswati
4. Karyanand Sharma
Codes:
A. a-2, b-1, c-4, d-3 / a-2, b-1, c-4, d-3
B. a-3, b-4, c-1, d-2 / a-3, b-4, c-1, d-2
C. a-1, b-3, c-2, d-4 / a-1, b-3, c-2, d-4
D. a-2, b-4, c-1, d-3 / a-2, b-4, c-1, d-3
E. अनुत्तरित प्रश्न / Question not attempted
उत्तर: D
विस्तृत व्याख्या:
विकल्प A गलत है क्योंकि इसमें बकाश्त आंदोलन (b) और दरभंगा आंदोलन (c) के नेताओं को आपस में बदल दिया गया है। स्वामी विद्यानंद (विष्णुभरण प्रसाद) ने मुख्य रूप से मधुबनी और दरभंगा राज की रैयतों के अधिकारों के लिए 1919-20 में आंदोलन किया था, जबकि कार्यानंद शर्मा का कार्यक्षेत्र मुंगेर का बड़हिया ताल था जहाँ 1936 से 1939 के बीच जमींदारों द्वारा छीनी गई बकाश्त भूमि की वापसी के लिए संघर्ष हुआ। / Option A is incorrect because it interchanges the leaders of the Bakasht Movement (b) and the Darbhanga Agitation (c). Swami Vidyanand (Vishnubharan Prasad) mobilized tenants against the Darbhanga Raj in 1919–20, whereas Karyanand Sharma spearheaded the 1936–39 Bakasht struggle in Barahiya Tal, Munger, demanding the restoration of lands confiscated by zamindars during the Great Depression.

विकल्प B गलत है क्योंकि इसमें चंपारण सत्याग्रह (a) को स्वामी सहजानंद सरस्वती से और बिहार प्रांतीय किसान सभा (d) को महात्मा गांधी से जोड़ दिया गया है। स्वामी सहजानंद सरस्वती को भारत में किसान आंदोलन का जनक माना जाता है; उन्होंने 1929 में बिहार प्रांतीय किसान सभा तथा 1936 में लखनऊ में अखिल भारतीय किसान सभा (AIKS) की स्थापना की, जिसके महासचिव एन. जी. रंगा बने। / Option B is incorrect because it mismatches Champaran Satyagraha (a) with Swami Sahajanand Saraswati and BPKS (d) with Mahatma Gandhi. Swami Sahajanand Saraswati, revered as the father of the Indian peasant movement, established the Bihar Provincial Kisan Sabha in 1929 and later became the first President of the All India Kisan Sabha (AIKS) in Lucknow in 1936 with N. G. Ranga as General Secretary.

विकल्प C के सभी जोड़े गलत सुमेलित हैं। BPSC की प्रारंभिक परीक्षाओं में बिहार के किसान आंदोलनों और उनके नेतृत्वकर्ताओं के नाम और वर्ष पर आधारित सुमेलित प्रश्न अत्यंत महत्वपूर्ण हैं, विशेषकर राजकुमार शुक्ल (मुरली भरहवा गाँव), स्वामी सहजानंद सरस्वती (बिहटा आश्रम), यदुनंदन शर्मा (गया किसान आंदोलन) और राहुल सांकृत्यायन (छपरा किसान आंदोलन) से जुड़े तथ्य। / All pairs in Option C are mismatched. In BPSC Prelims, matching questions on Bihar's agrarian movements, years, and leaders are high-yield topics—particularly facts regarding Rajkumar Shukla (Murali Bharahwa village), Swami Sahajanand Saraswati (Bihta Ashram), Yadunandan Sharma (Gaya), and Rahul Sankrityayan (Chhapra/Amwari Satyagraha).


  // ==================== भाग 3: BPSC AEDO एवं बिहार प्रशासनिक पद ====================
  {
    id: "BPSC_AEDO_ADMIN",
    category: "BIHAR",
    label: "BPSC AEDO (सहायक शिक्षा विकास पदाधिकारी) एवं अन्य प्रशासनिक पद",
    matchKeywords: ["aedo", "सहायक शिक्षा विकास", "assistant education", "block"],
    optionCount: 5,
    fifthOptionHi: "अनुत्तरित प्रश्न",
    fifthOptionEn: "Question not attempted",
    totalQuestions: 100,
    durationMinutes: 120,
    negativeMark: 0.33,
    latestSyllabusHighlights: [
      "कुल 100 प्रश्न, समय 2 घंटे, 1/3 (0.33) नेगेटिव मार्किंग",
      "5वाँ विकल्प E: अनुत्तरित प्रश्न / Question not attempted",
      "सामान्य अध्ययन, सामान्य विज्ञान, शैक्षिक प्रशासन, NEP-2020, बिहार विशेष एवं करेंट अफेयर्स",
    ],
    dominantQuestionStyles: [
      "शैली 1: शैक्षिक व प्रशासनिक नीति आधारित कथन (वर्टिकल क्रम में)",
      "शैली 2: वर्टिकल सुमेलित जोड़े (Match List-I with List-II)",
      "शैली 3: कथन (A) और कारण (R) आधारित विश्लेषणात्मक प्रश्न",
    ],
    geminiPrompt: `तुम BPSC AEDO (सहायक शिक्षा विकास पदाधिकारी) परीक्षा के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से BPSC के नवीनतम पैटर्न पर द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम:
1. उत्तरों का रैंडम वितरण (Mandatory): सभी प्रश्नों के उत्तर कभी भी एक ही विकल्प (जैसे लगातार A या B) न रखें। उत्तरों को पूरी तरह रैंडम और संतुलित क्रम में रखें (जैसे: A, C, D, B, A, D, C, B...)।
2. वर्टिकल सूची: सभी कथन और सुमेलित जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें, कभी भी आड़ा (Horizontal) न लिखें।
3. 5वाँ विकल्प: हर प्रश्न में 5वाँ विकल्प E अवश्य जोड़ें: "E. अनुत्तरित प्रश्न / Question not attempted"
4. 360-डिग्री व्याख्या: चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में ~100-100 शब्दों में हिंदी और ~100-100 शब्दों में English व्याख्या एक-एक खाली लाइन छोड़कर लिखें।

असली नमूना प्रारूप (इसी हूबहू वर्टिकल साँचे में प्रश्न बनाएं):

प्रश्न 1: सूची-I (शिक्षा आयोग / नीति) को सूची-II (प्रमुख अनुशंसा / वर्ष) से सुमेलित कीजिए:
सूची-I:
(a) कोठारी आयोग
(b) राष्ट्रीय शिक्षा नीति (NEP) 2020
(c) वुड का घोषणा-पत्र (Wood's Despatch)
(d) राधाकृष्णन आयोग
सूची-II:
1. 10+2 के स्थान पर 5+3+3+4 संरचना
2. भारतीय शिक्षा का 'मैग्ना कार्टा' (1854)
3. विश्वविद्यालय शिक्षा आयोग (1948-49)
4. 10+2+3 शिक्षा प्रणाली एवं GDP का 6% व्यय (1964-66)
कूट:
Match List-I (Education Commission / Policy) with List-II (Key Recommendation / Year):
List-I:
(a) Kothari Commission
(b) National Education Policy (NEP) 2020
(c) Wood's Despatch
(d) Radhakrishnan Commission
List-II:
1. 5+3+3+4 curricular structure replacing 10+2
2. 'Magna Carta' of Indian Education (1854)
3. University Education Commission (1948-49)
4. 10+2+3 education pattern & 6% of GDP spending (1964-66)
Codes:
A. a-4, b-1, c-2, d-3 / a-4, b-1, c-2, d-3
B. a-3, b-1, c-2, d-4 / a-3, b-1, c-2, d-4
C. a-4, b-2, c-1, d-3 / a-4, b-2, c-1, d-3
D. a-2, b-1, c-4, d-3 / a-2, b-1, c-4, d-3
E. अनुत्तरित प्रश्न / Question not attempted
उत्तर: A
विस्तृत व्याख्या:
विकल्प A (a-4, b-1, c-2, d-3) पूर्णतः सही उत्तर है। डॉ. डी. एस. कोठारी की अध्यक्षता में गठित राष्ट्रीय शिक्षा आयोग (1964-66) ने संपूर्ण भारत के लिए एकसमान 10+2+3 शैक्षिक संरचना और शिक्षा पर सकल घरेलू उत्पाद (GDP) का 6% खर्च करने की ऐतिहासिक सिफारिश की। के. कस्तूरीरंगन समिति की रिपोर्ट पर आधारित NEP 2020 ने 5+3+3+4 का नया ढांचा प्रस्तुत किया, वुड का घोषणा-पत्र 1854 भारतीय शिक्षा का मैग्ना कार्टा कहलाता है, तथा राधाकृष्णन आयोग 1948-49 में गठित हुआ। / Option A (a-4, b-1, c-2, d-3) is the completely correct answer. The National Education Commission (1964–66) chaired by Dr. D. S. Kothari recommended a uniform 10+2+3 pattern and allocating 6% of GDP to education. NEP 2020, drafted by the K. Kasturirangan committee, introduced the 5+3+3+4 curricular structure, Wood's Despatch of 1854 is hailed as the Magna Carta of Indian Education, and the Radhakrishnan Commission was set up in 1948–49.

विकल्प B गलत है क्योंकि इसमें कोठारी आयोग (a) और राधाकृष्णन आयोग (d) के क्रम आपस में बदल दिए गए हैं। डॉ. सर्वपल्ली राधाकृष्णन की अध्यक्षता में 1948-49 में गठित आयोग स्वतंत्र भारत का पहला शिक्षा आयोग था, जिसने उच्च शिक्षा में सुधार और विश्वविद्यालय अनुदान आयोग (UGC) की स्थापना की सिफारिश की थी। / Option B is incorrect because it interchanges Kothari Commission (a) and Radhakrishnan Commission (d). Constituted in 1948–49 under Dr. Sarvepalli Radhakrishnan, the University Education Commission was independent India's first education commission, recommending higher education reforms and the creation of the University Grants Commission (UGC).

विकल्प C गलत है क्योंकि इसमें NEP 2020 (b) को वुड के घोषणा-पत्र (1854) से जोड़ दिया गया है। चार्ल्स वुड का घोषणा-पत्र 1854 में लॉर्ड डलहौजी के शासनकाल में आया था, जिसने प्राथमिक से लेकर विश्वविद्यालय स्तर तक आधुनिक पाश्चात्य शिक्षा की नींव रखी और लंदन विश्वविद्यालय की तर्ज पर कलकत्ता, बंबई और मद्रास विश्वविद्यालयों की स्थापना का मार्ग प्रशस्त किया। / Option C is incorrect because it mismatches NEP 2020 (b) with Wood's Despatch (1854). Sir Charles Wood's Despatch was issued in 1854 during Lord Dalhousie's tenure, laying the foundation of modern structured education from primary schools to universities and leading to the establishment of universities at Calcutta, Bombay, and Madras in 1857.

विकल्प D गलत है क्योंकि इसमें कोठारी आयोग (a) को 1854 के घोषणा-पत्र से जोड़ दिया गया है। प्रशासनिक और शैक्षिक अधिकारी परीक्षाओं में भारत के सभी प्रमुख शिक्षा आयोगों (हंटर आयोग 1882, सैडलर आयोग 1917, हार्टोग समिति 1929, सार्जेंट योजना 1944 और कोठारी आयोग 1964) का कालक्रम और उनकी मुख्य अनुशंसाएं अत्यंत महत्वपूर्ण होती हैं। / Option D is incorrect because it mismatches Kothari Commission (a) with the 1854 Despatch. In educational administration exams, the chronology and core recommendations of major commissions—including the Hunter Commission (1882), Sadler Commission (1917), Hartog Committee (1929), Sargent Plan (1944), and Kothari Commission (1964)—are crucial exam topics.

अब नीचे दिए गए विषय/सामग्री पर प्रश्न तैयार करें:`,
  },

  
  // ==================== भाग 4: BPSC TRE 4.0 (PRT 1-5) एवं प्रधान शिक्षक ====================
  {
    id: "BPSC_TRE_PRT_HEADTEACHER",
    category: "BIHAR",
    label: "BPSC TRE 4.0 (Class 1-5 PRT) & BPSC Head Teacher (प्रधान शिक्षक)",
    matchKeywords: ["tre 4.0", "prt", "1-5", "head teacher", "प्रधान शिक्षक", "primary"],
    optionCount: 5,
    fifthOptionHi: "अनुत्तरित प्रश्न",
    fifthOptionEn: "Question not attempted",
    totalQuestions: 150,
    durationMinutes: 150,
    negativeMark: 0.25,
    latestSyllabusHighlights: [
      "कुल 150 प्रश्न (भाग-I भाषा अर्हता 30 प्रश्न + भाग-II सामान्य अध्ययन/डी.एल.एड 120 प्रश्न), समय 2 घंटा 30 मिनट",
      "5वाँ विकल्प E: अनुत्तरित प्रश्न / Question not attempted (नया OMR पैटर्न)",
      "SCERT/NCERT आधारित प्राथमिक गणित, मानसिक क्षमता, सामान्य विज्ञान, सामाजिक विज्ञान, भारतीय राष्ट्रीय आंदोलन, भूगोल, पर्यावरण एवं D.El.Ed/शिक्षण शास्त्र",
    ],
    dominantQuestionStyles: [
      "शैली 1: भारतीय राष्ट्रीय आंदोलन (बिहार के संदर्भ सहित) पर बहु-कथन प्रश्न (वर्टिकल क्रम में)",
      "शैली 2: पर्यावरण, विज्ञान व शिक्षण शास्त्र (D.El.Ed) पर वर्टिकल सुमेलित जोड़े (Match List-I & II)",
      "शैली 3: कथन (A) और कारण (R) आधारित अवधारणात्मक प्रश्न",
    ],
    geminiPrompt: `तुम BPSC TRE 4.0 (प्राथमिक शिक्षक Class 1-5) एवं प्रधान शिक्षक (Head Teacher) परीक्षा के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से SCERT/NCERT और नवीनतम BPSC पैटर्न पर द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम (इनका अक्षरशः पालन करें):
1. उत्तरों का रैंडम वितरण (Mandatory): सभी प्रश्नों के उत्तर कभी भी लगातार एक ही विकल्प (जैसे 1 से 50 तक A या B) न रखें। उत्तरों को पूरी तरह रैंडम और संतुलित क्रम में रखें (जैसे: B, D, A, C, B, A, D, C...)।
2. वर्टिकल सूची: सभी कथन तथा सुमेलित करने वाले जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें, कभी भी एक ही लाइन में आड़ा (Horizontal) न लिखें।
3. 5वाँ विकल्प अनिवार्य: हर प्रश्न में 5वाँ विकल्प E अवश्य जोड़ें: "E. अनुत्तरित प्रश्न / Question not attempted"
4. 360-डिग्री विस्तृत व्याख्या (~100 शब्द हिंदी + ~100 शब्द English प्रति विकल्प): चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (इसी हूबहू वर्टिकल साँचे में हर प्रश्न बनाएं):

[शैली 1: बहु-कथन आधारित नमूना]
प्रश्न 1: 1942 के भारत छोड़ो आंदोलन के दौरान बिहार की भूमिका के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:
1. 11 अगस्त 1942 को पटना सचिवालय पर राष्ट्रीय ध्वज फहराने के प्रयास में सात छात्र पुलिस गोलीबारी में शहीद हुए थे।
2. डॉ. राजेंद्र प्रसाद को गिरफ्तार कर पटना के बांकीपुर जेल में रखा गया था।
3. जयप्रकाश नारायण ने हजारीबाग केंद्रीय कारागार से फरार होकर नेपाल के तराई क्षेत्र में 'आजाद दस्ता' का गठन किया था।
उपर्युक्त कथनों में से कौन-सा/से सही है/हैं?
With reference to the role of Bihar during the Quit India Movement of 1942, consider the following statements:
1. On 11 August 1942, seven students were martyred in police firing while attempting to hoist the national flag at the Patna Secretariat.
2. Dr. Rajendra Prasad was arrested and lodged in Bankipur Jail in Patna.
3. Jayaprakash Narayan escaped from Hazaribagh Central Jail and formed the 'Azad Dasta' in the Terai region of Nepal.
Which of the statements given above is/are correct?
A. केवल 1 और 2 / 1 and 2 only
B. 1, 2 और 3 / 1, 2 and 3
C. केवल 2 और 3 / 2 and 3 only
D. केवल 1 और 3 / 1 and 3 only
E. अनुत्तरित प्रश्न / Question not attempted
उत्तर: B
विस्तृत व्याख्या:
विकल्प A (केवल 1 और 2) अधूरा है क्योंकि कथन 3 भी पूर्णतः सत्य है। दीपावली की रात (9 नवंबर 1942) को लोकनायक जयप्रकाश नारायण अपने पाँच साथियों (रामानंद मिश्र, योगेंद्र शुक्ल, सूरज नारायण सिंह, गुलाब चंद्र गुप्ता और शालिग्राम सिंह) के साथ हजारीबाग जेल की दीवार फांदकर भागे और नेपाल के राजविलास जंगल में भूमिगत क्रांतिकारी संगठन 'आजाद दस्ता' की स्थापना की। / Option A (1 and 2 only) is incomplete because Statement 3 is also completely accurate. On the night of Diwali (9 November 1942), Loknayak Jayaprakash Narayan escaped over the walls of Hazaribagh Central Jail along with five associates and established the underground revolutionary 'Azad Dasta' in the Rajvilas forests of Nepal.

विकल्प B (1, 2 और 3) पूर्णतः सही उत्तर है। 11 अगस्त 1942 को पटना के तत्कालीन जिलाधिकारी डब्ल्यू. जी. आर्चर के आदेश पर हुई गोलीबारी में उमाकांत प्रसाद सिन्हा, रामानंद सिंह, सतीश प्रसाद झा, जगपति कुमार, देवीपद चौधरी, राजेंद्र सिंह और रामगोविंद सिंह शहीद हुए। 9 अगस्त 1942 को ही पटना के जिलाधिकारी द्वारा डॉ. राजेंद्र प्रसाद को गिरफ्तार कर बांकीपुर जेल भेज दिया गया था, जिसके विरोध में महाधिवक्ता बलदेव सहाय ने अपने पद से इस्तीफा दे दिया। / Option B (1, 2 and 3) is the completely correct answer. On 11 August 1942, seven young students—Umakant Prasad Sinha, Ramanand Singh, Satish Prasad Jha, Jagpati Kumar, Devipada Choudhury, Rajendra Singh, and Ramgovind Singh—attained martyrdom in police firing ordered by Patna DM W. G. Archer. Earlier on 9 August 1942, Dr. Rajendra Prasad was arrested and lodged in Bankipur Jail, prompting Advocate General Baldev Sahay to resign in protest.

विकल्प C (केवल 2 और 3) गलत है क्योंकि कथन 1 ऐतिहासिक रूप से सर्वविदित सत्य है। पटना सचिवालय के बाहर इन सात अमर शहीदों की स्मृति में 'शहीद स्मारक' निर्मित है, जिसकी कांस्य मूर्तियों का निर्माण प्रसिद्ध मूर्तिकार देवी प्रसाद राय चौधरी ने किया था। BPSC शिक्षक भर्ती परीक्षा में 1942 के आंदोलन में बिहार के योगदान से प्रश्न अवश्य पूछे जाते हैं। / Option C (2 and 3 only) is incorrect because Statement 1 is a foundational historical fact. Outside the Patna Secretariat stands the iconic 'Shaheed Smarak' honoring these seven martyrs, sculpted in bronze by renowned artist Devi Prasad Roy Chowdhury. Bihar's contribution to the 1942 movement is a high-priority topic in BPSC teacher recruitment exams.

विकल्प D (केवल 1 और 3) गलत है क्योंकि कथन 2 भी पूर्णतः सही है। महात्मा गांधी और कांग्रेस कार्यसमिति के नेताओं को मुंबई में गिरफ्तार कर आगा खां पैलेस व अहमदनगर किले में रखा गया था, जबकि स्वास्थ्य कारणों से मुंबई न जा पाने के कारण डॉ. राजेंद्र प्रसाद को पटना में ही गिरफ्तार कर बांकीपुर जेल में निरुद्ध किया गया। / Option D (1 and 3 only) is incorrect because Statement 2 is also valid. While Mahatma Gandhi and central Congress Working Committee members were detained at the Aga Khan Palace and Ahmednagar Fort, Dr. Rajendra Prasad was arrested in Patna due to ill health and confined in Bankipur Jail.

[शैली 2: वर्टिकल सुमेलित जोड़े (Match List-I & List-II) नमूना]
प्रश्न 2: सूची-I (प्रमुख पारिस्थितिकी / शिक्षण अवधारणा) को सूची-II (संबंधित व्यक्ति / विशेषता) से सुमेलित कीजिए:
सूची-I:
(a) पारिस्थितिकी तंत्र (Ecosystem) शब्द
(b) जैव विविधता हॉटस्पॉट (Biodiversity Hotspot)
(c) समीपस्थ विकास का क्षेत्र (ZPD)
(d) आनुवंशिक ज्ञानमीमांसा (Genetic Epistemology)
सूची-II:
1. नॉर्मन मायर्स
2. लेव वाइगोत्सकी
3. ए. जी. टैंसले
4. जीन पियाजे
कूट:
Match List-I (Key Ecological / Pedagogical Concept) with List-II (Associated Thinker / Feature):
List-I:
(a) Term 'Ecosystem'
(b) Biodiversity Hotspot
(c) Zone of Proximal Development (ZPD)
(d) Genetic Epistemology
List-II:
1. Norman Myers
2. Lev Vygotsky
3. A. G. Tansley
4. Jean Piaget
Codes:
A. a-3, b-2, c-1, d-4 / a-3, b-2, c-1, d-4
B. a-1, b-3, c-2, d-4 / a-1, b-3, c-2, d-4
C. a-3, b-1, c-4, d-2 / a-3, b-1, c-4, d-2
D. a-3, b-1, c-2, d-4 / a-3, b-1, c-2, d-4
E. अनुत्तरित प्रश्न / Question not attempted
उत्तर: D
विस्तृत व्याख्या:
विकल्प A गलत है क्योंकि इसमें जैव विविधता हॉटस्पॉट (b) को लेव वाइगोत्सकी से और ZPD (c) को नॉर्मन मायर्स से जोड़ दिया गया है। ब्रिटिश पारिस्थितिकीविद् आर्थर जॉर्ज टैंसले (A. G. Tansley) ने 1935 में सर्वप्रथम 'इकोसिस्टम' शब्द का प्रयोग किया था, जबकि 'इकोलॉजी' शब्द 1866 में अर्न्स्ट हेकेल ने दिया था। / Option A is incorrect because it mismatches Biodiversity Hotspot (b) with Lev Vygotsky and ZPD (c) with Norman Myers. British ecologist Arthur George Tansley coined the term 'Ecosystem' in 1935 to describe the integrated system of biotic and abiotic components, whereas Ernst Haeckel coined 'Ecology' in 1866.

विकल्प B गलत है क्योंकि इसमें इकोसिस्टम (a) और हॉटस्पॉट (b) के प्रवर्तकों को आपस में बदल दिया गया है। ब्रिटिश पर्यावरणविद् नॉर्मन मायर्स ने 1988 में 'जैव विविधता हॉटस्पॉट' की अवधारणा प्रस्तुत की; भारत में कुल चार जैव विविधता हॉटस्पॉट हैं—हिमालय, पश्चिमी घाट, इंडो-बर्मा क्षेत्र और सुंडालैंड (निकोबार द्वीप समूह)। / Option B is incorrect because it interchanges the originators of Ecosystem (a) and Hotspot (b). British environmentalist Norman Myers introduced the concept of 'Biodiversity Hotspots' in 1988; India hosts four recognized hotspots—the Himalayas, the Western Ghats, the Indo-Burma region, and Sundaland (Nicobar Islands).

विकल्प C गलत है क्योंकि इसमें ZPD (c) को जीन पियाजे से और आनुवंशिक ज्ञानमीमांसा (d) को वाइगोत्सकी से जोड़ दिया गया है। रूसी मनोवैज्ञानिक लेव वाइगोत्सकी ने सामाजिक-सांस्कृतिक सिद्धांत के अंतर्गत ZPD तथा पाड़ (Scaffolding) की अवधारणा दी, जो बताती है कि बच्चा एक कुशल मार्गदर्शक की सहायता से अपने वास्तविक स्तर से आगे सीख सकता है। / Option C is incorrect because it swaps ZPD (c) and Genetic Epistemology (d). Russian psychologist Lev Vygotsky formulated the Zone of Proximal Development (ZPD) and Scaffolding under his socio-cultural theory, highlighting how guided interaction enables learners to achieve tasks beyond their independent ability.

विकल्प D (a-3, b-1, c-2, d-4) पूर्णतः सही उत्तर है। ए. जी. टैंसले ने 1935 में पारिस्थितिकी तंत्र शब्द दिया, नॉर्मन मायर्स ने 1988 में जैव विविधता हॉटस्पॉट की अवधारणा दी, लेव वाइगोत्सकी ने समीपस्थ विकास का क्षेत्र (ZPD) प्रतिपादित किया, तथा स्विस मनोवैज्ञानिक जीन पियाजे ने संज्ञानात्मक विकास के चार चरणों के साथ आनुवंशिक ज्ञानमीमांसा (Genetic Epistemology) का सिद्धांत प्रस्तुत किया। / Option D (a-3, b-1, c-2, d-4) is the completely correct answer. A. G. Tansley coined 'Ecosystem' in 1935, Norman Myers conceptualized 'Biodiversity Hotspots' in 1988, Lev Vygotsky propounded the Zone of Proximal Development (ZPD), and Swiss psychologist Jean Piaget developed Genetic Epistemology alongside his four stages of cognitive development.


  // ==================== भाग 5: BPSC TRE 4.0 (6-8, TGT, PGT) एवं Bihar STET ====================
  {
    id: "BPSC_TRE_TGT_PGT",
    category: "BIHAR",
    label: "BPSC TRE 4.0 (Class 6-8, 9-10 TGT, 11-12 PGT)",
    matchKeywords: ["6-8", "9-10", "11-12", "tgt", "pgt", "tre"],
    optionCount: 5,
    fifthOptionHi: "अनुत्तरित प्रश्न",
    fifthOptionEn: "Question not attempted",
    totalQuestions: 150,
    durationMinutes: 150,
    negativeMark: 0.25,
    latestSyllabusHighlights: [
      "कुल 150 प्रश्न: भाग-I भाषा अर्हता (30), भाग-II सामान्य अध्ययन (40), भाग-III संबंधित विषय (80 प्रश्न)",
      "5वाँ विकल्प E: अनुत्तरित प्रश्न / Question not attempted",
      "NCERT कक्षा 9–12 एवं स्नातक/स्नातकोत्तर स्तर की वैचारिक गहराई व बहु-कथन प्रश्न",
    ],
    dominantQuestionStyles: [
      "शैली 1: NCERT कक्षा 9–12 से निर्मित बहु-कथन प्रश्न (वर्टिकल क्रम में)",
      "शैली 2: वर्टिकल सुमेलित जोड़े (Match List-I with List-II)",
      "शैली 3: कथन (A) और कारण (R) आधारित विषयगत प्रश्न",
    ],
    geminiPrompt: `तुम BPSC TRE 4.0 (6-8 / TGT 9-10 / PGT 11-12) के वरिष्ठ विषय-विशेषज्ञ और प्रश्न-निर्माता हो। नीचे दिए गए विषय से NCERT/SCERT के उच्च स्तर पर द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम:
1. उत्तरों का रैंडम वितरण (Mandatory): उत्तरों को पूरी तरह रैंडम और संतुलित क्रम में रखें (जैसे: C, A, D, B, C, D, A, B...)—कभी भी लगातार एक ही उत्तर न दें।
2. वर्टिकल सूची: सभी कथन तथा सुमेलित करने वाले जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें।
3. 5वाँ विकल्प: हर प्रश्न में 5वाँ विकल्प E अवश्य जोड़ें: "E. अनुत्तरित प्रश्न / Question not attempted"
4. 360-डिग्री विस्तृत व्याख्या: चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (इसी हूबहू वर्टिकल साँचे में प्रश्न बनाएं):

प्रश्न 1: भारतीय संविधान की प्रस्तावना (Preamble) के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:
1. 42वें संविधान संशोधन अधिनियम, 1976 द्वारा प्रस्तावना में 'समाजवादी', 'पंथनिरपेक्ष' और 'अखंडता' शब्द जोड़े गए।
2. केशवानंद भारती बनाम केरल राज्य वाद (1973) में सर्वोच्च न्यायालय ने प्रस्तावना को संविधान का अभिन्न अंग माना।
3. प्रस्तावना में निहित स्वतंत्रता, समता और बंधुत्व के आदर्श फ्रांसीसी क्रांति (1789) से प्रेरित हैं।
उपर्युक्त कथनों में से कौन-सा/से सही है/हैं?
With reference to the Preamble of the Indian Constitution, consider the following statements:
1. The 42nd Constitutional Amendment Act, 1976 added the words 'Socialist', 'Secular', and 'Integrity' to the Preamble.
2. In the Kesavananda Bharati vs. State of Kerala case (1973), the Supreme Court held the Preamble to be an integral part of the Constitution.
3. The ideals of liberty, equality, and fraternity in the Preamble are inspired by the French Revolution (1789).
Which of the statements given above is/are correct?
A. केवल 1 और 2 / 1 and 2 only
B. केवल 2 और 3 / 2 and 3 only
C. 1, 2 और 3 / 1, 2 and 3
D. केवल 1 और 3 / 1 and 3 only
E. अनुत्तरित प्रश्न / Question not attempted
उत्तर: C
विस्तृत व्याख्या:
विकल्प A (केवल 1 और 2) अधूरा है क्योंकि कथन 3 भी पूर्णतः सत्य है। भारतीय संविधान की प्रस्तावना में उल्लिखित सामाजिक, आर्थिक और राजनीतिक न्याय के आदर्श 1917 की रूसी क्रांति से लिए गए हैं, जबकि स्वतंत्रता, समता और बंधुत्व के आदर्श 1789 की फ्रांसीसी क्रांति से प्रेरित हैं। NCERT कक्षा 11 की 'भारत का संविधान: सिद्धांत और व्यवहार' पुस्तक में यह अंतर स्पष्ट रूप से वर्णित है। / Option A (1 and 2 only) is incomplete because Statement 3 is also completely accurate. While the ideals of social, economic, and political justice in the Preamble were drawn from the Russian Revolution of 1917, the ideals of liberty, equality, and fraternity were inspired by the French Revolution of 1789. This distinction is explicitly highlighted in the NCERT Class XI Political Science textbook.

विकल्प B (केवल 2 और 3) अधूरा है क्योंकि कथन 1 भी पूर्णतः सत्य है। स्वर्ण सिंह समिति की सिफारिशों पर पारित 42वें संविधान संशोधन अधिनियम, 1976 (जिसे लघु संविधान भी कहा जाता है) द्वारा प्रस्तावना में अब तक केवल एक बार संशोधन किया गया है, जिसके माध्यम से 'समाजवादी', 'पंथनिरपेक्ष' और 'अखंडता' तीन नए शब्द जोड़े गए। / Option B (2 and 3 only) is incomplete because Statement 1 is also valid. Based on the Swaran Singh Committee recommendations, the 42nd Constitutional Amendment Act of 1976 (often called the Mini-Constitution) amended the Preamble for the only time so far, inserting the three terms 'Socialist', 'Secular', and 'Integrity'.

विकल्प C (1, 2 और 3) पूर्णतः सही उत्तर है। बेरुबारी संघ मामले (1960) में सर्वोच्च न्यायालय ने कहा था कि प्रस्तावना संविधान का भाग नहीं है, किंतु 1973 के ऐतिहासिक केशवानंद भारती मामले में 13 न्यायाधीशों की पीठ ने उस निर्णय को पलटते हुए स्पष्ट किया कि प्रस्तावना संविधान का अभिन्न अंग है और इसमें 'मूल ढांचे' (Basic Structure) को नष्ट किए बिना संशोधन किया जा सकता है। / Option C (1, 2 and 3) is the completely correct answer. Although the Supreme Court in the Berubari Union case (1960) initially held that the Preamble was not part of the Constitution, the landmark 13-judge bench in the Kesavananda Bharati case (1973) overruled it, affirming that the Preamble is an integral part of the Constitution and can be amended without altering its 'Basic Structure'.

विकल्प D (केवल 1 और 3) गलत है क्योंकि कथन 2 भी पूर्णतः सही है। इसके अतिरिक्त 1995 के एलआईसी ऑफ इंडिया मामले में भी सर्वोच्च न्यायालय ने पुनः दोहराया कि प्रस्तावना संविधान का आंतरिक हिस्सा है, यद्यपि यह न्यायालय में प्रवर्तनीय (Justiciable) नहीं है। / Option D (1 and 3 only) is incorrect because Statement 2 is also true. Furthermore, in the LIC of India case (1995), the Supreme Court reiterated that the Preamble is an integral part of the Constitution, though its provisions are non-justiciable in a court of law.

अब नीचे दिए गए विषय/सामग्री पर प्रश्न तैयार करें:`,
  },
  {
    id: "BIHAR_STET_EXAM",
    category: "BIHAR",
    label: "Bihar STET (Paper 1 & Paper 2 - BSEB CBT पैटर्न)",
    matchKeywords: ["stet", "bihar stet", "bseb"],
    optionCount: 4,
    totalQuestions: 150,
    durationMinutes: 150,
    negativeMark: 0,
    latestSyllabusHighlights: [
      "कुल 150 प्रश्न (150 अंक): निर्दिष्ट विषय 100 अंक + शिक्षण कला एवं अन्य दक्षता 50 अंक",
      "4 विकल्प (A, B, C, D) एवं कोई नेगेटिव मार्किंग नहीं (CBT ऑनलाइन मोड)",
      "शिक्षण कला, पाठ योजना, सूक्ष्म शिक्षण, ब्लूम टैक्सोनॉमी व मूल्यांकन पर विशेष जोर",
    ],
    dominantQuestionStyles: [
      "शैली 1: विषय-विशेषज्ञता व अवधारणात्मक प्रश्न (100 प्रश्न)",
      "शैली 2: शिक्षण कला एवं कक्षा-परिस्थिति आधारित प्रश्न (30 प्रश्न)",
      "शैली 3: वर्टिकल सुमेलित जोड़े (शिक्षण विधियाँ व मनोवैज्ञानिक)",
    ],
    geminiPrompt: `तुम बिहार विद्यालय परीक्षा समिति (BSEB - Bihar STET Paper 1 & 2) के विशेषज्ञ प्रश्न-निर्माता हो। नीचे दिए गए विषय से STET के नवीनतम CBT पैटर्न पर द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम:
1. उत्तरों का रैंडम वितरण: उत्तरों को पूरी तरह रैंडम क्रम में रखें (जैसे: B, D, A, C, A, D, B, C...)।
2. वर्टिकल सूची: सभी कथन व सुमेलित जोड़े हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें।
3. विकल्प: 4 विकल्प (A, B, C, D) लिखें (प्रत्येक विकल्प में हिंदी / English दोनों हों)।
4. 360-डिग्री व्याख्या: चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप:

प्रश्न 1: सूक्ष्म शिक्षण (Micro-Teaching) चक्र के भारतीय प्रतिमान (NCERT मानक) के संदर्भ में निम्नलिखित चरणों का सही क्रम क्या है?
1. पाठ योजना निर्माण (Plan)
2. शिक्षण (Teach)
3. प्रतिपुष्टि (Feedback)
4. पुनः पाठ योजना (Re-plan)
5. पुनः शिक्षण (Re-teach)
6. पुनः प्रतिपुष्टि (Re-feedback)
With reference to the Indian model (NCERT standard) of the Micro-Teaching cycle, what is the correct sequence of the following steps?
1. Plan
2. Teach
3. Feedback
4. Re-plan
5. Re-teach
6. Re-feedback
A. 1 - 2 - 3 - 4 - 5 - 6 (कुल 36 मिनट) / 1 - 2 - 3 - 4 - 5 - 6 (Total 36 minutes)
B. 1 - 3 - 2 - 4 - 6 - 5 (कुल 30 मिनट) / 1 - 3 - 2 - 4 - 6 - 5 (Total 30 minutes)
C. 2 - 1 - 3 - 5 - 4 - 6 (कुल 40 मिनट) / 2 - 1 - 3 - 5 - 4 - 6 (Total 40 minutes)
D. 1 - 2 - 4 - 3 - 5 - 6 (कुल 45 मिनट) / 1 - 2 - 4 - 3 - 5 - 6 (Total 45 minutes)
उत्तर: A
विस्तृत व्याख्या:
विकल्प A (1 - 2 - 3 - 4 - 5 - 6, कुल 36 मिनट) पूर्णतः सही उत्तर है। सूक्ष्म शिक्षण का विकास 1963 में स्टैनफोर्ड विश्वविद्यालय में ड्वाइट डब्ल्यू. एलन (Dwight W. Allen) द्वारा किया गया था। भारत में NCERT द्वारा निर्धारित मानक चक्र कुल 36 मिनट का होता है, जिसमें शिक्षण (6 मिनट), प्रतिपुष्टि (6 मिनट), पुनः पाठ योजना (12 मिनट), पुनः शिक्षण (6 मिनट) और पुनः प्रतिपुष्टि (6 मिनट) शामिल हैं, जबकि प्रारंभिक पाठ योजना कक्षा से पूर्व तैयार की जाती है। / Option A (1 - 2 - 3 - 4 - 5 - 6, Total 36 minutes) is the completely correct answer. Micro-teaching was developed in 1963 at Stanford University by Dwight W. Allen. In India, the standard NCERT micro-teaching cycle spans 36 minutes, comprising Teach (6 min), Feedback (6 min), Re-plan (12 min), Re-teach (6 min), and Re-feedback (6 min), while the initial lesson plan is prepared beforehand.

विकल्प B गलत है क्योंकि इसमें शिक्षण (Teach) से पहले ही प्रतिपुष्टि (Feedback) को रख दिया गया है, जो तार्किक रूप से असंभव है। प्रतिपुष्टि हमेशा शिक्षण प्रदर्शन के अवलोकन के बाद ही पर्यवेक्षक या सहपाठियों द्वारा दी जाती है ताकि छात्राध्यापक अपनी शिक्षण कौशल की त्रुटियों को पहचान सके। / Option B is incorrect because it places Feedback before Teach, which is pedagogically impossible. Constructive feedback can only be provided by the supervisor or peers after observing the actual teaching demonstration so that the pupil-teacher can identify areas for skill refinement.


  // ==================== भाग 6: BSSC CGL-4 (सचिवालय सहायक) एवं BSSC Inter Level ====================
  {
    id: "BSSC_CGL_INTER",
    category: "BIHAR",
    label: "BSSC CGL-4 (सचिवालय सहायक) & BSSC Inter Level",
    matchKeywords: ["bssc", "cgl-4", "cgl 4", "inter level", "सचिवालय सहायक"],
    optionCount: 4,
    totalQuestions: 150,
    durationMinutes: 135,
    negativeMark: 0.25,
    latestSyllabusHighlights: [
      "कुल 150 प्रश्न (600 अंक — प्रत्येक सही उत्तर पर 4 अंक, गलत उत्तर पर 1 अंक कटौती यानी 1/4 नेगेटिव मार्किंग)",
      "4 विकल्प (A, B, C, D) एवं 2 घंटा 15 मिनट का समय",
      "सामान्य अध्ययन (50 प्रश्न), सामान्य विज्ञान एवं गणित (50 प्रश्न), मानसिक क्षमता/रीज़निंग (50 प्रश्न)",
      "पड़ोसी देशों का इतिहास-राजधानी-मुद्रा, पंचायती राज, बिहार विशेष, करेंट अफेयर्स एवं व्यावहारिक विज्ञान पर विशेष ज़ोर",
    ],
    dominantQuestionStyles: [
      "शैली 1: पड़ोसी देशों, पंचायती राज एवं बिहार विशेष पर वर्टिकल सुमेलित जोड़े (Match List-I & II)",
      "शैली 2: सामान्य अध्ययन व करेंट अफेयर्स पर बहु-कथन प्रश्न (वर्टिकल क्रम में)",
      "शैली 3: दैनिक जीवन से जुड़े सामान्य विज्ञान और तार्किक प्रश्न",
    ],
    geminiPrompt: `तुम BSSC (बिहार कर्मचारी चयन आयोग - CGL-4 एवं Inter Level) के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से BSSC के नवीनतम पैटर्न पर अत्यंत स्तरीय द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम (इनका अक्षरशः पालन करें):
1. उत्तरों का रैंडम वितरण (Mandatory): सभी प्रश्नों के उत्तर कभी भी लगातार एक ही विकल्प (जैसे 1 से 50 तक A या B) न रखें। उत्तरों को पूरी तरह रैंडम और संतुलित क्रम में रखें (जैसे: D, B, A, C, B, D, A, C...)।
2. वर्टिकल सूची: सभी कथन तथा सुमेलित करने वाले जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें, कभी भी एक ही लाइन में आड़ा (Horizontal) न लिखें।
3. विकल्प: 4 विकल्प (A, B, C, D) लिखें (प्रत्येक विकल्प में हिंदी / English दोनों हों)।
4. 360-डिग्री विस्तृत व्याख्या (~100 शब्द हिंदी + ~100 शब्द English प्रति विकल्प): चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (इसी हूबहू वर्टिकल साँचे में हर प्रश्न बनाएं):

[शैली 1: वर्टिकल सुमेलित जोड़े (Match List-I & List-II) नमूना]
प्रश्न 1: सूची-I (भारत के पड़ोसी देश) को सूची-II (उनकी राष्ट्रीय संसद के नाम) से सुमेलित कीजिए:
सूची-I:
(a) भूटान
(b) म्यांमार
(c) मालदीव
(d) नेपाल
सूची-II:
1. प्यिथु ह्लुताव (Pyithu Hluttaw)
2. मजलिस (Majlis)
3. राष्ट्रीय पंचायत / संघीय संसद (Federal Parliament)
4. त्सोगडू (Tshogdu)
कूट:
Match List-I (Neighbouring Countries of India) with List-II (Names of their National Parliaments):
List-I:
(a) Bhutan
(b) Myanmar
(c) Maldives
(d) Nepal
List-II:
1. Pyithu Hluttaw
2. Majlis
3. Federal Parliament (Rashtriya Panchayat)
4. Tshogdu
Codes:
A. a-4, b-2, c-1, d-3 / a-4, b-2, c-1, d-3
B. a-3, b-1, c-2, d-4 / a-3, b-1, c-2, d-4
C. a-1, b-4, c-2, d-3 / a-1, b-4, c-2, d-3
D. a-4, b-1, c-2, d-3 / a-4, b-1, c-2, d-3
उत्तर: D
विस्तृत व्याख्या:
विकल्प A गलत है क्योंकि इसमें म्यांमार (b) को मजलिस से और मालदीव (c) को प्यिथु ह्लुताव से जोड़ दिया गया है। मालदीव की एकसदनीय संसद का नाम 'पीपुल्स मजलिस' है तथा इसकी राजधानी माले और मुद्रा मालदीवियन रूफिया है। BSSC की परीक्षाओं में भारत के पड़ोसी देशों की राजधानी, मुद्रा, राष्ट्रीय खेल और संसद से जुड़े प्रश्न सिलेबस का अनिवार्य हिस्सा हैं। / Option A is incorrect because it mismatches Myanmar (b) with Majlis and Maldives (c) with Pyithu Hluttaw. The unicameral legislature of the Maldives is known as the 'People's Majlis', with Male as its capital and the Maldivian Rufiyaa as its currency. Facts regarding capitals, currencies, national sports, and parliaments of India's neighbouring countries are explicitly prescribed in the BSSC syllabus.

विकल्प B गलत है क्योंकि इसमें भूटान (a) और नेपाल (d) के संसदों के नाम आपस में बदल दिए गए हैं। नेपाल की संघीय संसद में दो सदन होते हैं—प्रतिनिधि सभा (निचला सदन) और राष्ट्रीय सभा (उच्च सदन), जबकि राजशाही के दौर में इसे राष्ट्रीय पंचायत कहा जाता था। नेपाल की राजधानी काठमांडू और मुद्रा नेपाली रुपया है। / Option B is incorrect because it interchanges the parliaments of Bhutan (a) and Nepal (d). Nepal's Federal Parliament consists of two chambers—the House of Representatives and the National Assembly—historically known as Rashtriya Panchayat, with Kathmandu as its capital and Nepalese Rupee as its currency.

विकल्प C गलत है क्योंकि इसमें भूटान (a) को प्यिथु ह्लुताव से और म्यांमार (b) को त्सोगडू से जोड़ दिया गया है। म्यांमार (पूर्व नाम बर्मा) की विधायिका को प्यिथु ह्लुताव (Assembly of the Union) कहा जाता है; इसकी वर्तमान राजधानी नेपीडॉ (Naypyidaw) और मुद्रा क्यात (Kyat) है। भारत के चार राज्य (अरुणाचल प्रदेश, नागालैंड, मणिपुर और मिजोरम) म्यांमार के साथ 1,643 किमी लंबी सीमा साझा करते हैं। / Option C is incorrect because it swaps Bhutan (a) and Myanmar (b). Myanmar's legislature is called Pyithu Hluttaw, its capital is Naypyidaw, and its currency is the Kyat. Four Indian states—Arunachal Pradesh, Nagaland, Manipur, and Mizoram—share a 1,643 km border with Myanmar.

विकल्प D (a-4, b-1, c-2, d-3) पूर्णतः सही उत्तर है। भूटान की राष्ट्रीय सभा को त्सोगडू (Tshogdu) कहा जाता है, जिसकी राजधानी थिम्पू और मुद्रा नोंग्त्रुम (Ngultrum) है। म्यांमार की संसद प्यिथु ह्लुताव है, मालदीव की संसद मजलिस है, और नेपाल की संसद को संघीय संसद/राष्ट्रीय पंचायत के रूप में जाना जाता है। ये चारों भारत के प्रमुख पड़ोसी देश हैं। / Option D (a-4, b-1, c-2, d-3) is the completely correct answer. Bhutan's National Assembly is called Tshogdu (capital Thimphu, currency Ngultrum), Myanmar's legislature is Pyithu Hluttaw, Maldives' parliament is the Majlis, and Nepal's legislature is the Federal Parliament (historically Rashtriya Panchayat).

[शैली 2: कथन-आधारित नमूना]
प्रश्न 2: भारतीय संविधान में पंचायती राज व्यवस्था (73वां संविधान संशोधन अधिनियम, 1992) के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:
1. यह अधिनियम 24 अप्रैल 1993 को संपूर्ण भारत में लागू हुआ, इसलिए प्रतिवर्ष 24 अप्रैल को राष्ट्रीय पंचायती राज दिवस मनाया जाता है।
2. संविधान के भाग-IX में अनुच्छेद 243 से 243-O तक पंचायतों से संबंधित प्रावधान शामिल किए गए हैं।
3. बिहार देश का पहला राज्य है जिसने पंचायती राज संस्थाओं में महिलाओं के लिए 50% आरक्षण का प्रावधान लागू किया।
उपर्युक्त कथनों में से कौन-सा/से सही है/हैं?
With reference to the Panchayati Raj System (73rd Constitutional Amendment Act, 1992) in India, consider the following statements:
1. This Act came into force on 24 April 1993, which is why National Panchayati Raj Day is celebrated annually on 24 April.
2. Part-IX of the Constitution incorporates provisions relating to Panchayats from Articles 243 to 243-O.
3. Bihar became the first state in India to implement 50% reservation for women in Panchayati Raj Institutions.
Which of the statements given above is/are correct?
A. केवल 1 और 2 / 1 and 2 only
B. 1, 2 और 3 / 1, 2 and 3
C. केवल 2 और 3 / 2 and 3 only
D. केवल 1 और 3 / 1 and 3 only
उत्तर: B
विस्तृत व्याख्या:
विकल्प A (केवल 1 और 2) अधूरा है क्योंकि कथन 3 भी पूर्णतः सत्य है। बिहार पंचायती राज अधिनियम, 2006 के माध्यम से बिहार भारत का पहला राज्य बना जिसने ग्राम पंचायत से लेकर जिला परिषद तक सभी स्तरों पर महिलाओं को 50 प्रतिशत आरक्षण प्रदान किया। BSSC सचिवालय सहायक और इंटर लेवल परीक्षाओं में पंचायती राज से कम से कम 2 से 3 प्रश्न अवश्य पूछे जाते हैं। / Option A (1 and 2 only) is incomplete because Statement 3 is also completely accurate. Through the Bihar Panchayati Raj Act, 2006, Bihar became the first state in India to grant 50% reservation for women across all three tiers of Panchayati Raj Institutions. Panchayati Raj is a mandatory topic yielding 2–3 questions in every BSSC exam.

विकल्प B (1, 2 और 3) पूर्णतः सही उत्तर है। बलवंत राय मेहता समिति (1957) की त्रिस्तरीय पंचायती राज की सिफारिश के बाद पी. वी. नरसिम्हा राव सरकार द्वारा पारित 73वां संविधान संशोधन अधिनियम 24 अप्रैल 1993 से प्रभावी हुआ। इसके द्वारा संविधान में 11वीं अनुसूची जोड़ी गई, जिसमें पंचायतों के कार्यक्षेत्र के अंतर्गत कुल 29 विषय रखे गए हैं। / Option B (1, 2 and 3) is the completely correct answer. Following the three-tier recommendation of the Balwant Rai Mehta Committee (1957), the 73rd Amendment Act came into effect on 24 April 1993. It added Part-IX (Articles 243 to 243-O) and the 11th Schedule containing 29 functional subjects for Panchayats.

विकल्प C (केवल 2 और 3) गलत है क्योंकि कथन 1 भी पूर्णतः सत्य है। भारत में आधुनिक पंचायती राज व्यवस्था का औपचारिक उद्घाटन प्रधानमंत्री पंडित जवाहरलाल नेहरू द्वारा 2 अक्टूबर 1959 को राजस्थान के नागौर जिले के बगदरी गाँव में किया गया था, तथा 11 अक्टूबर 1959 को आंध्र प्रदेश दूसरा राज्य बना जिसने इसे लागू किया। / Option C (2 and 3 only) is incorrect because Statement 1 is also valid. Modern Panchayati Raj in India was formally inaugurated by Prime Minister Jawaharlal Nehru on 2 October 1959 at Bagdari village in Nagaur district of Rajasthan, followed by Andhra Pradesh on 11 October 1959.

विकल्प D (केवल 1 और 3) गलत है क्योंकि कथन 2 भी पूर्णतः सही है। अनुच्छेद 243-D पंचायतों में अनुसूचित जाति, अनुसूचित जनजाति और महिलाओं के लिए स्थानों के आरक्षण से संबंधित है, अनुच्छेद 243-I राज्य वित्त आयोग के गठन का प्रावधान करता है, तथा अनुच्छेद 243-K राज्य निर्वाचन आयोग की शक्तियों का वर्णन करता है। / Option D (1 and 3 only) is incorrect because Statement 2 is also true. Article 243-D deals with reservation of seats in Panchayats, Article 243-I mandates the constitution of a State Finance Commission every five years, and Article 243-K provides for the State Election Commission.

अब नीचे दिए गए विषय/सामग्री पर प्रश्न तैयार करें:`,
  },

  // ==================== भाग 7: Bihar Police SI (दरोगा), Prohibition SI & Constable ====================
  {
    id: "BIHAR_POLICE_SI_CONSTABLE",
    category: "BIHAR",
    label: "Bihar Police SI (दरोगा), Prohibition SI & Constable",
    matchKeywords: ["police", "si", "दरोगा", "prohibition", "constable", "bpssc", "csbc", "daroga"],
    optionCount: 4,
    totalQuestions: 100,
    durationMinutes: 120,
    negativeMark: 0.2,
    latestSyllabusHighlights: [
      "कुल 100 प्रश्न (200 अंक), समय 2 घंटे, 4 विकल्प (A, B, C, D), 0.2 अंक की नेगेटिव मार्किंग (BPSSC दरोगा पैटर्न)",
      "इतिहास, भूगोल, राजव्यवस्था, अर्थव्यवस्था, सामान्य विज्ञान, करेंट अफेयर्स और बिहार विशेष (5–7 प्रश्न गणित/रीज़निंग)",
      "मुख्य व प्रारंभिक परीक्षा में वर्टिकल सुमेलित जोड़े (Match List-I & II) एवं कथन-आधारित प्रश्नों की विशेष शैली",
    ],
    dominantQuestionStyles: [
      "शैली 1: वर्टिकल सुमेलित जोड़े (Match List-I with List-II) — दरोगा विशेष शैली",
      "शैली 2: भारतीय संविधान एवं आधुनिक भारत के बहु-कथन प्रश्न (वर्टिकल क्रम में)",
      "शैली 3: विश्व भूगोल, भौतिक-जीव विज्ञान एवं नवीनतम करेंट अफेयर्स के विश्लेषणात्मक प्रश्न",
    ],
    geminiPrompt: `तुम BPSSC (बिहार पुलिस अवर निरीक्षक / दरोगा एवं मद्य निषेध SI) तथा CSBC के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से बिहार दरोगा (SI) के नवीनतम पैटर्न पर द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम (इनका अक्षरशः पालन करें):
1. उत्तरों का रैंडम वितरण (Mandatory): सभी प्रश्नों के उत्तर कभी भी लगातार एक ही विकल्प (जैसे 1 से 50 तक A या B) न रखें। उत्तरों को पूरी तरह रैंडम और संतुलित क्रम में रखें (जैसे: C, A, D, B, C, B, D, A...)।
2. वर्टिकल सूची: सभी कथन तथा सुमेलित करने वाले जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें, कभी भी एक ही लाइन में आड़ा (Horizontal) न लिखें।
3. विकल्प: 4 विकल्प (A, B, C, D) लिखें (प्रत्येक विकल्प में हिंदी / English दोनों हों)।
4. 360-डिग्री विस्तृत व्याख्या (~100 शब्द हिंदी + ~100 शब्द English प्रति विकल्प): चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (इसी हूबहू वर्टिकल साँचे में हर प्रश्न बनाएं):

[शैली 1: वर्टिकल सुमेलित जोड़े (Match List-I & List-II) — दरोगा विशेष नमूना]
प्रश्न 1: सूची-I (प्रमुख राष्ट्रीय उद्यान / बाघ अभयारण्य) को सूची-II (संबंधित राज्य) से सुमेलित कीजिए:
सूची-I:
(a) वाल्मीकि राष्ट्रीय उद्यान
(b) नामदफा राष्ट्रीय उद्यान
(c) सिमलीपाल राष्ट्रीय उद्यान
(d) बांदीपुर राष्ट्रीय उद्यान
सूची-II:
1. ओडिशा
2. कर्नाटक
3. बिहार
4. अरुणाचल प्रदेश
कूट:
Match List-I (Major National Parks / Tiger Reserves) with List-II (Respective States):
List-I:
(a) Valmiki National Park
(b) Namdapha National Park
(c) Simlipal National Park
(d) Bandipur National Park
List-II:
1. Odisha
2. Karnataka
3. Bihar
4. Arunachal Pradesh
Codes:
A. a-3, b-1, c-4, d-2 / a-3, b-1, c-4, d-2
B. a-4, b-3, c-1, d-2 / a-4, b-3, c-1, d-2
C. a-3, b-4, c-1, d-2 / a-3, b-4, c-1, d-2
D. a-2, b-4, c-1, d-3 / a-2, b-4, c-1, d-3
उत्तर: C
विस्तृत व्याख्या:
विकल्प A गलत है क्योंकि इसमें नामदफा राष्ट्रीय उद्यान (b) को ओडिशा से और सिमलीपाल (c) को अरुणाचल प्रदेश से जोड़ दिया गया है। नामदफा राष्ट्रीय उद्यान भारत के सबसे पूर्वी राज्य अरुणाचल प्रदेश के चांगलांग जिले में स्थित है, जो उड़ने वाली गिलहरी (Flying Squirrel) और चार बड़ी बिल्लियों (बाघ, तेंदुआ, हिम तेंदुआ, धूमिल तेंदुआ) के आवास के लिए विश्व प्रसिद्ध है। / Option A is incorrect because it mismatches Namdapha National Park (b) with Odisha and Simlipal (c) with Arunachal Pradesh. Namdapha National Park is situated in Changlang district of Arunachal Pradesh and is globally renowned as the only park housing all four big cat species—tiger, leopard, snow leopard, and clouded leopard—alongside the endemic flying squirrel.

विकल्प B गलत है क्योंकि इसमें वाल्मीकि राष्ट्रीय उद्यान (a) को अरुणाचल प्रदेश से जोड़ दिया गया है। वाल्मीकि राष्ट्रीय उद्यान एवं बाघ अभयारण्य बिहार का एकमात्र राष्ट्रीय उद्यान है, जो पश्चिमी चंपारण जिले में गंडक नदी के तट पर भारत-नेपाल सीमा के समीप स्थित है। बिहार दरोगा परीक्षा में राष्ट्रीय उद्यानों और बाघ अभयारण्यों के सुमेलित जोड़े बार-बार पूछे जाते हैं। / Option B is incorrect because it mismatches Valmiki National Park (a) with Arunachal Pradesh. Located in West Champaran district along the Gandak River near the Indo-Nepal border, Valmiki National Park and Tiger Reserve is Bihar's sole national park and a frequent subject in BPSSC Daroga exams.

विकल्प C (a-3, b-4, c-1, d-2) पूर्णतः सही उत्तर है। वाल्मीकि राष्ट्रीय उद्यान बिहार (पश्चिमी चंपारण) में है, नामदफा अरुणाचल प्रदेश में स्थित है, सिमलीपाल बायोस्फीयर रिजर्व व राष्ट्रीय उद्यान ओडिशा के मयूरभंज जिले में है, तथा बांदीपुर राष्ट्रीय उद्यान कर्नाटक में नीलगिरि बायोस्फीयर रिजर्व का अभिन्न हिस्सा है। / Option C (a-3, b-4, c-1, d-2) is the completely correct answer. Valmiki National Park is in Bihar, Namdapha is in Arunachal Pradesh, Simlipal National Park and Biosphere Reserve is in Mayurbhanj district of Odisha, and Bandipur National Park forms a vital part of the Nilgiri Biosphere Reserve in Karnataka.

विकल्प D गलत है क्योंकि इसमें वाल्मीकि राष्ट्रीय उद्यान (a) और बांदीपुर (d) के राज्यों को आपस में बदल दिया गया है। कर्नाटक में बांदीपुर के अलावा नागरहोल, बन्नेरघट्टा, कुद्रेमुख और अंशी (काली) राष्ट्रीय उद्यान भी स्थित हैं, जो हाथियों और बाघों के संरक्षण के लिए जाने जाते हैं। / Option D is incorrect because it swaps the states of Valmiki (a) and Bandipur (d). Besides Bandipur, Karnataka is home to Nagarhole, Bannerghatta, Kudremukh, and Anshi (Kali) National Parks, all playing crucial roles in Project Tiger and Project Elephant.

[शैली 2: कथन-आधारित संवैधानिक व ऐतिहासिक नमूना]
प्रश्न 2: भारतीय संविधान में 'आपातकालीन उपबंधों' (भाग-XVIII) के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:
1. अनुच्छेद 352 के तहत युद्ध, बाह्य आक्रमण या सशस्त्र विद्रोह के आधार पर राष्ट्रीय आपातकाल की उद्घोषणा की जा सकती है।
2. 44वें संविधान संशोधन अधिनियम, 1978 द्वारा 'आंतरिक अशांति' शब्द के स्थान पर 'सशस्त्र विद्रोह' शब्द जोड़ा गया।
3. राष्ट्रीय आपातकाल के दौरान भी अनुच्छेद 20 और अनुच्छेद 21 द्वारा प्रदत्त मूल अधिकार निलंबित नहीं किए जा सकते।
उपर्युक्त कथनों में से कौन-सा/से सही है/हैं?
With reference to 'Emergency Provisions' (Part-XVIII) in the Indian Constitution, consider the following statements:
1. Under Article 352, a National Emergency can be proclaimed on the grounds of war, external aggression, or armed rebellion.
2. The 44th Constitutional Amendment Act, 1978 substituted the words 'armed rebellion' for 'internal disturbance'.
3. Even during a National Emergency, Fundamental Rights guaranteed under Articles 20 and 21 cannot be suspended.
Which of the statements given above is/are correct?
A. 1, 2 और 3 / 1, 2 and 3
B. केवल 1 और 2 / 1 and 2 only
C. केवल 2 और 3 / 2 and 3 only
D. केवल 1 और 3 / 1 and 3 only
उत्तर: A
विस्तृत व्याख्या:
विकल्प A (1, 2 और 3) पूर्णतः सही उत्तर है। संविधान के भाग-XVIII (अनुच्छेद 352 से 360) में तीन प्रकार के आपातकाल—राष्ट्रीय आपातकाल (अनुच्छेद 352), राष्ट्रपति शासन (अनुच्छेद 356) और वित्तीय आपातकाल (अनुच्छेद 360)—का प्रावधान है। 44वें संशोधन (1978) ने यह सुनिश्चित किया कि अनुच्छेद 359 के तहत भी अनुच्छेद 20 (अपराधों के लिए दोषसिद्धि के संबंध में संरक्षण) और अनुच्छेद 21 (प्राण एवं दैहिक स्वतंत्रता) कभी निलंबित नहीं होंगे। / Option A (1, 2 and 3) is the completely correct answer. Part-XVIII (Articles 352 to 360) provides for National Emergency (Art. 352), President's Rule (Art. 356), and Financial Emergency (Art. 360). The 44th Amendment Act (1978) replaced 'internal disturbance' with 'armed rebellion' and mandated under Article 359 that Articles 20 and 21 can never be suspended during an emergency.

विकल्प B (केवल 1 और 2) अधूरा है क्योंकि कथन 3 भी पूर्णतः सत्य है। भारत में अब तक तीन बार (1962 चीन युद्ध, 1971 पाकिस्तान युद्ध, और 1975 आंतरिक अशांति) राष्ट्रीय आपातकाल लगाया जा चुका है, जबकि अनुच्छेद 360 के तहत वित्तीय आपातकाल आज तक एक बार भी लागू नहीं हुआ है। / Option B (1 and 2 only) is incomplete because Statement 3 is also completely valid. National Emergency has been proclaimed three times in India (1962, 1971, and 1975), whereas Financial Emergency under Article 360 has never been imposed to date.

विकल्प C (केवल 2 और 3) गलत है क्योंकि कथन 1 भी पूर्णतः सत्य है। राष्ट्रीय आपातकाल की उद्घोषणा जारी होने के एक माह के भीतर संसद के दोनों सदनों द्वारा विशेष बहुमत (कुल सदस्य संख्या का बहुमत तथा उपस्थित एवं मतदान करने वाले सदस्यों का दो-तिहाई बहुमत) से अनुमोदित होना अनिवार्य है। / Option C (2 and 3 only) is incorrect because Statement 1 is also accurate. A proclamation of National Emergency must be approved by both Houses of Parliament within one month by a special majority (majority of total membership and two-thirds of members present and voting).

विकल्प D (केवल 1 और 3) गलत है क्योंकि कथन 2 भी सत्य है। मोरारजी देसाई के नेतृत्व वाली जनता पार्टी सरकार ने 1975 के आपातकाल के दुरुपयोग को रोकने हेतु 44वां संशोधन अधिनियम, 1978 पारित किया, जिसमें मंत्रिमंडल की लिखित सिफारिश को भी राष्ट्रपति के लिए अनिवार्य बनाया गया। / Option D (1 and 3 only) is incorrect because Statement 2 is also true. The Janata Party government enacted the 44th Amendment Act, 1978 to prevent misuse of emergency powers, making the written recommendation of the Union Cabinet mandatory before the President issues a proclamation.

अब नीचे दिए गए विषय/सामग्री पर इसी वर्टिकल प्रारूप, रैंडम उत्तर क्रम और 360-डिग्री व्याख्या के साथ प्रश्न तैयार करें:`,
  },

  
  // ==================== भाग 8: UPSC Civil Services (IAS / IPS Prelims) ====================
  {
    id: "UPSC_CSE_PRELIMS",
    category: "CENTRAL_UPSC",
    label: "UPSC Civil Services (IAS / IPS Prelims)",
    matchKeywords: ["upsc", "ias", "ips", "civil services", "cse"],
    optionCount: 4,
    totalQuestions: 100,
    durationMinutes: 120,
    negativeMark: 0.33,
    latestSyllabusHighlights: [
      "GS Paper-I: कुल 100 प्रश्न (200 अंक), समय 2 घंटे, 4 विकल्प (A, B, C, D), 1/3 (0.33) नेगेटिव मार्किंग",
      "नवीनतम Elimination-Proof युग्म पैटर्न: 'उपर्युक्त में से कितने युग्म सही सुमेलित हैं? (केवल एक / केवल दो / सभी तीन / कोई नहीं)'",
      "कथन-I और कथन-II (Assertion-Explanation Style): क्या कथन-II, कथन-I की सही व्याख्या करता है?",
      "राजव्यवस्था, अर्थव्यवस्था (RBI/बजट/बैंकिंग), पर्यावरण-पारिस्थितिकी, विज्ञान-प्रौद्योगिकी एवं आधुनिक इतिहास",
    ],
    dominantQuestionStyles: [
      "शैली 1: युग्म-आधारित प्रश्न (Only one / Only two / All three / None — वर्टिकल सूची)",
      "शैली 2: कथन-I और कथन-II (व्याख्या आधारित विश्लेषणात्मक प्रश्न — वर्टिकल क्रम में)",
      "शैली 3: समसामयिक व अवधारणात्मक अनुप्रयोग (Applied Concept & Current Affairs Linkage)",
    ],
    geminiPrompt: `तुम UPSC (संघ लोक सेवा आयोग - Civil Services IAS Prelims) के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से UPSC के नवीनतम पैटर्न पर अत्यंत विश्लेषणात्मक द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम (इनका अक्षरशः पालन करें):
1. उत्तरों का रैंडम वितरण (Mandatory): सभी प्रश्नों के उत्तर कभी भी लगातार एक ही विकल्प (जैसे 1 से 50 तक A या B) न रखें। उत्तरों को पूरी तरह रैंडम और संतुलित क्रम में रखें (जैसे: B, C, A, D, C, A, B, D...)।
2. वर्टिकल सूची: सभी युग्म (Pairs) तथा कथन (Statement-I / Statement-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें, कभी भी एक ही लाइन में आड़ा (Horizontal) न लिखें।
3. विकल्प: 4 विकल्प (A, B, C, D) लिखें (प्रत्येक विकल्प में हिंदी / English दोनों हों)।
4. 360-डिग्री विस्तृत व्याख्या (~100 शब्द हिंदी + ~100 शब्द English प्रति विकल्प/युग्म): चारों विकल्पों की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (इसी हूबहू वर्टिकल साँचे में हर प्रश्न बनाएं):

[शैली 1: युग्म-आधारित (Elimination-Proof Pairs) नमूना]
प्रश्न 1: निम्नलिखित युग्मों पर विचार कीजिए:
युग्म (आर्द्रभूमि / रामसर स्थल — अवस्थिति):
1. काबर ताल (कांवर झील) — बिहार
2. लोकटक झील — मणिपुर
3. चिल्का झील — आंध्र प्रदेश
उपर्युक्त युग्मों में से कितने सही सुमेलित हैं?
Consider the following pairs:
Pairs (Wetland / Ramsar Site — Location):
1. Kabartal (Kanwar Lake) — Bihar
2. Loktak Lake — Manipur
3. Chilika Lake — Andhra Pradesh
How many of the pairs given above are correctly matched?
A. केवल एक / Only one
B. केवल दो / Only two
C. सभी तीन / All three
D. कोई नहीं / None
उत्तर: B
विस्तृत व्याख्या:
विकल्प A (केवल एक) गलत है क्योंकि दिए गए तीन युग्मों में से दो युग्म (युग्म 1 और युग्म 2) पूर्णतः सही सुमेलित हैं। UPSC के नवीनतम पैटर्न में 'कितने युग्म सही सुमेलित हैं' प्रश्नों का उद्देश्य तुक्का या एलिमिनेशन तकनीक को रोकना है, इसलिए प्रत्येक युग्म की सटीक भौगोलिक जानकारी आवश्यक है। / Option A (Only one) is incorrect because two out of the three pairs (Pair 1 and Pair 2) are accurately matched. Under UPSC's latest pattern, 'How many pairs are correctly matched' questions are specifically designed to neutralize elimination tricks, demanding precise geographical knowledge of every individual pair.

विकल्प B (केवल दो) पूर्णतः सही उत्तर है। युग्म 1 सही है: बिहार के बेगूसराय जिले में स्थित काबर ताल (कांवर झील) एशिया की सबसे बड़ी मीठे पानी की गोखुर झीलों में से एक है, जिसे 2020 में बिहार का पहला रामसर स्थल घोषित किया गया। युग्म 2 भी सही है: मणिपुर की लोकटक झील अपनी तैरती हुई वनस्पति 'फुमदी' और विश्व के एकमात्र तैरते राष्ट्रीय उद्यान 'केयबुल लामजाओ' के लिए प्रसिद्ध है, जो संकटग्रस्त संगाई हिरण का प्राकृतिक आवास है। / Option B (Only two) is the completely correct answer. Pair 1 is correct: Kabartal (Kanwar Lake) in Begusarai district is one of Asia's largest freshwater oxbow lakes and became Bihar's first Ramsar site in 2020. Pair 2 is also correct: Loktak Lake in Manipur is renowned for its floating biomass 'Phumdis' and Keibul Lamjao National Park, the world's only floating national park and home to the endangered Sangai deer.

विकल्प C (सभी तीन) गलत है क्योंकि युग्म 3 सही सुमेलित नहीं है। चिल्का झील आंध्र प्रदेश में नहीं बल्कि ओडिशा राज्य में स्थित है। यह भारत की सबसे बड़ी खारे पानी की लैगून झील है और 1981 में केवलादेव राष्ट्रीय उद्यान (राजस्थान) के साथ भारत का पहला रामसर स्थल बनी थी; इरावदी डॉल्फिन इसका प्रमुख आकर्षण है। / Option C (All three) is incorrect because Pair 3 is mismatched. Chilika Lake is located in Odisha, not Andhra Pradesh. It is India's largest brackish water coastal lagoon and was designated alongside Keoladeo National Park (Rajasthan) as India's very first Ramsar site in 1981, famous for its Irrawaddy dolphin population.

विकल्प D (कोई नहीं) गलत है क्योंकि युग्म 1 और युग्म 2 दोनों ही प्रामाणिक रूप से सुमेलित हैं। पर्यावरण एवं पारिस्थितिकी खंड में रामसर आर्द्रभूमियाँ, मोंट्रेक्स रिकॉर्ड (जिसमें भारत के वर्तमान में दो स्थल—केवलादेव और लोकटक शामिल हैं) और तटीय लैगून झीलें UPSC प्रारंभिक परीक्षा के सबसे पसंदीदा विषय हैं। / Option D (None) is incorrect since both Pair 1 and Pair 2 are authentically matched. In the Environment and Ecology section, Ramsar wetlands, the Montreux Record (currently listing two Indian sites—Keoladeo and Loktak), and coastal lagoons remain perennial favorites in UPSC Prelims.

[शैली 2: कथन-I एवं कथन-II (व्याख्या आधारित) नमूना]
प्रश्न 2: निम्नलिखित कथनों पर विचार कीजिए:
कथन-I: भारतीय रिज़र्व बैंक (RBI) द्वारा रेपो दर (Repo Rate) में वृद्धि करने से सामान्यतः अर्थव्यवस्था में मुद्रास्फीति (Inflation) नियंत्रित करने में सहायता मिलती है।
कथन-II: रेपो दर बढ़ने से वाणिज्यिक बैंकों के लिए उधार लेने की लागत बढ़ जाती है, जिससे वे ऋण पर ब्याज दरें बढ़ा देते हैं और बाजार में मुद्रा आपूर्ति कम हो जाती है।
उपर्युक्त कथनों के संदर्भ में निम्नलिखित में से कौन-सा एक सही है?
Consider the following statements:
Statement-I: An increase in the Repo Rate by the Reserve Bank of India (RBI) generally helps in controlling inflation in the economy.
Statement-II: A higher Repo Rate raises the borrowing cost for commercial banks, prompting them to increase lending rates and thereby reducing money supply in the market.
Which one of the following is correct in respect of the above statements?
A. कथन-I और कथन-II दोनों सही हैं तथा कथन-II, कथन-I की सही व्याख्या है / Both Statement-I and Statement-II are correct and Statement-II is the correct explanation for Statement-I
B. कथन-I और कथन-II दोनों सही हैं, किंतु कथन-II, कथन-I की सही व्याख्या नहीं है / Both Statement-I and Statement-II are correct, but Statement-II is not the correct explanation for Statement-I
C. कथन-I सही है, किंतु कथन-II गलत है / Statement-I is correct, but Statement-II is incorrect
D. कथन-I गलत है, किंतु कथन-II सही है / Statement-I is incorrect, but Statement-II is correct
उत्तर: A
विस्तृत व्याख्या:
विकल्प A पूर्णतः सही उत्तर है क्योंकि कथन-I और कथन-II दोनों सत्य हैं तथा कथन-II, कथन-I की सटीक आर्थिक व्याख्या प्रस्तुत करता है। रेपो दर वह ब्याज दर है जिस पर RBI वाणिज्यिक बैंकों को अल्पकालिक ऋण देता है। जब मुद्रास्फीति बढ़ती है, तो मौद्रिक नीति समिति (MPC) 'संकुचनकारी मौद्रिक नीति' (Hawkish/Contractionary Policy) अपनाते हुए रेपो दर बढ़ाती है, जिससे तरलता घटती है और समग्र मांग नियंत्रित होती है। / Option A is the completely correct answer because both statements are true and Statement-II accurately explains Statement-I. The Repo Rate is the rate at which the RBI lends short-term funds to commercial banks. During high inflation, the Monetary Policy Committee (MPC) adopts a contractionary stance by hiking the Repo Rate, which makes credit costlier, absorbs excess liquidity, and cools aggregate demand.

विकल्प B गलत है क्योंकि कथन-II और कथन-I के बीच सीधा कार्य-कारण संबंध (Cause-and-Effect Link) विद्यमान है। मौद्रिक नीति संचरण (Monetary Policy Transmission) की प्रक्रिया के माध्यम से नीतिगत दर में वृद्धि सीधे बैंक ऋण दरों, निवेश व्यय और उपभोग मांग को प्रभावित कर मूल्य स्थिरता लाती है। / Option B is incorrect because there is a direct cause-and-effect link between Statement-II and Statement-I. Through monetary policy transmission, an increase in the policy repo rate directly translates into higher commercial lending rates, moderating consumption and investment demand to restore price stability.

विकल्प C गलत है क्योंकि कथन-II भी पूर्णतः सत्य है। वाणिज्यिक बैंक अपनी तरलता आवश्यकताओं के लिए रेपो विंडो पर निर्भर रहते हैं; जब केंद्रीय बैंक इस दर को बढ़ाता है, तो बैंकों की निधि लागत (Cost of Funds) बढ़ जाती है जिसे वे ऋणधारकों पर हस्तांतरित करते हैं। / Option C is incorrect because Statement-II is also factually valid. Commercial banks rely on the RBI's liquidity adjustment facility (LAF) repo window for short-term funds; an upward revision raises their cost of funds, which is passed on to borrowers via higher EMIs and loan interest rates.

विकल्प D गलत है क्योंकि कथन-I मौद्रिक अर्थशास्त्र का एक आधारभूत सिद्धांत है। भारतीय रिज़र्व बैंक अधिनियम, 1934 (संशोधित 2016) के तहत लचीले मुद्रास्फीति लक्षीकरण ढांचे (Flexible Inflation Targeting) में RBI को 4% (+/- 2%) उपभोक्ता मूल्य सूचकांक (CPI) मुद्रास्फीति बनाए रखने का वैधानिक दायित्व सौंपा गया है। / Option D is incorrect because Statement-I is a foundational principle of monetary economics. Under the amended RBI Act, 1934, the Flexible Inflation Targeting (FIT) framework mandates the RBI to maintain Consumer Price Index (CPI) inflation at 4% with a tolerance band of +/- 2%.

अब नीचे दिए गए विषय/सामग्री पर प्रश्न तैयार करें:`,
  },

 
  // ==================== भाग 9: UPSC CAPF (AC), EPFO, CDS एवं NDA ====================
  {
    id: "UPSC_CAPF_EPFO",
    category: "CENTRAL_UPSC",
    label: "UPSC CAPF (Assistant Commandant) & UPSC EPFO",
    matchKeywords: ["capf", "epfo", "assistant commandant"],
    optionCount: 4,
    totalQuestions: 125,
    durationMinutes: 120,
    negativeMark: 0.33,
    latestSyllabusHighlights: [
      "CAPF Paper-I: 125 प्रश्न (250 अंक), समय 2 घंटे, 4 विकल्प (A, B, C, D), 1/3 नेगेटिव मार्किंग",
      "कक्षा 9वीं से 12वीं की NCERT (इतिहास, भूगोल, विज्ञान, राजव्यवस्था) से सीधे व गहरे कथन आधारित प्रश्न",
      "आंतरिक सुरक्षा, रक्षा प्रौद्योगिकी, श्रम कानून (EPFO) एवं समसामयिक घटनाक्रम",
    ],
    dominantQuestionStyles: [
      "शैली 1: NCERT कक्षा 9–12 की पंक्तियों से निर्मित बहु-कथन प्रश्न (वर्टिकल क्रम में)",
      "शैली 2: वर्टिकल सुमेलित जोड़े (Match List-I with List-II)",
      "शैली 3: कथन (A) और कारण (R) आधारित वैचारिक प्रश्न",
    ],
    geminiPrompt: `तुम UPSC CAPF (Assistant Commandant) एवं EPFO परीक्षा के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से NCERT-आधारित उच्च-स्तरीय द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम:
1. उत्तरों का रैंडम वितरण: उत्तरों को पूरी तरह रैंडम क्रम में रखें (जैसे: C, B, D, A, C, A, D, B...)।
2. वर्टिकल सूची: सभी कथन तथा सुमेलित जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें।
3. विकल्प: 4 विकल्प (A, B, C, D) लिखें (प्रत्येक विकल्प में हिंदी / English दोनों हों)।
4. 360-डिग्री विस्तृत व्याख्या: चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (इसी हूबहू वर्टिकल साँचे में प्रश्न बनाएं):

प्रश्न 1: भक्ति आंदोलन के संतों और उनकी विचारधारा के संदर्भ में निम्नलिखित कथनों पर विचार कीजिए:
1. रामानुजाचार्य ने 'विशिष्टाद्वैत' दर्शन का प्रतिपादन किया और मोक्ष प्राप्ति के लिए भक्ति मार्ग को सर्वोत्तम बताया।
2. शंकराचार्य ने 'अद्वैतवाद' का सिद्धांत दिया, जिसके अनुसार ब्रह्म ही एकमात्र सत्य है और जगत मिथ्या है।
3. माधवाचार्य ने 'द्वैतवाद' का प्रतिपादन किया, जिसमें जीवात्मा और परमात्मा को पूर्णतः भिन्न माना गया है।
उपर्युक्त कथनों में से कौन-सा/से सही है/हैं?
With reference to the saints of the Bhakti Movement and their philosophies, consider the following statements:
1. Ramanujacharya propounded the philosophy of 'Vishishtadvaita' and advocated devotion (Bhakti) as the supreme path to salvation.
2. Shankaracharya expounded 'Advaitavada', asserting that Brahman is the sole ultimate reality and the world is an illusion (Maya).
3. Madhvacharya propounded 'Dvaitavada', treating the individual soul (Jivatma) and Supreme Soul (Paramatma) as completely distinct.
Which of the statements given above is/are correct?
A. केवल 1 और 2 / 1 and 2 only
B. केवल 2 और 3 / 2 and 3 only
C. 1, 2 और 3 / 1, 2 and 3
D. केवल 1 और 3 / 1 and 3 only
उत्तर: C
विस्तृत व्याख्या:
विकल्प A (केवल 1 और 2) अधूरा है क्योंकि कथन 3 भी पूर्णतः सत्य है। 13वीं शताब्दी में कर्नाटक के उडुपी में जन्मे माधवाचार्य ने 'द्वैतवाद' (Dualism) की स्थापना की और भगवान विष्णु की भक्ति का प्रचार किया। UPSC CAPF और इतिहास खंड में चारों वैष्णव आचार्यों के दर्शन क्रमशः सुमेलित करने के लिए बार-बार पूछे जाते हैं। / Option A (1 and 2 only) is incomplete because Statement 3 is also completely accurate. Born in Udupi (Karnataka) in the 13th century, Madhvacharya established 'Dvaitavada' (Dualism) and propagated devotion to Lord Vishnu. Matching the four Vaishnava Acharyas with their respective Vedanta schools is a high-frequency topic in UPSC CAPF exams.

विकल्प B (केवल 2 और 3) अधूरा है क्योंकि कथन 1 भी पूर्णतः सत्य है। 11वीं शताब्दी में तमिलनाडु के श्रीपेरंबदूर में जन्मे रामानुजाचार्य ने 'विशिष्टाद्वैत' (Qualified Non-Dualism) दिया और 'श्रीभाष्य' की रचना की; उन्हीं की परंपरा में आगे चलकर रामानंद ने उत्तर भारत में भक्ति आंदोलन का प्रसार किया। / Option B (2 and 3 only) is incomplete because Statement 1 is also valid. Born in Sriperumbudur (Tamil Nadu) in the 11th century, Ramanujacharya formulated 'Vishishtadvaita' (Qualified Non-Dualism) and authored 'Sri Bhashya'; Ramananda later carried this tradition to North India.

विकल्प C (1, 2 और 3) पूर्णतः सही उत्तर है। केरल के कलाडी में जन्मे आदि शंकराचार्य ने 8वीं शताब्दी में 'अद्वैतवाद' का प्रतिपादन किया और भारत के चारों कोनों (बद्रीनाथ, द्वारका, पुरी और श्रृंगेरी) में चार मठों की स्थापना की। रामानुजाचार्य ने विशिष्टाद्वैत, माधवाचार्य ने द्वैतवाद, निम्बार्काचार्य ने द्वैताद्वैत और वल्लभाचार्य ने शुद्धाद्वैत दर्शन दिया। / Option C (1, 2 and 3) is the completely correct answer. Adi Shankaracharya, born at Kaladi in Kerala, propounded 'Advaitavada' in the 8th century and established four Mathas at Badrinath, Dwarka, Puri, and Sringeri. Ramanujacharya gave Vishishtadvaita, Madhvacharya gave Dvaitavada, Nimbarkacharya gave Dvaitadvaita, and Vallabhacharya gave Shuddhadvaita.

विकल्प D (केवल 1 और 3) गलत है क्योंकि कथन 2 भी पूर्णतः सत्य है। NCERT कक्षा 12 की 'भारतीय इतिहास के कुछ विषय (भाग-2)' के अध्याय 'भक्ति-सूफी परंपराएं' में इन सभी दार्शनिक धाराओं और अलवार-नयनार संतों का विस्तृत उल्लेख किया गया है। / Option D (1 and 3 only) is incorrect because Statement 2 is also true. Chapter 'Bhakti-Sufi Traditions' in NCERT Class XII Themes in Indian History (Part-II) covers these philosophical traditions along with the Alvars and Nayanars in detail.

अब नीचे दिए गए विषय/सामग्री पर प्रश्न तैयार करें:`,
  },
  {
    id: "UPSC_CDS_NDA_DEFENCE",
    category: "CENTRAL_DEFENCE",
    label: "UPSC CDS (IMA / INA / AFA / OTA) & UPSC NDA / NA",
    matchKeywords: ["cds", "nda", "combined defence", "national defence", "ima", "ota"],
    optionCount: 4,
    totalQuestions: 120,
    durationMinutes: 120,
    negativeMark: 0.33,
    latestSyllabusHighlights: [
      "CDS GK Paper: 120 प्रश्न (100 अंक), 2 घंटे | NDA GAT Paper: 150 प्रश्न (600 अंक), 1/3 नेगेटिव मार्किंग",
      "Assertion (A) & Reason (R) आधारित भौतिकी, रसायन, जीवविज्ञान एवं भूगोल के प्रश्न",
      "NCERT कक्षा 9–12 विज्ञान व भूगोल, रक्षा अभ्यास, सैन्य उपकरण एवं मानचित्र आधारित प्रश्न",
    ],
    dominantQuestionStyles: [
      "शैली 1: Assertion (A) & Reason (R) आधारित विज्ञान और भूगोल प्रश्न (वर्टिकल क्रम में)",
      "शैली 2: वर्टिकल सुमेलित जोड़े (सैन्य अभ्यास, दर्रे, जलडमरूमध्य व रक्षा प्रणाली)",
      "शैली 3: NCERT कक्षा 9–12 से निर्मित अवधारणात्मक बहु-कथन प्रश्न",
    ],
    geminiPrompt: `तुम UPSC CDS एवं NDA परीक्षा के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से CDS और NDA के नवीनतम पैटर्न पर द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम:
1. उत्तरों का रैंडम वितरण: उत्तरों को पूरी तरह रैंडम क्रम में रखें (जैसे: B, D, A, C, A, C, D, B...)।
2. वर्टिकल सूची: Assertion (A) व Reason (R), सभी कथन तथा सुमेलित जोड़े हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें।
3. विकल्प: 4 विकल्प (A, B, C, D) लिखें (प्रत्येक विकल्प में हिंदी / English दोनों हों)।
4. 360-डिग्री विस्तृत व्याख्या: चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (Assertion-Reason एवं वर्टिकल प्रारूप):

प्रश्न 1: निम्नलिखित कथन (A) और कारण (R) पर विचार कीजिए:
कथन (A): भूमध्य रेखा (Equator) से ध्रुवों की ओर जाने पर किसी वस्तु के भार (Weight) में वृद्धि होती है, जबकि उसका द्रव्यमान (Mass) अपरिवर्तित रहता है।
कारण (R): पृथ्वी पूर्णतः गोलाकार न होकर ध्रुवों पर चपटी है, जिसके कारण ध्रुवों पर गुरुत्वीय त्वरण (g) का मान भूमध्य रेखा की तुलना में अधिक होता है।
कूट:
Consider the following Assertion (A) and Reason (R):
Assertion (A): The weight of an object increases as it is moved from the Equator toward the Poles, while its mass remains unchanged.
Reason (R): The Earth is flattened at the poles rather than being a perfect sphere, resulting in a higher value of acceleration due to gravity (g) at the poles than at the equator.
Codes:
A. A और R दोनों सही हैं, किंतु R, A की सही व्याख्या नहीं है / Both A and R are true, but R is not the correct explanation of A
B. A और R दोनों सही हैं तथा R, A की सही व्याख्या है / Both A and R are true, and R is the correct explanation of A
C. A सही है, किंतु R गलत है / A is true, but R is false
D. A गलत है, किंतु R सही है / A is false, but R is true
उत्तर: B
विस्तृत व्याख्या:
विकल्प A गलत है क्योंकि कारण (R) सीधे तौर पर कथन (A) की वैज्ञानिक व्याख्या करता है। भार (W = mg) गुरुत्वीय त्वरण (g) पर निर्भर करता है, और चूंकि g पृथ्वी की त्रिज्या के वर्ग के व्युत्क्रमानुपाती (g = GM/R²) होता है, इसलिए कम त्रिज्या वाले ध्रुवों पर g का मान अधिकतम होता है। / Option A is incorrect because Reason (R) directly provides the scientific explanation for Assertion (A). Weight (W = mg) depends on gravitational acceleration (g), and since g is inversely proportional to the square of the Earth's radius (g = GM/R²), g reaches its maximum at the poles where the radius is smaller.

विकल्प B पूर्णतः सही उत्तर है। किसी वस्तु का द्रव्यमान (Mass) उसमें निहित पदार्थ की मात्रा है जो संपूर्ण ब्रह्मांड में स्थिर रहती है, जबकि भार (Weight) पृथ्वी द्वारा लगाया गया गुरुत्वाकर्षण बल है। पृथ्वी की ध्रुवीय त्रिज्या भूमध्यरेखीय त्रिज्या से लगभग 21 किमी कम होने के साथ-साथ पृथ्वी के घूर्णन के अपकेंद्रीय बल के कारण भी भूमध्य रेखा पर g का मान न्यूनतम तथा ध्रुवों पर अधिकतम होता है। / Option B is the completely correct answer. Mass is the intrinsic quantity of matter in a body and remains constant everywhere in the universe, whereas weight is the gravitational force exerted on it. Because Earth's polar radius is about 21 km shorter than its equatorial radius—and due to centrifugal effects of Earth's rotation—g is minimum at the equator and maximum at the poles.

  
  // ==================== भाग 10: SSC एवं रेलवे केंद्रीय परीक्षाएं ====================
  {
    id: "SSC_CGL_CHSL_MTS",
    category: "CENTRAL_SSC_RRB",
    label: "SSC (CGL / CHSL / CPO / MTS / GD)",
    matchKeywords: ["ssc", "cgl", "chsl", "cpo", "mts", "gd", "staff selection"],
    optionCount: 4,
    totalQuestions: 100,
    durationMinutes: 60,
    negativeMark: 0.5,
    latestSyllabusHighlights: [
      "Tier-1: कुल 100 प्रश्न (200 अंक), समय 60 मिनट, 4 विकल्प (A, B, C, D), 0.50 अंक नेगेटिव मार्किंग (1/4)",
      "Static GK (शास्त्रीय नृत्य, वाद्ययंत्र एवं वादक, लोक उत्सव, जनगणना, पुरस्कार) का उच्च वेटेज",
      "कथन-I एवं कथन-II (Statement-I & II) तथा वर्टिकल सुमेलित जोड़े (Match List-I & II) पैटर्न",
    ],
    dominantQuestionStyles: [
      "शैली 1: Static GK (नृत्य, वाद्ययंत्र, उत्सव) पर वर्टिकल सुमेलित जोड़े (Match List-I & II)",
      "शैली 2: कथन-I और कथन-II आधारित सामान्य अध्ययन व संविधान प्रश्न (वर्टिकल क्रम में)",
      "शैली 3: समसामयिक खेल, पुरस्कार एवं पंचवर्षीय योजनाओं के विश्लेषणात्मक प्रश्न",
    ],
    geminiPrompt: `तुम SSC (CGL / CHSL / CPO / MTS / GD) के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से SSC के नवीनतम पैटर्न पर द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम (इनका अक्षरशः पालन करें):
1. उत्तरों का रैंडम वितरण (Mandatory): सभी प्रश्नों के उत्तर कभी भी लगातार एक ही विकल्प (जैसे 1 से 50 तक A या B) न रखें। उत्तरों को पूरी तरह रैंडम और संतुलित क्रम में रखें (जैसे: D, A, C, B, D, C, A, B...)।
2. वर्टिकल सूची: सभी कथन तथा सुमेलित करने वाले जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें, कभी भी एक ही लाइन में आड़ा (Horizontal) न लिखें।
3. विकल्प: 4 विकल्प (A, B, C, D) लिखें (प्रत्येक विकल्प में हिंदी / English दोनों हों)।
4. 360-डिग्री विस्तृत व्याख्या (~100 शब्द हिंदी + ~100 शब्द English प्रति विकल्प): चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (इसी हूबहू वर्टिकल साँचे में हर प्रश्न बनाएं):

[शैली 1: वर्टिकल सुमेलित जोड़े (Match List-I & List-II) नमूना]
प्रश्न 1: सूची-I (प्रसिद्ध भारतीय वाद्ययंत्र वादक) को सूची-II (संबंधित वाद्ययंत्र) से सुमेलित कीजिए:
सूची-I:
(a) पंडित रविशंकर
(b) उस्ताद बिस्मिल्लाह खाँ
(c) पंडित हरिप्रसाद चौरसिया
(d) उस्ताद ज़ाकिर हुसैन
सूची-II:
1. शहनाई (Shehnai)
2. तबला (Tabla)
3. सितार (Sitar)
4. बाँसुरी (Flute)
कूट:
Match List-I (Renowned Indian Instrumentalists) with List-II (Associated Musical Instruments):
List-I:
(a) Pandit Ravi Shankar
(b) Ustad Bismillah Khan
(c) Pandit Hariprasad Chaurasia
(d) Ustad Zakir Hussain
List-II:
1. Shehnai
2. Tabla
3. Sitar
4. Flute
Codes:
A. a-3, b-4, c-1, d-2 / a-3, b-4, c-1, d-2
B. a-1, b-3, c-4, d-2 / a-1, b-3, c-4, d-2
C. a-3, b-1, c-2, d-4 / a-3, b-1, c-2, d-4
D. a-3, b-1, c-4, d-2 / a-3, b-1, c-4, d-2
उत्तर: D
विस्तृत व्याख्या:
विकल्प A गलत है क्योंकि इसमें उस्ताद बिस्मिल्लाह खाँ (b) को बाँसुरी से और पंडित हरिप्रसाद चौरसिया (c) को शहनाई से जोड़ दिया गया है। SSC की परीक्षाओं में भारतीय शास्त्रीय संगीत के घरानों और वाद्ययंत्रों के वादकों से जुड़े सुमेलित प्रश्न लगभग हर शिफ्ट में पूछे जाते हैं। / Option A is incorrect because it mismatches Ustad Bismillah Khan (b) with Flute and Pandit Hariprasad Chaurasia (c) with Shehnai. Matching classical instrumentalists with their musical instruments and Gharanas is one of the highest-yield Static GK topics across all SSC exams.

विकल्प B गलत है क्योंकि इसमें पंडित रविशंकर (a) को शहनाई से और बिस्मिल्लाह खाँ (b) को सितार से जोड़ दिया गया है। पंडित रविशंकर मैहर घराने के विश्वविख्यात सितार वादक थे, जिन्हें 1999 में भारत रत्न से सम्मानित किया गया और उन्होंने कई ग्रैमी पुरस्कार जीते। / Option B is incorrect because it interchanges Pandit Ravi Shankar (a) and Ustad Bismillah Khan (b). Pandit Ravi Shankar was a legendary Sitar maestro of the Maihar Gharana who received the Bharat Ratna in 1999 and won multiple Grammy Awards.

विकल्प C गलत है क्योंकि इसमें हरिप्रसाद चौरसिया (c) को तबला से और ज़ाकिर हुसैन (d) को बाँसुरी से जोड़ दिया गया है। उस्ताद ज़ाकिर हुसैन पंजाब घराने के महान तबला वादक उस्ताद अल्ला रक्खा के पुत्र हैं, जिन्हें पद्म विभूषण और कई ग्रैमी पुरस्कारों से सम्मानित किया जा चुका है। / Option C is incorrect because it swaps Hariprasad Chaurasia (c) and Zakir Hussain (d). Ustad Zakir Hussain, son of legendary Tabla maestro Ustad Alla Rakha of the Punjab Gharana, is a Padma Vibhushan recipient and multiple Grammy winner.

विकल्प D (a-3, b-1, c-4, d-2) पूर्णतः सही उत्तर है। पंडित रविशंकर सितार वादक हैं, बिहार के डुमराँव में जन्मे उस्ताद बिस्मिल्लाह खाँ शहनाई के सम्राट थे (भारत रत्न 2001), पंडित हरिप्रसाद चौरसिया विश्वप्रसिद्ध बाँसुरी वादक हैं (पन्नालाल घोष भी बाँसुरी से जुड़े हैं), तथा उस्ताद ज़ाकिर हुसैन महान तबला वादक हैं। / Option D (a-3, b-1, c-4, d-2) is the completely correct answer. Pandit Ravi Shankar is associated with Sitar, Dumraon-born Ustad Bismillah Khan was the legendary Shehnai maestro (Bharat Ratna 2001), Pandit Hariprasad Chaurasia is a renowned Flautist, and Ustad Zakir Hussain is an iconic Tabla virtuoso.

अब नीचे दिए गए विषय/सामग्री पर प्रश्न तैयार करें:`,
  },
  {
    id: "RRB_NTPC_GROUP_D_ALP",
    category: "CENTRAL_SSC_RRB",
    label: "RRB NTPC / Group-D / ALP / Technician (Railway)",
    matchKeywords: ["rrb", "ntpc", "railway", "group-d", "group d", "alp", "technician"],
    optionCount: 4,
    totalQuestions: 100,
    durationMinutes: 90,
    negativeMark: 0.33,
    latestSyllabusHighlights: [
      "CBT-1: कुल 100 प्रश्न (100 अंक), समय 90 मिनट, 4 विकल्प (A, B, C, D), 1/3 (0.33) नेगेटिव मार्किंग",
      "सामान्य विज्ञान (NCERT कक्षा 9–10 भौतिकी, रसायन, जीवविज्ञान — व्यावहारिक व सूत्र आधारित प्रश्न)",
      "सामान्य जागरूकता: करेंट अफेयर्स, भारतीय रेलवे, अंतरिक्ष-रक्षा, कंप्यूटर एवं संविधान",
    ],
    dominantQuestionStyles: [
      "शैली 1: NCERT कक्षा 9–10 सामान्य विज्ञान के अनुप्रयोग एवं कथन-आधारित प्रश्न (वर्टिकल क्रम में)",
      "शैली 2: वर्टिकल सुमेलित जोड़े (वैज्ञानिक उपकरण, रासायनिक सूत्र, विटामिन व रोग)",
      "शैली 3: भारतीय रेलवे, अंतरिक्ष प्रौद्योगिकी व कंप्यूटर के विश्लेषणात्मक प्रश्न",
    ],
    geminiPrompt: `तुम RRB (रेलवे भर्ती बोर्ड - NTPC / Group-D / ALP / Technician) के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से Railway CBT के नवीनतम पैटर्न पर द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम:
1. उत्तरों का रैंडम वितरण: उत्तरों को पूरी तरह रैंडम क्रम में रखें (जैसे: B, D, A, C, A, D, B, C...)।
2. वर्टिकल सूची: सभी कथन तथा सुमेलित जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें।
3. विकल्प: 4 विकल्प (A, B, C, D) लिखें (प्रत्येक विकल्प में हिंदी / English दोनों हों)।
4. 360-डिग्री विस्तृत व्याख्या: चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (वर्टिकल सुमेलित जोड़े व विज्ञान प्रारूप):

प्रश्न 1: सूची-I (रासायनिक यौगिक का प्रचलित नाम) को सूची-II (रासायनिक सूत्र एवं उपयोग) से सुमेलित कीजिए:
सूची-I:
(a) विरंजक चूर्ण (Bleaching Powder)
(b) बेकिंग सोडा (Baking Soda)
(c) धोने का सोडा (Washing Soda)
(d) प्लास्टर ऑफ पेरिस (Plaster of Paris)
सूची-II:
1. NaHCO₃ (अग्निशामक व बेकरी में)
2. CaSO₄·½H₂O (टूटी हड्डियों को जोड़ने में)
3. CaOCl₂ (पेयजल को रोगाणुमुक्त करने में)
4. Na₂CO₃·10H₂O (जल की स्थायी कठोरता हटाने में)
कूट:
Match List-I (Common Name of Chemical Compound) with List-II (Chemical Formula & Use):
List-I:
(a) Bleaching Powder
(b) Baking Soda
(c) Washing Soda
(d) Plaster of Paris
List-II:
1. NaHCO₃ (In fire extinguishers & bakery)
2. CaSO₄·½H₂O (Setting fractured bones)
3. CaOCl₂ (Disinfecting drinking water)
4. Na₂CO₃·10H₂O (Removing permanent hardness of water)
Codes:
A. a-3, b-4, c-1, d-2 / a-3, b-4, c-1, d-2
B. a-3, b-1, c-4, d-2 / a-3, b-1, c-4, d-2
C. a-1, b-3, c-4, d-2 / a-1, b-3, c-4, d-2
D. a-3, b-1, c-2, d-4 / a-3, b-1, c-2, d-4
उत्तर: B
विस्तृत व्याख्या:
विकल्प A गलत है क्योंकि इसमें बेकिंग सोडा (b) और धोने के सोडे (c) के सूत्रों को आपस में बदल दिया गया है। रेलवे की Group-D, ALP और NTPC परीक्षाओं में NCERT कक्षा 10 के अध्याय 'अम्ल, क्षारक एवं लवण' से इन चारों यौगिकों के रासायनिक नाम और सूत्र हर वर्ष पूछे जाते हैं। / Option A is incorrect because it interchanges the formulas of Baking Soda (b) and Washing Soda (c). Chemical names, formulas, and practical uses from NCERT Class X Chapter 'Acids, Bases and Salts' are repeatedly asked in RRB ALP, Group-D, and NTPC exams.

विकल्प B (a-3, b-1, c-4, d-2) पूर्णतः सही उत्तर है। विरंजक चूर्ण (कैल्शियम ऑक्सीक्लोराइड - CaOCl₂) शुष्क बुझे हुए चूने पर क्लोरीन की क्रिया से बनता है। बेकिंग सोडा (सोडियम हाइड्रोजन कार्बोनेट - NaHCO₃) एक दुर्बल क्षारक है जो प्रतिअम्ल (Antacid) के रूप में भी प्रयुक्त होता है। धोने का सोडा (Na₂CO₃·10H₂O) जल की स्थायी कठोरता दूर करता है, और प्लास्टर ऑफ पेरिस (CaSO₄·½H₂O) जिप्सम को 373 K पर गर्म करने से प्राप्त होता है। / Option B (a-3, b-1, c-4, d-2) is the completely correct answer. Bleaching powder (Calcium oxychloride - CaOCl₂) is produced by the action of chlorine on dry slaked lime. Baking soda (Sodium hydrogencarbonate - NaHCO₃) acts as an antacid and bakery leavening agent. Washing soda (Na₂CO₃·10H₂O) removes permanent water hardness, and Plaster of Paris (CaSO₄·½H₂O) is obtained by heating gypsum at 373 K.

विकल्प C गलत है क्योंकि इसमें विरंजक चूर्ण (a) को NaHCO₃ से और बेकिंग सोडा (b) को CaOCl₂ से जोड़ दिया गया है। विरंजक चूर्ण का उपयोग वस्त्र उद्योग में सूती व लिनेन के विरंजन, कागज की फैक्ट्रियों में लकड़ी के मज्जा के विरंजन तथा रासायनिक उद्योगों में एक उपचायक (Oxidizing agent) के रूप में भी किया जाता है। / Option C is incorrect because it swaps Bleaching Powder (a) and Baking Soda (b). Beyond disinfecting drinking water, bleaching powder is widely utilized for bleaching cotton and linen in textile industries, wood pulp in paper factories, and as an oxidizing agent in chemical industries.


  // ==================== भाग 11: केंद्रीय शिक्षण परीक्षाएं (CTET, UGC NET, EMRS, DSSSB) एवं अन्य State PSCs ====================
  {
    id: "CTET_NET_EMRS_DSSSB",
    category: "CENTRAL_TEACHING",
    label: "CTET (Paper 1 & 2) / UGC NET-JRF / EMRS / DSSSB / KVS-NVS",
    matchKeywords: ["ctet", "ugc net", "net", "jrf", "emrs", "dsssb", "kvs", "nvs", "teaching"],
    optionCount: 4,
    totalQuestions: 150,
    durationMinutes: 150,
    negativeMark: 0.25,
    latestSyllabusHighlights: [
      "CTET: 150 प्रश्न (150 अंक), कोई नेगेटिव मार्किंग नहीं | UGC NET: 150 प्रश्न (300 अंक), कोई नेगेटिव मार्किंग नहीं | EMRS/DSSSB/KVS: 0.25 नेगेटिव मार्किंग",
      "NEP-2020, NCF-2023, समावेशी शिक्षा (Inclusive Education), बाल-केंद्रित शिक्षण शास्त्र एवं केस-स्टडी प्रश्न",
      "UGC NET एवं PGT स्तर पर वर्टिकल सुमेलित जोड़े (Match List-I & II) एवं कालक्रम (Chronological Order) प्रश्न",
    ],
    dominantQuestionStyles: [
      "शैली 1: कक्षा-परिस्थिति व NEP-2020 आधारित बहु-कथन प्रश्न (वर्टिकल क्रम में)",
      "शैली 2: वर्टिकल सुमेलित जोड़े (मनोवैज्ञानिक, शिक्षण विधियाँ, अनुसंधान चरण व अधिनियम)",
      "शैली 3: कथन (A) और कारण (R) आधारित बाल-विकास एवं शिक्षण अभिरुचि प्रश्न",
    ],
    geminiPrompt: `तुम CTET, UGC NET/JRF, EMRS, DSSSB एवं KVS परीक्षा के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से नवीनतम NEP-2020 एवं CBT पैटर्न पर द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम:
1. उत्तरों का रैंडम वितरण: उत्तरों को पूरी तरह रैंडम क्रम में रखें (जैसे: C, D, A, B, A, C, D, B...)।
2. वर्टिकल सूची: सभी कथन तथा सुमेलित जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें।
3. विकल्प: 4 विकल्प (A, B, C, D) लिखें (प्रत्येक विकल्प में हिंदी / English दोनों हों)।
4. 360-डिग्री विस्तृत व्याख्या: चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (वर्टिकल सुमेलित जोड़े व शिक्षण-शास्त्र प्रारूप):

प्रश्न 1: सूची-I (बुद्धि / विकास सिद्धांत) को सूची-II (प्रतिपादक मनोवैज्ञानिक) से सुमेलित कीजिए:
सूची-I:
(a) बहु-बुद्धि सिद्धांत (Theory of Multiple Intelligences)
(b) नैतिक विकास का सिद्धांत (Theory of Moral Development)
(c) सामाजिक अधिगम सिद्धांत (Social Learning Theory)
(d) द्विकारक बुद्धि सिद्धांत (Two-Factor Theory of Intelligence)
सूची-II:
1. चार्ल्स स्पीयरमैन (Charles Spearman)
2. हॉवर्ड गार्डनर (Howard Gardner)
3. अल्बर्ट बंडूरा (Albert Bandura)
4. लॉरेंस कोहलबर्ग (Lawrence Kohlberg)
कूट:
Match List-I (Intelligence / Development Theory) with List-II (Propounding Psychologist):
List-I:
(a) Theory of Multiple Intelligences
(b) Theory of Moral Development
(c) Social Learning Theory
(d) Two-Factor Theory of Intelligence
List-II:
1. Charles Spearman
2. Howard Gardner
3. Albert Bandura
4. Lawrence Kohlberg
Codes:
A. a-2, b-1, c-3, d-4 / a-2, b-1, c-3, d-4
B. a-4, b-2, c-3, d-1 / a-4, b-2, c-3, d-1
C. a-2, b-4, c-3, d-1 / a-2, b-4, c-3, d-1
D. a-3, b-4, c-2, d-1 / a-3, b-4, c-2, d-1
उत्तर: C
विस्तृत व्याख्या:
विकल्प A गलत है क्योंकि इसमें नैतिक विकास सिद्धांत (b) को स्पीयरमैन से और द्विकारक सिद्धांत (d) को कोहलबर्ग से जोड़ दिया गया है। CTET, DSSSB और EMRS की परीक्षाओं में बाल विकास एवं शिक्षाशास्त्र (CDP) के अंतर्गत इन प्रमुख सिद्धांतों और उनके प्रवर्तकों के मिलान प्रश्न अनिवार्य रूप से आते हैं। / Option A is incorrect because it mismatches Moral Development Theory (b) with Spearman and Two-Factor Theory (d) with Kohlberg. Matching foundational theories of Child Development and Pedagogy (CDP) with their propounders is an essential component of CTET, DSSSB, and EMRS exams.

विकल्प B गलत है क्योंकि इसमें बहु-बुद्धि सिद्धांत (a) और नैतिक विकास सिद्धांत (b) के प्रवर्तकों को आपस में बदल दिया गया है। लॉरेंस कोहलबर्ग ने 'हेंज की दुविधा' (Heinz Dilemma) के माध्यम से नैतिक विकास के तीन स्तर (पूर्व-परंपरागत, परंपरागत, उत्तर-परंपरागत) और छह चरणों का प्रतिपादन किया। / Option B is incorrect because it interchanges the propounders of Multiple Intelligences (a) and Moral Development (b). Using the famous 'Heinz Dilemma', Lawrence Kohlberg formulated three levels (Pre-conventional, Conventional, Post-conventional) and six stages of moral development.

विकल्प C (a-2, b-4, c-3, d-1) पूर्णतः सही उत्तर है। हॉवर्ड गार्डनर ने 1983 में अपनी पुस्तक 'फ्रेम्स ऑफ माइंड' में बहु-बुद्धि सिद्धांत (8 प्रकार की बुद्धि) प्रस्तुत किया। लॉरेंस कोहलबर्ग ने नैतिक विकास का सिद्धांत दिया, अल्बर्ट बंडूरा ने 'बोबो डॉल प्रयोग' के आधार पर सामाजिक/अवलोकन अधिगम सिद्धांत दिया, तथा चार्ल्स स्पीयरमैन ने सामान्य (g) एवं विशिष्ट (s) कारक वाला द्विकारक बुद्धि सिद्धांत प्रतिपादित किया। / Option C (a-2, b-4, c-3, d-1) is the completely correct answer. Howard Gardner introduced the Theory of Multiple Intelligences (8 types) in his 1983 book 'Frames of Mind'. Lawrence Kohlberg proposed the Theory of Moral Development, Albert Bandura formulated Social Learning Theory via the 'Bobo Doll Experiment', and Charles Spearman propounded the Two-Factor Theory comprising 'g' (general) and 's' (specific) factors.

विकल्प D गलत है क्योंकि इसमें बहु-बुद्धि सिद्धांत (a) को अल्बर्ट बंडूरा से और सामाजिक अधिगम (c) को गार्डनर से जोड़ दिया गया है। नई शिक्षा नीति (NEP-2020) में भी बच्चों की विविध प्रतिभाओं को पहचानने के लिए गार्डनर के बहु-बुद्धि दृष्टिकोण को कक्षा-शिक्षण में अपनाने पर बल दिया गया है। / Option D is incorrect because it swaps Multiple Intelligences (a) and Social Learning Theory (c). National Education Policy (NEP-2020) also emphasizes adopting Gardner's multiple-intelligence perspective in classroom pedagogy to nurture diverse learner aptitudes.

अब नीचे दिए गए विषय/सामग्री पर प्रश्न तैयार करें:`,
  },
  {
    id: "OTHER_STATE_PSC_EXAMS",
    category: "OTHER_STATE",
    label: "Other State PSCs & State Exams (UPPSC / JPSC / MPPSC / RPSC / Delhi)",
    matchKeywords: ["uppsc", "jpsc", "mppsc", "rpsc", "ras", "uttar pradesh", "jharkhand", "madhya pradesh", "rajasthan", "delhi", "state psc"],
    optionCount: 4,
    totalQuestions: 150,
    durationMinutes: 120,
    negativeMark: 0.33,
    latestSyllabusHighlights: [
      "UPPSC / RPSC / JPSC / MPPSC प्रारंभिक परीक्षा पैटर्न: 4 विकल्प (A, B, C, D)",
      "संबंधित राज्य का इतिहास, जनजातीय संस्कृति, भूगोल, खनिज, बजट व सरकारी योजनाओं का विशेष समावेश",
      "वर्टिकल सुमेलित जोड़े (Match List-I & II) एवं कथन-कारण (Assertion & Reason) प्रश्न",
    ],
    dominantQuestionStyles: [
      "शैली 1: संबंधित राज्य के भूगोल, खनिज, राष्ट्रीय उद्यान व योजनाओं पर वर्टिकल सुमेलित जोड़े",
      "शैली 2: राष्ट्रीय सामान्य अध्ययन एवं राज्य विशेष पर बहु-कथन प्रश्न (वर्टिकल क्रम में)",
      "शैली 3: कथन (A) और कारण (R) आधारित विश्लेषणात्मक प्रश्न",
    ],
    geminiPrompt: `तुम राज्य लोक सेवा आयोग (UPPSC / JPSC / MPPSC / RPSC) के वरिष्ठ प्रश्न-निर्माता हो। नीचे दिए गए विषय से संबंधित राज्य विशेष और राष्ट्रीय सामान्य अध्ययन के नवीनतम पैटर्न पर द्विभाषी (Hindi + English) MCQs तैयार करो।

सख्त नियम:
1. उत्तरों का रैंडम वितरण: उत्तरों को पूरी तरह रैंडम क्रम में रखें (जैसे: D, B, C, A, B, D, A, C...)।
2. वर्टिकल सूची: सभी कथन तथा सुमेलित जोड़े (List-I व List-II) हमेशा वर्टिकल (ऊपर से नीचे एक-एक पंक्ति में) लिखें।
3. विकल्प: 4 विकल्प (A, B, C, D) लिखें (प्रत्येक विकल्प में हिंदी / English दोनों हों)।
4. 360-डिग्री विस्तृत व्याख्या: चारों विकल्पों (A, B, C, D) की अलग-अलग पैराग्राफ़ में एक-एक खाली लाइन छोड़कर ~100 शब्दों में हिंदी और ~100 शब्दों में English व्याख्या लिखें।

असली नमूना प्रारूप (वर्टिकल सुमेलित जोड़े प्रारूप):

प्रश्न 1: सूची-I (प्रमुख खनिज क्षेत्र / औद्योगिक केंद्र) को सूची-II (संबंधित राज्य) से सुमेलित कीजिए:
सूची-I:
(a) जादुगोड़ा (यूरेनियम खदान)
(b) पन्ना (हीरा खदान)
(c) खेतड़ी (ताँबा खदान)
(d) सिंगरौली (कोयला क्षेत्र)
सूची-II:
1. राजस्थान
2. झारखंड
3. मध्य प्रदेश
4. उत्तर प्रदेश / मध्य प्रदेश सीमा क्षेत्र
कूट:
Match List-I (Major Mineral Belts / Industrial Centers) with List-II (Respective States):
List-I:
(a) Jaduguda (Uranium Mine)
(b) Panna (Diamond Mine)
(c) Khetri (Copper Mine)
(d) Singrauli (Coalfield)
List-II:
1. Rajasthan
2. Jharkhand
3. Madhya Pradesh
4. Uttar Pradesh / Madhya Pradesh Border Region
Codes:
A. a-2, b-1, c-3, d-4 / a-2, b-1, c-3, d-4
B. a-3, b-2, c-1, d-4 / a-3, b-2, c-1, d-4
C. a-2, b-3, c-4, d-1 / a-2, b-3, c-4, d-1
D. a-2, b-3, c-1, d-4 / a-2, b-3, c-1, d-4
उत्तर: D
विस्तृत व्याख्या:
विकल्प A गलत है क्योंकि इसमें पन्ना (b) को राजस्थान से और खेतड़ी (c) को मध्य प्रदेश से जोड़ दिया गया है। राज्य लोक सेवा आयोगों (JPSC, MPPSC, RPSC, UPPSC) की प्रारंभिक परीक्षाओं में भारत के खनिज संसाधनों और खनन केंद्रों के सुमेलित प्रश्न अत्यंत महत्वपूर्ण होते हैं। / Option A is incorrect because it mismatches Panna (b) with Rajasthan and Khetri (c) with Madhya Pradesh. Matching India's major mineral belts and mining hubs with their respective states is a high-yield topic across JPSC, MPPSC, RPSC, and UPPSC Prelims.

विकल्प B गलत है क्योंकि इसमें जादुगोड़ा (a) को मध्य प्रदेश से और पन्ना (b) को झारखंड से जोड़ दिया गया है। झारखंड के पूर्वी सिंहभूम जिले में स्थित जादुगोड़ा भारत की पहली और सबसे प्रमुख यूरेनियम खदान है, जिसका संचालन यूरेनियम कॉर्पोरेशन ऑफ इंडिया लिमिटेड (UCIL) द्वारा किया जाता है। / Option B is incorrect because it swaps Jaduguda (a) and Panna (b). Located in East Singhbhum district of Jharkhand, Jaduguda is India's first and premier uranium mine, operated by the Uranium Corporation of India Limited (UCIL).

विकल्प C गलत है क्योंकि इसमें खेतड़ी (c) और सिंगरौली (d) के राज्यों को आपस में बदल दिया गया है। राजस्थान के झुंझुनूं जिले में स्थित खेतड़ी सिंधु घाटी सभ्यता के काल से ही ताँबा खनन के लिए प्रसिद्ध रहा है और यहां हिंदुस्तान कॉपर लिमिटेड का प्रमुख संयंत्र स्थित है। / Option C is incorrect because it interchanges the states of Khetri (c) and Singrauli (d). Situated in Jhunjhunu district of Rajasthan, Khetri has been famous for copper mining since the Indus Valley Civilization and houses a major plant of Hindustan Copper Limited.

  
// ==================== भाग 12: ऑटो-डिटेक्टर, ऑटो-रैंडमाइज़्ड उत्तर एवं यूनिवर्सल पार्सर इंजन ====================

export function getExamPatternRule(examName: string): ExamPatternRule {
  const low = (examName || "").toLowerCase().trim();
  if (!low) return EXAM_PATTERN_BANK[0];

  // सबसे सटीक कीवर्ड मैच खोजें (लंबे कीवर्ड को पहले प्राथमिकता)
  let bestMatch: ExamPatternRule | null = null;
  let bestScore = 0;

  for (const rule of EXAM_PATTERN_BANK) {
    for (const kw of rule.matchKeywords) {
      if (low.includes(kw.toLowerCase()) && kw.length > bestScore) {
        bestMatch = rule;
        bestScore = kw.length;
      }
    }
  }

  return bestMatch || EXAM_PATTERN_BANK[EXAM_PATTERN_BANK.length - 1];
}

// उत्तरों को रैंडम और संतुलित क्रम में रखने वाला अनुक्रम (कभी भी लगातार एक ही उत्तर नहीं आएगा)
const RANDOM_ANSWER_SEQUENCE = [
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
  type: "STD" | "AR" | "MATCH";
}

// किसी भी शैली में लिखे प्रश्नों को परीक्षा के पैटर्न के अनुसार सजाकर पार्स करने वाला इंजन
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

      let optsHi: string[] = [];
      let optsEn: string[] = [];

      optsRaw.forEach((optText) => {
        const oBi = splitBilingualClean(optText);
        optsHi.push(oBi.hi);
        optsEn.push(oBi.en);
      });

      let cIdx = ansMap[rawAns] !== undefined ? ansMap[rawAns] : 0;

      // यदि 4 विकल्प हैं और कूट (a-1, b-2...) वाले विकल्प नहीं हैं, तो उत्तर को रैंडम क्रम में संतुलित करें
      const isCodeOption = optsHi.some((o) => /a-\d|b-\d|केवल|only|दोनों|both/i.test(o));
      if (optsHi.length >= 4 && cIdx < 4 && !isCodeOption) {
        const desiredIdx = RANDOM_ANSWER_SEQUENCE[qIndex % RANDOM_ANSWER_SEQUENCE.length];
        if (desiredIdx !== cIdx && desiredIdx < 4) {
          // सही विकल्प और वांछित रैंडम स्थान के विकल्प की अदला-बदली करें
          const tempHi = optsHi[cIdx];
          optsHi[cIdx] = optsHi[desiredIdx];
          optsHi[desiredIdx] = tempHi;

          const tempEn = optsEn[cIdx];
          optsEn[cIdx] = optsEn[desiredIdx];
          optsEn[desiredIdx] = tempEn;

          cIdx = desiredIdx;
        }
      }

      // यदि परीक्षा 5 विकल्पों वाली है (जैसे BPSC) या 5वाँ विकल्प सेट है, तो अंत में E जोड़ें
      if (optsHi.length === 4 && (rule.optionCount === 5 || forceFifthOption)) {
        optsHi.push(rule.fifthOptionHi || "अनुत्तरित प्रश्न");
        optsEn.push(rule.fifthOptionEn || "Question not attempted");
      }

      const combinedLow = (qBi.hi + " " + qBi.en).toLowerCase();
      const qType: "STD" | "AR" | "MATCH" =
        combinedLow.includes("कथन") || combinedLow.includes("assertion")
          ? "AR"
          : combinedLow.includes("सुमेलित") || combinedLow.includes("match")
          ? "MATCH"
          : "STD";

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

  
