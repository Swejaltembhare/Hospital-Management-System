import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { patientAPI, reviewAPI } from "../services/api";
import {
  Calendar,
  Users,
  UserPlus,
  ArrowRight,
  ShieldCheck,
  BarChart3,
  Building2,
  HeartPulse,
  Award,
  Stethoscope,
  Activity,
  CheckCircle2,
  Search,
  Heart,
  Brain,
  Bone,
  Baby,
  Eye,
  Pill,
  Microscope,
  Ambulance,
  Droplets,
  Scan,
  Star,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  LogIn,
  UserCog,
  MessageSquare,
} from "lucide-react";

const ROUTES = {
  login: "/login",
  register: "/register",
  bookAppointment: "/patient/book-appointment",
};

const pickList = (res, key) => {
  const d = res?.data ?? res;
  if (Array.isArray(d)) return d;
  for (const k of [key, "reviews", "data", "items", "results", "feedbacks"]) {
    if (Array.isArray(d?.[k])) return d[k];
    if (Array.isArray(d?.data?.[k])) return d.data[k];
  }
  return [];
};

const normalizeDoctor = (d) => {
  const u = d.user || {};
  const dep = d.department;
  const depObj = dep && typeof dep === "object";
  const rawName = u.fullName || u.name || d.fullName || d.name || "Doctor";
  return {
    id: d._id || d.id,
    name: /^dr\.?\s/i.test(rawName) ? rawName : `Dr. ${rawName}`,
    specialization:
      d.specialization ||
      d.speciality ||
      (depObj ? dep.name : dep) ||
      "General Medicine",
    departmentId: depObj ? dep._id || dep.id : dep,
    departmentName: depObj ? dep.name : dep || "",
    experience: d.experience ?? d.experienceYears,
    fee: d.consultationFee ?? d.fee ?? d.fees,
    available: d.isAvailable ?? d.available ?? true,
    photo: d.image || d.photo || d.profileImage || u.avatar,
    rating: d.rating || d.averageRating || 5,
  };
};

const normalizeReview = (r) => {
  const p = r.patient || r.user || r.patientId || {};
  const d = r.doctor || r.doctorId || {};

  const patientName =
    typeof p === "string"
      ? p
      : p.fullName ||
        p.name ||
        (p.user ? p.user.fullName || p.user.name : "") ||
        r.patientName ||
        r.userName ||
        "Verified Patient";

  const doctorName =
    typeof d === "string"
      ? d
      : d.fullName ||
        d.name ||
        r.doctorName ||
        (d.user ? d.user.fullName || d.user.name : "") ||
        "Hospital Specialist";

  const avatar =
    (typeof p === "object" && (p.avatar || p.user?.avatar)) || r.avatar || null;

  const text =
    r.comment ||
    r.feedback ||
    r.review ||
    r.message ||
    r.text ||
    r.description ||
    "";
  const rating = Number(r.rating || r.stars || r.score || 5);

  return {
    id: r._id || r.id || Math.random(),
    patientName,
    doctorName: /^dr\.?\s/i.test(doctorName) ? doctorName : `Dr. ${doctorName}`,
    avatar,
    text,
    rating: isNaN(rating) ? 5 : Math.min(Math.max(rating, 1), 5),
    createdAt: r.updatedAt || r.createdAt || r.date || null,
  };
};

const deptIcon = (name = "") => {
  const n = name.toLowerCase();
  if (n.includes("cardio")) return Heart;
  if (n.includes("neuro")) return Brain;
  if (n.includes("ortho")) return Bone;
  if (n.includes("pedia") || n.includes("child")) return Baby;
  if (n.includes("eye") || n.includes("ophthal")) return Eye;
  if (n.includes("derma") || n.includes("skin")) return Droplets;
  if (n.includes("patho") || n.includes("lab")) return Microscope;
  if (n.includes("radio")) return Scan;
  return Stethoscope;
};

const initials = (name = "") =>
  name
    .replace(/^dr\.?\s/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

const FACILITIES = [
  {
    icon: Activity,
    title: "ICU & Emergency",
    text: "Round-the-clock critical care and emergency response.",
    points: [
      "24/7 trauma team",
      "Ventilator-ready ICU beds",
      "Direct ambulance admission",
    ],
  },
  {
    icon: Microscope,
    title: "Pathology Lab",
    text: "Fast and accurate diagnostic testing.",
    points: [
      "Blood and urine tests",
      "Reports available online",
      "Home sample collection",
    ],
  },
  {
    icon: Scan,
    title: "Radiology",
    text: "Modern imaging with quick reporting.",
    points: ["X-ray and ultrasound", "CT and MRI scans", "Digital reports"],
  },
  {
    icon: Pill,
    title: "Pharmacy",
    text: "On-campus pharmacy for prescribed medicines.",
    points: ["Open 24/7", "Prescription verified", "Generic alternatives"],
  },
  {
    icon: Droplets,
    title: "Blood Bank",
    text: "Safe, screened blood always available.",
    points: ["All blood groups", "Screened donors", "Emergency supply"],
  },
  {
    icon: Ambulance,
    title: "Ambulance",
    text: "Quick response across the city.",
    points: ["GPS tracked vehicles", "Trained paramedics", "24/7 dispatch"],
  },
];

const STEPS = [
  {
    title: "Create your account",
    text: "Register as a patient in less than a minute.",
  },
  {
    title: "Choose a doctor",
    text: "Browse departments and pick a specialist.",
  },
  {
    title: "Book a time slot",
    text: "Select a free slot with live availability.",
  },
  {
    title: "Visit and consult",
    text: "Arrive on time and track visits from your dashboard.",
  },
];

const PORTALS = [
  {
    role: "patient",
    icon: UserPlus,
    title: "Patient",
    points: [
      "Book and cancel appointments",
      "View prescriptions",
      "Track visit history",
    ],
    dash: "/patient/dashboard",
  },
  {
    role: "doctor",
    icon: Stethoscope,
    title: "Doctor",
    points: [
      "Today's appointment queue",
      "Confirm or reschedule",
      "Review patient history",
    ],
    dash: "/doctor/dashboard",
  },
  {
    role: "admin",
    icon: UserCog,
    title: "Admin",
    points: [
      "Manage doctors and departments",
      "Monitor hospital activity",
      "Control users and roles",
    ],
    dash: "/admin/dashboard",
  },
];

const FeatureCard = ({
  icon: Icon,
  title,
  description,
  colorClass = "text-emerald-700",
}) => (
  <div className="group bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-xl hover:border-emerald-400 hover:-translate-y-1.5 transition-all duration-300 text-left relative overflow-hidden">
    <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
    <div className="relative z-10">
      <div className="w-11 h-11 bg-emerald-50/80 rounded-xl flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:scale-110 transition-all duration-300 shadow-xs">
        <Icon
          className={`w-5 h-5 ${colorClass} group-hover:text-white transition-colors duration-300`}
        />
      </div>
      <h3 className="text-xs sm:text-sm font-bold text-slate-800 mb-1 group-hover:text-emerald-700 transition-colors">
        {title}
      </h3>
      <p className="text-xs text-slate-500 leading-relaxed font-medium">
        {description}
      </p>
    </div>
  </div>
);

const StatBadge = ({ value, label, icon: Icon }) => (
  <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/70 p-3.5 rounded-xl hover:bg-emerald-50/50 hover:border-emerald-200 transition-all duration-300">
    <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-lg">
      <Icon className="w-4 h-4" />
    </div>
    <div className="text-left">
      <p className="text-base font-bold text-slate-800 leading-none mb-0.5">
        {value}
      </p>
      <p className="text-[11px] font-semibold text-slate-500">{label}</p>
    </div>
  </div>
);

const SectionHeader = ({ badge, title, subtitle }) => (
  <div className="text-center space-y-1.5">
    <span className="inline-block px-3 py-1 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-full text-xs font-bold shadow-2xs">
      {badge}
    </span>
    <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight">
      {title}
    </h2>
    {subtitle && (
      <p className="text-xs sm:text-sm text-slate-500 font-medium max-w-xl mx-auto">
        {subtitle}
      </p>
    )}
  </div>
);

const SkeletonCards = ({ count = 4 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className="bg-white border border-slate-200/80 rounded-2xl p-5 animate-pulse space-y-3"
      >
        <div className="w-11 h-11 bg-slate-100 rounded-xl" />
        <div className="h-3 bg-slate-100 rounded w-2/3" />
        <div className="h-3 bg-slate-100 rounded w-1/2" />
      </div>
    ))}
  </div>
);

const EmptyState = ({ text }) => (
  <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-xs sm:text-sm font-medium text-slate-500">
    {text}
  </div>
);

const REVIEWS_PER_PAGE = 12;

const Home = () => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const [activeDept, setActiveDept] = useState("all");
  const [search, setSearch] = useState("");
  const [showAllDoctors, setShowAllDoctors] = useState(false);
  const [openFacility, setOpenFacility] = useState(null);
  const [reviewPage, setReviewPage] = useState(1);
  const [notice, setNotice] = useState("");

  // Fetch real patient reviews from backend database (latest first)
  useEffect(() => {
    let alive = true;

    const loadReviews = async () => {
      try {
        setReviewsLoading(true);
        let response = null;

        if (reviewAPI && typeof reviewAPI.getAllReviews === "function") {
          response = await reviewAPI.getAllReviews();
        } else if (patientAPI && typeof patientAPI.getReviews === "function") {
          response = await patientAPI.getReviews();
        }

        if (response && alive) {
          const rawReviews = pickList(response, "reviews");
          const cleanReviews = rawReviews
            .map(normalizeReview)
            .filter((r) => r.text && r.text.trim().length > 0)
            .sort(
              (a, b) =>
                new Date(b.createdAt || 0).getTime() -
                new Date(a.createdAt || 0).getTime(),
            );

          setReviews(cleanReviews);
          setReviewPage(1);
        }
      } catch (error) {
        console.error("Reviews loading error:", error);
        if (alive) {
          setReviews([]);
        }
      } finally {
        if (alive) {
          setReviewsLoading(false);
        }
      }
    };

    loadReviews();

    return () => {
      alive = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    let alive = true;

    const loadHomeData = async () => {
      setLoading(true);
      setError("");

      try {
        const docRes = await patientAPI.getDoctors();
        if (!alive) return;

        const doctorList = pickList(docRes, "doctors").map(normalizeDoctor);
        setDoctors(doctorList);

        const departmentMap = new Map();
        doctorList.forEach((doctor) => {
          const departmentName = String(doctor.departmentName || "").trim();
          if (!departmentName) return;

          const departmentId = String(doctor.departmentId || departmentName);
          if (!departmentMap.has(departmentId)) {
            departmentMap.set(departmentId, {
              id: departmentId,
              name: departmentName,
              description: "",
            });
          }
        });
        setDepartments(Array.from(departmentMap.values()));
      } catch (err) {
        console.error("Home data load failed:", err);
        if (alive) {
          setDoctors([]);
          setDepartments([]);
          setError(
            err?.response?.data?.message ||
              err?.message ||
              "Could not load data.",
          );
        }
      } finally {
        if (alive) setLoading(false);
      }
    };

    loadHomeData();
    return () => {
      alive = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(""), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const scrollTo = useCallback((id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const getDashboardPath = () => {
    if (user?.role === "patient") return "/patient/dashboard";
    if (user?.role === "doctor") return "/doctor/dashboard";
    if (user?.role === "admin") return "/admin/dashboard";
    return "/";
  };

  const pickDepartment = (id) => {
    setActiveDept(id);
    setShowAllDoctors(true);
    scrollTo("doctors-section");
  };

  const handleBook = (doctor) => {
    if (!isAuthenticated) {
      navigate(ROUTES.login, {
        state: { from: ROUTES.bookAppointment, doctorId: doctor.id },
      });
      return;
    }
    if (user?.role !== "patient") {
      setNotice("Only patient accounts can book appointments.");
      return;
    }
    navigate(`${ROUTES.bookAppointment}?doctor=${doctor.id}`);
  };

  const doctorCount = (dep) =>
    doctors.filter(
      (d) => d.departmentId === dep.id || d.departmentName === dep.name,
    ).length;

  const filteredDoctors = useMemo(() => {
    const q = search.trim().toLowerCase();
    return doctors.filter((d) => {
      const inDept =
        activeDept === "all" ||
        d.departmentId === activeDept ||
        d.departmentName === departments.find((x) => x.id === activeDept)?.name;
      const inSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        String(d.specialization).toLowerCase().includes(q);
      return inDept && inSearch;
    });
  }, [doctors, departments, activeDept, search]);

  const visibleDoctors = showAllDoctors
    ? filteredDoctors
    : filteredDoctors.slice(0, 8);
  const retry = () => setReloadKey((k) => k + 1);

  // Pagination calculations for 6-card review box
  const totalReviewPages = Math.max(
    1,
    Math.ceil(reviews.length / REVIEWS_PER_PAGE),
  );
  const paginatedReviews = useMemo(() => {
    const start = (reviewPage - 1) * REVIEWS_PER_PAGE;
    return reviews.slice(start, start + REVIEWS_PER_PAGE);
  }, [reviews, reviewPage]);

  const ErrorBox = () => (
    <div className="bg-white border border-red-200 rounded-2xl p-6 text-center space-y-3">
      <p className="text-xs sm:text-sm font-semibold text-red-600">{error}</p>
      <button
        onClick={retry}
        className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-2 rounded-xl font-bold text-xs transition-all duration-300 cursor-pointer"
      >
        <RefreshCw className="w-3.5 h-3.5" /> Try again
      </button>
    </div>
  );

  return (
    <div className="w-full min-h-screen bg-slate-50/70 pb-16 font-sans">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-12">
        <div className="w-full bg-emerald-700 text-white rounded-3xl p-6 sm:p-10 shadow-lg hover:shadow-2xl transition-shadow duration-500 relative overflow-hidden group">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center relative z-10">
            <div className="md:col-span-7 space-y-4 text-left">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20 hover:bg-white/20 transition-all duration-300">
                <ShieldCheck className="w-4 h-4 text-emerald-300" />
                <span className="text-xs font-semibold text-emerald-100">
                  {isAuthenticated
                    ? `Welcome back, ${user?.fullName || user?.name || "User"}`
                    : "Trusted Hospital Healthcare System"}
                </span>
              </div>

              <h1 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                Modern Digital Healthcare & Doctor Scheduling
              </h1>
              <p className="text-emerald-100/90 text-xs sm:text-sm font-medium leading-relaxed max-w-xl">
                Explore specialist doctors, hospital facilities, modern care
                services, and digital appointment booking.
              </p>

              <div className="pt-2 flex flex-wrap gap-3">
                {isAuthenticated ? (
                  <Link
                    to={getDashboardPath()}
                    className="bg-white hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center gap-2 cursor-pointer"
                  >
                    <span>Go to Dashboard</span>
                    <ArrowRight className="w-4 h-4 text-emerald-700 group-hover:translate-x-1 transition-transform" />
                  </Link>
                ) : (
                  <>
                    <button
                      onClick={() => scrollTo("departments-section")}
                      className="bg-white hover:bg-emerald-50 text-slate-800 hover:text-emerald-800 px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 flex items-center gap-2 cursor-pointer"
                    >
                      <span>Explore Hospital Services</span>
                      <Search className="w-4 h-4 text-emerald-700" />
                    </button>
                    <Link
                      to={ROUTES.login}
                      className="bg-white/15 hover:bg-white/25 text-white border border-white/20 hover:border-white/40 px-5 py-2.5 rounded-xl font-semibold text-xs sm:text-sm transition-all duration-300 cursor-pointer hover:scale-105 flex items-center gap-2"
                    >
                      <span>Sign In / Book</span>
                    </Link>
                  </>
                )}
              </div>

              {!loading && !error && (
                <div className="flex flex-wrap gap-6 pt-3">
                  <div>
                    <p className="text-xl font-bold leading-none">
                      {doctors.length}
                    </p>
                    <p className="text-[11px] text-emerald-100/80 font-semibold mt-1">
                      Doctors
                    </p>
                  </div>
                  <div>
                    <p className="text-xl font-bold leading-none">
                      {departments.length}
                    </p>
                    <p className="text-[11px] text-emerald-100/80 font-semibold mt-1">
                      Departments
                    </p>
                  </div>
                  <div>
                    <p className="text-xl font-bold leading-none">24/7</p>
                    <p className="text-[11px] text-emerald-100/80 font-semibold mt-1">
                      Emergency care
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="md:col-span-5 flex justify-center md:justify-end">
              <div className="relative w-full max-w-xs sm:max-w-sm group/img">
                <div className="overflow-hidden rounded-3xl shadow-xl border-2 border-white/20 bg-emerald-900/40 transform group-hover/img:scale-[1.02] transition-transform duration-500">
                  <img
                    src="/images/hospital1.png"
                    alt="Hospital Operations"
                    className="w-full h-64 sm:h-72 lg:h-80 object-cover object-center group-hover/img:scale-105 transition-transform duration-700"
                    onError={(e) => {
                      e.target.src = "/images/hospital.png";
                    }}
                  />
                </div>
                <div className="absolute -bottom-3 -left-3 bg-white text-slate-800 px-4 py-3 rounded-2xl text-xs font-bold shadow-xl flex items-center gap-3 border border-slate-100 hover:scale-105 transition-transform duration-300">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <div>
                    <p className="text-[11px] text-slate-800 leading-tight font-bold">
                      24/7 Hospital Care
                    </p>
                    <p className="text-[9px] text-slate-400 font-normal mt-0.5">
                      Verified Doctors & Emergency Services
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -right-16 -bottom-16 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none group-hover:bg-white/20 transition-all duration-500" />
        </div>

        {notice && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-emerald-800 text-white px-5 py-3 rounded-xl text-xs font-semibold shadow-xl">
            {notice}
          </div>
        )}

        <div className="space-y-6">
          <SectionHeader
            badge="Why Choose Us"
            title="Comprehensive Hospital Management Solutions"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <FeatureCard
              icon={Users}
              title="Doctor Management"
              description="Configure schedules, departments, and consultation rates efficiently."
            />
            <FeatureCard
              icon={UserPlus}
              title="Patient Services"
              description="Streamlined patient appointment requests, consultations, and history."
            />
            <FeatureCard
              icon={Calendar}
              title="Real-Time Slots"
              description="Automated slot conflict detection and live doctor availability."
            />
            <FeatureCard
              icon={BarChart3}
              title="System Insights"
              description="Track hospital patient volume, queues, and performance metrics."
            />
          </div>
        </div>

        <div id="departments-section" className="space-y-6 scroll-mt-24">
          <SectionHeader
            badge="Our Departments"
            title="Specialised Care Under One Roof"
            subtitle="Select a department to see its doctors."
          />
          {loading ? (
            <SkeletonCards count={4} />
          ) : error ? (
            <ErrorBox />
          ) : departments.length === 0 ? (
            <EmptyState text="No departments have been added yet." />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {departments.map((dep) => {
                const Icon = deptIcon(dep.name);
                const active = activeDept === dep.id;
                return (
                  <button
                    key={dep.id}
                    onClick={() => pickDepartment(dep.id)}
                    className={`group text-left bg-white border rounded-2xl p-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 cursor-pointer ${active ? "border-emerald-500 ring-2 ring-emerald-200" : "border-slate-200/80 hover:border-emerald-400"}`}
                  >
                    <div className="w-11 h-11 bg-emerald-50/80 rounded-xl flex items-center justify-center mb-3 group-hover:bg-emerald-600 group-hover:scale-110 transition-all duration-300">
                      <Icon className="w-5 h-5 text-emerald-700 group-hover:text-white transition-colors duration-300" />
                    </div>
                    <h3 className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-emerald-700 transition-colors">
                      {dep.name}
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-1">
                      {doctorCount(dep)}{" "}
                      {doctorCount(dep) === 1 ? "doctor" : "doctors"}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div id="doctors-section" className="space-y-6 scroll-mt-24">
          <SectionHeader
            badge="Meet Our Doctors"
            title="Experienced Specialists You Can Book Online"
          />
          {!loading && !error && (
            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setActiveDept("all")}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all duration-300 cursor-pointer ${activeDept === "all" ? "bg-emerald-700 text-white border-emerald-700" : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400"}`}
                >
                  All
                </button>
                {departments.map((dep) => (
                  <button
                    key={dep.id}
                    onClick={() => setActiveDept(dep.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all duration-300 cursor-pointer ${activeDept === dep.id ? "bg-emerald-700 text-white border-emerald-700" : "bg-white text-slate-700 border-slate-200 hover:border-emerald-400"}`}
                  >
                    {dep.name}
                  </button>
                ))}
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search doctor or speciality"
                  className="w-full pl-9 pr-3 py-2 text-xs font-medium bg-white border border-slate-200 rounded-xl outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>
            </div>
          )}

          {loading ? (
            <SkeletonCards count={4} />
          ) : error ? (
            <ErrorBox />
          ) : filteredDoctors.length === 0 ? (
            <EmptyState text="No doctors match your search." />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {visibleDoctors.map((doc) => (
                  <div
                    key={doc.id}
                    className="group bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-xl hover:border-emerald-400 hover:-translate-y-1.5 transition-all duration-300 text-left"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      {doc.photo ? (
                        <img
                          src={doc.photo}
                          alt={doc.name}
                          className="w-14 h-14 rounded-full object-cover border border-slate-200"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-emerald-700 to-emerald-500 text-white flex items-center justify-center font-bold text-base">
                          {initials(doc.name)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <h3 className="text-xs sm:text-sm font-bold text-slate-800 truncate group-hover:text-emerald-700 transition-colors">
                          {doc.name}
                        </h3>
                        <p className="text-xs text-slate-500 font-medium truncate">
                          {doc.specialization}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-2 mb-4">
                      {doc.experience != null && (
                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600">
                          {doc.experience} yrs exp
                        </span>
                      )}
                      {doc.fee != null && (
                        <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-slate-600">
                          ₹{doc.fee}
                        </span>
                      )}
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${doc.available ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-slate-100 border-slate-200 text-slate-500"}`}
                      >
                        {doc.available ? "Available" : "Unavailable"}
                      </span>
                    </div>
                    <button
                      onClick={() => handleBook(doc)}
                      disabled={!doc.available}
                      className="w-full bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-300 disabled:cursor-not-allowed text-white px-4 py-2 rounded-xl font-bold text-xs shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer flex items-center justify-center gap-2"
                    >
                      <Calendar className="w-3.5 h-3.5" /> Book Appointment
                    </button>
                  </div>
                ))}
              </div>
              {filteredDoctors.length > 8 && (
                <div className="text-center">
                  <button
                    onClick={() => setShowAllDoctors((s) => !s)}
                    className="bg-white border border-slate-200 hover:border-emerald-400 text-slate-700 hover:text-emerald-800 px-5 py-2 rounded-xl font-bold text-xs transition-all duration-300 cursor-pointer"
                  >
                    {showAllDoctors
                      ? "Show fewer doctors"
                      : `Show all ${filteredDoctors.length} doctors`}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="space-y-6">
          <SectionHeader
            badge="Facilities & Services"
            title="Everything a Patient Needs, Inside One Campus"
            subtitle="Tap a card to see what is included."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FACILITIES.map((f, i) => {
              const open = openFacility === i;
              return (
                <button
                  key={f.title}
                  onClick={() => setOpenFacility(open ? null : i)}
                  className={`group text-left bg-white border rounded-2xl p-5 shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer ${open ? "border-emerald-500" : "border-slate-200/80 hover:border-emerald-400"}`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 ${open ? "bg-emerald-600" : "bg-emerald-50/80 group-hover:bg-emerald-600"}`}
                    >
                      <f.icon
                        className={`w-5 h-5 transition-colors duration-300 ${open ? "text-white" : "text-emerald-700 group-hover:text-white"}`}
                      />
                    </div>
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-slate-800">
                        {f.title}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium mt-1">
                        {f.text}
                      </p>
                    </div>
                  </div>
                  {open && (
                    <ul className="mt-4 pt-3 border-t border-slate-100 space-y-1.5">
                      {f.points.map((p) => (
                        <li
                          key={p}
                          className="flex items-center gap-2 text-xs font-semibold text-slate-700"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          {p}
                        </li>
                      ))}
                    </ul>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-6">
          <SectionHeader
            badge="How It Works"
            title="Four Simple Steps from Home"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((s, i) => (
              <div
                key={s.title}
                className="group bg-white border border-slate-200/80 rounded-2xl p-5 shadow-xs hover:shadow-xl hover:border-emerald-400 hover:-translate-y-1.5 transition-all duration-300 text-left"
              >
                <div className="w-9 h-9 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold text-sm mb-3 group-hover:scale-110 transition-transform duration-300">
                  {i + 1}
                </div>
                <h3 className="text-xs sm:text-sm font-bold text-slate-800 mb-1">
                  {s.title}
                </h3>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">
                  {s.text}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <SectionHeader
            badge="Portals"
            title="Login to Your Portal"
            subtitle="Separate, secure access for every role."
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PORTALS.map((p) => {
              const mine = isAuthenticated && user?.role === p.role;
              const other = isAuthenticated && user?.role !== p.role;
              return (
                <div
                  key={p.role}
                  className={`group bg-white border rounded-2xl p-6 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 text-left ${mine ? "border-emerald-500" : "border-slate-200/80 hover:border-emerald-400"}`}
                >
                  <div className="w-11 h-11 bg-emerald-50/80 rounded-xl flex items-center justify-center mb-3 group-hover:bg-emerald-600 transition-all duration-300">
                    <p.icon className="w-5 h-5 text-emerald-700 group-hover:text-white transition-colors duration-300" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 mb-2">
                    {p.title} Portal
                  </h3>
                  <ul className="space-y-1.5 mb-5">
                    {p.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-center gap-2 text-xs font-semibold text-slate-600"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {pt}
                      </li>
                    ))}
                  </ul>
                  {mine ? (
                    <Link
                      to={p.dash}
                      className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2 rounded-xl font-bold text-xs transition-all duration-300"
                    >
                      Open dashboard <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  ) : other ? (
                    <span className="inline-block bg-slate-100 text-slate-500 px-5 py-2 rounded-xl font-bold text-xs">
                      Signed in as {user?.role}
                    </span>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      <Link
                        to={ROUTES.login}
                        state={{ role: p.role }}
                        className="inline-flex items-center gap-2 bg-emerald-700 hover:bg-emerald-800 text-white px-5 py-2 rounded-xl font-bold text-xs transition-all duration-300"
                      >
                        <LogIn className="w-3.5 h-3.5" /> {p.title} login
                      </Link>
                      {p.role === "patient" && (
                        <Link
                          to={ROUTES.register}
                          className="inline-flex items-center bg-white border border-slate-200 hover:border-emerald-400 text-slate-700 px-5 py-2 rounded-xl font-bold text-xs transition-all duration-300"
                        >
                          Register
                        </Link>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* About Us Section */}
        <div
          id="about-section"
          className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all duration-300 relative overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-5 text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-50 border border-emerald-200 rounded-full">
                <Building2 className="w-3.5 h-3.5 text-emerald-700" />
                <span className="text-xs font-bold text-emerald-800">
                  About Our Hospital Management System
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800 tracking-tight leading-snug">
                Empowering Patients and Healthcare Teams with Modern Digital
                Solutions
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                Our Hospital Management System is designed to make healthcare
                interactions seamless, transparent, and secure. Whether you are
                a first-time visitor or a registered patient, our platform
                allows you to conveniently explore hospital departments, verify
                real-time doctor availability, check consultation schedules, and
                manage medical workflows with complete confidence.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {[
                  "Centralized Doctor & Patient Records",
                  "Automated Queue & Slot Management",
                  "Role-Based Secure Access",
                  "Real-Time Operational Analytics",
                ].map((t) => (
                  <div key={t} className="flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="text-xs font-semibold text-slate-700">
                      {t}
                    </span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-3">
                <StatBadge
                  value={loading ? "..." : doctors.length}
                  label="Registered Doctors"
                  icon={Stethoscope}
                />
                <StatBadge
                  value={loading ? "..." : departments.length}
                  label="Departments"
                  icon={Activity}
                />
                <StatBadge value="24/7" label="Emergency Care" icon={Award} />
              </div>
            </div>
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full bg-gradient-to-br from-emerald-900 to-slate-900 rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group/card border border-emerald-800/40 hover:scale-[1.01] transition-transform duration-300">
                <div className="space-y-4 relative z-10 text-left">
                  <div className="w-12 h-12 bg-emerald-500/20 backdrop-blur-md rounded-xl flex items-center justify-center border border-emerald-400/30">
                    <HeartPulse className="w-6 h-6 text-emerald-400 animate-pulse" />
                  </div>
                  <h3 className="text-lg font-bold text-white">
                    Our Core Mission
                  </h3>
                  <p className="text-xs text-emerald-100/80 leading-relaxed">
                    Connecting patients directly to healthcare specialists,
                    streamlining hospital workflows, and ensuring zero waiting
                    hassle.
                  </p>
                  <div className="pt-2 border-t border-emerald-800/60 flex items-center justify-between text-xs text-emerald-200/90 font-semibold">
                    <span>Secure Healthcare Standard</span>
                    <span className="flex items-center gap-1 text-emerald-400">
                      Active Shield <ShieldCheck className="w-4 h-4 inline" />
                    </span>
                  </div>
                </div>
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl group-hover/card:bg-emerald-500/20 transition-all duration-500" />
              </div>
            </div>
          </div>
        </div>

        {/* Real Patient Reviews Section (Compact Full-Width 6-Card Grid + Emerald Hover Border) */}
        <section className="w-full bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-8 shadow-sm hover:shadow-xl hover:border-emerald-300 transition-all duration-300">
          <div className="space-y-6">
            {/* Compact Centered Header */}
            <div className="text-center max-w-xl mx-auto space-y-1.5">
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                What patients say about{" "}
                <span className="text-emerald-700">MediCare</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 font-medium leading-relaxed">
                MediCare works with certified and experienced doctors who
                prioritize patient-centered care.
              </p>
            </div>

            {reviewsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {Array.from({ length: 12 }).map((_, n) => (
                  <div
                    key={n}
                    className="bg-[#f6f7f9] rounded-2xl p-5 animate-pulse space-y-4"
                  >
                    <div className="w-6 h-5 bg-slate-200/80 rounded" />
                    <div className="space-y-2">
                      <div className="h-3 bg-slate-200/80 rounded w-full" />
                      <div className="h-3 bg-slate-200/80 rounded w-5/6" />
                      <div className="h-3 bg-slate-200/80 rounded w-3/5" />
                    </div>
                    <div className="pt-3 border-t border-slate-200/70 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-200/80" />
                      <div className="space-y-1.5 flex-1">
                        <div className="h-3 bg-slate-200/80 rounded w-24" />
                        <div className="h-2.5 bg-slate-200/80 rounded w-20" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : reviews.length > 0 ? (
              <>
                {/* 12 Reviews Box Grid (6 Columns x 2 Rows) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
                  {paginatedReviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="group bg-[#f6f7f9] hover:bg-white rounded-2xl border border-transparent hover:border-emerald-300 p-4 flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:-translate-y-1 text-left"
                    >
                      {/* Top Double Quote & Real Review Text */}
                      <div className="space-y-2.5">
                        <svg
                          className="w-6 h-6 text-slate-300 group-hover:text-emerald-200 transition-colors"
                          viewBox="0 0 32 32"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M10 8c-3.3 0-6 2.7-6 6v10h10V14H8c0-1.1.9-2 2-2V8zm14 0c-3.3 0-6 2.7-6 6v10h10V14h-6c0-1.1.9-2 2-2V8z" />
                        </svg>

                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal line-clamp-4">
                          {rev.text}
                        </p>
                      </div>

                      {/* Bottom Divider + Patient Avatar, Name & Stars */}
                      <div className="mt-5 pt-3.5 border-t border-slate-200/80 flex items-center gap-3">
                        {rev.avatar ? (
                          <img
                            src={rev.avatar}
                            alt={rev.patientName}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-emerald-700 text-white font-bold text-xs flex items-center justify-center shrink-0">
                            {initials(rev.patientName) || "P"}
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                            {rev.patientName}
                          </p>
                          <div className="flex items-center gap-0.5 mt-0.5">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                className={`w-3.5 h-3.5 ${
                                  star <= rev.rating
                                    ? "text-amber-400 fill-amber-400"
                                    : "text-slate-300 fill-slate-200"
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {reviews.length > REVIEWS_PER_PAGE && (
                  <div className="flex items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      aria-label="Previous reviews page"
                      onClick={() =>
                        setReviewPage((prev) => Math.max(1, prev - 1))
                      }
                      disabled={reviewPage === 1}
                      className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-400 hover:text-emerald-700 active:scale-95 text-slate-700 flex items-center justify-center shadow-2xs transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <span className="px-3 py-1 rounded-full bg-slate-100 text-xs font-semibold text-slate-600">
                      Page{" "}
                      <strong className="text-emerald-700">{reviewPage}</strong>{" "}
                      of{" "}
                      <strong className="text-slate-800">
                        {totalReviewPages}
                      </strong>
                    </span>

                    <button
                      type="button"
                      aria-label="Next reviews page"
                      onClick={() =>
                        setReviewPage((prev) =>
                          Math.min(totalReviewPages, prev + 1),
                        )
                      }
                      disabled={reviewPage === totalReviewPages}
                      className="w-9 h-9 rounded-full border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-400 hover:text-emerald-700 active:scale-95 text-slate-700 flex items-center justify-center shadow-2xs transition-all disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-[#f6f7f9] border border-dashed border-slate-300 rounded-2xl p-6 text-center space-y-1.5">
                <MessageSquare className="w-5 h-5 text-slate-400 mx-auto" />
                <p className="text-xs sm:text-sm font-semibold text-slate-700">
                  No real reviews submitted yet.
                </p>
                <p className="text-[11px] text-slate-500">
                  Log in to your Patient Dashboard and click "Write Review" to
                  share your experience.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
