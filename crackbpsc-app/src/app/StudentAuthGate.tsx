
// === PART 1 OF 10 ===
"use client";
import React, { useState, useEffect } from "react";

const INDIA_STATES_DISTRICTS: Record<string, string[]> = {
  "Bihar": ["Araria","Arwal","Aurangabad","Banka","Begusarai","Bhagalpur","Bhojpur","Buxar","Darbhanga","East Champaran (Motihari)","Gaya","Gopalganj","Jamui","Jehanabad","Kaimur (Bhabua)","Katihar","Khagaria","Kishanganj","Lakhisarai","Madhepura","Madhubani","Munger","Muzaffarpur","Nalanda","Nawada","Patna","Purnia","Rohtas","Saharsa","Samastipur","Saran","Sheikhpura","Sheohar","Sitamarhi","Siwan","Supaul","Vaishali","West Champaran (Bettiah)"],
  "Uttar Pradesh": ["Agra","Aligarh","Ambedkar Nagar","Amethi","Amroha","Auraiya","Ayodhya","Azamgarh","Baghpat","Bahraich","Ballia","Balrampur","Banda","Barabanki","Bareilly","Basti","Bhadohi","Bijnor","Budaun","Bulandshahr","Chandauli","Chitrakoot","Deoria","Etah","Etawah","Farrukhabad","Fatehpur","Firozabad","Gautam Buddha Nagar","Ghaziabad","Ghazipur","Gonda","Gorakhpur","Hamirpur","Hapur","Hardoi","Hathras","Jalaun","Jaunpur","Jhansi","Kannauj","Kanpur Dehat","Kanpur Nagar","Kasganj","Kaushambi","Kheri","Kushinagar","Lalitpur","Lucknow","Maharajganj","Mahoba","Mainpuri","Mathura","Mau","Meerut","Mirzapur","Moradabad","Muzaffarnagar","Pilibhit","Pratapgarh","Prayagraj","Raebareli","Rampur","Saharanpur","Sambhal","Sant Kabir Nagar","Shahjahanpur","Shamli","Shravasti","Siddharthnagar","Sitapur","Sonbhadra","Sultanpur","Unnao","Varanasi"],
  "Jharkhand": ["Bokaro","Chatra","Deoghar","Dhanbad","Dumka","East Singhbhum (Jamshedpur)","Garhwa","Giridih","Godda","Gumla","Hazaribagh","Jamtara","Khunti","Koderma","Latehar","Lohardaga","Pakur","Palamu","Ramgarh","Ranchi","Sahibganj","Seraikela Kharsawan","Simdega","West Singhbhum (Chaibasa)"],
  "Delhi (NCT)": ["Central Delhi","East Delhi","New Delhi","North Delhi","North East Delhi","North West Delhi","Shahdara","South Delhi","South East Delhi","South West Delhi","West Delhi"],
  "Madhya Pradesh": ["Bhopal","Indore","Jabalpur","Gwalior","Ujjain","Sagar","Rewa","Satna","Singrauli","Chhindwara","Dewas","Ratlam","Morena","Bhind","Shivpuri","Vidisha","Sehore","Raisen","Hoshangabad","Betul","Chhatarpur","Damoh","Tikamgarh","Katni","Shahdol","Sidhi","Mandsaur","Neemuch","Dhar","Khargone","Khandwa","Burhanpur"],
  "Rajasthan": ["Jaipur","Jodhpur","Kota","Bikaner","Ajmer","Udaipur","Bhilwara","Alwar","Bharatpur","Sikar","Pali","Sri Ganganagar","Hanumangarh","Jhunjhunu","Churu","Nagaur","Barmer","Jaisalmer","Jalore","Sirohi","Chittorgarh","Banswara","Dungarpur","Rajsamand","Bundi","Jhalawar","Baran","Tonk","Sawai Madhopur","Karauli","Dholpur","Dausa"],
  "West Bengal": ["Kolkata","Howrah","North 24 Parganas","South 24 Parganas","Darjeeling","Jalpaiguri","Alipurduar","Cooch Behar","Malda","Murshidabad","Nadia","Hooghly","Purba Bardhaman","Paschim Bardhaman","Birbhum","Bankura","Purulia","Purba Medinipur","Paschim Medinipur","Jhargram","Uttar Dinajpur","Dakshin Dinajpur","Kalimpong"],
  "Maharashtra": ["Mumbai City","Mumbai Suburban","Pune","Nagpur","Thane","Nashik","Aurangabad","Solapur","Kolhapur","Satara","Sangli","Ahmednagar","Jalgaon","Dhule","Nandurbar","Amravati","Akola","Yavatmal","Buldhana","Washim","Wardha","Chandrapur","Gadchiroli","Gondia","Bhandara","Nanded","Latur","Osmanabad","Beed","Parbhani","Hingoli","Ratnagiri","Sindhudurg","Raigad","Palghar"],
  "Haryana": ["Gurugram","Faridabad","Panipat","Ambala","Karnal","Hisar","Rohtak","Sonipat","Panchkula","Yamunanagar","Kurukshetra","Kaithal","Jind","Fatehabad","Sirsa","Bhiwani","Charkhi Dadri","Mahendragarh","Rewari","Jhajjar","Palwal","Nuh"],
  "Uttarakhand": ["Dehradun","Haridwar","Nainital","Udham Singh Nagar","Almora","Pauri Garhwal","Tehri Garhwal","Chamoli","Uttarkashi","Rudraprayag","Pithoragarh","Bageshwar","Champawat"],
  "Chhattisgarh": ["Raipur","Bilaspur","Durg","Korba","Rajnandgaon","Raigarh","Jagdalpur","Ambikapur","Dhamtari","Mahasamund","Janjgir-Champa","Kanker","Kondagaon","Bijapur","Sukma","Dantewada"],
  "Odisha": ["Bhubaneswar (Khordha)","Cuttack","Rourkela (Sundargarh)","Berhampur (Ganjam)","Sambalpur","Puri","Balasore","Bhadrak","Jajpur","Kendrapara","Jagatsinghpur","Mayurbhanj","Keonjhar","Angul","Dhenkanal","Kalahandi","Koraput","Rayagada","Bolangir","Bargarh"],
  "Punjab": ["Ludhiana","Amritsar","Jalandhar","Patiala","Bathinda","Mohali","Pathankot","Hoshiarpur","Gurdaspur","Ferozepur","Fazilka","Muktsar","Faridkot","Moga","Sangrur","Barnala","Mansa","Rupnagar","Kapurthala","Tarn Taran","Fatehgarh Sahib","Malerkotla"],
  "Himachal Pradesh": ["Shimla","Kangra","Mandi","Solan","Kullu","Hamirpur","Una","Bilaspur","Chamba","Sirmaur","Kinnaur","Lahaul and Spiti"],
  "Gujarat": ["Ahmedabad","Surat","Vadodara","Rajkot","Bhavnagar","Jamnagar","Gandhinagar","Junagadh","Anand","Kheda","Mehsana","Patan","Banaskantha","Sabarkantha","Kutch","Morbi","Surendranagar","Porbandar","Amreli","Bharuch","Navsari","Valsad"],
  "Assam": ["Guwahati (Kamrup Metro)","Dibrugarh","Silchar (Cachar)","Jorhat","Nagaon","Tinsukia","Tezpur (Sonitpur)","Barpeta","Dhubri","Goalpara","Bongaigaon","Kokrajhar","Nalbari","Sivasagar","Golaghat","Lakhimpur","Dhemaji","Karbi Anglong"],
  "Jammu & Kashmir": ["Srinagar","Jammu","Anantnag","Baramulla","Pulwama","Kupwara","Kathua","Udhampur","Rajouri","Poonch","Doda","Kishtwar","Ramban","Reasi","Samba","Bandipora","Ganderbal","Kulgam","Shopian","Budgam"],
  "Andhra Pradesh": ["Visakhapatnam","Vijayawada","Guntur","Nellore","Kurnool","Tirupati","Kakinada","Rajahmundry","Anantapur","Kadapa","Eluru","Ongole","Srikakulam","Vizianagaram","Chittoor"],
  "Arunachal Pradesh": ["Itanagar","Tawang","Pasighat","Ziro","Bomdila","Tezu","Roing","Along"],
  "Goa": ["North Goa","South Goa"],
  "Karnataka": ["Bengaluru Urban","Mysuru","Mangaluru","Hubballi-Dharwad","Belagavi","Kalaburagi","Ballari","Vijayapura","Shivamogga","Tumakuru","Davanagere","Udupi","Hassan","Mandya","Bidar","Raichur"],
  "Kerala": ["Thiruvananthapuram","Kochi (Ernakulam)","Kozhikode","Thrissur","Kollam","Kannur","Alappuzha","Palakkad","Malappuram","Kottayam","Idukki","Pathanamthitta","Kasaragod","Wayanad"],
  "Manipur": ["Imphal West","Imphal East","Thoubal","Bishnupur","Churachandpur","Ukhrul","Senapati"],
  "Meghalaya": ["Shillong (East Khasi Hills)","Tura (West Garo Hills)","Jowai","Nongpoh","Williamnagar"],
  "Mizoram": ["Aizawl","Lunglei","Champhai","Serchhip","Kolasib"],
  "Nagaland": ["Kohima","Dimapur","Mokokchung","Tuensang","Wokha"],
  "Sikkim": ["Gangtok","Namchi","Gyalshing","Mangan"],
  "Tamil Nadu": ["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Tirunelveli","Vellore","Erode","Thoothukudi","Thanjavur","Dindigul","Kanchipuram","Tiruppur","Cuddalore","Kanyakumari"],
  "Telangana": ["Hyderabad","Warangal","Nizamabad","Karimnagar","Khammam","Mahbubnagar","Nalgonda","Adilabad","Medak","Rangareddy"],
  "Tripura": ["Agartala (West Tripura)","Udaipur (Gomati)","Dharmanagar","Kailashahar"],
  "Andaman & Nicobar": ["Port Blair (South Andaman)","Nicobar","North & Middle Andaman"],
  "Chandigarh": ["Chandigarh"],
  "Dadra & Nagar Haveli and Daman & Diu": ["Daman","Diu","Silvassa"],
  "Ladakh": ["Leh","Kargil"],
  "Lakshadweep": ["Kavaratti"],
  "Puducherry": ["Puducherry","Karaikal","Mahe","Yanam"]
};


// === PART 2 OF 10 ===
const SB_AUTH_URL = "https://ffarodxdqwxtjfvuylsj.supabase.co";
const SB_AUTH_KEY = "sb_publishable_rHzmx1VhZtb64ibnpImGUA_Tq1oj1go";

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
  const [step, setStep] = useState<"FORM" | "OTP" | "STATE" | "DISTRICT" | "RESET_PASS">("FORM");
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
  const [timerReady, setTimerReady] = useState(false);

  const getDeviceId = () => {
    if (typeof window === "undefined") return "server";
    let did = localStorage.getItem("crackbpsc_device_id");
    if (!did) {
      did = "DEV_" + Math.random().toString(36).substring(2, 12) + "_" + Date.now();
      localStorage.setItem("crackbpsc_device_id", did);
    }
    return did;
  };

  const syncSingleDevice = async (userEmail: string, did: string, forceTakeover = false): Promise<boolean> => {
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
          if (savedDevice && savedDevice !== did && !forceTakeover) {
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
          body: JSON.stringify({ device_id: did, updated_at: new Date().toISOString() }),
        }
      );
      return true;
    } catch {
      return true;
    }
  };

  // पहले 1 मिनट (60 सेकंड) की आज़ादी वाला टाइमर
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem("crackbpsc_student_profile");
      if (raw) {
        const parsed: StudentProfile = JSON.parse(raw);
        if (parsed && parsed.loggedIn) {
          setProfile(parsed);
          onProfileChange(parsed);
          setTimerReady(true);
          return;
        }
      }
    } catch {}

    const t = setTimeout(() => {
      setTimerReady(true);
    }, 60000);
    return () => clearTimeout(t);
  }, []);

// === PART 3 OF 10 ===
  // हर 20 सेकंड में सिंगल-डिवाइस लॉक की जाँच
  useEffect(() => {
    if (!profile || !profile.loggedIn) return;
    const interval = setInterval(async () => {
      const did = getDeviceId();
      const ok = await syncSingleDevice(profile.email, did, false);
      if (!ok) {
        localStorage.removeItem("crackbpsc_student_profile");
        setProfile(null);
        onProfileChange(null);
        setDeviceBlockedMsg("⚠️ यह अकाउंट किसी दूसरे मोबाइल/डिवाइस में लॉगिन हो गया है। सुरक्षा के लिए इस डिवाइस से लॉगआउट कर दिया गया है।");
      }
    }, 20000);
    return () => clearInterval(interval);
  }, [profile]);

  const dispatchEmailOtp = async (targetEmail: string, code: string, purpose: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, otp: code, name: name.trim() || undefined, purpose }),
      });
      return res.ok;
    } catch {
      return false;
    }
  };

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
      const localUsers = JSON.parse(localStorage.getItem("crackbpsc_registered_users") || "{}");
      const user = Array.isArray(rows) && rows.length > 0 ? rows[0] : localUsers[cleanEmail];

      if (!user) {
        setErrorMsg("इस ईमेल से कोई अकाउंट नहीं मिला। कृपया पहले Register करें।");
        setLoading(false);
        return;
      }
      const validPass = localUsers[cleanEmail]?.password || user.password;
      if (validPass && validPass !== password) {
        setErrorMsg("पासवर्ड गलत है। कृपया सही पासवर्ड डालें या पासवर्ड भूल गए चुनें।");
        setLoading(false);
        return;
      }

      const did = getDeviceId();
      await syncSingleDevice(cleanEmail, did, true);

      const loggedProfile: StudentProfile = {
        name: user.name || localUsers[cleanEmail]?.name || cleanEmail.split("@")[0],
        email: cleanEmail,
        state: user.state || localUsers[cleanEmail]?.state || "Bihar",
        district: user.district || localUsers[cleanEmail]?.district || "Patna",
        loggedIn: true,
        verified: true,
        deviceId: did,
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

// === PART 4 OF 10 ===
  const handleSendRegisterOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const cleanEmail = email.trim().toLowerCase();
    if (!name.trim() || !cleanEmail.includes("@") || password.length < 4) {
      setErrorMsg("कृपया पूरा नाम, सही ईमेल और कम से कम 4 अक्षरों का पासवर्ड भरें।");
      return;
    }

    const todayKey = `crackbpsc_otp_limit_${cleanEmail}_${new Date().toISOString().slice(0, 10)}`;
    const usedCount = Number(localStorage.getItem(todayKey) || "0");
    if (usedCount >= 3) {
      setErrorMsg("आज के लिए आपकी अधिकतम 3 OTP सीमा समाप्त हो गई है। कृपया कल प्रयास करें।");
      return;
    }

   
    setLoading(true);
    try {
      // पहले लोकल बैकअप में जाँचें
      const localUsers = JSON.parse(localStorage.getItem("crackbpsc_registered_users") || "{}");
      if (localUsers[cleanEmail]) {
        setErrorMsg("यह ईमेल पहले से पंजीकृत है। कृपया सीधे Login करें।");
        setLoading(false);
        return;
      }

      // Supabase में जाँच (अगर Supabase से जवाब न भी आए तो OTP न रुके)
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
        if (checkRes.ok) {
          const existing = await checkRes.json();
          if (Array.isArray(existing) && existing.length > 0) {
            setErrorMsg("यह ईमेल पहले से पंजीकृत है। कृपया सीधे Login करें।");
            setLoading(false);
            return;
          }
        }
      } catch {}

      const code = String(Math.floor(100000 + Math.random() * 900000));
      const sentOk = await dispatchEmailOtp(cleanEmail, code, "REGISTER");
      if (!sentOk) {
        setErrorMsg("OTP भेजने में विफल रहा (काउंट नहीं कटा है)। कृपया पुनः प्रयास करें।");
        setLoading(false);
        return;
      }

      const newCount = usedCount + 1;
      localStorage.setItem(todayKey, String(newCount));
      setGeneratedOtp(code);
      setStep("OTP");
      setSuccessMsg(`आपके ईमेल (${cleanEmail}) पर 6-अंकों का OTP भेजा गया है। (आज शेष OTP: ${Math.max(0, 3 - newCount)})`);
    } catch (err: any) {
      setErrorMsg(`त्रुटि: ${err?.message || "कृपया पुनः प्रयास करें"}`);
    }
    setLoading(false);

    

  const handleVerifyOtpGoToState = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    if (otpInput.trim() !== generatedOtp) {
      setErrorMsg("गलत OTP! कृपया ईमेल में आया 6-अंकों का सही कोड दर्ज करें।");
      return;
    }
    setOtpInput("");
    setStep("STATE");
  };


// === PART 5 OF 10 ===
  const handleCompleteDistrictAndProfile = async (distName: string) => {
    setSelectedDistrict(distName);
    setLoading(true);
    setErrorMsg("");
    const cleanEmail = email.trim().toLowerCase();
    const did = getDeviceId();

    try {
      const saveRes = await fetch(`${SB_AUTH_URL}/rest/v1/student_profiles`, {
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
          district: distName,
          device_id: did,
          verified: true,
        }),
      });

      if (!saveRes.ok) {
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
            state: selectedState,
            device_id: did,
          }),
        });
      }

      const localUsers = JSON.parse(localStorage.getItem("crackbpsc_registered_users") || "{}");
      localUsers[cleanEmail] = {
        name: name.trim(),
        email: cleanEmail,
        password,
        state: selectedState,
        district: distName,
      };
      localStorage.setItem("crackbpsc_registered_users", JSON.stringify(localUsers));

      const newProfile: StudentProfile = {
        name: name.trim(),
        email: cleanEmail,
        state: selectedState,
        district: distName,
        loggedIn: true,
        verified: true,
        deviceId: did,
      };
      localStorage.setItem("crackbpsc_student_profile", JSON.stringify(newProfile));
      setProfile(newProfile);
      onProfileChange(newProfile);
      setStep("FORM");
      if (externalOpen) onCloseExternal();
    } catch {
      setErrorMsg("प्रोफ़ाइल सेव करने में समस्या आई। कृपया पुनः प्रयास करें।");
    }
    setLoading(false);
  };

  const handleSendForgotOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail.includes("@")) {
      setErrorMsg("कृपया अपना पंजीकृत ईमेल दर्ज करें।");
      return;
    }

    const todayKey = `crackbpsc_otp_limit_${cleanEmail}_${new Date().toISOString().slice(0, 10)}`;
    const usedCount = Number(localStorage.getItem(todayKey) || "0");
    if (usedCount >= 3) {
      setErrorMsg("आज के लिए आपकी अधिकतम 3 OTP सीमा पूरी हो चुकी है।");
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
      const rows = checkRes.ok ? await checkRes.json() : [];
      const localUsers = JSON.parse(localStorage.getItem("crackbpsc_registered_users") || "{}");
      if ((!Array.isArray(rows) || rows.length === 0) && !localUsers[cleanEmail]) {
        setErrorMsg("यह ईमेल पंजीकृत नहीं है। कृपया पहले Register करें।");
        setLoading(false);
        return;
      }

      const code = String(Math.floor(100000 + Math.random() * 900000));
      const sentOk = await dispatchEmailOtp(cleanEmail, code, "FORGOT_PASSWORD");
      if (!sentOk) {
        setErrorMsg("OTP भेजने में विफल रहा (काउंट नहीं कटा है)। कृपया पुनः प्रयास करें।");
        setLoading(false);
        return;
      }

      const newCount = usedCount + 1;
      localStorage.setItem(todayKey, String(newCount));
      setGeneratedOtp(code);
      setStep("RESET_PASS");
      setSuccessMsg(`पासवर्ड रीसेट OTP आपके ईमेल पर भेजा गया है। (शेष OTP: ${Math.max(0, 3 - newCount)})`);
    } catch {
      setErrorMsg("सर्वर से जुड़ने में समस्या हुई।");
    }
    setLoading(false);
  };
// === PART 6 OF 10 ===
  const handleResetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    if (otpInput.trim() !== generatedOtp) {
      setErrorMsg("OTP मेल नहीं खा रहा है। कृपया ईमेल से सही OTP डालें।");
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

      const localUsers = JSON.parse(localStorage.getItem("crackbpsc_registered_users") || "{}");
      if (localUsers[cleanEmail]) {
        localUsers[cleanEmail].password = newPassword;
      } else {
        localUsers[cleanEmail] = { name: cleanEmail.split("@")[0], email: cleanEmail, password: newPassword, state: "Bihar", district: "Patna" };
      }
      localStorage.setItem("crackbpsc_registered_users", JSON.stringify(localUsers));

      setSuccessMsg("✅ पासवर्ड सफलतापूर्वक बदल गया है! अब नए पासवर्ड से Login करें।");
      setMode("LOGIN");
      setStep("FORM");
      setOtpInput("");
      setPassword("");
      setNewPassword("");
    } catch {
      setErrorMsg("पासवर्ड अपडेट करने में विफल।");
    }
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("crackbpsc_student_profile");
    setProfile(null);
    onProfileChange(null);
    setMode("LOGIN");
    setStep("FORM");
    setTimerReady(true);
  };

  if (profile && profile.loggedIn && !externalOpen) {
    return null;
  }

  if ((!profile || !profile.loggedIn) && !timerReady && !externalOpen) {
    return null;
  }

  const districtsForState = INDIA_STATES_DISTRICTS[selectedState] || ["Other"];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 overflow-y-auto nano-multiverse-bg">
      <style>{`
        @keyframes nanoColorFlow {
          0% { background-position: 0% 50%; filter: hue-rotate(0deg); }
          25% { background-position: 50% 100%; filter: hue-rotate(18deg); }
          50% { background-position: 100% 50%; filter: hue-rotate(36deg); }
          75% { background-position: 50% 0%; filter: hue-rotate(18deg); }
          100% { background-position: 0% 50%; filter: hue-rotate(0deg); }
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
        @keyframes taglineFadeSweep {
          0% { opacity: 0; transform: translateX(-16px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes gentleSway {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          30% { transform: translateY(-3px) rotate(-1.5deg); }
          70% { transform: translateY(2px) rotate(1.5deg); }
        }
        .nano-multiverse-bg {
          background: linear-gradient(-45deg, #070b19, #1e1b4b, #3b0764, #0c4a6e, #134e4a, #311042, #172554);
          background-size: 400% 400%;
          animation: nanoColorFlow 6s linear infinite;
        }
        .nano-card-glass {
          background: linear-gradient(135deg, rgba(15, 23, 42, 0.86), rgba(30, 27, 75, 0.84), rgba(49, 16, 66, 0.86));
          background-size: 250% 250%;
          animation: nanoColorFlow 8s ease infinite;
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
          animation: taglineFadeSweep 1.1s ease-out 0.9s both;
        }
        .sway-pill {
          animation: gentleSway 2.8s ease-in-out infinite;
        }
      `}</style>

     

      {profile && profile.loggedIn ? (
        <div className="relative w-full max-w-md rounded-3xl nano-card-glass backdrop-blur-xl border border-amber-400/30 p-6 text-white shadow-2xl">
          <button
            type="button"
            onClick={onCloseExternal}
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 font-bold"
          >
            ✕
          </button>
          <div className="flex flex-col items-center text-center mb-5">
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 to-sky-500 flex items-center justify-center text-2xl font-black text-slate-950 shadow-lg mb-2">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-xl font-black text-amber-300">{profile.name}</h2>
            <span className="mt-1 px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-extrabold">
              ✓ Verified Student Profile
            </span>
          </div>

          <div className="space-y-2.5 bg-black/30 p-4 rounded-2xl border border-white/10 text-xs sm:text-sm">
            <div className="flex justify-between py-1 border-b border-white/10">
              <span className="text-slate-400 font-bold">पूरा नाम:</span>
              <span className="font-black text-white">{profile.name}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/10">
              <span className="text-slate-400 font-bold">पंजीकृत ईमेल:</span>
              <span className="font-bold text-sky-300">{profile.email}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-white/10">
              <span className="text-slate-400 font-bold">राज्य / UT:</span>
              <span className="font-black text-amber-300">🏛️ {profile.state}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400 font-bold">ज़िला (District):</span>
              <span className="font-black text-emerald-300">📍 {profile.district}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="w-full mt-5 py-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-rose-200 font-black text-sm transition"
          >
            🚪 लॉगआउट करें (Logout)
          </button>
        </div>
      ) : step === "STATE" ? (
        <div className="relative w-full max-w-3xl rounded-3xl nano-card-glass backdrop-blur-xl border border-amber-400/30 p-5 sm:p-7 text-white shadow-2xl my-auto">
          <div className="text-center mb-4">
            <span className="px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-300 text-xs font-black">
              चरण 2 / 3 • राज्य या केंद्र शासित प्रदेश चुनें
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-2 bg-gradient-to-r from-amber-200 via-yellow-300 to-sky-300 bg-clip-text text-transparent">
              अपना भारतीय राज्य या UT चुनें
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              आगे बढ़ने के लिए अपने राज्य पर टैप करें (इसे स्किप नहीं किया जा सकता)
            </p>
          </div>

          <div className="max-h-[68vh] overflow-y-auto flex flex-wrap items-center justify-center gap-2.5 p-3 rounded-2xl bg-black/30 border border-white/10">
            {Object.keys(INDIA_STATES_DISTRICTS).map((st, idx) => (
              <button
                key={st}
                type="button"
                style={{ animationDelay: `${(idx % 7) * 0.25}s` }}
                onClick={() => {
                  setSelectedState(st);
                  const list = INDIA_STATES_DISTRICTS[st] || ["Other"];
                  setSelectedDistrict(list[0] || "Other");
                  setStep("DISTRICT");
                }}
                className="sway-pill px-3.5 py-2 rounded-xl bg-white/10 hover:bg-gradient-to-r hover:from-amber-400 hover:to-orange-500 hover:text-slate-950 border border-white/15 hover:border-white text-slate-100 font-bold text-xs sm:text-sm transition-all duration-200 shadow-sm"
              >
                {st}
              </button>
            ))}
          </div>
        </div>

      
// === PART 8 OF 10 ===
      ) : step === "DISTRICT" ? (
        <div className="relative w-full max-w-3xl rounded-3xl nano-card-glass backdrop-blur-xl border border-sky-400/30 p-5 sm:p-7 text-white shadow-2xl my-auto">
          <div className="text-center mb-4">
            <span className="px-3 py-1 rounded-full bg-sky-400/20 border border-sky-400/40 text-sky-300 text-xs font-black">
              चरण 3 / 3 • {selectedState} के ज़िले ({districtsForState.length})
            </span>
            <h2 className="text-xl sm:text-2xl font-black mt-2 bg-gradient-to-r from-sky-200 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
              {selectedState} का अपना ज़िला चुनें
            </h2>
            <p className="text-xs text-slate-300 mt-1">
              ज़िला चुनते ही आपका प्रोफ़ाइल तैयार हो जाएगा और तैयारी शुरू हो जाएगी
            </p>
          </div>

          {errorMsg && (
            <div className="mb-3 p-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold text-center">
              ⚠️ {errorMsg}
            </div>
          )}

          <div className="max-h-[64vh] overflow-y-auto flex flex-wrap items-center justify-center gap-2.5 p-3 rounded-2xl bg-black/30 border border-white/10">
            {districtsForState.map((dist, dIdx) => (
              <button
                key={dist}
                type="button"
                disabled={loading}
                style={{ animationDelay: `${(dIdx % 8) * 0.22}s` }}
                onClick={() => handleCompleteDistrictAndProfile(dist)}
                className="sway-pill px-3.5 py-2 rounded-xl bg-white/10 hover:bg-gradient-to-r hover:from-sky-400 hover:to-emerald-500 hover:text-slate-950 border border-white/15 hover:border-white text-slate-100 font-bold text-xs sm:text-sm transition-all duration-200 shadow-sm"
              >
                📍 {dist}
              </button>
            ))}
          </div>

          <div className="mt-3 text-center">
            <button
              type="button"
              onClick={() => setStep("STATE")}
              className="px-4 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-bold"
            >
              ← राज्य बदलें ({selectedState})
            </button>
          </div>
        </div>
      ) : (
        <div className="relative w-full max-w-md rounded-3xl nano-card-glass backdrop-blur-xl border border-amber-400/25 p-6 text-white shadow-2xl my-auto">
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

          {deviceBlockedMsg && (
            <div className="mb-4 p-3 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold">
              {deviceBlockedMsg}
            </div>
          )}

          {errorMsg && (
            <div className="mb-3.5 p-2.5 rounded-xl bg-rose-500/20 border border-rose-400/40 text-rose-200 text-xs font-bold">
              ⚠️ {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mb-3.5 p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold">
              {successMsg}
            </div>
          )}

      

          {step === "FORM" && mode !== "FORGOT" && (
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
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
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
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
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-500 to-orange-500 hover:brightness-110 text-slate-950 font-black text-sm shadow-lg transition"
              >
                {loading ? "लॉगिन हो रहा है..." : "लॉगिन करें और तैयारी शुरू करें →"}
              </button>
            </form>
          )}

          {mode === "REGISTER" && step === "FORM" && (
            <form onSubmit={handleSendRegisterOtp} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">छात्र का पूरा नाम (Full Name)</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="जैसे: कुमार रुस्तम"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:border-sky-400"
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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:border-sky-400"
                />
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
                    className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:border-sky-400"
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
                className="w-full py-3 rounded-xl bg-gradient-to-r from-sky-400 to-blue-600 hover:brightness-110 text-white font-black text-sm shadow-lg transition"
              >
                {loading ? "OTP भेजा जा रहा है..." : "ईमेल OTP भेजें (अधिकतम 3/दिन) →"}
              </button>
            </form>
          )}

        

          {mode === "REGISTER" && step === "OTP" && (
            <form onSubmit={handleVerifyOtpGoToState} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-300 font-bold mb-1">6-अंकों का ईमेल OTP दर्ज करें</label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ""))}
                  placeholder="• • • • • •"
                  className="w-full px-4 py-3 rounded-xl bg-white/10 border border-sky-400/50 text-center text-xl tracking-[0.5em] font-black text-amber-300 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 text-slate-950 font-black text-sm shadow-lg"
              >
                ✓ OTP सत्यापित करें और राज्य चुनें →
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("FORM");
                  setOtpInput("");
                  setErrorMsg("");
                }}
                className="w-full py-2 text-slate-300 hover:text-white font-bold"
              >
                ← ईमेल या विवरण बदलें
              </button>
            </form>
          )}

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
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder-slate-400 focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-sm shadow-lg"
              >
                {loading ? "OTP भेजा जा रहा है..." : "रीसेट OTP भेजें →"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode("LOGIN");
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className="w-full py-1.5 text-slate-300 hover:text-white font-bold"
              >
                ← वापस Login पर जाएं
              </button>
            </form>
          )}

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
                  placeholder="• • • • • •"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/10 border border-amber-400/50 text-center text-lg tracking-[0.4em] font-black text-amber-300"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-bold mb-1">नया पासवर्ड दर्ज करें</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="नया पासवर्ड (कम से कम 4 अक्षर)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white"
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

          <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] text-slate-400 font-bold">
            <span>🔒 Single-Device Protected</span>
            <span>🛡️ Daily 3 OTP Limit Active</span>
          </div>
        </div>
      )}
    </div>
  );
}

