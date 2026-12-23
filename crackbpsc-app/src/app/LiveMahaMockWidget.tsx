
"use client";
import React, { useEffect, useState } from "react";
import { pushGlobalData, pullGlobalData, subscribeGlobalData } from "./cloudSync";
export interface MahaMockConfig {
  title: string;
  subExam: string;
  section: string;
  dateStr: string;
  timeStr: string;
  selectedWeekday: number;
  questionCount: number;
  durationMins: number;
  customFiveMinMsg?: string;
  customThirtySecMsg?: string;
  enabled: boolean;
}

const STORAGE_CFG_KEY = "cb_maha_mock_cfg_v3";
const STORAGE_REG_KEY = "cb_maha_mock_reg_v3";

const DAYS_LIST = [
  { idx: 0, enShort: "Sun", enFull: "Sunday", hiShort: "रवि", hiFull: "रविवार" },
  { idx: 1, enShort: "Mon", enFull: "Monday", hiShort: "सोम", hiFull: "सोमवार" },
  { idx: 2, enShort: "Tue", enFull: "Tuesday", hiShort: "मंगल", hiFull: "मंगलवार" },
  { idx: 3, enShort: "Wed", enFull: "Wednesday", hiShort: "बुध", hiFull: "बुधवार" },
  { idx: 4, enShort: "Thu", enFull: "Thursday", hiShort: "गुरु", hiFull: "गुरुवार" },
  { idx: 5, enShort: "Fri", enFull: "Friday", hiShort: "शुक्र", hiFull: "शुक्रवार" },
  { idx: 6, enShort: "Sat", enFull: "Saturday", hiShort: "शनि", hiFull: "शनिवार" },
];

function getNextDateForWeekday(targetDay: number): string {
  const now = new Date();
  const currentDay = now.getDay();
  let diff = targetDay - currentDay;
  if (diff < 0) diff += 7;
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
  return `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}-${String(next.getDate()).padStart(2, "0")}`;
}

const DEFAULT_CFG: MahaMockConfig = {
  title: "72nd BPSC All-India Maha-Mock #1",
  subExam: "72वीं BPSC CCE",
  section: "Full Mock",
  dateStr: getNextDateForWeekday(1),
  timeStr: "10:00",
  selectedWeekday: 1,
  questionCount: 150,
  durationMins: 120,
  customFiveMinMsg: "",
  customThirtySecMsg: "",
  enabled: true,
};

const FAMILY_QUOTES_30: { en5: string; en30: string; hi5: string; hi30: string }[] = [
  { en5: "5 mins left! Get ready calmly—your preparation is a part of your family's smile.", en30: "Just 30 seconds! Take a deep breath, your family's blessings are with you.", hi5: "बस 5 मिनट शेष! आराम से रेडी हो जाइए—आपकी यह तैयारी आपके परिवार की मुस्कान का हिस्सा है।", hi30: "सिर्फ़ 30 सेकंड और! शांत मन से बैठ जाएं, आपके परिवार की दुआएँ आपके साथ हैं।" },
  { en5: "Only 5 mins to go! Keep water handy—every effort builds your family's bright future.", en30: "30 seconds left! Begin with full confidence and a calm mind.", hi5: "केवल 5 मिनट बाकी हैं! पानी की बोतल पास रख लें—आपकी हर कोशिश परिवार के सुनहरे कल के लिए है।", hi30: "बस 30 सेकंड! गहरी साँस लें और पूरे विश्वास के साथ शुरुआत करें।" },
  { en5: "Test starts in 5 mins! Your hard work is your parents' biggest dream.", en30: "30 seconds remaining! Give your best today, your whole family stands with you.", hi5: "टेस्ट शुरू होने में 5 मिनट हैं! आपकी मेहनत ही आपके माता-पिता का सबसे बड़ा सपना है।", hi30: "30 सेकंड शेष! आज अपना सर्वश्रेष्ठ दें, पूरा परिवार आपके साथ खड़ा है।" },
  { en5: "Live in 5 mins! Get ready—your success will bring joy to your entire home.", en30: "Just 30 seconds! Start without stress, your preparation is rock solid.", hi5: "5 मिनट बाद टेस्ट लाइव होगा! रेडी हो जाइए—आपकी सफलता पूरे घर में खुशियाँ लाएगी।", hi30: "केवल 30 सेकंड! बिना घबराए शुरुआत करें, आपकी तैयारी बहुत मजबूत है।" },
  { en5: "5 mins remaining! This test gives new wings to your family's hopes.", en30: "30 seconds left! Smile and get ready for the very first question.", hi5: "बस 5 मिनट और! यह टेस्ट आपकी और आपके परिवार की उम्मीदों को नई उड़ान देगा।", hi30: "30 सेकंड बाकी! मुस्कुराइए और शांत मन से पहले प्रश्न के लिए तैयार हो जाइए।" },
  { en5: "5 mins to go! Your daily dedication is your family's true pride.", en30: "Only 30 seconds! Trust yourself, you are completely ready.", hi5: "5 मिनट शेष हैं साथी! आपकी रोज़ की लगन आपके परिवार के गर्व की असली पूँजी है।", hi30: "सिर्फ़ 30 सेकंड! खुद पर भरोसा रखें, आप बिल्कुल तैयार हैं।" },
  { en5: "Starting in 5 mins! Get settled—every hope at home is tied to your effort.", en30: "30 seconds more! Focus calmly, the test is about to begin.", hi5: "टेस्ट शुरू होने में 5 मिनट बाकी! रेडी हो जाइए—घर की हर उम्मीद आपकी मेहनत से जुड़ी है।", hi30: "30 सेकंड और! एकाग्र मन से बैठ जाएं, टेस्ट अभी शुरू होने वाला है।" },
  { en5: "Just 5 mins left! Your honest preparation will fulfill your family's dreams.", en30: "30 seconds! Stay calm, stay positive, and make a great start.", hi5: "केवल 5 मिनट शेष! आपकी यह ईमानदार तैयारी आपके परिवार के सपनों को सच करेगी।", hi30: "बस 30 सेकंड! शांत रहें, सकारात्मक रहें और शानदार शुरुआत करें।" },
  { en5: "Maha-Mock begins in 5 mins! Get ready—your hard work is your family's strength.", en30: "30 seconds left! Keep your pen ready, success awaits you.", hi5: "5 मिनट बाद महा-मॉक शुरू होगा! रेडी हो जाइए—आपकी मेहनत ही परिवार की ताकत है।", hi30: "30 सेकंड शेष! पेन-पेपर तैयार रखें, सफलता आपका इंतज़ार कर रही है।" },
  { en5: "5 mins remaining! Every right step today brings happiness closer to your family.", en30: "Just 30 seconds! Take a deep breath and shine.", hi5: "बस 5 मिनट बाकी हैं! आज का हर सही कदम आपके परिवार की खुशियों को करीब लाएगा।", hi30: "केवल 30 सेकंड! गहरी साँस लें, अब समय खुद को साबित करने का है।" },
  { en5: "5 mins left! Sit comfortably—your dedication is priceless to your loved ones.", en30: "30 seconds more! Start the test with complete self-belief.", hi5: "5 मिनट शेष! आराम से बैठ जाएं—आपकी यह लगन आपके परिवार के लिए अनमोल है।", hi30: "सिर्फ़ 30 सेकंड और! पूरे आत्मविश्वास के साथ टेस्ट शुरू करें।" },
  { en5: "Starts in 5 mins! Get ready—your family's prayers are always with you.", en30: "30 seconds left! Welcome the first question with a peaceful mind.", hi5: "टेस्ट शुरू होने में 5 मिनट हैं! रेडी हो जाइए—परिवार की दुआएँ हमेशा आपके साथ हैं।", hi30: "30 सेकंड बाकी! शांत चित्त से पहले सवाल का स्वागत करें।" },
  { en5: "Only 5 mins more! This isn't just an exam, it's the victory of your family's trust.", en30: "Just 30 seconds! Perform freely without any pressure.", hi5: "केवल 5 मिनट और! आपकी तैयारी सिर्फ़ परीक्षा नहीं, परिवार के विश्वास की जीत है।", hi30: "बस 30 सेकंड! बिना किसी दबाव के अपना सर्वश्रेष्ठ प्रदर्शन करें।" },
  { en5: "5 mins left! Get ready—your family's hopes travel alongside your dreams.", en30: "30 seconds remaining! Stay focused, the test is starting now.", hi5: "5 मिनट शेष हैं! रेडी हो जाइए—आपके सपनों के साथ आपके परिवार की उम्मीदें भी जुड़ी हैं।", hi30: "30 सेकंड शेष! एकाग्रता बनाए रखें, टेस्ट बस शुरू होने वाला है।" },
  { en5: "5 mins to go! Every morning of hard work brightens your family's tomorrow.", en30: "Only 30 seconds! Smile and begin with a calm heart.", hi5: "बस 5 मिनट बाकी! आपकी हर सुबह की मेहनत आपके परिवार के कल को रोशन करेगी।", hi30: "केवल 30 सेकंड! मुस्कुराएं और शांत मन से शुरुआत करें।" },
  { en5: "Live in 5 mins! Get ready—you are your family's greatest hope.", en30: "30 seconds more! Believe in yourself, your preparation is solid.", hi5: "5 मिनट बाद टेस्ट लाइव होगा! रेडी हो जाइए—आप अपने परिवार की सबसे बड़ी उम्मीद हैं।", hi30: "सिर्फ़ 30 सेकंड और! खुद पर यकीन रखें, आपकी तैयारी शानदार है।" },
  { en5: "5 mins remaining! This practice is paving the road to your family's happiness.", en30: "30 seconds left! Focus calmly on the screen.", hi5: "टेस्ट शुरू होने में 5 मिनट शेष! यह अभ्यास आपके परिवार की खुशियों का रास्ता बना रहा है।", hi30: "30 सेकंड बाकी! शांत मन से स्क्रीन पर ध्यान केंद्रित करें।" },
  { en5: "Just 5 mins left! Get ready—your success will elevate your whole family's pride.", en30: "30 seconds! Breathe deeply and start with full energy.", hi5: "केवल 5 मिनट बाकी हैं! रेडी हो जाइए—आपकी सफलता पूरे परिवार का सम्मान बढ़ाएगी।", hi30: "बस 30 सेकंड! गहरी साँस लें और पूरे उत्साह से शुरुआत करें।" },
  { en5: "5 mins left! Prepare calmly—your dedication is part of your family's dream.", en30: "30 seconds remaining! It is time to let your hard work shine.", hi5: "5 मिनट शेष! आराम से तैयार हो जाइए—आपकी यह तपस्या परिवार के सपनों का हिस्सा है।", hi30: "30 सेकंड शेष! अब समय अपनी मेहनत को चमकने देने का है।" },
  { en5: "5 mins more! Every effort brings a proud smile to your loved ones' faces.", en30: "Only 30 seconds! Stay calm and solve patiently.", hi5: "बस 5 मिनट और! आपकी हर कोशिश आपके अपनों के चेहरे पर गर्व की मुस्कान लाएगी।", hi30: "केवल 30 सेकंड! शांत रहें और पूरे धैर्य से प्रश्न हल करें।" },
  { en5: "Maha-Mock starts in 5 mins! Get ready—your family's love and blessings are with you.", en30: "30 seconds more! Take the first step with confidence.", hi5: "5 मिनट बाद महा-मॉक शुरू होगा! रेडी हो जाइए—परिवार का स्नेह और आशीर्वाद आपके साथ है।", hi30: "सिर्फ़ 30 सेकंड और! आत्मविश्वास के साथ पहला कदम बढ़ाएं।" },
  { en5: "5 mins to go! Your persistence will one day make your entire family proud.", en30: "30 seconds left! Keep your mind peaceful, you are ready.", hi5: "टेस्ट शुरू होने में 5 मिनट बाकी! आपकी यह लगन एक दिन पूरे परिवार का नाम रोशन करेगी।", hi30: "30 सेकंड बाकी! मन को शांत रखें, आप बिल्कुल तैयार हैं।" },
  { en5: "Only 5 mins left! Get ready—your preparation reflects your family's faith in you.", en30: "Just 30 seconds! Start the test with positive energy.", hi5: "केवल 5 मिनट शेष! रेडी हो जाइए—आपकी तैयारी आपके परिवार के भरोसे की पहचान है।", hi30: "बस 30 सेकंड! सकारात्मक ऊर्जा के साथ टेस्ट शुरू करें।" },
  { en5: "5 mins left! Get comfortable—your hard work is the key to your family's golden future.", en30: "30 seconds remaining! Stay focused and give your best.", hi5: "5 मिनट शेष हैं! अपनी सीट पर सहज हो जाइए—आपकी मेहनत परिवार के सुनहरे कल की कुंजी है।", hi30: "30 सेकंड शेष! एकाग्र रहें और अपना सर्वश्रेष्ठ दें।" },
  { en5: "5 mins remaining! Every small step is fulfilling your family's big dreams.", en30: "Only 30 seconds! Take a deep breath, the test begins now.", hi5: "बस 5 मिनट बाकी! हर छोटा प्रयास आपके परिवार के बड़े सपनों को पूरा कर रहा है।", hi30: "केवल 30 सेकंड! गहरी साँस लें, टेस्ट अभी शुरू होने वाला है।" },
  { en5: "Live in 5 mins! Get ready—your loved ones' prayers are your biggest strength.", en30: "30 seconds more! Begin calmly, victory is yours.", hi5: "5 मिनट बाद टेस्ट लाइव होगा! रेडी हो जाइए—आपके अपनों की दुआएँ आपकी सबसे बड़ी शक्ति हैं।", hi30: "सिर्फ़ 30 सेकंड और! शांत मन से शुरुआत करें, जीत आपकी होगी।" },
  { en5: "5 mins left! Your consistency will become your family's greatest pride.", en30: "30 seconds left! Move forward fearlessly with full belief.", hi5: "टेस्ट शुरू होने में 5 मिनट शेष! आपकी यह निरंतरता आपके परिवार के गर्व का कारण बनेगी।", hi30: "30 सेकंड बाकी! बिना घबराए पूरे विश्वास से आगे बढ़ें।" },
  { en5: "Just 5 mins more! Get ready—your hard work is the foundation of your family's joy.", en30: "30 seconds! Focus now, it is time to begin.", hi5: "केवल 5 मिनट और! रेडी हो जाइए—आपकी मेहनत आपके परिवार की खुशियों का आधार है।", hi30: "बस 30 सेकंड! ध्यान केंद्रित करें, अब शुरुआत का समय है।" },
  { en5: "5 mins left! Prepare calmly—your success will be your family's finest gift.", en30: "30 seconds remaining! Smile and attempt with full confidence.", hi5: "5 मिनट शेष! आराम से तैयार हो जाइए—आपकी सफलता आपके परिवार का सबसे सुंदर उपहार होगी।", hi30: "30 सेकंड शेष! मुस्कुराइए और पूरे आत्मविश्वास से टेस्ट दें।" },
  { en5: "5 mins to go! Today's effort takes you and your family's dreams to new heights.", en30: "Only 30 seconds! Begin with a peaceful mind, best wishes!", hi5: "बस 5 मिनट बाकी हैं! आज का यह प्रयास आपके और आपके परिवार के सपनों को नई ऊँचाई देगा।", hi30: "केवल 30 सेकंड! शांत चित्त से शुरुआत करें, शुभकामनाएँ!" },
];

export function loadMahaMockConfig(): MahaMockConfig {
  if (typeof window === "undefined") return DEFAULT_CFG;
  try {
    const raw = localStorage.getItem(STORAGE_CFG_KEY);
    if (raw) return { ...DEFAULT_CFG, ...JSON.parse(raw) };
  } catch {}
  return DEFAULT_CFG;
}

export function saveMahaMockConfig(cfg: MahaMockConfig) {
  pushGlobalData("live_maha_mock_v1", cfg);
}

function getTargetTimestamp(cfg: MahaMockConfig): number {
  return new Date(`${cfg.dateStr}T${cfg.timeStr || "10:00"}`).getTime();
}

function formatSchedule(cfg: MahaMockConfig, isHi: boolean): string {
  try {
    const d = new Date(`${cfg.dateStr}T${cfg.timeStr || "10:00"}`);
    if (isNaN(d.getTime())) return `${cfg.dateStr} • ${cfg.timeStr}`;
    const dayObj = DAYS_LIST[d.getDay()] || DAYS_LIST[1];
    if (isHi) {
      const datePart = d.toLocaleDateString("hi-IN", { day: "numeric", month: "long", year: "numeric" });
      const timePart = d.toLocaleTimeString("hi-IN", { hour: "2-digit", minute: "2-digit" });
      return `${dayObj.hiFull} को आने वाला है • ${datePart} (${timePart})`;
    }
    const datePart = d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    const timePart = d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
    return `Coming on ${dayObj.enFull} • ${datePart} (${timePart})`;
  } catch {
    return `${cfg.dateStr} • ${cfg.timeStr}`;
  }
}

export function StudentMahaMockCard({
  onStartLiveTest,
  lang = "EN",
}: {
  onStartLiveTest: (cfg: MahaMockConfig) => void;
  lang?: string;
}) {
  const isHi = String(lang).toUpperCase().startsWith("HI");
  const [cfg, setCfg] = useState<MahaMockConfig>(DEFAULT_CFG);
  const [registered, setRegistered] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [toastMsg, setToastMsg] = useState<string>("");

  
  useEffect(() => {
    const applyCfg = (remoteCfg: any) => {
      if (!remoteCfg || typeof remoteCfg !== "object") return;
      const merged = { ...DEFAULT_CFG, ...remoteCfg };
      try {
        localStorage.setItem(STORAGE_CFG_KEY, JSON.stringify(merged));
      } catch {}
      setCfg(merged);
      try {
        const regKey = `${STORAGE_REG_KEY}_${merged.title}_${merged.dateStr}_${merged.timeStr}`;
        setRegistered(localStorage.getItem(regKey) === "1");
      } catch {}
    };

    const syncAll = () => {
      applyCfg(loadMahaMockConfig());
    };

    syncAll();
    
    pullGlobalData("live_maha_mock_v1", DEFAULT_CFG).then((remote: any) => {
      if (remote) applyCfg(remote);
    }).catch(() => {});

    const unsub = subscribeGlobalData("live_maha_mock_v1", DEFAULT_CFG, (remote: any) => {
      if (remote) applyCfg(remote);
    });

    const cloudPoll = setInterval(() => {
      pullGlobalData("live_maha_mock_v1", DEFAULT_CFG).then((remote: any) => {
        if (remote) applyCfg(remote);
      }).catch(() => {});
    }, 3000);



    window.addEventListener("cb_mahanock_updated", syncAll);
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => {
      window.removeEventListener("cb_mahanock_updated", syncAll);
      clearInterval(timer);
      clearInterval(cloudPoll);
      if (typeof unsub === "function") unsub();
    };
  }, []);



  const targetMs = getTargetTimestamp(cfg);
  const diffSec = isNaN(targetMs) ? 0 : Math.floor((targetMs - nowMs) / 1000);
  const isLiveNow = diffSec <= 0;

  useEffect(() => {
    if (!registered || !cfg.enabled || isNaN(targetMs)) return;
    const dayIdx = (new Date(targetMs).getDate() - 1) % 30;
    const qObj = FAMILY_QUOTES_30[dayIdx >= 0 ? dayIdx : 0];
    const baseKey = `cb_notif_${cfg.title}_${cfg.dateStr}_${cfg.timeStr}`;

    const fiveMsg = cfg.customFiveMinMsg?.trim()
      ? cfg.customFiveMinMsg.trim()
      : isHi ? qObj.hi5 : qObj.en5;

    const thirtyMsg = cfg.customThirtySecMsg?.trim()
      ? cfg.customThirtySecMsg.trim()
      : isHi ? qObj.hi30 : qObj.en30;

    const fireAlert = (tag: string, text: string) => {
      try {
        if (sessionStorage.getItem(tag) === "1") return;
        sessionStorage.setItem(tag, "1");
      } catch {}
      setToastMsg(text);
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        try {
          new Notification(`CRACK BPSC • ${cfg.title}`, { body: text });
        } catch {}
      }
    };

    if (diffSec <= 300 && diffSec > 290) {
      fireAlert(`${baseKey}_5m`, isHi ? `⏰ 5 मिनट शेष: ${fiveMsg}` : `⏰ 5 Mins Left: ${fiveMsg}`);
    } else if (diffSec <= 30 && diffSec > 20) {
      fireAlert(`${baseKey}_30s`, isHi ? `✨ 30 सेकंड शेष: ${thirtyMsg}` : `✨ 30 Seconds Left: ${thirtyMsg}`);
    }
  }, [diffSec, registered, cfg, targetMs, isHi]);

  if (!cfg.enabled) return null;

  const days = Math.max(0, Math.floor(diffSec / 86400));
  const hrs = Math.max(0, Math.floor((diffSec % 86400) / 3600));
  const mins = Math.max(0, Math.floor((diffSec % 3600) / 60));
  const secs = Math.max(0, diffSec % 60);
  const pad = (n: number) => String(n).padStart(2, "0");

  const handleRegister = async () => {
    try {
      const regKey = `${STORAGE_REG_KEY}_${cfg.title}_${cfg.dateStr}_${cfg.timeStr}`;
      localStorage.setItem(regKey, "1");
    } catch {}
    setRegistered(true);
    if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "default") {
      try {
        await Notification.requestPermission();
      } catch {}
    }
    setToastMsg(
      isHi
        ? "✅ आपकी सीट कन्फ़र्म हो गई है! शुरू होने से 5 मिनट और 30 सेकंड पहले आपको आत्मीय संदेश मिलेगा।"
        : "✅ Seat Confirmed! You will receive a warm reminder 5 mins and 30 secs before start."
    );
  };

  return (
    <div className="bg-white rounded-2xl p-4 border-2 border-blue-200 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-black ${
            isLiveNow
              ? "bg-rose-600 text-white animate-pulse"
              : "bg-amber-100 text-amber-900 border border-amber-300"
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-current" />
          {isLiveNow
            ? isHi ? "LIVE NOW • टेस्ट चालू है" : "LIVE NOW • Test Active"
            : isHi ? "UPCOMING LIVE MOCK • निःशुल्क" : "UPCOMING LIVE MOCK • FREE"}
        </span>
        {registered && (
          <span className="px-2.5 py-1 rounded-full text-[11px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300">
            {isHi ? "✅ Registered (सीट कन्फ़र्म)" : "✅ Registered (Seat Confirmed)"}
          </span>
        )}
      </div>

      <div>
        <h3 className="text-base font-black text-slate-900 leading-snug">{cfg.title}</h3>
        <p className="text-xs font-extrabold text-indigo-700 mt-1">
          📅 {formatSchedule(cfg, isHi)}
        </p>
        <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-slate-600 mt-1">
          <span>📝 {cfg.questionCount} {isHi ? "प्रश्न" : "Questions"}</span>
          <span>⏱️ {cfg.durationMins} {isHi ? "मिनट" : "Minutes"}</span>
          <span>🏆 All-India Rank</span>
        </div>
      </div>

      {!isLiveNow ? (
        <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
          <span className="text-[11px] font-extrabold text-slate-700">
            {isHi ? "⏳ शुरू होने में शेष समय:" : "⏳ Starts In:"}
          </span>
          <div className="flex items-center gap-1 font-mono text-xs font-black text-blue-700">
            {days > 0 && (
              <span className="px-1.5 py-0.5 bg-white border border-blue-200 rounded">
                {days}{isHi ? " दिन" : "d"}
              </span>
            )}
            <span className="px-1.5 py-0.5 bg-white border border-blue-200 rounded">{pad(hrs)}{isHi ? " घं" : "h"}</span>:
            <span className="px-1.5 py-0.5 bg-white border border-blue-200 rounded">{pad(mins)}{isHi ? " मि" : "m"}</span>:
            <span className="px-1.5 py-0.5 bg-blue-600 text-white rounded">{pad(secs)}{isHi ? " से" : "s"}</span>
          </div>
        </div>
      ) : (
        <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-black text-emerald-800">
          {isHi ? "🎉 ऑल-इंडिया लाइव महा-मॉक अभी चालू है! अपना टेस्ट शुरू करें।" : "🎉 All-India Live Maha-Mock is LIVE now! Start your test."}
        </div>
      )}

      {toastMsg && (
        <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-xs font-bold text-indigo-900 flex items-start justify-between gap-2">
          <span>{toastMsg}</span>
          <button type="button" onClick={() => setToastMsg("")} className="text-indigo-500 font-black">✕</button>
        </div>
      )}

      <div className="pt-0.5">
        {isLiveNow ? (
          <button
            type="button"
            onClick={() => onStartLiveTest(cfg)}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white font-black text-sm shadow-sm"
          >
            {isHi ? "🚀 अभी लाइव टेस्ट शुरू करें →" : "🚀 Start Live Test Now →"}
          </button>
        ) : !registered ? (
          <button
            type="button"
            onClick={handleRegister}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-black text-sm shadow-sm"
          >
            {isHi ? "Register Now (निःशुल्क सीट बुक करें) →" : "Register Now (Book Free Seat) →"}
          </button>
        ) : (
          <div className="w-full py-2.5 px-3 rounded-xl bg-emerald-50 border border-emerald-300 text-center text-xs font-black text-emerald-800">
            {isHi
              ? "✅ आप रजिस्टर्ड हैं — शुरू होने से 5 मिनट और 30 सेकंड पहले नोटिफिकेशन मिल जाएगा"
              : "✅ Registered — You will get alerts 5 mins & 30 secs before start"}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminMahaMockLauncher({ lang = "EN" }: { lang?: string }) {
  const isHi = String(lang).toUpperCase().startsWith("HI");
  const [isOpen, setIsOpen] = useState(false);
  const [cfg, setCfg] = useState<MahaMockConfig>(DEFAULT_CFG);
  const [savedFlag, setSavedFlag] = useState(false);
  
  useEffect(() => {
    pullGlobalData<MahaMockConfig>("live_maha_mock_v1", DEFAULT_CFG).then(setCfg);
  }, [isOpen]);

  const handleSelectWeekday = (dayIdx: number) => {
    setCfg((prev) => ({
      ...prev,
      selectedWeekday: dayIdx,
      dateStr: getNextDateForWeekday(dayIdx),
    }));
  };

  const handleDateChange = (newDate: string) => {
    const parsed = new Date(`${newDate}T10:00`);
    const wDay = isNaN(parsed.getDay()) ? cfg.selectedWeekday : parsed.getDay();
    setCfg((prev) => ({ ...prev, dateStr: newDate, selectedWeekday: wDay }));
  };

  const handleSave = () => {
    saveMahaMockConfig(cfg);
    setSavedFlag(true);
    setTimeout(() => {
      setSavedFlag(false);
      setIsOpen(false);
    }, 1000);
  };

  return (
    <>
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-50 via-blue-50 to-purple-50 border-2 border-indigo-200 flex items-center justify-between gap-3">
        <div>
          <div className="text-xs font-black text-indigo-950">
            {isHi ? "🏆 ऑल-इंडिया लाइव महा-मॉक स्टूडियो (7-Day & Calendar)" : "🏆 All-India Live Maha-Mock Studio (7-Day & Calendar)"}
          </div>
          <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
            {cfg.enabled ? `✅ ${cfg.title} (${formatSchedule(cfg, isHi)})` : isHi ? "⏸️ अभी बंद है" : "⏸️ Currently Disabled"}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-xs shrink-0"
        >
          {isHi ? "⚙️ पैनल खोलें →" : "⚙️ Open Studio →"}
        </button>
      </div>

  
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-3 overflow-y-auto">
          <div className="bg-white w-full max-w-xl rounded-3xl border border-slate-200 shadow-2xl overflow-hidden my-auto">
            <div className="bg-gradient-to-r from-indigo-700 via-blue-700 to-purple-700 text-white p-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-black">{isHi ? "🏆 लाइव महा-मॉक कंट्रोल पैनल" : "🏆 Live Maha-Mock Control Panel"}</h2>
                <p className="text-[11px] text-blue-100">
                  {isHi ? "7 दिन, कैलेंडर, समय, टाइमर और नोटिफिकेशन सेटिंग्स" : "7-Day Schedule, Calendar, Timer & Custom Notification Settings"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center font-black text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-4 space-y-4 max-h-[82vh] overflow-y-auto text-xs">
              <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="font-black text-slate-900">
                  {isHi ? "होम पेज पर लाइव महा-मॉक कार्ड दिखाएं" : "Show Live Maha-Mock Card on Home Screen"}
                </span>
                <input
                  type="checkbox"
                  checked={cfg.enabled}
                  onChange={(e) => setCfg({ ...cfg, enabled: e.target.checked })}
                  className="w-5 h-5 accent-indigo-600 cursor-pointer"
                />
              </div>

              <div>
                <label className="block font-black text-slate-800 mb-1">
                  {isHi ? "1️⃣ महा-मॉक का शीर्षक (Test Title)" : "1️⃣ Maha-Mock Title"}
                </label>
                <input
                  type="text"
                  value={cfg.title}
                  onChange={(e) => setCfg({ ...cfg, title: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block font-black text-slate-800 mb-1.5">
                  {isHi ? "2️⃣ सप्ताह का दिन चुनें (7-Day Selector)" : "2️⃣ Select Day of Week (7-Day Quick Selector)"}
                </label>
                <div className="grid grid-cols-7 gap-1">
                  {DAYS_LIST.map((d) => {
                    const active = cfg.selectedWeekday === d.idx;
                    return (
                      <button
                        key={d.idx}
                        type="button"
                        onClick={() => handleSelectWeekday(d.idx)}
                        className={`py-2 rounded-xl font-black text-[11px] border transition-all ${
                          active
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-indigo-50"
                        }`}
                      >
                        {isHi ? d.hiShort : d.enShort}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] font-bold text-indigo-700 mt-1">
                  {isHi
                    ? `चयनित दिन: ${DAYS_LIST[cfg.selectedWeekday]?.hiFull} को आने वाला है`
                    : `Selected: Coming on ${DAYS_LIST[cfg.selectedWeekday]?.enFull}`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-black text-slate-800 mb-1">
                    {isHi ? "3️⃣ कैलेंडर तारीख (Date)" : "3️⃣ Calendar Date"}
                  </label>
                  <input
                    type="date"
                    value={cfg.dateStr}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-black text-slate-800 mb-1">
                    {isHi ? "4️⃣ समय (Time)" : "4️⃣ Start Time"}
                  </label>
                  <input
                    type="time"
                    value={cfg.timeStr}
                    onChange={(e) => setCfg({ ...cfg, timeStr: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block font-black text-slate-800 mb-1">
                    {isHi ? "5️⃣ कुल प्रश्न (Questions)" : "5️⃣ Total Questions"}
                  </label>
                  <input
                    type="number"
                    value={cfg.questionCount}
                    onChange={(e) => setCfg({ ...cfg, questionCount: Number(e.target.value) || 150 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-black text-slate-800 mb-1">
                    {isHi ? "6️⃣ अवधि (मिनट में)" : "6️⃣ Duration (Minutes)"}
                  </label>
                  <input
                    type="number"
                    value={cfg.durationMins}
                    onChange={(e) => setCfg({ ...cfg, durationMins: Number(e.target.value) || 120 })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2.5">
                <div className="font-black text-amber-950">
                  {isHi
                    ? "7️⃣ कस्टम नोटिफिकेशन संदेश (वैकल्पिक — खाली छोड़ें तो 30-दिनों वाला आत्मीय पारिवारिक संदेश जाएगा)"
                    : "7️⃣ Custom Notification Alerts (Optional — Leave blank for 30-day auto family quotes)"}
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {isHi ? "⏰ 5 मिनट पहले का संदेश:" : "⏰ 5 Minutes Before Message:"}
                  </label>
                  <input
                    type="text"
                    placeholder={isHi ? "खाली छोड़ें = ऑटो पारिवारिक संदेश" : "Leave blank = Auto family motivational quote"}
                    value={cfg.customFiveMinMsg || ""}
                    onChange={(e) => setCfg({ ...cfg, customFiveMinMsg: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white font-semibold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    {isHi ? "✨ 30 सेकंड पहले का संदेश:" : "✨ 30 Seconds Before Message:"}
                  </label>
                  <input
                    type="text"
                    placeholder={isHi ? "खाली छोड़ें = ऑटो पारिवारिक संदेश" : "Leave blank = Auto family motivational quote"}
                    value={cfg.customThirtySecMsg || ""}
                    onChange={(e) => setCfg({ ...cfg, customThirtySecMsg: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-amber-300 bg-white font-semibold text-slate-900"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={handleSave}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-blue-600 to-emerald-600 hover:from-indigo-700 hover:to-emerald-700 text-white font-black text-sm shadow-md"
              >
                {savedFlag
                  ? isHi ? "✅ महा-मॉक लाइव टाइमर व शेड्यूल सेव हो गया!" : "✅ Live Maha-Mock Schedule Saved!"
                  : isHi ? "💾 सभी सेटिंग्स सेव और लाइव करें" : "💾 Save & Publish Live Schedule"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


