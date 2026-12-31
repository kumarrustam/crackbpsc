"use client";
import React, { useEffect, useMemo, useState } from "react";
import AdminToppersManager from "./Admin toppers manager";
type UserPassRow = {
  id: string;
  user_id?: string;
  user_name?: string;
  user_phone?: string;
  user_email: string
  state?: string;
  district?: string;
  exam_name?: string;
  pass_name?: string;
  amount_paid?: number;
  expires_at?: string;
  is_active?: boolean;
  created_at?: string;
};

type PassPlanRow = {
  id: string;
  code: string;
  label: string;
  days: number;
  price: number;
  original_price?: number;
  badge?: string;
  is_active: boolean;
};

type PassCouponRow = {
  id: string;
  code: string;
  discount_type: "percent" | "flat";
  discount_value: number;
  max_uses: number;
  used_count?: number;
  is_active: boolean;
};

const INDIA_DATA: Record<string, string[]> = {
  "Andaman & Nicobar Islands": [
    "Nicobar", "North and Middle Andaman", "South Andaman"
  ],
  "Andhra Pradesh": [
    "Alluri Sitharama Raju", "Anakapalli", "Anantapur", "Annamayya", "Bapatla", "Chittoor",
    "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur", "Kakinada", "Krishna",
    "Kurnool", "Nandyal", "NTR", "Palnadu", "Parvathipuram Manyam", "Prakasam",
    "Sri Potti Sriramulu Nellore", "Sri Sathya Sai", "Srikakulam", "Tirupati",
    "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa"
  ],
  "Arunachal Pradesh": [
    "Anjaw", "Bichom", "Changlang", "Dibang Valley", "East Kameng", "East Siang",
    "Itanagar Capital Complex", "Kamle", "Keyi Panyor", "Kra Daadi", "Kurung Kumey",
    "Lepa Rada", "Lohit", "Longding", "Lower Dibang Valley", "Lower Siang",
    "Lower Subansiri", "Namsai", "Pakke Kessang", "Papum Pare", "Shi Yomi", "Siang",
    "Tawang", "Tirap", "Upper Siang", "Upper Subansiri", "West Kameng", "West Siang"
  ],
  "Assam": [
    "Bajali", "Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo",
    "Chirang", "Darrang", "Dhemaji", "Dhubri", "Dibrugarh", "Dima Hasao", "Goalpara",
    "Golaghat", "Hailakandi", "Hojai", "Jorhat", "Kamrup", "Kamrup Metropolitan",
    "Karbi Anglong", "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon",
    "Nagaon", "Nalbari", "Sivasagar", "Sonitpur", "South Salmara-Mankachar",
    "Tamulpur", "Tinsukia", "Udalguri", "West Karbi Anglong"
  ],
  "Bihar": [
    "Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar",
    "Darbhanga", "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur",
    "Katihar", "Khagaria", "Kishanganj", "Lakhisarai", "Madhepura", "Madhubani", "Munger",
    "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia", "Rohtas", "Saharsa",
    "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul",
    "Vaishali", "West Champaran"
  ],
  "Chandigarh": [
    "Chandigarh"
  ],
  "Chhattisgarh": [
    "Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur",
    "Dantewada", "Dhamtari", "Durg", "Gariaband", "Gaurela-Pendra-Marwahi", "Janjgir-Champa",
    "Jashpur", "Kabirdham", "Kanker", "Khairagarh-Chhuikhadan-Gandai", "Kondagaon", "Korba",
    "Korea", "Mahasamund", "Manendragarh-Chirmiri-Bharatpur", "Mohla-Manpur-Ambagarh Chowki",
    "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sakti",
    "Sarangarh-Bilaigarh", "Sukma", "Surajpur", "Surguja"
  ],

  "Dadra & Nagar Haveli and Daman & Diu": [
    "Dadra and Nagar Haveli", "Daman", "Diu"
  ],
  "Delhi": [
    "Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi",
    "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi", "West Delhi"
  ],
  "Goa": [
    "North Goa", "South Goa"
  ],
  "Gujarat": [
    "Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar",
    "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar",
    "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana",
    "Morbi", "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot",
    "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad"
  ],
  "Haryana": [
    "Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram", "Hisar",
    "Jhajjar", "Jind", "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Nuh",
    "Palwal", "Panchkula", "Panipat", "Rewari", "Rohtak", "Sirsa", "Sonipat", "Yamunanagar"
  ],
  "Himachal Pradesh": [
    "Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu", "Lahaul and Spiti",
    "Mandi", "Shimla", "Sirmaur", "Solan", "Una"
  ],
  "Jammu & Kashmir": [
    "Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu",
    "Kathua", "Kishtwar", "Kulgam", "Kupwara", "Poonch", "Pulwama", "Rajouri",
    "Ramban", "Reasi", "Samba", "Shopian", "Srinagar", "Udhampur"
  ],
  "Jharkhand": [
    "Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa",
    "Giridih", "Godda", "Gumla", "Hazaribagh", "Jamtara", "Khunti", "Koderma",
    "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi", "Sahibganj",
    "Seraikela Kharsawan", "Simdega", "West Singhbhum"
  ],
  "Karnataka": [
    "Bagalkot", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru Urban", "Bidar",
    "Chamarajanagar", "Chikkaballapur", "Chikkamagaluru", "Chitradurga", "Dakshina Kannada",
    "Davanagere", "Dharwad", "Gadag", "Hassan", "Haveri", "Kalaburagi", "Kodagu",
    "Kolar", "Koppal", "Mandya", "Mysuru", "Raichur", "Ramanagara", "Shivamogga",
    "Tumakuru", "Udupi", "Uttara Kannada", "Vijayanagara", "Vijayapura", "Yadgir"
  ],

  "Kerala": [
    "Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam",
    "Kozhikode", "Malappuram", "Palakkad", "Pathanamthitta", "Thiruvananthapuram",
    "Thrissur", "Wayanad"
  ],
  "Ladakh": [
    "Kargil", "Leh"
  ],
  "Lakshadweep": [
    "Lakshadweep"
  ],
  "Madhya Pradesh": [
    "Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul",
    "Bhind", "Bhopal", "Burhanpur", "Chhatarpur", "Chhindwara", "Damoh", "Datia", "Dewas",
    "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Indore", "Jabalpur", "Jhabua", "Katni",
    "Khandwa", "Khargone", "Maihar", "Mandla", "Mandsaur", "Mauganj", "Morena",
    "Narmadapuram", "Narsinghpur", "Neemuch", "Niwari", "Pandhurna", "Panna", "Raisen",
    "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Seoni", "Shahdol",
    "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain",
    "Umaria", "Vidisha"
  ],
  "Maharashtra": [
    "Ahilyanagar", "Akola", "Amravati", "Beed", "Bhandara", "Buldhana", "Chandrapur",
    "Chhatrapati Sambhajinagar", "Dharashiv", "Dhule", "Gadchiroli", "Gondia", "Hingoli",
    "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City", "Mumbai Suburban", "Nagpur",
    "Nanded", "Nandurbar", "Nashik", "Palghar", "Parbhani", "Pune", "Raigad", "Ratnagiri",
    "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha", "Washim", "Yavatmal"
  ],
  "Manipur": [
    "Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam",
    "Kakching", "Kamjong", "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong",
    "Tengnoupal", "Thoubal", "Ukhrul"
  ],
  "Meghalaya": [
    "East Garo Hills", "East Jaintia Hills", "East Khasi Hills", "Eastern West Khasi Hills",
    "North Garo Hills", "Ri Bhoi", "South Garo Hills", "South West Garo Hills",
    "South West Khasi Hills", "West Garo Hills", "West Jaintia Hills", "West Khasi Hills"
  ],
  "Mizoram": [
    "Aizawl", "Champhai", "Hnahthial", "Khawzawl", "Kolasib", "Lawngtlai", "Lunglei",
    "Mamit", "Saiha", "Saitual", "Serchhip"
  ],
  "Nagaland": [
    "Chümoukedima", "Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon",
    "Niuland", "Noklak", "Peren", "Phek", "Shamator", "Tseminyü", "Tuensang", "Wokha", "Zünheboto"
  ],
  "Odisha": [
    "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh",
    "Dhenkanal", "Gajapati", "Ganjam", "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi",
    "Kandhamal", "Kendrapara", "Kendujhar", "Khordha", "Koraput", "Malkangiri", "Mayurbhanj",
    "Nabarangpur", "Nayagarh", "Nuapada", "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh"
  ],

  "Puducherry": [
    "Karaikal", "Mahe", "Puducherry", "Yanam"
  ],
  "Punjab": [
    "Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka",
    "Ferozepur", "Gurdaspur", "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana",
    "Malerkotla", "Mansa", "Moga", "Pathankot", "Patiala", "Rupnagar",
    "Sahibzada Ajit Singh Nagar", "Sangrur", "Shaheed Bhagat Singh Nagar",
    "Sri Muktsar Sahib", "Tarn Taran"
  ],
  "Rajasthan": [
    "Ajmer", "Alwar", "Anupgarh", "Balotra", "Banswara", "Baran", "Barmer", "Beawar",
    "Bharatpur", "Bhilwara", "Bikaner", "Bundi", "Chittorgarh", "Churu", "Dausa",
    "Deeg", "Dholpur", "Didwana-Kuchaman", "Dudu", "Dungarpur", "Gangapur City",
    "Hanumangarh", "Jaipur", "Jaipur Rural", "Jaisalmer", "Jalore", "Jhalawar",
    "Jhunjhunu", "Jodhpur", "Jodhpur Rural", "Karauli", "Kekri", "Khairthal-Tijara",
    "Kota", "Kotputli-Behror", "Nagaur", "Neem Ka Thana", "Pali", "Phalodi",
    "Pratapgarh", "Rajsamand", "Salumbar", "Sanchore", "Sawai Madhopur", "Shahpura",
    "Sikar", "Sirohi", "Sri Ganganagar", "Tonk", "Udaipur"
  ],
  "Sikkim": [
    "Gangtok", "Gyalshing", "Mangan", "Namchi", "Pakyong", "Soreng"
  ],
  "Tamil Nadu": [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri",
    "Dindigul", "Erode", "Kallakurichi", "Kanchipuram", "Kanyakumari", "Karur",
    "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal", "Nilgiris",
    "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga",
    "Tenkasi", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
    "Tirupathur", "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore",
    "Viluppuram", "Virudhunagar"
  ],
  "Telangana": [
    "Adilabad", "Bhadradri Kothagudem", "Hanumakonda", "Hyderabad", "Jagtial",
    "Jangaon", "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar",
    "Khammam", "Kumuram Bheem Asifabad", "Mahabubabad", "Mahabubnagar", "Mancherial",
    "Medak", "Medchal-Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda", "Narayanpet",
    "Nirmal", "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Rangareddy", "Sangareddy",
    "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri"
  ],
  "Tripura": [
    "Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura",
    "Unakoti", "West Tripura"
  ],
  "Uttar Pradesh": [
    "Agra", "Aligarh", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Ayodhya",
    "Azamgarh", "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki",
    "Bareilly", "Basti", "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli",
    "Chitrakoot", "Deoria", "Etah", "Etawah", "Farrukhabad", "Fatehpur", "Firozabad",
    "Gautam Buddha Nagar", "Ghaziabad", "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur",
    "Hapur", "Hardoi", "Hathras", "Jalaun", "Jaunpur", "Jhansi", "Kannauj",
    "Kanpur Dehat", "Kanpur Nagar", "Kasganj", "Kaushambi", "Kushinagar",
    "Lakhimpur Kheri", "Lalitpur", "Lucknow", "Maharajganj", "Mahoba", "Mainpuri",
    "Mathura", "Mau", "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar", "Pilibhit",
    "Pratapgarh", "Prayagraj", "Raebareli", "Rampur", "Saharanpur", "Sambhal",
    "Sant Kabir Nagar", "Shahjahanpur", "Shamli", "Shravasti", "Siddharthnagar",
    "Sitapur", "Sonbhadra", "Sultanpur", "Unnao", "Varanasi"
  ],
  "Uttarakhand": [
    "Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar", "Nainital",
    "Pauri Garhwal", "Pithoragarh", "Rudraprayag", "Tehri Garhwal", "Udham Singh Nagar",
    "Uttarkashi"
  ],
  "West Bengal": [
    "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling",
    "Hooghly", "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda",
    "Murshidabad", "Nadia", "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur",
    "Purba Bardhaman", "Purba Medinipur", "Purulia", "South 24 Parganas", "Uttar Dinajpur"
  ]
};

const ALL_STATES_AZ = Object.keys(INDIA_DATA).sort((a, b) => a.localeCompare(b));

export function AdminPassDashboard() {
  const [tab, setTab] = useState<"students" | "plans" | "coupons">("students");
  const [drillView, setDrillView] = useState< "calendar"|"overview" | "states" | "districts" | "exams">("calendar");
  const [selectedState, setSelectedState] = useState<string>("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("");
const [calendarMonth, setCalendarMonth] = useState("2026-12");
const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);
const [calendarPeriodTab, setCalendarPeriodTab] = useState<"daily" | "month" | "year">("daily");
  const [passes, setPasses] = useState<UserPassRow[]>([]);
  const [plans, setPlans] = useState<PassPlanRow[]>([]);
  const [coupons, setCoupons] = useState<PassCouponRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [stateFilter, setStateFilter] = useState("ALL");
  const [districtFilter, setDistrictFilter] = useState("ALL");
  const [examFilter, setExamFilter] = useState("ALL");
  const selectedExam = examFilter === "ALL" ? "" : examFilter;
  const setSelectedExam = (val: string) => setExamFilter(val || "ALL");
  const [newPlan, setNewPlan] = useState({
    code: "",
    label: "",
    days: 365,
    price: 599,
    original_price: 999,
    badge: "",
    is_active: true,
  });

  const [newCoupon, setNewCoupon] = useState({
    code: "",
    discount_type: "percent" as "percent" | "flat",
    discount_value: 20,
    max_uses: 500,
    is_active: true,
  });

  const [editingCouponId, setEditingCouponId] = useState<string | null>(null);
  const [editCouponData, setEditCouponData] = useState<Partial<PassCouponRow>>({});

  const [feeSettings, setFeeSettings] = useState({
    platform_fee_enabled: true,
    platform_fee_amount: 5,
    gst_enabled: true,
    gst_percent: 18,
  });

  const loadAll = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/pass-admin", { cache: "no-store" });
      const data = await res.json();
      setPasses(Array.isArray(data.passes) ? data.passes : []);
      setPlans(Array.isArray(data.plans) ? data.plans : []);
      setCoupons(Array.isArray(data.coupons) ? data.coupons : []);
      if (data.feeSettings) {
        setFeeSettings((prev) => ({ ...prev, ...data.feeSettings }));
      }
    } catch (err) {
      console.error("Failed to load admin pass data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const planPriceMap = useMemo(() => {
    const map: Record<string, number> = {};
    plans.forEach((p) => {
      if (p.label) map[p.label.toLowerCase()] = Number(p.price) || 0;
      if (p.code) map[p.code.toLowerCase()] = Number(p.price) || 0;
    });
    return map;
  }, [plans]);
  
  const getRowAmount = (row: UserPassRow) => {
    const raw = Number((row as any).amount_paid ?? (row as any).amount ?? (row as any).price ?? 0);
    if (!Number.isNaN(raw) && raw > 0) return raw;
    const key = (row.pass_name || "").trim().toLowerCase();
    if (planPriceMap[key]) return planPriceMap[key];
    const matched = plans.find((pl) => {
      const lbl = (pl.label || "").trim().toLowerCase();
      return lbl && (key.includes(lbl) || lbl.includes(key));
    });
    return matched ? Number(matched.price) || 0 : 0;
  };
  const activePasses = useMemo(
    () => passes.filter((p) => p.is_active !== false),
    [passes]
  );

  const totalRevenue = useMemo(
    () => activePasses.reduce((sum, r) => sum + getRowAmount(r), 0),
    [activePasses, planPriceMap]
  );

  const stateStats = useMemo(() => {
    const map: Record<string, { state: string; count: number; revenue: number; districts: Set<string> }> = {};
    ALL_STATES_AZ.forEach((st) => {
      map[st] = { state: st, count: 0, revenue: 0, districts: new Set<string>() };
    });
    activePasses.forEach((p) => {
      const st = (p.state || "Unknown").trim();
      if (!map[st]) {
        map[st] = { state: st, count: 0, revenue: 0, districts: new Set<string>() };
      }
      map[st].count += 1;
      map[st].revenue += getRowAmount(p);
      if (p.district) map[st].districts.add(p.district.trim());
    });
    return Object.values(map).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.state.localeCompare(b.state);
    });
  }, [activePasses, planPriceMap]);

  const activeStatesCount = useMemo(
    () => stateStats.filter((s) => s.count > 0).length,
    [stateStats]
  );

  const districtStatsForSelectedState = useMemo(() => {
    if (!selectedState) return [];
    const baseList = INDIA_DATA[selectedState] || [];
    const map: Record<string, { district: string; count: number; revenue: number }> = {};
    baseList.forEach((d) => {
      map[d] = { district: d, count: 0, revenue: 0 };
    });
    activePasses
      .filter((p) => (p.state || "").trim().toLowerCase() === selectedState.toLowerCase())
      .forEach((p) => {
        const d = (p.district || "Other").trim();
        if (!map[d]) map[d] = { district: d, count: 0, revenue: 0 };
        map[d].count += 1;
        map[d].revenue += getRowAmount(p);
      });
    return Object.values(map).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.district.localeCompare(b.district);
    });
  }, [selectedState, activePasses, planPriceMap]);

  const allDistrictsSummary = useMemo(() => {
    const map: Record<string, { district: string; state: string; count: number; revenue: number }> = {};
    activePasses.forEach((p) => {
      const d = (p.district || "").trim();
      const s = (p.state || "").trim();
      if (!d) return;
      const key = `${d}__${s}`;
      if (!map[key]) map[key] = { district: d, state: s, count: 0, revenue: 0 };
      map[key].count += 1;
      map[key].revenue += getRowAmount(p);
    });
    return Object.values(map).sort((a, b) => b.count - a.count || a.district.localeCompare(b.district));
  }, [activePasses, planPriceMap]);

  const examSummary = useMemo(() => {
    const map: Record<string, { exam: string; count: number; revenue: number }> = {};
    activePasses.forEach((p) => {
      const ex = (p.exam_name || "All Exams").trim();
      if (!map[ex]) map[ex] = { exam: ex, count: 0, revenue: 0 };
      map[ex].count += 1;
      map[ex].revenue += getRowAmount(p);
    });
    return Object.values(map).sort((a, b) => b.count - a.count || a.exam.localeCompare(b.exam));
  }, [activePasses, planPriceMap]);

  const availableStatesFilter = useMemo(() => {
    const set = new Set<string>(ALL_STATES_AZ);
    passes.forEach((p) => {
      if (p.state) set.add(p.state.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [passes]);

  const availableDistrictsFilter = useMemo(() => {
    const set = new Set<string>();
    if (stateFilter !== "ALL" && INDIA_DATA[stateFilter]) {
      INDIA_DATA[stateFilter].forEach((d) => set.add(d));
    }
    passes.forEach((p) => {
      if (stateFilter === "ALL" || (p.state || "").trim() === stateFilter) {
        if (p.district) set.add(p.district.trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [passes, stateFilter]);

  const availableExamsFilter = useMemo(() => {
    const set = new Set<string>();
    passes.forEach((p) => {
      if (p.exam_name) set.add(p.exam_name.trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [passes]);

  const filteredPasses = useMemo(() => {
    return passes.filter((p) => {
      if (stateFilter !== "ALL" && (p.state || "").trim() !== stateFilter) return false;
      if (districtFilter !== "ALL" && (p.district || "").trim() !== districtFilter) return false;
      if (examFilter !== "ALL" && (p.exam_name || "").trim() !== examFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${p.user_name || ""} ${p.user_email || ""} ${p.state || ""} ${p.district || ""} ${p.exam_name || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [passes, stateFilter, districtFilter, examFilter, searchQuery]);

  
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [editPlanData, setEditPlanData] = useState<Partial<PassPlanRow>>({});
  const [showCouponForm, setShowCouponForm] = useState(false);

  const handleAction = async (payload: Record<string, any>) => {
    setSaving(true);
    try {
      const { action, id, ...rest } = payload;
      let method = "POST";
      let body: Record<string, any> = {};

      if (action === "create_plan") {
        method = "POST";
        body = { table: "pass_plans", payload: rest };
      } else if (action === "update_plan") {
        method = "PATCH";
        body = { table: "pass_plans", id, payload: rest };
      } else if (action === "delete_plan") {
        method = "DELETE";
        body = { table: "pass_plans", id };
      } else if (action === "create_coupon") {
        method = "POST";
        body = { table: "coupons", payload: rest };
      } else if (action === "update_coupon") {
        method = "PATCH";
        body = { table: "coupons", id, payload: rest };
      } else if (action === "delete_coupon") {
        method = "DELETE";
        body = { table: "coupons", id };
      } else if (action === "revoke_pass") {
        method = "PATCH";
        body = { table: "user_passes", id, payload: { is_active: false } };
      } else if (action === "update_pass_amount") {
        method = "PATCH";
        body = { table: "user_passes", id, payload: { amount_paid: Number(rest.amount_paid) || 0 } };
      } else {
        setSaving(false);
        return;
      }

      const res = await fetch("/api/pass-admin", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        alert(err.error || "Action failed");
      } else {
        await loadAll();
      }
    } catch (e) {
      console.error(e);
      alert("Network error");
    } finally {
      setSaving(false);
    }
  };

  const handleEditPassAmount = async (row: UserPassRow) => {
    const current = getRowAmount(row);
    const val = prompt(`Enter paid amount (₹) for ${row.user_name || row.user_email || "Student"}:`, String(current || 11));
    if (val === null) return;
    const num = Number(val.trim());
    if (Number.isNaN(num) || num < 0) {
      alert("Please enter a valid amount");
      return;
    }
    await handleAction({ action: "update_pass_amount", id: row.id, amount_paid: num });
  };

  const handleAddPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlan.code.trim() || !newPlan.label.trim()) return;
    await handleAction({
      action: "create_plan",
      ...newPlan,
      code: newPlan.code.trim().toUpperCase(),
      label: newPlan.label.trim(),
      badge: (newPlan.badge || "").trim(),
    });
    setNewPlan({
      code: "",
      label: "",
      days: 365,
      price: 599,
      original_price: 999,
      badge: "",
      is_active: true,
    });
  };

  const handleSavePlanEdit = async (id: string) => {
    await handleAction({
      action: "update_plan",
      id,
      ...editPlanData,
      code: (editPlanData.code || "").trim().toUpperCase(),
      label: (editPlanData.label || "").trim(),
      badge: (editPlanData.badge || "").trim(),
    });
    setEditingPlanId(null);
    setEditPlanData({});
  };

  const handleAddCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoupon.code.trim()) return;
    await handleAction({
      action: "create_coupon",
      ...newCoupon,
      code: newCoupon.code.trim().toUpperCase(),
    });
    setNewCoupon({
      code: "",
      discount_type: "percent",
      discount_value: 20,
      max_uses: 500,
      is_active: true,
    });
    setShowCouponForm(false);
  };

  const handleSaveCouponEdit = async (id: string) => {
    await handleAction({
      action: "update_coupon",
      id,
      ...editCouponData,
      code: (editCouponData.code || "").trim().toUpperCase(),
    });
    setEditingCouponId(null);
    setEditCouponData({});
  };  
  const handleSaveFeeSettings = async () => {
    try {
      const res = await fetch("/api/pass-admin", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          table: "pass_fee_settings",
          id: 1,
          payload: { 
            platform_fee_enabled: feeSettings.platform_fee_enabled,
            platform_fee: Number(feeSettings.platform_fee_amount || 0),
            gst_enabled: feeSettings.gst_enabled,
            gst_percent: Number(feeSettings.gst_percent || 18),
            updated_at: new Date().toISOString(),
          },
        }),
      });
      if (!res.ok) throw new Error("Save failed");
      alert("✅ Platform Fee और GST सेटिंग्स डेटाबेस में लाइव सेव हो गई हैं!");
    } catch {
      alert("❌ सेटिंग सेव नहीं हो पाई, कृपया दोबारा प्रयास करें।");
    }
  };    
  const maxStateCount = useMemo(
    () => Math.max(1, ...stateStats.map((s) => s.count)),
    [stateStats]
  );

  const maxDistrictCount = useMemo(
    () => Math.max(1, ...districtStatsForSelectedState.map((d) => d.count)),
    [districtStatsForSelectedState]
  );

  const isRowActive = (p: UserPassRow) => {
    if (p.is_active === false) return false;
    if (p.expires_at && new Date(p.expires_at) < new Date()) return false;
    return true;
  };

  const handleRevokePass = async (id: string) => {
    if (!confirm("Revoke this pass?")) return;
    await handleAction({ action: "revoke_pass", id });
  };
  
  if (loading) {
    return (
      <div className="p-6 text-center text-sm text-gray-500">
        Loading Admin Pass Dashboard...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">

      {/* पतली पट्टी (Compact Admin Top Bar) */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-2 rounded-xl border shadow-sm">
        <div className="flex items-center gap-2">
          <h1 className="text-base font-bold text-gray-900">
            Pass & Analytics Admin
          </h1>
          <span className="hidden md:inline text-xs text-gray-400">
            • All-India Controls
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setTab("students");
              setDrillView("calendar");
              setSelectedCalendarDate(null);
            }}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              tab === "students"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Students & Analytics ({activePasses.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("plans")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              tab === "plans"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Pass Plans ({plans.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("coupons")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              tab === "coupons"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Coupons & Tax ({coupons.length})
          </button>

          <button
            type="button"
            onClick={() => setTab("platform_fee" as any)}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
              (tab as string) === "platform_fee"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            Platform Fee
          </button>
        </div>
      </div>

      {tab === "students" && (
        <div className="space-y-6">
          {/* कैलेंडर, पूरा महीना और पूरा साल / अब तक का सेक्शन */}
          {drillView === "calendar" && !selectedCalendarDate && (() => {
            const [yr, mo] = calendarMonth.split("-").map(Number);
            const totalDaysInMonth = new Date(yr, mo, 0).getDate();
            const firstDayOfWeek = new Date(yr, mo - 1, 1).getDay();
            const weekDays = ["रवि", "सोम", "मंगल", "बुध", "गुरु", "शुक्र", "शनि"];
            const yearStr = String(yr);

            const changeMonth = (offset: number) => {
              const d = new Date(yr, mo - 1 + offset, 1);
              setCalendarMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
            };

            const monthTitle = new Date(yr, mo - 1, 1).toLocaleDateString("hi-IN", {
              month: "long",
              year: "numeric",
            });

            const monthRows = passes.filter((p) => (p.created_at || "").startsWith(calendarMonth));
            const monthRevenue = monthRows.reduce((sum, r) => sum + getRowAmount(r), 0);

            const yearRows = passes.filter((p) => (p.created_at || "").startsWith(yearStr));
            const yearRevenue = yearRows.reduce((sum, r) => sum + getRowAmount(r), 0);

            const allTimeRevenue = passes.reduce((sum, r) => sum + getRowAmount(r), 0);

            return (
              <div className="bg-white p-4 rounded-xl border shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setCalendarPeriodTab("daily")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                        calendarPeriodTab === "daily"
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      📅 तारीख कैलेंडर
                    </button>
                    <button
                      type="button"
                      onClick={() => setCalendarPeriodTab("month")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                        calendarPeriodTab === "month"
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      📆 पूरा महीना ({monthRows.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setCalendarPeriodTab("year")}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                        calendarPeriodTab === "year"
                          ? "bg-indigo-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      📊 पूरा साल व अब तक ({passes.length})
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => changeMonth(-1)}
                      className="px-2.5 py-1 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
                    >
                      ◀
                    </button>
                    <input
                      type="month"
                      value={calendarMonth}
                      onChange={(e) => setCalendarMonth(e.target.value)}
                      className="text-xs border rounded-lg px-2 py-1 font-semibold text-gray-800 bg-gray-50"
                    />
                    <button
                      type="button"
                      onClick={() => changeMonth(1)}
                      className="px-2.5 py-1 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg"
                    >
                      ▶
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrillView("overview")}
                      className="px-2.5 py-1 text-xs font-medium bg-indigo-50 text-indigo-700 rounded-lg hover:bg-indigo-100"
                    >
                      Overview →
                    </button>
                  </div>
                </div>

                {/* सेक्शन 1: तारीख कैलेंडर */}
                {calendarPeriodTab === "daily" && (
                  <div className="space-y-3">
                    <div className="text-xs font-semibold text-gray-600">
                      {monthTitle} — किसी भी तारीख पर क्लिक करके उस दिन की पूरी लिस्ट देखें:
                    </div>
                    <div className="grid grid-cols-7 gap-1.5 text-center">
                      {weekDays.map((w) => (
                        <div key={w} className="text-[11px] font-bold text-gray-500 py-1 bg-gray-50 rounded">
                          {w}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-7 gap-1.5">
                      {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                        <div key={`empty-${idx}`} className="min-h-[76px]" />
                      ))}
                      {Array.from({ length: totalDaysInMonth }, (_, i) => i + 1).map((day) => {
                        const dateStr = `${calendarMonth}-${String(day).padStart(2, "0")}`;
                        const dayRows = passes.filter((p) => (p.created_at || "").startsWith(dateStr));
                        const dayRevenue = dayRows.reduce((sum, r) => sum + getRowAmount(r), 0);

                        return (
                          <button
                            key={day}
                            type="button"
                            onClick={() => setSelectedCalendarDate(dateStr)}
                            className={`p-2 rounded-xl border text-left transition flex flex-col justify-between min-h-[76px] ${
                              dayRows.length > 0
                                ? "bg-indigo-50/80 border-indigo-300 hover:bg-indigo-100 shadow-xs"
                                : "bg-white border-gray-200 hover:bg-gray-50"
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className={`text-xs font-extrabold ${dayRows.length > 0 ? "text-indigo-900" : "text-gray-700"}`}>
                                {day}
                              </span>
                              {dayRows.length > 0 && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
                            </div>
                            {dayRows.length > 0 ? (
                              <div className="mt-1 space-y-0.5 w-full">
                                <div className="text-[10px] font-bold bg-indigo-600 text-white px-1.5 py-0.5 rounded text-center">
                                  {dayRows.length} Pass
                                </div>
                                <div className="text-[10px] font-bold text-emerald-700 text-center">
                                  ₹{dayRevenue}
                                </div>
                              </div>
                            ) : (
                              <span className="text-[10px] text-gray-400 text-center w-full">—</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* सेक्शन 2: पूरा महीना */}
                {calendarPeriodTab === "month" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
                        <div className="text-xs text-indigo-700 font-medium">{monthTitle} के कुल पास</div>
                        <div className="text-2xl font-extrabold text-indigo-950">{monthRows.length}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                        <div className="text-xs text-emerald-700 font-medium">{monthTitle} की कुल कमाई</div>
                        <div className="text-2xl font-extrabold text-emerald-950">₹{monthRevenue.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                        <div className="text-xs text-amber-700 font-medium">कवर किए गए जिले</div>
                        <div className="text-2xl font-extrabold text-amber-950">
                          {new Set(monthRows.map((r) => r.district).filter(Boolean)).size}
                        </div>
                      </div>
                    </div>

                    {monthRows.length === 0 ? (
                      <div className="text-center py-8 text-xs text-gray-500">
                        {monthTitle} में कोई पास नहीं लिया गया है।
                      </div>
                    ) : (
                      <div className="overflow-x-auto border rounded-lg">
                        <table className="w-full text-left text-xs">
                          <thead className="bg-gray-50 border-b text-gray-600">
                            <tr>
                              <th className="p-2.5">तारीख</th>
                              <th className="p-2.5">छात्र का नाम</th>
                              <th className="p-2.5">जिला / राज्य</th>
                              <th className="p-2.5">एग्जाम / प्लान</th>
                              <th className="p-2.5">राशि</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {monthRows.map((row) => (
                              <tr key={row.id} className="hover:bg-gray-50">
                                <td className="p-2.5 font-medium text-gray-600">{(row.created_at || "").slice(0, 10)}</td>
                                <td className="p-2.5 font-semibold text-gray-900">{row.user_name || row.user_email || "Student"}</td>
                                <td className="p-2.5 text-gray-700">{row.district || "-"}, {row.state || "-"}</td>
                                <td className="p-2.5 text-gray-700">{row.exam_name || "-"} ({row.pass_name || "Pass"})</td>
                                <td className="p-2.5 font-bold text-emerald-700">₹{getRowAmount(row)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}

                {/* सेक्शन 3: पूरा साल और अब तक का कुल */}
                {calendarPeriodTab === "year" && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <div className="p-3 rounded-xl bg-blue-50 border border-blue-200">
                        <div className="text-xs text-blue-700 font-medium">साल {yearStr} के कुल पास</div>
                        <div className="text-2xl font-extrabold text-blue-950">{yearRows.length}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                        <div className="text-xs text-emerald-700 font-medium">साल {yearStr} की कमाई</div>
                        <div className="text-2xl font-extrabold text-emerald-950">₹{yearRevenue.toLocaleString("en-IN")}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-purple-50 border border-purple-200">
                        <div className="text-xs text-purple-700 font-medium">अब तक कुल पास (All-Time)</div>
                        <div className="text-2xl font-extrabold text-purple-950">{passes.length}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                        <div className="text-xs text-amber-700 font-medium">अब तक कुल कमाई (All-Time)</div>
                        <div className="text-2xl font-extrabold text-amber-950">₹{allTimeRevenue.toLocaleString("en-IN")}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {Array.from({ length: 12 }, (_, mIdx) => {
                        const mCode = `${yearStr}-${String(mIdx + 1).padStart(2, "0")}`;
                        const mRows = passes.filter((p) => (p.created_at || "").startsWith(mCode));
                        const mRev = mRows.reduce((sum, r) => sum + getRowAmount(r), 0);
                        const mLabel = new Date(yr, mIdx, 1).toLocaleDateString("hi-IN", { month: "long" });

                        return (
                          <button
                            key={mCode}
                            type="button"
                            onClick={() => {
                              setCalendarMonth(mCode);
                              setCalendarPeriodTab("month");
                            }}
                            className={`p-3 rounded-xl border text-left transition ${
                              mRows.length > 0
                                ? "bg-indigo-50/70 border-indigo-300 hover:bg-indigo-100"
                                : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                            }`}
                          >
                            <div className="text-xs font-bold text-gray-800">{mLabel} {yearStr}</div>
                            <div className="mt-1 flex items-center justify-between">
                              <span className="text-xs font-extrabold text-indigo-700">{mRows.length} Pass</span>
                              <span className="text-xs font-bold text-emerald-700">₹{mRev}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* तारीख पर क्लिक करने के बाद खुलने वाला डेली विवरण पैनल */}
          {selectedCalendarDate && (() => {
            const selectedRows = passes.filter((p) =>
              (p.created_at || "").startsWith(selectedCalendarDate)
            );
            const totalDayRev = selectedRows.reduce((sum, r) => sum + getRowAmount(r), 0);
            const districtsSet = new Set(selectedRows.map((r) => r.district).filter(Boolean));

            return (
              <div className="bg-white p-4 rounded-xl border shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                  <div>
                    <h2 className="text-base font-bold text-gray-900">
                      📊 तारीख {selectedCalendarDate} का पूरा लेखा-जोखा
                    </h2>
                    <p className="text-xs text-gray-500">
                      इस तारीख को खरीदे गए पास, जिले और छात्रों की पूरी लिस्ट
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCalendarDate(null)}
                    className="px-3 py-1.5 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg"
                  >
                    ← वापस कैलेंडर पर जाएं
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3 rounded-xl bg-indigo-50 border border-indigo-200">
                    <div className="text-xs text-indigo-700 font-medium">इस दिन के कुल पास</div>
                    <div className="text-xl font-extrabold text-indigo-950">{selectedRows.length}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                    <div className="text-xs text-emerald-700 font-medium">इस दिन की कमाई</div>
                    <div className="text-xl font-extrabold text-emerald-950">₹{totalDayRev}</div>
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                    <div className="text-xs text-amber-700 font-medium">सक्रिय जिले</div>
                    <div className="text-xl font-extrabold text-amber-950">{districtsSet.size}</div>
                  </div>
                </div>

                 {selectedRows.length === 0 ? (
                  <div className="text-center py-8 text-xs text-gray-500">
                    इस तारीख ({selectedCalendarDate}) को कोई पास नहीं खरीदा गया है।
                  </div>
                ) : (
                  <div className="overflow-x-auto border rounded-lg">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 border-b text-gray-600">
                        <tr>
                          <th className="p-2.5">छात्र का नाम</th>
                          <th className="p-2.5">जिला / राज्य</th>
                          <th className="p-2.5">एग्जाम / प्लान</th>
                          <th className="p-2.5">राशि</th>
                          <th className="p-2.5">समय</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {selectedRows.map((row) => (
                          <tr key={row.id} className="hover:bg-gray-50">
                            <td className="p-2.5 font-semibold text-gray-900">
                              {row.user_name || row.user_email || "Student"}
                              <div className="text-[10px] text-gray-400">
                                {row.user_phone || row.user_email}
                              </div>
                            </td>
                            <td className="p-2.5 text-gray-700">{row.district || "-"}, {row.state || "-"}</td>
                            <td className="p-2.5 text-gray-700">{row.exam_name || "-"} ({row.pass_name || "Pass"})</td>
                            <td className="p-2.5 font-bold text-emerald-700">₹{getRowAmount(row)}</td>
                            <td className="p-2.5 text-gray-500">
                              {row.created_at
                                ? new Date(row.created_at).toLocaleTimeString("en-IN", {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })
                                : "-"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })()}
                   
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => {
                setDrillView("overview");
                setSelectedState("");
                setSelectedDistrict("");
              }}
              className={`text-left p-4 rounded-xl border transition shadow-sm ${
                drillView === "overview"
                  ? "border-indigo-500 bg-indigo-50/60 ring-2 ring-indigo-200"
                  : "border-gray-200 bg-white hover:border-indigo-300"
              }`}
            >
              <div className="text-xs font-medium text-gray-500">Total Active Passes</div>
              <div className="text-2xl font-extrabold text-gray-900 mt-1">
                {activePasses.length}
              </div>
              <div className="text-[11px] text-indigo-600 font-medium mt-1">
                Click for Overview & List →
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setDrillView("states");
                setSelectedState("");
                setSelectedDistrict("");
              }}
              className={`text-left p-4 rounded-xl border transition shadow-sm ${
                drillView === "states"
                  ? "border-emerald-500 bg-emerald-50/60 ring-2 ring-emerald-200"
                  : "border-gray-200 bg-white hover:border-emerald-300"
              }`}
            >
              <div className="text-xs font-medium text-gray-500">Total Revenue & Active States</div>
              <div className="text-2xl font-extrabold text-emerald-700 mt-1">
                ₹{totalRevenue.toLocaleString("en-IN")}
              </div>
              <div className="text-[11px] text-emerald-700 font-medium mt-1">
                {activeStatesCount} / {ALL_STATES_AZ.length} States Active • Click Graph →
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setDrillView("districts");
                setSelectedState("");
                setSelectedDistrict("");
              }}
              className={`text-left p-4 rounded-xl border transition shadow-sm ${
                drillView === "districts"
                  ? "border-amber-500 bg-amber-50/60 ring-2 ring-amber-200"
                  : "border-gray-200 bg-white hover:border-amber-300"
              }`}
            >
              <div className="text-xs font-medium text-gray-500">Districts Covered</div>
              <div className="text-2xl font-extrabold text-amber-700 mt-1">
                {allDistrictsSummary.length}
              </div>
              <div className="text-[11px] text-amber-700 font-medium mt-1">
                Click for District-wise Breakdown →
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setDrillView("exams");
                setSelectedState("");
                setSelectedDistrict("");
              }}
              className={`text-left p-4 rounded-xl border transition shadow-sm ${
                drillView === "exams"
                  ? "border-purple-500 bg-purple-50/60 ring-2 ring-purple-200"
                  : "border-gray-200 bg-white hover:border-purple-300"
              }`}
            >
              <div className="text-xs font-medium text-gray-500">Exams Covered</div>
              <div className="text-2xl font-extrabold text-purple-700 mt-1">
                {examSummary.length}
              </div>
              <div className="text-[11px] text-purple-700 font-medium mt-1">
                Click for Exam-wise Passes & ₹ →
              </div>
            </button>
          </div>

          {drillView === "states" && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-5 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {selectedState
                      ? `${selectedState} — All Districts (${districtStatsForSelectedState.length})`
                      : `All India State-wise Passes & Revenue (${ALL_STATES_AZ.length} States/UTs)`}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {selectedState
                      ? "Click any district bar to inspect students from that district"
                      : "Click any state bar to open its complete district-wise breakdown"}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {selectedDistrict && (
                    <button
                      type="button"
                      onClick={() => setSelectedDistrict("")}
                      className="px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700"
                    >
                      ← Back to {selectedState} Districts
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedDistrict) {
                        setSelectedDistrict("");
                      } else if (selectedState) {
                        setSelectedState("");
                      } else {
                        setDrillView("overview");
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-700 border border-indigo-200"
                  >
                    ← Back
                  </button>
                </div>
              </div>

              {!selectedState && (
                <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                  {stateStats.map((st) => {
                    const widthPct = Math.round((st.count / maxStateCount) * 100);
                    return (
                      <button
                        key={st.state}
                        type="button"
                        onClick={() => {
                          setSelectedState(st.state);
                          setSelectedDistrict("");
                        }}
                        className="w-full text-left p-2.5 rounded-lg border border-gray-100 hover:border-indigo-300 hover:bg-indigo-50/40 transition"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-gray-800 mb-1.5">
                          <span>
                            {st.state}{" "}
                            <span className="text-[11px] font-normal text-gray-500">
                              ({st.districts.size} active districts)
                            </span>
                          </span>
                          <span className="flex items-center gap-3">
                            <span className="text-indigo-700 font-bold">{st.count} Passes</span>
                            <span className="text-emerald-700 font-bold">
                              ₹{st.revenue.toLocaleString("en-IN")}
                            </span>
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all"
                            style={{ width: `${st.count > 0 ? Math.max(widthPct, 3) : 0}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedState && !selectedDistrict && (
                <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
                  {districtStatsForSelectedState.map((d) => {
                    const widthPct = Math.round((d.count / maxDistrictCount) * 100);
                    return (
                      <button
                        key={d.district}
                        type="button"
                        onClick={() => setSelectedDistrict(d.district)}
                        className="w-full text-left p-2.5 rounded-lg border border-gray-100 hover:border-amber-300 hover:bg-amber-50/40 transition"
                      >
                        <div className="flex items-center justify-between text-xs font-semibold text-gray-800 mb-1.5">
                          <span>{d.district}</span>
                          <span className="flex items-center gap-3">
                            <span className="text-indigo-700 font-bold">{d.count} Passes</span>
                            <span className="text-emerald-700 font-bold">
                              ₹{d.revenue.toLocaleString("en-IN")}
                            </span>
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all"
                            style={{ width: `${d.count > 0 ? Math.max(widthPct, 3) : 0}%` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {selectedState && selectedDistrict && (
                <div className="space-y-3">
                  <div className="text-sm font-bold text-gray-800">
                    Students in {selectedDistrict}, {selectedState}
                  </div>
                  <div className="overflow-x-auto border rounded-lg">
                    <table className="min-w-full text-xs">
                      <thead className="bg-gray-50 text-gray-600">
                        <tr>
                          <th className="p-2.5 text-left">Student</th>
                          <th className="p-2.5 text-left">Exam</th>
                          <th className="p-2.5 text-left">Pass</th>
                          <th className="p-2.5 text-left">Paid</th>
                          <th className="p-2.5 text-left">Expires</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {activePasses
                          .filter(
                            (p) =>
                              (p.state || "").trim().toLowerCase() === selectedState.toLowerCase() &&
                              (p.district || "").trim().toLowerCase() === selectedDistrict.toLowerCase()
                          )
                          .map((p) => (
                            <tr key={p.id}>
                              <td className="p-2.5">
                                <div className="font-semibold text-gray-900">{p.user_name || "Student"}</div>
                                <div className="text-gray-500">{p.user_email}</div>
                              </td>
                              <td className="p-2.5">{p.exam_name || "All Exams"}</td>
                              <td className="p-2.5 font-medium">{p.pass_name}</td>
                              <td className="p-2.5 font-bold text-emerald-700">₹{getRowAmount(p)}</td>
                              <td className="p-2.5 text-gray-500">
                                {p.expires_at ? new Date(p.expires_at).toLocaleDateString("en-IN") : "-"}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div className="pt-2 border-t flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedDistrict) {
                      setSelectedDistrict("");
                    } else if (selectedState) {
                      setSelectedState("");
                    } else {
                      setDrillView("overview");
                    }
                  }}
                  className="px-4 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700"
                >
                  ← Back
                </button>
              </div>
            </div>
          )}

          {drillView === "districts" && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
               Active Districts Breakdown ({allDistrictsSummary.length} Districts)

                  </h2>
                  <p className="text-xs text-gray-500">
                    Click any district to inspect students from that district
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrillView("overview")}
                  className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-700 border border-indigo-200"
                >
                  ← Back
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[520px] overflow-y-auto pr-1">
                   {allDistrictsSummary.map((d) => (
                  <button
                    key={`${d.state}-${d.district}`}
                    type="button"
                    onClick={() => {
                      setSelectedState(d.state);
                      setSelectedDistrict(d.district);
                      setDrillView("states");
                    }}
                    className="text-left p-3 rounded-lg border border-gray-200 hover:border-amber-400 hover:bg-amber-50/40 transition"
                  >
                    <div className="font-bold text-sm text-gray-900">{d.district}</div>
                    <div className="text-xs text-gray-500 mb-2">{d.state}</div>
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-indigo-700">{d.count} Passes</span>
                      <span className="text-emerald-700">₹{d.revenue.toLocaleString("en-IN")}</span>
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t flex justify-end">
                <button
                  type="button"
                  onClick={() => setDrillView("overview")}
                  className="px-4 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700"
                >
                  ← Back
                </button>
              </div>
            </div>
          )}

          {drillView === "exams" && (
            <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">
                    {selectedExam
                      ? `${selectedExam} — Active Pass Holders`
                      : `Exam-wise Active Passes (${examSummary.length} Exams)`}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {selectedExam
                      ? "Showing all students with an active pass for this exam"
                      : "Click any exam card to view its active pass holders"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedExam) {
                      setSelectedExam("");
                    } else {
                      setDrillView("overview");
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-xs font-semibold text-indigo-700 border border-indigo-200"
                >
                  ← Back
                </button>
              </div>

              {!selectedExam ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[520px] overflow-y-auto pr-1">
                  {examSummary.map((ex) => (
                    <button
                      key={ex.exam}
                      type="button"
                      onClick={() => setSelectedExam(ex.exam)}
                      className="text-left p-3.5 rounded-lg border border-gray-200 hover:border-purple-400 hover:bg-purple-50/40 transition"
                    >
                      <div className="font-bold text-sm text-gray-900 mb-2">{ex.exam}</div>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-purple-700">{ex.count} Passes</span>
                        <span className="text-emerald-700">₹{ex.revenue.toLocaleString("en-IN")}</span>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="overflow-x-auto border rounded-lg">
                  <table className="min-w-full text-xs">
                    <thead className="bg-gray-50 text-gray-600">
                      <tr>
                        <th className="p-2.5 text-left">Student</th>
                        <th className="p-2.5 text-left">State / District</th>
                        <th className="p-2.5 text-left">Pass</th>
                        <th className="p-2.5 text-left">Paid</th>
                        <th className="p-2.5 text-left">Expires</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {activePasses
                        .filter((p) => (p.exam_name || "All Exams").trim() === selectedExam)
                        .map((p) => (
                          <tr key={p.id}>
                            <td className="p-2.5">
                              <div className="font-semibold text-gray-900">{p.user_name || "Student"}</div>
                              <div className="text-gray-500">{p.user_email}</div>
                            </td>
                            <td className="p-2.5">
                              {p.district || "-"}, {p.state || "-"}
                            </td>
                            <td className="p-2.5 font-medium">{p.pass_name}</td>
                            <td className="p-2.5 font-bold text-emerald-700">₹{getRowAmount(p)}</td>
                            <td className="p-2.5 text-gray-500">
                              {p.expires_at ? new Date(p.expires_at).toLocaleDateString("en-IN") : "-"}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="pt-2 border-t flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    if (selectedExam) {
                      setSelectedExam("");
                    } else {
                      setDrillView("overview");
                    }
                  }}
                  className="px-4 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700"
                >
                  ← Back
                </button>
              </div>
            </div>
          )}

          <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  All Pass Holders ({filteredPasses.length})
                </h2>
                <p className="text-xs text-gray-500">
                  Search or filter students by state, exam, or pass details
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, district..."
                  className="px-3 py-1.5 rounded-lg border border-gray-300 text-xs focus:outline-none focus:border-indigo-500"
                />

                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs bg-white"
                >
                  <option value="">All States</option>
                  {ALL_STATES_AZ.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>

                <select
                  value={selectedExam}
                  onChange={(e) => setSelectedExam(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-gray-300 text-xs bg-white"
                >
                  <option value="">All Exams</option>
                  {examSummary.map((ex) => (
                    <option key={ex.exam} value={ex.exam}>
                      {ex.exam}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredPasses.length === 0 ? (
              <div className="text-center py-8 text-xs text-gray-500">
                No pass records found matching your filters.
              </div>
            ) : (
              <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full text-xs">
                  <thead className="bg-gray-50 text-gray-600">
                    <tr>
                      <th className="p-2.5 text-left">Student</th>
                      <th className="p-2.5 text-left">Location</th>
                      <th className="p-2.5 text-left">Exam & Pass</th>
                      <th className="p-2.5 text-left">Amount</th>
                      <th className="p-2.5 text-left">Status & Expiry</th>
                      <th className="p-2.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {filteredPasses.map((p) => {
                      const isActive = isRowActive(p);
                      return (
                        <tr key={p.id} className="hover:bg-gray-50">
                          <td className="p-2.5">
                            <div className="font-semibold text-gray-900">
                              {p.user_name || "Student"}
                            </div>
                            <div className="text-gray-500">{p.user_email}</div>
                            {p.user_phone && (
                              <div className="text-gray-400 text-[11px]">{p.user_phone}</div>
                            )}
                          </td>
                          <td className="p-2.5">
                            <div className="font-medium text-gray-800">{p.district || "-"}</div>
                            <div className="text-gray-500">{p.state || "-"}</div>
                          </td>
                          <td className="p-2.5">
                            <div className="font-semibold text-indigo-700">
                              {p.exam_name || "All Exams"}
                            </div>
                            <div className="text-gray-700">{p.pass_name}</div>
                          </td>
                          <td className="p-2.5 font-bold text-emerald-700">
                            ₹{getRowAmount(p)}
                          </td>
                          <td className="p-2.5">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                isActive
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-red-100 text-red-700"
                              }`}
                            >
                              {isActive ? "Active" : "Expired / Inactive"}
                            </span>
                            <div className="text-gray-500 mt-1">
                              Exp:{" "}
                              {p.expires_at
                                ? new Date(p.expires_at).toLocaleDateString("en-IN")
                                : "-"}
                            </div>
                          </td>
                          
                      <td className="p-2.5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleEditPassAmount(p)}
                            className="px-2.5 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold text-xs transition"
                          >
                            Edit ₹
                          </button>
                          {isActive && (
                            <button
                              type="button"
                              onClick={() => handleRevokePass(p.id)}
                              className="px-2.5 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs transition"
                            >
                              Revoke
                            </button>
                          )}
                        </div>
                      </td>                        
                        </tr>
                      );
                    })}
                  </tbody>
                </table>          
            </div>
          )}
        </div>
      </div>
    )}
     
      {tab === "plans" && (
        <div className="space-y-6">
          <form onSubmit={handleAddPlan} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">+ Launch New Pass Plan</h2>
              <span className="text-xs text-gray-500">Top badge: NEW, HOT, or 50% OFF</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
              <input
                type="text"
                placeholder="Code (e.g. YEARLY_PRO)"
                value={newPlan.code}
                onChange={(e) => setNewPlan({ ...newPlan, code: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                required
              />
              <input
                type="text"
                placeholder="Plan Name (e.g. Yearly All-Exam)"
                value={newPlan.label}
                onChange={(e) => setNewPlan({ ...newPlan, label: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                required
              />
              <input
                type="number"
                placeholder="Days (365)"
                value={newPlan.days}
                onChange={(e) => setNewPlan({ ...newPlan, days: Number(e.target.value) })}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                required
              />
              <input
                type="number"
                placeholder="Offer Price (₹)"
                value={newPlan.price}
                onChange={(e) => setNewPlan({ ...newPlan, price: Number(e.target.value) })}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                required
              />
              <input
                type="number"
                placeholder="MRP / Cut Price (₹)"
                value={newPlan.original_price}
                onChange={(e) => setNewPlan({ ...newPlan, original_price: Number(e.target.value) })}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
              />
              <input
                type="text"
                placeholder="Top Badge (e.g. NEW)"
                value={newPlan.badge}
                onChange={(e) => setNewPlan({ ...newPlan, badge: e.target.value })}
                className="px-3 py-2 border border-amber-300 bg-amber-50/40 rounded-lg text-sm font-semibold"
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newPlan.is_active}
                  onChange={(e) => setNewPlan({ ...newPlan, is_active: e.target.checked })}
                  className="rounded text-indigo-600"
                />
                Active immediately for students
              </label>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold rounded-lg shadow-sm disabled:opacity-50"
              >
                {saving ? "Saving..." : "Create Plan"}
              </button>
            </div>
          </form>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
            {plans.map((pl) => {
              const isEditing = editingPlanId === pl.id;
              return (
                <div
                  key={pl.id}
                  className={`relative bg-white rounded-2xl border p-5 shadow-sm transition ${
                    pl.is_active ? "border-indigo-200" : "border-gray-200 opacity-75"
                  }`}
                >
                  {pl.badge && (
                    <div className="absolute -top-3 right-4 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white text-[10px] font-extrabold uppercase tracking-wider px-3 py-0.5 rounded-full shadow-md border border-white">
                      ✨ {pl.badge}
                    </div>
                  )}

                  {isEditing ? (
                    <div className="space-y-3 pt-1">
                      <input
                        type="text"
                        value={editPlanData.label ?? pl.label}
                        onChange={(e) => setEditPlanData({ ...editPlanData, label: e.target.value })}
                        className="w-full px-2.5 py-1.5 border rounded text-sm font-semibold"
                        placeholder="Plan Name"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={editPlanData.code ?? pl.code}
                          onChange={(e) => setEditPlanData({ ...editPlanData, code: e.target.value })}
                          className="px-2.5 py-1.5 border rounded text-xs"
                          placeholder="Code"
                        />
                        <input
                          type="number"
                          value={editPlanData.days ?? pl.days}
                          onChange={(e) => setEditPlanData({ ...editPlanData, days: Number(e.target.value) })}
                          className="px-2.5 py-1.5 border rounded text-xs"
                          placeholder="Days"
                        />
                        <input
                          type="number"
                          value={editPlanData.price ?? pl.price}
                          onChange={(e) => setEditPlanData({ ...editPlanData, price: Number(e.target.value) })}
                          className="px-2.5 py-1.5 border rounded text-xs"
                          placeholder="Price (₹)"
                        />
                        <input
                          type="number"
                          value={editPlanData.original_price ?? pl.original_price ?? 0}
                          onChange={(e) => setEditPlanData({ ...editPlanData, original_price: Number(e.target.value) })}
                          className="px-2.5 py-1.5 border rounded text-xs"
                          placeholder="MRP (₹)"
                        />
                      </div>
                      <input
                        type="text"
                        value={editPlanData.badge ?? pl.badge ?? ""}
                        onChange={(e) => setEditPlanData({ ...editPlanData, badge: e.target.value })}
                        className="w-full px-2.5 py-1.5 border border-amber-300 rounded text-xs font-semibold"
                        placeholder="Top Badge (e.g. NEW or leave empty)"
                      />
                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setEditingPlanId(null)}
                          className="px-3 py-1 text-xs rounded bg-gray-100 text-gray-700 font-semibold"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSavePlanEdit(pl.id)}
                          className="px-3 py-1 text-xs rounded bg-indigo-600 text-white font-semibold"
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  ) : (
           
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-mono text-indigo-600 font-semibold">{pl.code}</div>
                          <h3 className="text-lg font-bold text-gray-900">{pl.label}</h3>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            pl.is_active ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          {pl.is_active ? "Active" : "Inactive"}
                        </span>
                      </div>

                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-extrabold text-gray-900">₹{pl.price}</span>
                        {pl.original_price && pl.original_price > pl.price && (
                          <span className="text-sm text-gray-400 line-through">₹{pl.original_price}</span>
                        )}
                        <span className="text-xs text-gray-500">/ {pl.days} days</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-gray-100">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPlanId(pl.id);
                            setEditPlanData(pl);
                          }}
                          className="px-2.5 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleAction({ action: "update_plan", id: pl.id, is_active: !pl.is_active })
                          }
                          className="px-2.5 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold"
                        >
                          {pl.is_active ? "Turn Off" : "Activate"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (confirm(`Delete plan "${pl.label}"?`)) {
                              handleAction({ action: "delete_plan", id: pl.id });
                            }
                          }}
                          className="px-2.5 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold ml-auto"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === "coupons" && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-gray-900">Coupons & Promo Codes ({coupons.length})</h2>
                <p className="text-xs text-gray-500">Add, customize, toggle, or delete discount coupons anytime</p>
              </div>
              <button
                type="button"
                onClick={() => setShowCouponForm((prev) => !prev)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold rounded-lg shadow-sm"
              >
                {showCouponForm ? "Close Form" : "+ Add Coupon"}
              </button>
            </div>

            {showCouponForm && (
              <form onSubmit={handleAddCoupon} className="pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <input
                  type="text"
                  placeholder="Coupon Code (e.g. BPSC10)"
                  value={newCoupon.code}
                  onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm uppercase font-semibold"
                  required
                />
                <select
                  value={newCoupon.discount_type}
                  onChange={(e) =>
                    setNewCoupon({ ...newCoupon, discount_type: e.target.value as "percent" | "flat" })
                  }
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="flat">Flat Amount (₹)</option>
                </select>
                <input
                  type="number"
                  placeholder="Discount Value"
                  value={newCoupon.discount_value}
                  onChange={(e) => setNewCoupon({ ...newCoupon, discount_value: Number(e.target.value) })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  required
                />
                <input
                  type="number"
                  placeholder="Max Uses (e.g. 500)"
                  value={newCoupon.max_uses}
                  onChange={(e) => setNewCoupon({ ...newCoupon, max_uses: Number(e.target.value) })}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg shadow-sm disabled:opacity-50"
                >
                  {saving ? "Adding..." : "Save Coupon"}
                </button>
              </form>
            )}

         
            {coupons.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-500 border border-dashed border-gray-200 rounded-xl">
                No coupons active right now. Click <strong>+ Add Coupon</strong> to create one.
              </div>
            ) : (
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
                      <th className="p-2.5 font-semibold">Coupon Code</th>
                      <th className="p-2.5 font-semibold">Discount</th>
                      <th className="p-2.5 font-semibold">Usage</th>
                      <th className="p-2.5 font-semibold">Status</th>
                      <th className="p-2.5 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {coupons.map((c) => {
                      const isEditing = editingCouponId === c.id;
                      return (
                        <tr key={c.id} className="hover:bg-gray-50">
                          <td className="p-2.5 font-mono font-bold text-indigo-700">
                            {isEditing ? (
                              <input
                                type="text"
                                value={editCouponData.code ?? c.code}
                                onChange={(e) => setEditCouponData({ ...editCouponData, code: e.target.value })}
                                className="px-2 py-1 border rounded text-xs uppercase w-28"
                              />
                            ) : (
                              c.code
                            )}
                          </td>
                          <td className="p-2.5 font-semibold text-gray-800">
                            {isEditing ? (
                              <div className="flex items-center gap-1">
                                <input
                                  type="number"
                                  value={editCouponData.discount_value ?? c.discount_value}
                                  onChange={(e) =>
                                    setEditCouponData({ ...editCouponData, discount_value: Number(e.target.value) })
                                  }
                                  className="px-2 py-1 border rounded text-xs w-16"
                                />
                                <select
                                  value={editCouponData.discount_type ?? c.discount_type}
                                  onChange={(e) =>
                                    setEditCouponData({
                                      ...editCouponData,
                                      discount_type: e.target.value as "percent" | "flat",
                                    })
                                  }
                                  className="px-1.5 py-1 border rounded text-xs bg-white"
                                >
                                  <option value="percent">%</option>
                                  <option value="flat">₹</option>
                                </select>
                              </div>
                            ) : c.discount_type === "percent" ? (
                              `${c.discount_value}% OFF`
                            ) : (
                              `₹${c.discount_value} OFF`
                            )}
                          </td>

                       
                          <td className="p-2.5 text-gray-600">
                            {isEditing ? (
                              <input
                                type="number"
                                value={editCouponData.max_uses ?? c.max_uses ?? 500}
                                onChange={(e) =>
                                  setEditCouponData({ ...editCouponData, max_uses: Number(e.target.value) })
                                }
                                className="px-2 py-1 border rounded text-xs w-20"
                              />
                            ) : (
                              `${c.used_count || 0} / ${c.max_uses || "∞"}`
                            )}
                          </td>
                          <td className="p-2.5">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                c.is_active ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {c.is_active ? "Active" : "Off"}
                            </span>
                          </td>
                          <td className="p-2.5 text-right">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              {isEditing ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleSaveCouponEdit(c.id)}
                                    className="px-2.5 py-1 rounded bg-indigo-600 text-white text-xs font-semibold"
                                  >
                                    Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingCouponId(null)}
                                    className="px-2.5 py-1 rounded bg-gray-100 text-gray-700 text-xs font-semibold"
                                  >
                                    Cancel
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingCouponId(c.id);
                                      setEditCouponData(c);
                                    }}
                                    className="px-2.5 py-1 rounded bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleAction({ action: "update_coupon", id: c.id, is_active: !c.is_active })
                                    }
                                    className="px-2.5 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold"
                                  >
                                    {c.is_active ? "Off" : "On"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (confirm(`Delete coupon "${c.code}"?`)) {
                                        handleAction({ action: "delete_coupon", id: c.id });
                                      }
                                    }}
                                    className="px-2.5 py-1 rounded bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold"
                                  >
                                    Delete
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
      
          <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm mt-6">
            <h3 className="text-base font-bold text-gray-900 mb-3">🧾 GST Tax Settings</h3>
            <div className="flex flex-wrap items-center gap-4">
              <label className="flex items-center gap-2 text-sm font-semibold text-gray-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={feeSettings.gst_enabled}
                  onChange={(e) => setFeeSettings({ ...feeSettings, gst_enabled: e.target.checked })}
                  className="w-4 h-4 accent-indigo-600"
                />
                Enable GST on Pass Checkout
              </label>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-500">GST (%)</span>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={feeSettings.gst_percent}
                  onChange={(e) => setFeeSettings({ ...feeSettings, gst_percent: Number(e.target.value) })}
                  className="w-24 px-3 py-1.5 rounded-lg border border-gray-300 text-sm font-bold"
                />
              </div>
              <button
                type="button"
                onClick={handleSaveFeeSettings}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm"
              >
                Save GST Settings
              </button>
            </div>
          </div>
        </div>
      )}

      {(tab as string) === "platform_fee" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">💳 Platform Fee Settings</h2>
              <p className="text-xs text-gray-500">यहाँ से आप सभी छात्रों के चेकआउट पर लगने वाली Platform Fee (₹) कंट्रोल कर सकते हैं</p>
            </div>

            <span className={`px-3 py-1 rounded-full text-xs font-bold ${feeSettings.platform_fee_enabled ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-600"}`}>
              {feeSettings.platform_fee_enabled ? `Active: ₹${feeSettings.platform_fee_amount}` : "Currently Off"}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-5 pt-2">
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={feeSettings.platform_fee_enabled}
                onChange={(e) => setFeeSettings({ ...feeSettings, platform_fee_enabled: e.target.checked })}
                className="w-4 h-4 accent-indigo-600"
              />
              Enable Platform Fee
            </label>

            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-gray-600">Fee Amount (₹):</span>
              <input
                type="number"
                min={0}
                value={feeSettings.platform_fee_amount}
                onChange={(e) => setFeeSettings({ ...feeSettings, platform_fee_amount: Number(e.target.value) })}
                className="w-28 px-3 py-2 rounded-xl border border-gray-300 text-sm font-bold text-gray-900"
              />
            </div>
            
            <button
              type="button"
              onClick={handleSaveFeeSettings}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm"
            >
              Save Platform Fee
            </button>
          </div>
        </div>
      )}  
      <AdminToppersManager />
  </div>
  );
}

            

          
          
  
    
  
