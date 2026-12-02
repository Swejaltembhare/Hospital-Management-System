import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import {
  BarChart3,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  Users,
  Building2,
  PieChart as PieChartIcon,
  Stethoscope,
} from "lucide-react";
import { adminAPI } from "../../services/api";
import toast from "react-hot-toast";

const Analytics = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [appointmentTrend, setAppointmentTrend] = useState([]);
  const [patientRegistration, setPatientRegistration] = useState([]);
  const [departmentData, setDepartmentData] = useState([]);
  const [appointmentStatus, setAppointmentStatus] = useState([]);
  const [doctorPerformance, setDoctorPerformance] = useState([]);

  const COLORS = [
    "#047857",
    "#10b981",
    "#0d9488", 
    "#0284c7",
    "#f59e0b",
    "#e11d48",
  ];

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const extractArray = (settledResult) => {
    if (settledResult.status !== "fulfilled" || !settledResult.value) return [];
    const payload = settledResult.value.data ?? settledResult.value;
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload.data)) return payload.data;
    return [];
  };

  const fetchAnalyticsData = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const results = await Promise.allSettled([
        adminAPI.getAppointmentTrend?.(),
        adminAPI.getPatientRegistration?.(),
        adminAPI.getDepartmentData?.(),
        adminAPI.getAppointmentStatus?.(),
        adminAPI.getDoctorPerformance?.(),
      ]);

      const allFailed = results.every((r) => r.status === "rejected");
      if (allFailed) {
        throw new Error("All analytics endpoints failed");
      }

      setAppointmentTrend(extractArray(results[0]));
      setPatientRegistration(extractArray(results[1]));
      setDepartmentData(extractArray(results[2]));
      setAppointmentStatus(extractArray(results[3]));
      setDoctorPerformance(extractArray(results[4]));
    } catch (err) {
      console.error("Error fetching analytics:", err);
      setError("Failed to load analytics data. Please try again later.");
      toast.error("Failed to load analytics data");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const tooltipStyle = {
    backgroundColor: "#ffffff",
    borderRadius: "12px",
    border: "1px solid #e2e8f0",
    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.08)",
    fontSize: "12px",
    fontWeight: 600,
  };

  if (loading) {
    return (
      <div className="w-full flex items-center justify-center h-80 sm:h-96 bg-white rounded-2xl sm:rounded-3xl border border-slate-100 shadow-xs font-sans">
        <div className="text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-700 mx-auto" />
          <p className="mt-3 text-xs sm:text-sm font-semibold text-slate-500">
            Loading analytics data...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full bg-white border border-rose-200 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-center shadow-xs font-sans space-y-3">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
        <p className="text-sm font-semibold text-rose-600">{error}</p>
        <button
          type="button"
          onClick={() => fetchAnalyticsData(true)}
          className="px-4 py-2 bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-emerald-800 transition cursor-pointer shadow-xs"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full space-y-5 sm:space-y-6 font-sans"
    >
      <div className="w-full flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
            <BarChart3 size={20} />
          </div>
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
              Analytics Overview
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Hospital growth, department load, and doctor metrics
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchAnalyticsData(true)}
          disabled={refreshing}
          className="px-4 py-2 text-xs sm:text-sm bg-white hover:bg-emerald-50 text-emerald-700 border border-slate-200 hover:border-emerald-300 rounded-xl transition-all duration-200 font-bold flex items-center gap-2 shadow-2xs hover:shadow-sm cursor-pointer disabled:opacity-60"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin text-emerald-700" : ""}
          />
          <span>{refreshing ? "Refreshing..." : "Refresh Data"}</span>
        </button>
      </div>

      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-5 sm:gap-6">
        <div className="group bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-800 group-hover:text-emerald-800 transition-colors flex items-center gap-2">
              <TrendingUp size={17} className="text-emerald-600 shrink-0" />
              Appointment Trend
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">
              Monthly
            </span>
          </div>
          <div className="w-full h-[240px] sm:h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={appointmentTrend}
                margin={{ top: 5, right: 12, left: -16, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Line
                  type="monotone"
                  dataKey="appointments"
                  stroke="#047857"
                  strokeWidth={2.5}
                  dot={{ fill: "#047857", strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6, fill: "#10b981" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="group bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-800 group-hover:text-emerald-800 transition-colors flex items-center gap-2">
              <Users size={17} className="text-emerald-600 shrink-0" />
              Patient Registration
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">
              Growth
            </span>
          </div>
          <div className="w-full h-[240px] sm:h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={patientRegistration}
                margin={{ top: 5, right: 12, left: -16, bottom: 5 }}
              >
                <defs>
                  <linearGradient id="patientGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Area
                  type="monotone"
                  dataKey="patients"
                  stroke="#059669"
                  strokeWidth={2.5}
                  fill="url(#patientGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="group bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-800 group-hover:text-emerald-800 transition-colors flex items-center gap-2">
              <Building2 size={17} className="text-emerald-600 shrink-0" />
              Patients by Department
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">
              Distribution
            </span>
          </div>
          <div className="w-full h-[240px] sm:h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={departmentData}
                margin={{ top: 5, right: 12, left: -16, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="department" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="patients"
                  fill="#0d9488"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="group bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-800 group-hover:text-emerald-800 transition-colors flex items-center gap-2">
              <PieChartIcon size={17} className="text-emerald-600 shrink-0" />
              Appointment Status
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">
              Breakdown
            </span>
          </div>
          <div className="w-full h-[250px] sm:h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={appointmentStatus}
                  cx="50%"
                  cy="45%"
                  innerRadius={45}
                  outerRadius={78}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {appointmentStatus.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} />
                <Legend
                  verticalAlign="bottom"
                  height={32}
                  iconType="circle"
                  wrapperStyle={{ fontSize: "11px", fontWeight: 600 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="group w-full bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 hover:-translate-y-1 transition-all duration-300 min-w-0">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-800 group-hover:text-emerald-800 transition-colors flex items-center gap-2">
            <Stethoscope size={17} className="text-emerald-600 shrink-0" />
            Doctor Performance
          </h3>
          <span className="text-[11px] font-semibold text-slate-400">
            Patients vs Appointments
          </span>
        </div>
        <div className="w-full h-[260px] sm:h-[280px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={doctorPerformance}
              layout="vertical"
              margin={{ top: 5, right: 16, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis type="number" stroke="#64748b" fontSize={11} />
              <YAxis
                dataKey="name"
                type="category"
                stroke="#64748b"
                fontSize={11}
                width={90}
              />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend
                iconType="circle"
                wrapperStyle={{ fontSize: "12px", fontWeight: 600 }}
              />
              <Bar
                dataKey="patients"
                name="Patients"
                fill="#047857"
                radius={[0, 6, 6, 0]}
              />
              <Bar
                dataKey="appointments"
                name="Appointments"
                fill="#0284c7"
                radius={[0, 6, 6, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </motion.div>
  );
};

export default Analytics;