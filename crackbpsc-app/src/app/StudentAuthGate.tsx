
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
  const [step, setStep] = useState<"CLOSED" | "REGISTER" | "VERIFY_OTP" | "LOGIN" | "FORGOT" | "STATE" | "DISTRICT">("CLOSED");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [newPass, setNewPass] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("crackbpsc_student_profile_v1");
      if (saved) {
        const parsed: StudentProfile = JSON.parse(saved);
        if (parsed.loggedIn) {
          onProfileChange(parsed);
          if (!parsed.state) setStep("STATE");
          else if (!parsed.district) { setSelectedState(parsed.state); setStep("DISTRICT"); }
          return;
        }
      }
      const timer = setTimeout(() => {
        const hasRegistered = localStorage.getItem("crackbpsc_student_registered_flag") === "1";
        setStep(hasRegistered ? "LOGIN" : "REGISTER");
      }, 120000);
      return () => clearTimeout(timer);
    } catch {}
  }, []);

  useEffect(() => {
    if (externalOpen) {
      setErr("");
      setMsg("");
      try {
        const saved = localStorage.getItem("crackbpsc_student_profile_v1");
        const hasRegistered = localStorage.getItem("crackbpsc_student_registered_flag") === "1";
        if (saved) {
          const p: StudentProfile = JSON.parse(saved);
          if (p.loggedIn) {
            setSelectedState(p.state || "");
            setStep("STATE");
            return;
          }
        }
        setStep(hasRegistered ? "LOGIN" : "REGISTER");
      } catch {
        setStep("REGISTER");
      }
    }
  }, [externalOpen]);

  const closeAll = () => {
    setStep("CLOSED");
    setErr("");
    setMsg("");
    setOtpCode("");
    onCloseExternal();
  };

  const handleSendRegisterOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

    if (!name.trim() || !emailRegex.test(cleanEmail) || password.length < 4) {
      setErr("कृपया पूरा नाम, सही ईमेल ID (जैसे name@gmail.com) और कम से कम 4 अक्षरों का पासवर्ड भरें!");
      return;
    }

    setSendingOtp(true);
    setErr("");
    setMsg("");
    try {
      const res = await fetch(`${SB_AUTH_URL}/auth/v1/otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SB_AUTH_KEY,
        },
        body: JSON.stringify({
          email: cleanEmail,
          create_user: true,
          data: { full_name: name.trim() },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data?.msg || data?.error_description || "OTP भेजने में समस्या आई। कृपया सही ईमेल जाँचें।");
      } else {
        setOtpCode("");
        setMsg(`📩 ${cleanEmail} पर 6 अंकों का OTP भेज दिया गया है! (Spam फोल्डर भी देखें)`);
        setStep("VERIFY_OTP");
      }
    } catch {
      setErr("नेटवर्क त्रुटि! कृपया इंटरनेट कनेक्शन जाँचकर पुनः प्रयास करें।");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleVerifyOtpAndComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    const cleanToken = otpCode.trim();
    if (cleanToken.length < 6) {
      setErr("कृपया ईमेल पर प्राप्त 6 अंकों का पूरा OTP दर्ज करें!");
      return;
    }

    setSendingOtp(true);
    setErr("");
    try {
      const res = await fetch(`${SB_AUTH_URL}/auth/v1/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SB_AUTH_KEY,
        },
        body: JSON.stringify({
          email: cleanEmail,
          token: cleanToken,
          type: "email",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr("❌ गलत या एक्सपायर OTP! कृपया ईमेल से सही 6-अंकों का कोड डालें।");
        return;
      }

      const prof: StudentProfile = {
        name: name.trim(),
        email: cleanEmail,
        password: password.trim(),
        state: "",
        district: "",
        loggedIn: true,
        verified: true,
      };
      try {
        localStorage.setItem("crackbpsc_student_profile_v1", JSON.stringify(prof));
        localStorage.setItem("crackbpsc_student_registered_flag", "1");
      } catch {}
      onProfileChange(prof);
      setSearchTerm("");
      setErr("");
      setMsg("");
      setStep("STATE");
    } catch {
      setErr("OTP सत्यापन में त्रुटि हुई। कृपया पुनः प्रयास करें।");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleGoogleQuick = () => {
    const redirectTo = typeof window !== "undefined" ? window.location.origin : "";
    window.location.href = `${SB_AUTH_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(redirectTo)}`;
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const saved = localStorage.getItem("crackbpsc_student_profile_v1");
      if (!saved) {
        setErr("इस ईमेल से कोई वेरिफ़ाइड अकाउंट नहीं मिला! कृपया पहले OTP से Register करें।");
        return;
      }
      const parsed: StudentProfile = JSON.parse(saved);
      if (parsed.email !== email.trim().toLowerCase()) {
        setErr("ईमेल ID मेल नहीं खा रही है!");
        return;
      }
      if (parsed.password && parsed.password !== password.trim()) {
        setErr("गलत पासवर्ड! नीचे Forgot Password से नया पासवर्ड सेट करें।");
        return;
      }
      parsed.loggedIn = true;
      localStorage.setItem("crackbpsc_student_profile_v1", JSON.stringify(parsed));
      onProfileChange(parsed);
      if (!parsed.state) setStep("STATE");
      else if (!parsed.district) { setSelectedState(parsed.state); setStep("DISTRICT"); }
      else closeAll();
    } catch {
      setErr("लॉगिन में समस्या आई, कृपया पुनः प्रयास करें।");
    }
  };

  const handleForgotReset = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const saved = localStorage.getItem("crackbpsc_student_profile_v1");
      if (!saved) {
        setErr("यह ईमेल रजिस्टर्ड नहीं है।");
        return;
      }
      const parsed: StudentProfile = JSON.parse(saved);
      if (parsed.email !== email.trim().toLowerCase()) {
        setErr("कृपया अपना रजिस्टर्ड ईमेल ID डालें।");
        return;
      }
      if (newPass.trim().length < 4) {
        setErr("नया पासवर्ड कम से कम 4 अक्षरों का रखें।");
        return;
      }
      parsed.password = newPass.trim();
      localStorage.setItem("crackbpsc_student_profile_v1", JSON.stringify(parsed));
      setMsg("✅ पासवर्ड बदल गया है! अब नए पासवर्ड से Login करें।");
      setErr("");
      setPassword("");
      setTimeout(() => { setMsg(""); setStep("LOGIN"); }, 1200);
    } catch {}
  };

  const pickState = (st: string) => {
    setSelectedState(st);
    setSearchTerm("");
    setTimeout(() => {
      setStep("DISTRICT");
    }, 260);
  };

  const pickDistrict = (dist: string) => {
    setSelectedDistrict(dist);
    try {
      const saved = localStorage.getItem("crackbpsc_student_profile_v1");
      if (saved) {
        const parsed: StudentProfile = JSON.parse(saved);
        parsed.state = selectedState;
        parsed.district = dist;
        parsed.loggedIn = true;
        localStorage.setItem("crackbpsc_student_profile_v1", JSON.stringify(parsed));
        onProfileChange(parsed);
        const listRaw = localStorage.getItem("crackbpsc_all_students_geo_v1");
        const list = listRaw ? JSON.parse(listRaw) : [];
        const filtered = list.filter((x: any) => x.email !== parsed.email);
        filtered.unshift({ name: parsed.name, email: parsed.email, state: selectedState, district: dist, at: new Date().toISOString() });
        localStorage.setItem("crackbpsc_all_students_geo_v1", JSON.stringify(filtered.slice(0, 500)));
      }
    } catch {}
    setTimeout(() => {
      closeAll();
    }, 280);
  };

  if (step === "CLOSED") return null;

  const allStates = Object.keys(INDIA_STATES_DISTRICTS).filter((s) =>
    s.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );
 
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
        @keyframes logoPulseGlow {
          0%, 100% { filter: drop-shadow(0 0 10px rgba(251, 191, 36, 0.55)); transform: scale(1); }
          50% { filter: drop-shadow(0 0 22px rgba(56, 189, 248, 0.85)); transform: scale(1.04); }
        }
        .royal-animated-bg {
          background: linear-gradient(-45deg, #090d16, #1e1b4b, #311042, #0f2942, #172554);
          background-size: 400% 400%;
          animation: royalGradientFlow 12s ease infinite;
        }
        .crack-bpsc-title {
          animation: letterSlideReveal 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .crack-bpsc-tagline {
          animation: taglineFadeSweep 1.1s ease-out 0.35s both;
        }
        .crack-bpsc-logo-anim {
          animation: logoPulseGlow 3.2s ease-in-out infinite;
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

        {/* रॉयल कोडेड SVG लोगो + कैपिटल CRACK BPSC + हिंदी टैगलाइन */}
        <div className="flex flex-col items-center text-center mb-5">
          <div className="crack-bpsc-logo-anim mb-2.5">
            <svg width="64" height="64" viewBox="0 0 80 80" fill="none" xmlns="http://w3.org">
              <defs>
                <linearGradient id="royalGold" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="50%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#38BDF8" />
                </linearGradient>
                <linearGradient id="shieldInner" x1="15" y1="10" x2="65" y2="70" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#1E1B4B" />
                  <stop offset="100%" stopColor="#0F172A" />
                </linearGradient>
              </defs>
              <path
                d="M40 6L68 18V39C68 56.5 56.1 71.4 40 76C23.9 71.4 12 56.5 12 39V18L40 6Z"
                fill="url(#shieldInner)"
                stroke="url(#royalGold)"
                strokeWidth="3.5"
              />
              <circle cx="40" cy="39" r="16" stroke="#FBBF24" strokeWidth="2" strokeDasharray="3 2" />
              <path
                d="M32 40L37.5 45.5L49 33"
                stroke="#38BDF8"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path d="M33 21L40 15L47 21H33Z" fill="#FBBF24" />
            </svg>
          </div>

          <h1 className="crack-bpsc-title text-2xl sm:text-3xl font-black uppercase bg-gradient-to-r from-amber-200 via-yellow-400 to-sky-300 bg-clip-text text-transparent drop-shadow">
            CRACK BPSC
          </h1>

          <p className="crack-bpsc-tagline mt-1 text-xs sm:text-[13px] font-bold text-amber-200/90 tracking-wide">
            सफलता की नई उड़ान • बिहार एवं देश की सर्वश्रेष्ठ परीक्षा तैयारी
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
                placeholder="जैसे: राहुल कुमार"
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

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-slate-300 font-bold mb-1">राज्य (State)</label>
                <select
                  value={selectedState}
                  onChange={(e) => {
                    const st = e.target.value;
                    setSelectedState(st);
                    const list = INDIA_STATES_DISTRICTS[st] || ["Other"];
                    setSelectedDistrict(list[0] || "Other");
                  }}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-white/20 text-white font-bold outline-none focus:border-sky-400"
                >
                  {Object.keys(INDIA_STATES_DISTRICTS).map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">जिला (District)</label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => setSelectedDistrict(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-white/20 text-white font-bold outline-none focus:border-sky-400"
                >
                  {districtsForState.map((dist) => (

                                         
