
"use client";
import React, { useState, useEffect } from "react";

const INDIA_STATES_DISTRICTS: Record<string, string[]> = {
  "Bihar": ["Araria","Arwal","Aurangabad","Banka","Begusarai","Bhagalpur","Bhojpur","Buxar","Darbhanga","East Champaran (Motihari)","Gaya","Gopalganj","Jamui","Jehanabad","Kaimur (Bhabua)","Katihar","Khagaria","Kishanganj","Lakhisarai","Madhepura","Madhubani","Munger","Muzaffarpur","Nalanda","Nawada","Patna","Purnia","Rohtas","Saharsa","Samastipur","Saran","Sheikhpura","Sheohar","Sitamarhi","Siwan","Supaul","Vaishali","West Champaran (Bettiah)"],
  "Uttar Pradesh": ["Agra","Aligarh","Ambedkar Nagar","Amethi","Amroha","Auraiya","Ayodhya","Azamgarh","Baghpat","Bahraich","Ballia","Balrampur","Banda","Barabanki","Bareilly","Basti","Bhadohi","Bijnor","Budaun","Bulandshahr","Chandauli","Chitrakoot","Deoria","Etah","Etawah","Farrukhabad","Fatehpur","Firozabad","Gautam Buddha Nagar (Noida)","Ghaziabad","Ghazipur","Gonda","Gorakhpur","Hamirpur","Hapur","Hardoi","Hathras","Jalaun","Jaunpur","Jhansi","Kannauj","Kanpur Dehat","Kanpur Nagar","Kasganj","Kaushambi","Kheri","Kushinagar","Lalitpur","Lucknow","Maharajganj","Mahoba","Mainpuri","Mathura","Mau","Meerut","Mirzapur","Moradabad","Muzaffarnagar","Pilibhit","Pratapgarh","Prayagraj","Raebareli","Rampur","Saharanpur","Sambhal","Sant Kabir Nagar","Shahjahanpur","Shamli","Shravasti","Siddharthnagar","Sitapur","Sonbhadra","Sultanpur","Unnao","Varanasi"],
  "Jharkhand": ["Bokaro","Chatra","Deoghar","Dhanbad","Dumka","East Singhbhum (Jamshedpur)","Garhwa","Giridih","Godda","Gumla","Hazaribagh","Jamtara","Khunti","Koderma","Latehar","Lohardaga","Pakur","Palamu","Ramgarh","Ranchi","Sahibganj","Seraikela Kharsawan","Simdega","West Singhbhum"],
  "Delhi (NCT)": ["Central Delhi","East Delhi","New Delhi","North Delhi","North East Delhi","North West Delhi","Shahdara","South Delhi","South East Delhi","South West Delhi","West Delhi"],
  "Madhya Pradesh": ["Bhopal","Indore","Jabalpur","Gwalior","Ujjain","Sagar","Rewa","Satna","Singrauli","Chhindwara","Morena","Bhind","Guna","Shivpuri","Vidisha","Chhatarpur","Damoh","Mandsaur","Khargone","Neemuch","Panna","Ratlam","Sehore","Hoshangabad","Katni","Dewas","Betul","Balaghat","Tikamgarh","Shahdol"],
  "Rajasthan": ["Jaipur","Jodhpur","Kota","Bikaner","Ajmer","Udaipur","Bhilwara","Alwar","Bharatpur","Sikar","Pali","Sri Ganganagar","Chittorgarh","Tonk","Barmer","Churu","Jhunjhunu","Nagaur","Hanumangarh","Dausa"],
  "West Bengal": ["Kolkata","Howrah","North 24 Parganas","South 24 Parganas","Darjeeling","Jalpaiguri","Siliguri","Malda","Murshidabad","Nadia","Purba Bardhaman","Paschim Bardhaman","Hooghly","Purba Medinipur","Paschim Medinipur","Bankura","Birbhum","Cooch Behar","Purulia"],
  "Maharashtra": ["Mumbai City","Mumbai Suburban","Pune","Nagpur","Thane","Nashik","Aurangabad","Solapur","Kolhapur","Amravati","Nanded","Sangli","Jalgaon","Akola","Latur","Ahmednagar","Chandrapur","Parbhani","Satara","Ratnagiri"],
  "Haryana": ["Gurugram","Faridabad","Panipat","Ambala","Karnal","Hisar","Rohtak","Sonipat","Panchkula","Yamunanagar","Bhiwani","Sirsa","Bahadurgarh","Jind","Thanesar","Kaithal","Rewari","Palwal"],
  "Uttarakhand": ["Dehradun","Haridwar","Nainital","Udham Singh Nagar","Almora","Pauri Garhwal","Tehri Garhwal","Chamoli","Pithoragarh","Champawat","Bageshwar","Rudraprayag","Uttarkashi"],
  "Chhattisgarh": ["Raipur","Bilaspur","Durg","Korba","Rajnandgaon","Raigarh","Jagdalpur","Ambikapur","Dhamtari","Mahasamund"],
  "Odisha": ["Bhubaneswar (Khordha)","Cuttack","Rourkela (Sundargarh)","Berhampur (Ganjam)","Sambalpur","Puri","Balasore","Bhadrak","Baripada (Mayurbhanj)","Jeypore (Koraput)"],
  "Punjab": ["Ludhiana","Amritsar","Jalandhar","Patiala","Bathinda","Mohali","Pathankot","Hoshiarpur","Batala","Moga"],
  "Gujarat": ["Ahmedabad","Surat","Vadodara","Rajkot","Bhavnagar","Jamnagar","Gandhinagar","Junagadh","Anand","Kutch"],
  "Assam": ["Guwahati (Kamrup Metro)","Dibrugarh","Silchar (Cachar)","Jorhat","Nagaon","Tinsukia","Tezpur (Sonitpur)","Bongaigaon","Karimganj","Sivasagar"],
  "Himachal Pradesh": ["Shimla","Kangra","Mandi","Solan","Kullu","Hamirpur","Una","Bilaspur","Chamba","Sirmaur"],
  "Jammu & Kashmir": ["Srinagar","Jammu","Anantnag","Baramulla","Pulwama","Kupwara","Kathua","Udhampur","Rajouri","Poonch"],
  "Andhra Pradesh": ["Visakhapatnam","Vijayawada","Guntur","Nellore","Kurnool","Tirupati","Kakinada","Rajahmundry","Anantapur","Kadapa"],
  "Arunachal Pradesh": ["Itanagar","Tawang","Pasighat","Ziro","Bomdila","Tezu","Roing","Along"],
  "Goa": ["North Goa","South Goa"],
  "Karnataka": ["Bengaluru Urban","Mysuru","Mangaluru","Hubballi-Dharwad","Belagavi","Kalaburagi","Ballari","Shivamogga","Tumakuru","Udupi"],
  "Kerala": ["Thiruvananthapuram","Kochi (Ernakulam)","Kozhikode","Thrissur","Kollam","Kannur","Alappuzha","Palakkad","Malappuram","Kottayam"],
  "Manipur": ["Imphal West","Imphal East","Thoubal","Bishnupur","Churachandpur","Ukhrul","Senapati"],
  "Meghalaya": ["Shillong (East Khasi Hills)","Tura (West Garo Hills)","Jowai","Nongpoh","Williamnagar"],
  "Mizoram": ["Aizawl","Lunglei","Champhai","Serchhip","Kolasib"],
  "Nagaland": ["Kohima","Dimapur","Mokokchung","Tuensang","Wokha"],
  "Sikkim": ["Gangtok","Namchi","Gyalshing","Mangan"],
  "Tamil Nadu": ["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Tirunelveli","Vellore","Erode","Thoothukudi","Thanjavur"],
  "Telangana": ["Hyderabad","Warangal","Nizamabad","Karimnagar","Khammam","Mahbubnagar","Nalgonda","Rangareddy"],
  "Tripura": ["Agartala (West Tripura)","Udaipur (Gomati)","Dharmanagar","Kailashahar"],
  "Andaman & Nicobar": ["Port Blair (South Andaman)","Nicobar","North & Middle Andaman"],
  "Chandigarh": ["Chandigarh"],
  "Dadra & Nagar Haveli and Daman & Diu": ["Daman","Diu","Silvassa"],
  "Ladakh": ["Leh","Kargil"],
  "Lakshadweep": ["Kavaratti"],
  "Puducherry": ["Puducherry","Karaikal","Mahe","Yanam"]
};
 
const SB_AUTH_URL = "https://ffarodxdqwxtjfvuylsj.supabase.co";
const SB_AUTH_KEY = "sb_publishable_rHzmx1vhZtb64ibnpImGUA_Tq1oj1go";

export interface StudentProfile {
  name: string;
  email: string;
  password?: string;
  state: string;
  district: string;
  loggedIn: boolean;
  verified?: boolean;
  deviceId?: string;
}

export default function StudentAuthGate({
  externalOpen,
  onCloseExternal,
  onProfileChange,
}: {
  externalOpen: boolean;
  onCloseExternal: () => void;
  onProfileChange: (p: StudentProfile | null) => void;
}) {
  const [mode, setMode] = useState<"LOGIN" | "REGISTER" | "FORGOT">("LOGIN");
  const [step, setStep] = useState<"FORM" | "OTP" | "RESET_PASS">("FORM");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [selectedState, setSelectedState] = useState("Bihar");
  const [selectedDistrict, setSelectedDistrict] = useState("Patna");
  const [stateChosen, setStateChosen] = useState(false);
  const [districtChosen, setDistrictChosen] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [deviceBlockedMsg, setDeviceBlockedMsg] = useState("");
  // यूनिक डिवाइस आईडी जनरेटर
  const getDeviceId = () => {
    if (typeof window === "undefined") return "server";
    let dId = localStorage.getItem("crackbpsc_device_id");
    if (!dId) {
      dId = "DEV_" + Math.random().toString(36).substring(2, 12) + "_" + Date.now();
      localStorage.setItem("crackbpsc_device_id", dId);
    }
    return dId;
  };

  // 1 दिन में अधिकतम 3 OTP की सुरक्षा
  const checkAndUseDailyOtp = (targetEmail: string): { allowed: boolean; left: number } => {
    if (typeof window === "undefined") return { allowed: true, left: 3 };
    const today = new Date().toISOString().slice(0, 10);
    const key = `crackbpsc_otp_limit_${targetEmail.toLowerCase()}_${today}`;
    const used = Number(localStorage.getItem(key) || "0");
    if (used >= 3) {
      return { allowed: false, left: 0 };
    }
    localStorage.setItem(key, String(used + 1));
    return { allowed: true, left: 3 - (used + 1) };
  };

  // सिंगल-डिवाइस लॉक चेक और सिंक
  const syncSingleDevice = async (userEmail: string, dId: string, forceTakeover = false): Promise<boolean> => {
    try {
      const res = await fetch(
        `${SB_AUTH_URL}/rest/v1/student_profiles?email=eq.${encodeURIComponent(userEmail.toLowerCase())}&select=device_id`,
        {
          headers: {
            apikey: SB_AUTH_KEY,
            Authorization: `Bearer ${SB_AUTH_KEY}`,
          },
        }
      );
      if (res.ok) {
        const rows = await res.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const savedDevice = rows[0].device_id;
          if (savedDevice && savedDevice !== dId && !forceTakeover) {
            return false;
          }
        }
      }
      await fetch(
        `${SB_AUTH_URL}/rest/v1/student_profiles?email=eq.${encodeURIComponent(userEmail.toLowerCase())}`,
        {
          method: "PATCH",
          headers: {
            apikey: SB_AUTH_KEY,
            Authorization: `Bearer ${SB_AUTH_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ device_id: dId, updated_at: new Date().toISOString() }),
        }
      );
      return true;
    } catch {
      return true;
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("crackbpsc_student_profile");
      if (raw) {
        const parsed: StudentProfile = JSON.parse(raw);
        if (parsed && parsed.loggedIn) {
          setProfile(parsed);
          onProfileChange(parsed);
        }
      }
    } catch {}
  }, []);

  // हर 20 सेकंड में सिंगल-डिवाइस लॉक की जाँच
  useEffect(() => {
    if (!profile || !profile.loggedIn) return;
    const interval = setInterval(async () => {
      const dId = getDeviceId();
      const ok = await syncSingleDevice(profile.email, dId, false);
      if (!ok) {
        localStorage.removeItem("crackbpsc_student_profile");
        setProfile(null);
        onProfileChange(null);
        setDeviceBlockedMsg("⚠️ यह अकाउंट किसी दूसरे मोबाइल/डिवाइस में लॉगिन हो गया है। सुरक्षा के लिए इस डिवाइस से लॉगआउट कर दिया गया है।");
      }
    }, 20000);
    return () => clearInterval(interval);
  }, [profile]);


  // ईमेल पर असली OTP भेजने का हेल्पर (Supabase Edge Function / API या लोकल फ़ॉलबैक)
  const dispatchEmailOtp = async (targetEmail: string, code: string, purpose: string) => {
    try {
      await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, otp: code, purpose }),
      });
    } catch {}
  };

  // 1. लॉगिन हैंडलर
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      setErrorMsg("कृपया ईमेल और पासवर्ड दोनों दर्ज करें।");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(
        `${SB_AUTH_URL}/rest/v1/student_profiles?email=eq.${encodeURIComponent(cleanEmail)}&select=*`,
        {
          headers: {
            apikey: SB_AUTH_KEY,
            Authorization: `Bearer ${SB_AUTH_KEY}`,
          },
        }
      );
      const rows = res.ok ? await res.json() : [];
      if (!Array.isArray(rows) || rows.length === 0) {
        setErrorMsg("इस ईमेल से कोई अकाउंट नहीं मिला। कृपया पहले Register करें।");
        setLoading(false);
        return;
      }
      const user = rows[0];
      if (user.password && user.password !== password) {
        setErrorMsg("पासवर्ड गलत है। कृपया सही पासवर्ड डालें या Forgot Password चुनें।");
        setLoading(false);
        return;
      }

      const dId = getDeviceId();
      await syncSingleDevice(cleanEmail, dId, true);

      const loggedProfile: StudentProfile = {
        name: user.name || cleanEmail.split("@")[0],
        email: cleanEmail,
        state: user.state || "Bihar",
        district: user.district || "Patna",
        loggedIn: true,
        verified: true,
        deviceId: dId,
      };
      localStorage.setItem("crackbpsc_student_profile", JSON.stringify(loggedProfile));
      setProfile(loggedProfile);
      onProfileChange(loggedProfile);
      setDeviceBlockedMsg("");
      if (externalOpen) onCloseExternal();
    } catch {
      setErrorMsg("सर्वर से जुड़ने में समस्या हुई। कृपया इंटरनेट जाँचें।");
    }
    setLoading(false);
  };

  // 2. नया अकाउंट बनाने के लिए OTP भेजना
  const handleSendRegisterOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !cleanEmail.includes("@") || password.length < 4) {
      setErrorMsg("कृपया पूरा नाम, सही ईमेल और कम से कम 4 अक्षरों का पासवर्ड भरें।");
      return;
    }

    const limitCheck = checkAndUseDailyOtp(cleanEmail);
    if (!limitCheck.allowed) {
      setErrorMsg("आज के लिए आपकी अधिकतम 3 OTP सीमा समाप्त हो गई है। कृपया कल प्रयास करें।");
      return;
    }

    setLoading(true);
    try {
      const checkRes = await fetch(
        `${SB_AUTH_URL}/rest/v1/student_profiles?email=eq.${encodeURIComponent(cleanEmail)}&select=email`,
        {
          headers: {
            apikey: SB_AUTH_KEY,
            Authorization: `Bearer ${SB_AUTH_KEY}`,
          },
        }
      );
      const existing = checkRes.ok ? await checkRes.json() : [];
      if (Array.isArray(existing) && existing.length > 0) {
        setErrorMsg("यह ईमेल पहले से पंजीकृत है। कृपया सीधे Login करें।");
        setLoading(false);
        return;
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      setGeneratedOtp(code);
      await dispatchEmailOtp(cleanEmail, code, "REGISTER");
      setStep("OTP");
      setSuccessMsg(`आपके ईमेल (${cleanEmail}) पर 6-अंकों का OTP भेजा गया है। (आज शेष OTP: ${limitCheck.left})`);
    } catch {
      setErrorMsg("OTP भेजने में त्रुटि हुई। कृपया पुनः प्रयास करें।");
    }
    setLoading(false);
  };

  // 3. OTP सत्यापित करके अकाउंट पूरा करना
  const handleVerifyOtpAndComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (otpInput.trim() !== generatedOtp) {
      setErrorMsg("गलत OTP! कृपया ईमेल में आया 6-अंकों का सही कोड दर्ज करें।");
      return;
    }
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    const dId = getDeviceId();
    try {
      await fetch(`${SB_AUTH_URL}/rest/v1/student_profiles`, {
        method: "POST",
        headers: {
          apikey: SB_AUTH_KEY,
          Authorization: `Bearer ${SB_AUTH_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: cleanEmail,
          password,
          state: selectedState,
          district: selectedDistrict,
          device_id: dId,
          verified: true,
        }),
      });

      const newProfile: StudentProfile = {
        name: name.trim(),
        email: cleanEmail,
        state: selectedState,
        district: selectedDistrict,
        loggedIn: true,
        verified: true,
        deviceId: dId,
      };
      localStorage.setItem("crackbpsc_student_profile", JSON.stringify(newProfile));
      setProfile(newProfile);
      onProfileChange(newProfile);
      setStep("FORM");
      setOtpInput("");
      if (externalOpen) onCloseExternal();
    } catch {
      setErrorMsg("अकाउंट सेव करने में समस्या आई। कृपया पुनः प्रयास करें।");
    }
    setLoading(false);
  };

  // 4. पासवर्ड रीसेट (Forgot Password) OTP भेजना और बदलना
  const handleSendForgotOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes("@")) {
      setErrorMsg("कृपया अपना पंजीकृत ईमेल दर्ज करें।");
      return;
    }
    const limitCheck = checkAndUseDailyOtp(cleanEmail);
    if (!limitCheck.allowed) {
      setErrorMsg("आज के लिए आपकी अधिकतम 3 OTP सीमा पूरी हो चुकी है।");
      return;
    }
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    await dispatchEmailOtp(cleanEmail, code, "FORGOT_PASSWORD");
    setStep("RESET_PASS");
    setSuccessMsg(`पासवर्ड रीसेट OTP आपके ईमेल पर भेजा गया है। (शेष OTP: ${limitCheck.left})`);
  };

  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (otpInput.trim() !== generatedOtp) {
      setErrorMsg("OTP मेल नहीं खा रहा है।");
      return;
    }
    if (newPassword.length < 4) {
      setErrorMsg("नया पासवर्ड कम से कम 4 अक्षरों का रखें।");
      return;
    }
    setLoading(true);
    const cleanEmail = email.trim().toLowerCase();
    try {
      await fetch(
        `${SB_AUTH_URL}/rest/v1/student_profiles?email=eq.${encodeURIComponent(cleanEmail)}`,
        {
          method: "PATCH",
          headers: {
            apikey: SB_AUTH_KEY,
            Authorization: `Bearer ${SB_AUTH_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ password: newPassword }),
        }
      );
      setSuccessMsg("✅ पासवर्ड सफलतापूर्वक बदल गया है! अब नए पासवर्ड से Login करें।");
      setMode("LOGIN");
      setStep("FORM");
      setOtpInput("");
      setPassword("");
    } catch {
      setErrorMsg("पासवर्ड अपडेट करने में विफल।");
    }
    setLoading(false);
  };

  if (profile && profile.loggedIn && !externalOpen) {
    return null;
  }

  const districtsForState = INDIA_STATES_DISTRICTS[selectedState] || ["Other"];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 overflow-y-auto royal-animated-bg">
      <style>{`
        @keyframes royalGradientFlow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes letterSlideReveal {
          0% { opacity: 0; transform: translateY(14px) scale(0.92); letter-spacing: 0.25em; }
          100% { opacity: 1; transform: translateY(0) scale(1); letter-spacing: 0.14em; }
        }
        @keyframes taglineFadeSweep {
          0% { opacity: 0; transform: translateX(-16px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes cbBoxBounce {
          0% { opacity: 0; transform: scale(0.3) translateY(-28px); }
          55% { opacity: 1; transform: scale(1.1) translateY(5px); }
          75% { transform: scale(0.95) translateY(-3px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes spinBounceC {
          0% { opacity: 0; transform: translateX(-28px) rotate(-360deg) scale(0.4); }
          65% { opacity: 1; transform: translateX(3px) rotate(14deg) scale(1.12); }
          82% { transform: translateX(-1px) rotate(-5deg) scale(0.96); }
          100% { opacity: 1; transform: translateX(0) rotate(0deg) scale(1); }
        }
        @keyframes spinBounceB {
          0% { opacity: 0; transform: translateX(28px) rotate(360deg) scale(0.4); }
          65% { opacity: 1; transform: translateX(-3px) rotate(-14deg) scale(1.12); }
          82% { transform: translateX(1px) rotate(5deg) scale(0.96); }
          100% { opacity: 1; transform: translateX(0) rotate(0deg) scale(1); }
        }
        @keyframes charTypeIn {
          0% { opacity: 0; transform: translateY(10px) scale(0.7); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .royal-animated-bg {
          background: linear-gradient(-45deg, #090d16, #1e1b4b, #311042, #0f2942, #172554);
          background-size: 400% 400%;
          animation: royalGradientFlow 12s ease infinite;
        }
        .cb-box-anim {
          animation: cbBoxBounce 0.85s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        .cb-letter-c {
          display: inline-block;
          animation: spinBounceC 1s cubic-bezier(0.34, 1.56, 0.64, 1) 0.1s both;
        }
        .cb-letter-b {
          display: inline-block;
          animation: spinBounceB 1s cubic-bezier(0.34, 1.56, 0.64, 1) 0.18s both;
        }
        .crack-char-anim {
          display: inline-block;
          opacity: 0;
          animation: charTypeIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .crack-bpsc-tagline {
          animation: taglineFadeSweep 1.1s ease-out 1.1s both;
        }


        @keyframes royalBgShiftFast {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes stateMarqueeScroll {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        @keyframes danceTiltFloat {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
          25% { transform: translateY(-3px) rotate(-2deg) scale(1.03); }
          50% { transform: translateY(1px) rotate(0deg) scale(1); }
          75% { transform: translateY(-3px) rotate(2deg) scale(1.03); }
        }
        @keyframes stateColorCycle {
          0%, 100% { border-color: rgba(251, 191, 36, 0.65); box-shadow: 0 0 12px rgba(251, 191, 36, 0.25); }
          33% { border-color: rgba(56, 189, 248, 0.65); box-shadow: 0 0 12px rgba(56, 189, 248, 0.25); }
          66% { border-color: rgba(244, 114, 182, 0.65); box-shadow: 0 0 12px rgba(244, 114, 182, 0.25); }
        }
        @keyframes districtColorCycle {
          0%, 100% { border-color: rgba(52, 211, 153, 0.65); box-shadow: 0 0 10px rgba(52, 211, 153, 0.22); }
          50% { border-color: rgba(167, 139, 250, 0.7); box-shadow: 0 0 10px rgba(167, 139, 250, 0.25); }
        }
        .royal-dynamic-card {
          background: linear-gradient(-45deg, rgba(9, 13, 22, 0.92), rgba(30, 27, 75, 0.92), rgba(49, 16, 66, 0.92), rgba(15, 41, 66, 0.92), rgba(23, 37, 84, 0.92));
          background-size: 350% 350%;
          animation: royalBgShiftFast 4.5s ease infinite;
        }
        .state-marquee-track {
          display: flex;
          align-items: center;
          width: max-content;
          animation: stateMarqueeScroll 40s linear infinite;
        }
        .state-marquee-wrap:hover .state-marquee-track,
        .state-marquee-wrap:active .state-marquee-track {
          animation-play-state: paused;
        }
        .state-dance-pill {
          animation: danceTiltFloat 2.4s ease-in-out infinite, stateColorCycle 3.6s ease-in-out infinite;
        }
        .district-dance-pill {
          animation: danceTiltFloat 2.6s ease-in-out infinite, districtColorCycle 3.2s ease-in-out infinite;
        }


      `}</style>

      
      <div className="relative w-full max-w-md rounded-3xl bg-slate-950/85 backdrop-blur-xl border border-amber-400/25 shadow-[0_20px_60px_rgba(0,0,0,0.75)] p-5 sm:p-6 text-white my-auto">
        {externalOpen && profile && (
          <button
            type="button"
            onClick={onCloseExternal}
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center text-sm font-bold transition"
            aria-label="Close"
          >
            ✕
          </button>
        )}

 
        {/* एनिमेटेड CB लोगो + एक-एक अक्षर CRACK BPSC + हिंदी स्लोगन */}
        <div className="flex flex-col items-center text-center mb-5">
          <div className="cb-box-anim w-16 h-16 rounded-[18px] bg-[#0066FF] shadow-[0_10px_28px_rgba(0,102,255,0.45)] flex items-center justify-center mb-3 select-none border border-blue-400/30">
            <span className="text-white font-black text-[30px] tracking-tighter leading-none flex items-center">
              <span className="cb-letter-c">C</span>
              <span className="cb-letter-b">B</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-wider flex items-center justify-center flex-wrap">
            {"CRACK BPSC".split("").map((ch, idx) => (
              <span
                key={idx}
                style={{ animationDelay: `${0.45 + idx * 0.07}s` }}
                className={
                  ch === " "
                    ? "w-2.5 inline-block"
                    : "crack-char-anim bg-gradient-to-r from-amber-200 via-yellow-400 to-sky-300 bg-clip-text text-transparent"
                }
              >
                {ch}
              </span>
            ))}
          </h1>

          <p className="crack-bpsc-tagline mt-1.5 text-xs sm:text-[13px] font-bold text-amber-200/95 tracking-wide">
            हर टेस्ट में एक कदम जीत के करीब
          </p>
        </div>



        {/* सिंगल-डिवाइस ब्लॉक चेतावनी */}
        {deviceBlockedMsg && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-semibold leading-relaxed">
            {deviceBlockedMsg}
          </div>
        )}

        {/* त्रुटि और सफलता संदेश */}
        {errorMsg && (
          <div className="mb-3.5 p-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-semibold">
            ⚠️ {errorMsg}
          </div>
        )}
        {successMsg && (
          <div className="mb-3.5 p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-semibold">
            {successMsg}
          </div>
        )}

        {/* मोड टैब्स (Login / Register) */}
        {step === "FORM" && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white/10 mb-4 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => {
                setMode("LOGIN");
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className={`py-2 rounded-lg transition ${
                mode === "LOGIN"
                  ? "bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              🔐 Student Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("REGISTER");
                setErrorMsg("");
                setSuccessMsg("");
              }}
              className={`py-2 rounded-lg transition ${
                mode === "REGISTER"
                  ? "bg-gradient-to-r from-sky-400 to-blue-500 text-slate-950 shadow"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              ✨ New Register
            </button>
          </div>
        )}

        {/* 1. LOGIN FORM */}
        {mode === "LOGIN" && step === "FORM" && (
          <form onSubmit={handleLogin} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-300 font-bold mb-1">पंजीकृत ईमेल (Email ID)</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 font-semibold outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-slate-300 font-bold">पासवर्ड (Password)</label>
                <button
                  type="button"
                  onClick={() => {
                    setMode("FORGOT");
                    setStep("FORM");
                    setErrorMsg("");
                    setSuccessMsg("");
                  }}
                  className="text-[11px] font-bold text-amber-300 hover:underline"
                >
                  पासवर्ड भूल गए?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 font-semibold outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white text-sm"
                >
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:brightness-110 text-slate-950 font-black text-sm shadow-lg transition active:scale-95 disabled:opacity-60"
            >
              {loading ? "लॉगिन हो रहा है..." : "लॉगिन करें और तैयारी शुरू करें →"}
            </button>
          </form>
        )}

        {/* 2. REGISTER FORM */}
        {mode === "REGISTER" && step === "FORM" && (
          <form onSubmit={handleSendRegisterOtp} className="space-y-3 text-xs">
            <div>
              <label className="block text-slate-300 font-bold mb-1">छात्र का पूरा नाम (Full Name)</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="जैसे: कुमार रूस्तम"
                className="w-full px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 font-semibold outline-none focus:border-sky-400"
              />
            </div>
            
            <div>
              <label className="block text-slate-300 font-bold mb-1">ईमेल पता (OTP सत्यापन हेतु)</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full px-3.5 py-2 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 font-semibold outline-none focus:border-sky-400"
              />
            </div>
         
              {/* मोबाइल और टैबलेट के बिल्कुल बीच में: बड़े अक्षर + डांस करते और रंग बदलते राज्य व ज़िले (अनिवार्य) */}
              <div className="royal-dynamic-card w-full mx-auto space-y-4 backdrop-blur-xl p-4 rounded-2xl border-2 border-amber-400/35 shadow-2xl text-center">
                <div className="flex flex-col items-center justify-center gap-1.5">
                  <label className="text-amber-200 font-black text-sm sm:text-base tracking-wide text-center">
                    1. अपना राज्य या UT चुनें (अनिवार्य *)
                  </label>
                  <span
                    className={`px-3.5 py-1 rounded-full font-black text-xs sm:text-sm border ${
                      stateChosen
                        ? "bg-emerald-500/20 border-emerald-400 text-emerald-300"
                        : "bg-rose-500/20 border-rose-400 text-rose-200 animate-pulse"
                    }`}
                  >
                    {stateChosen ? `✓ चयनित राज्य: ${selectedState}` : "⚠️ अभी राज्य नहीं चुना गया है"}
                  </span>
                </div>

                {/* चलती हुई और डांस करती राज्य/UT पट्टी */}
                <div className="state-marquee-wrap w-full mx-auto overflow-hidden rounded-xl bg-black/40 py-3 border border-white/15">
                  <div className="state-marquee-track gap-3 px-3">
                    {[...Object.keys(INDIA_STATES_DISTRICTS), ...Object.keys(INDIA_STATES_DISTRICTS)].map((st, i) => {
                      const active = stateChosen && selectedState === st;
                      return (
                        <button
                          key={`${st}-${i}`}
                          type="button"
                          style={{ animationDelay: `${(i % 6) * 0.25}s` }}
                          onClick={() => {
                            setSelectedState(st);
                            setStateChosen(true);
                            setDistrictChosen(false);
                            const list = INDIA_STATES_DISTRICTS[st] || ["Other"];
                            setSelectedDistrict(list[0] || "Other");
                          }}
                          className={`state-dance-pill px-4 py-2 rounded-xl text-sm sm:text-base font-black whitespace-nowrap border-2 transition-transform ${
                            active
                              ? "bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-500 text-slate-950 border-white scale-110 shadow-[0_0_20px_rgba(251,191,36,0.75)]"
                              : "bg-slate-900/95 text-white hover:scale-105"
                          }`}
                        >
                          {st}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* चयनित राज्य के सभी ज़िले (बड़े अक्षरों में, नाचते और रंग बदलते हुए) */}
                {stateChosen && (
                  <div className="w-full mx-auto pt-2 border-t border-white/15">
                    <div className="flex flex-col items-center justify-center gap-1.5 mb-2.5">
                      <label className="text-sky-200 font-black text-sm sm:text-base text-center">
                        2. {selectedState} का ज़िला चुनें ({districtsForState.length} ज़िले) *
                      </label>
                      <span
                        className={`px-3.5 py-1 rounded-full font-black text-xs sm:text-sm border ${
                          districtChosen
                            ? "bg-sky-500/25 border-sky-400 text-sky-200"
                            : "bg-rose-500/20 border-rose-400 text-rose-200 animate-pulse"
                        }`}
                      >
                        {districtChosen ? `📍 चयनित ज़िला: ${selectedDistrict}` : "⚠️ नीचे से अपना ज़िला चुनें"}
                      </span>
                    </div>

                    <div
                      key={selectedState}
                      className="max-h-48 overflow-y-auto flex flex-wrap items-center justify-center gap-2.5 p-3 rounded-xl bg-black/40 border border-white/15 mx-auto"
                    >
                      {districtsForState.map((dist, dIdx) => {
                        const isDist = districtChosen && selectedDistrict === dist;
                        return (
                          <button
                            key={dist}
                            type="button"
                            style={{ animationDelay: `${(dIdx % 8) * 0.2}s` }}
                            onClick={() => {
                              setSelectedDistrict(dist);
                              setDistrictChosen(true);
                            }}
                            className={`district-dance-pill px-3.5 py-2 rounded-xl text-xs sm:text-sm font-extrabold text-center border-2 transition-transform ${
                              isDist
                                ? "bg-gradient-to-r from-sky-400 via-blue-500 to-indigo-500 text-white border-white scale-105 shadow-[0_0_16px_rgba(56,189,248,0.75)]"
                                : "bg-slate-900/95 text-slate-100 hover:scale-105"
                            }`}
                          >
                            {dist}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">नया पासवर्ड बनाएं</label>
              <div className="relative">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="कम से कम 4 अक्षर"
                  className="w-full px-3.5 py-2 pr-10 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 font-semibold outline-none focus:border-sky-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 text-sm"
                >
                  {showPass ? "🙈" : "👁️"}
                </button>
              </div>
            </div>

            
              <button
                type="submit"
                disabled={loading || !stateChosen || !districtChosen}
                className={`w-full py-3.5 rounded-xl font-black text-sm transition ${
                  !stateChosen || !districtChosen
                    ? "bg-slate-700/70 text-slate-400 cursor-not-allowed border border-white/10"
                    : "bg-gradient-to-r from-sky-400 to-blue-600 hover:brightness-110 text-white shadow-lg"
                }`}
              >
                {!stateChosen || !districtChosen
                  ? "🔒 पहले ऊपर राज्य और ज़िला चुनें"
                  : loading
                  ? "OTP भेजा जा रहा है..."
                  : "ईमेल OTP भेजें (अधिकतम 3/दिन) →"}
              </button>


          </form>
        )}

        {/* 3. OTP VERIFICATION STEP (REGISTER) */}
        {mode === "REGISTER" && step === "OTP" && (
          <form onSubmit={handleVerifyOtpAndComplete} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-300 font-bold mb-1">
                6-अंकों का ईमेल OTP दर्ज करें
              </label>
              <input
                type="text"
                maxLength={6}
                required
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                placeholder="● ● ● ● ● ●"
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-sky-400/50 text-center text-lg tracking-[0.4em] text-amber-300 font-black outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black text-sm shadow-lg transition active:scale-95"
            >
              {loading ? "सत्यापित हो रहा है..." : "✓ OTP सत्यापित करें और अकाउंट बनाएं"}
            </button>

            <button
              type="button"
              onClick={() => {
                setStep("FORM");
                setOtpInput("");
              }}
              className="w-full py-2 text-slate-300 hover:text-white font-bold"
            >
              ← ईमेल या विवरण बदलें
            </button>
          </form>
        )}

        {/* 4. FORGOT PASSWORD STEP 1: SEND OTP */}
        {mode === "FORGOT" && step === "FORM" && (
          <form onSubmit={handleSendForgotOtp} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-300 font-bold mb-1">अपना पंजीकृत ईमेल दर्ज करें</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white font-semibold outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm shadow-lg"
            >
              रीसेट OTP भेजें →
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("LOGIN");
                setErrorMsg("");
              }}
              className="w-full py-1.5 text-slate-300 hover:text-white font-bold"
            >
              ← वापस Login पर जाएं
            </button>
          </form>
        )}

        {/* 5. FORGOT PASSWORD STEP 2: VERIFY OTP & NEW PASSWORD */}
        {mode === "FORGOT" && step === "RESET_PASS" && (
          <form onSubmit={handleResetPasswordSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-300 font-bold mb-1">ईमेल पर आया 6-अंकों का OTP</label>
              <input
                type="text"
                maxLength={6}
                required
                value={otpInput}
                onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                placeholder="● ● ● ● ● ●"
                className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-amber-400/50 text-center text-base tracking-[0.35em] text-amber-300 font-black outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">नया पासवर्ड दर्ज करें</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="नया पासवर्ड"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white font-semibold outline-none focus:border-amber-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black text-sm shadow-lg"
            >
              {loading ? "अपडेट हो रहा है..." : "✓ नया पासवर्ड सेव करें"}
            </button>
          </form>
        )}

        {/* नीचे सुरक्षा बैज */}
        <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400 font-semibold">
          <span>🔒 Single-Device Protected</span>
          <span>🛡️ Daily 3 OTP Limit Active</span>
        </div>
      </div>
    </div>
  );
}


