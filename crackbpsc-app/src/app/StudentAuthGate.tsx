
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

export interface StudentProfile {
  name: string;
  email: string;
  password?: string;
  state: string;
  district: string;
  loggedIn: boolean;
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
  const [step, setStep] = useState<"CLOSED" | "REGISTER" | "LOGIN" | "FORGOT" | "STATE" | "DISTRICT">("CLOSED");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
    onCloseExternal();
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || password.length < 4) {
      setErr("कृपया पूरा नाम, ईमेल और कम से कम 4 अक्षरों का पासवर्ड भरें।");
      return;
    }
    const prof: StudentProfile = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password: password.trim(),
      state: "",
      district: "",
      loggedIn: true,
    };
    try {
      localStorage.setItem("crackbpsc_student_profile_v1", JSON.stringify(prof));
      localStorage.setItem("crackbpsc_student_registered_flag", "1");
    } catch {}
    onProfileChange(prof);
    setSearchTerm("");
    setErr("");
    setStep("STATE");
  };

  const handleGoogleQuick = () => {
    const gEmail = email.trim().toLowerCase() || `student${Math.floor(100 + Math.random() * 900)}@gmail.com`;
    const gName = name.trim() || gEmail.split("@")[0];
    let existingState = "";
    let existingDist = "";
    try {
      const prev = localStorage.getItem("crackbpsc_student_profile_v1");
      if (prev) {
        const parsed = JSON.parse(prev);
        existingState = parsed.state || "";
        existingDist = parsed.district || "";
      }
    } catch {}
    const prof: StudentProfile = {
      name: gName,
      email: gEmail,
      state: existingState,
      district: existingDist,
      loggedIn: true,
    };
    try {
      localStorage.setItem("crackbpsc_student_profile_v1", JSON.stringify(prof));
      localStorage.setItem("crackbpsc_student_registered_flag", "1");
    } catch {}
    onProfileChange(prof);
    setSearchTerm("");
    if (!existingState) setStep("STATE");
    else if (!existingDist) { setSelectedState(existingState); setStep("DISTRICT"); }
    else closeAll();
  };
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const saved = localStorage.getItem("crackbpsc_student_profile_v1");
      if (!saved) {
        setErr("इस ईमेल से कोई अकाउंट नहीं मिला। कृपया पहले Register करें।");
        return;
      }
      const parsed: StudentProfile = JSON.parse(saved);
      if (parsed.email !== email.trim().toLowerCase()) {
        setErr("ईमेल ID मेल नहीं खा रही है।");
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
  const allDistricts = (INDIA_STATES_DISTRICTS[selectedState] || []).filter((d) =>
    d.toLowerCase().includes(searchTerm.trim().toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-white text-slate-900 overflow-y-auto">
      <style>{`
        @keyframes gentleSway {
          0%, 100% { transform: translateY(0px) rotate(-0.8deg); }
          50% { transform: translateY(-3px) rotate(0.8deg); }
        }
        .pill-sway {
          animation: gentleSway 2.4s ease-in-out infinite;
        }
      `}</style>

      {(step === "REGISTER" || step === "LOGIN" || step === "FORGOT") && (
        <div className="min-h-screen bg-white flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Crack BPSC Student Portal</div>
                <h2 className="text-base font-black text-slate-900">
                  {step === "REGISTER" ? "नया अकाउंट बनाएं (Register)" : step === "LOGIN" ? "छात्र लॉगिन (Login)" : "पासवर्ड रीसेट (Forgot Password)"}
                </h2>
              </div>
              <button type="button" onClick={closeAll} className="text-xs font-bold text-slate-400 hover:text-slate-700 px-2 py-1 rounded-lg border border-slate-200">
                ✕
              </button>
            </div>

            {step === "REGISTER" && (
              <form onSubmit={handleRegister} className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleQuick}
                  className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
                >
                  <span className="font-black text-indigo-600">G</span> Continue with Google
                </button>
                <div className="text-center text-[10px] text-slate-400 font-semibold">— या ईमेल से रजिस्टर करें —</div>
                <input
                  type="text"
                  required
                  placeholder="आपका पूरा नाम (Full Name)"
                  value={name}
                  onChange={(e) => { setName(e.target.value); setErr(""); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-900"
                />
                <input
                  type="email"
                  required
                  placeholder="ईमेल ID (Email Address)"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErr(""); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-900"
                />
                <input
                  type="password"
                  required
                  placeholder="नया पासवर्ड बनाएं (Create Password)"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErr(""); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-900"
                />
                {err && <div className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 p-2 rounded-lg">{err}</div>}
                <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs">
                  Register &amp; Select State →
                </button>
                <div className="text-center pt-1">
                  <button type="button" onClick={() => { setErr(""); setStep("LOGIN"); }} className="text-[11px] font-semibold text-slate-500 underline">
                    पहले से अकाउंट है? Login करें
                  </button>
                </div>
              </form>
            )}

            {step === "LOGIN" && (
              <form onSubmit={handleLogin} className="space-y-3">
                <button
                  type="button"
                  onClick={handleGoogleQuick}
                  className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 shadow-sm"
                >
                  <span className="font-black text-indigo-600">G</span> Continue with Google
                </button>
                <input
                  type="email"
                  required
                  placeholder="अपना ईमेल ID डालें"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErr(""); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-900"
                />
                <input
                  type="password"
                  required
                  placeholder="अपना पासवर्ड डालें"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setErr(""); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-900"
                />
                {err && <div className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 p-2 rounded-lg">{err}</div>}
                <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs">
                  Login करें →
                </button>
                <div className="text-center pt-1">
                  <button type="button" onClick={() => { setErr(""); setMsg(""); setStep("FORGOT"); }} className="text-[11px] font-bold text-indigo-600 underline">
                    Forgot Password? (पासवर्ड भूल गए?)
                  </button>
                </div>
              </form>
            )}

            {step === "FORGOT" && (
              <form onSubmit={handleForgotReset} className="space-y-3">
                <input
                  type="email"
                  required
                  placeholder="रजिस्टर्ड ईमेल ID डालें"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setErr(""); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-900"
                />    
                  
                <input
                  type="password"
                  required
                  placeholder="नया पासवर्ड डालें"
                  value={newPass}
                  onChange={(e) => { setNewPass(e.target.value); setErr(""); }}
                  className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-900 outline-none focus:border-slate-900"
                />
                {err && <div className="text-[11px] font-bold text-rose-600 bg-rose-50 border border-rose-200 p-2 rounded-lg">{err}</div>}
                {msg && <div className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 p-2 rounded-lg">{msg}</div>}
                <button type="submit" className="w-full py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs">
                  नया पासवर्ड सेव करें
                </button>
                <div className="text-center">
                  <button type="button" onClick={() => setStep("LOGIN")} className="text-[11px] font-semibold text-slate-500 underline">
                    ← वापस Login पर जाएं
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {step === "STATE" && (
        <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-4 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Step 1 of 2 • Location Setup</div>
              <h2 className="text-base font-black text-slate-900">अपना राज्य / केंद्र शासित प्रदेश चुनें (Select State / UT)</h2>
            </div>
            <button type="button" onClick={closeAll} className="text-xs font-bold text-slate-500 px-2.5 py-1 rounded-lg border border-slate-200">
              Skip
            </button>
          </div>

          <input
            type="text"
            placeholder="राज्य खोजें (जैसे B से Bihar, U से Uttar Pradesh)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 outline-none focus:border-slate-900"
          />

          <div className="flex flex-wrap gap-2 pt-1">
            {allStates.map((st, idx) => {
              const isPicked = selectedState === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => pickState(st)}
                  style={{ animationDelay: `${(idx % 6) * 0.18}s` }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    isPicked
                      ? "bg-slate-900 text-white border-slate-900 scale-100"
                      : "pill-sway bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
                  }`}
                >
                  {st}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {step === "DISTRICT" && (
        <div className="max-w-3xl mx-auto p-4 sm:p-6 space-y-4 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <div className="text-[10px] font-bold text-slate-400 uppercase">Step 2 of 2 • {selectedState}</div>
              <h2 className="text-base font-black text-slate-900">{selectedState} का अपना ज़िला चुनें (Select District)</h2>
            </div>
            <button type="button" onClick={() => { setSelectedState(""); setSearchTerm(""); setStep("STATE"); }} className="text-xs font-bold text-slate-600 px-2.5 py-1 rounded-lg border border-slate-200">
              ← राज्य बदलें
            </button>
          </div>

          <input
            type="text"
            placeholder="ज़िला खोजें (जैसे P से Patna, N से Nawada)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-slate-300 text-xs text-slate-900 outline-none focus:border-slate-900"
          />

          <div className="flex flex-wrap gap-2 pt-1">
            {allDistricts.map((dist, idx) => {
              const isPicked = selectedDistrict === dist;
              return (
                <button
                  key={dist}
                  type="button"
                  onClick={() => pickDistrict(dist)}
                  style={{ animationDelay: `${(idx % 6) * 0.18}s` }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                    isPicked
                      ? "bg-slate-900 text-white border-slate-900 scale-100"
                      : "pill-sway bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200"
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
  );
}

