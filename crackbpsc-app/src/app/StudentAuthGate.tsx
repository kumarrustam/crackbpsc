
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
