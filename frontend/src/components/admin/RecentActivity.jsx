import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import {
  UserPlus,
  Stethoscope,
  Calendar,
  XCircle,
  Pill,
  Building2,
  Clock,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  RefreshCw,
  ChevronRight,
  FileText,
  Settings,
} from "lucide-react";
import { adminAPI } from "../../services/api";
import toast from "react-hot-toast";

const RecentActivity = () => {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    fetchActivities();
  }, [filter]);

  const fetchActivities = async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const params = {
        limit: 10,
        ...(filter !== "all" && { type: filter }),
      };

      const response = await adminAPI.getActivities(params);

      const payload = response?.data ?? response;

      const normalizedList = Array.isArray(payload)
        ? payload
        : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.activities)
            ? payload.activities
            : Array.isArray(payload?.data?.activities)
              ? payload.data.activities
              : [];

      console.log("Recent Activity API Response:", response);
      console.log("Normalized Activities:", normalizedList);

      setActivities(normalizedList);
    } catch (err) {
      console.error("Error fetching activities:", err);
      setError("Failed to load activities");
      setActivities([]);
      toast.error("Failed to load recent activity feed");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const resolveType = (activity) => {
    if (activity.type) return activity.type.toLowerCase();

    const action = (activity.action || "").toUpperCase();
    const resource = (activity.resource || "").toUpperCase();

    if (action === "CANCEL") return "cancel";
    if (action === "COMPLETE") return "completed";
    if (resource === "SUPPORT_MESSAGE") return "message";
    if (resource === "SETTINGS") return "settings";
    if (resource) return resource.toLowerCase();
    return "clock";
  };

  const getActivityIcon = (activity) => {
    const type = resolveType(activity);
    const icons = {
      patient: UserPlus,
      user: UserPlus,
      medical_record: FileText,
      doctor: Stethoscope,
      appointment: Calendar,
      cancel: XCircle,
      prescription: Pill,
      department: Building2,
      completed: CheckCircle,
      alert: AlertCircle,
      message: MessageSquare,
      support_message: MessageSquare,
      export: FileText,
      settings: Settings,
    };
    return icons[type] || Clock;
  };

  const getActivityColor = (activity) => {
    const type = resolveType(activity);
    const colors = {
      patient: "bg-emerald-100 text-emerald-700",
      user: "bg-emerald-100 text-emerald-700",
      medical_record: "bg-teal-100 text-teal-700",
      doctor: "bg-sky-100 text-sky-700",
      appointment: "bg-violet-100 text-violet-700",
      cancel: "bg-rose-100 text-rose-700",
      prescription: "bg-amber-100 text-amber-700",
      department: "bg-indigo-100 text-indigo-700",
      completed: "bg-teal-100 text-teal-700",
      alert: "bg-rose-100 text-rose-700",
      message: "bg-cyan-100 text-cyan-700",
      support_message: "bg-cyan-100 text-cyan-700",
      export: "bg-emerald-100 text-emerald-700",
      settings: "bg-slate-200 text-slate-700",
    };
    return colors[type] || "bg-slate-100 text-slate-600";
  };

  const getActivityText = (activity) => {
    if (activity.description) return activity.description;
    if (activity.details) return activity.details;
    if (activity.resourceName) return activity.resourceName;

    const type = resolveType(activity);
    const texts = {
      patient: `New patient ${activity.name || activity.patientName || "User"} registered`,
      doctor: `Dr. ${activity.name || activity.doctorName || "Doctor"} ${activity.action || "updated"}`,
      appointment: `Appointment ${activity.action || "booked"} with Dr. ${activity.doctorName || "Doctor"}`,
      cancel: `Appointment cancelled by ${activity.name || activity.patientName || "Patient"}`,
      prescription: `Prescription ${activity.action || "added"} for ${activity.name || activity.patientName || "Patient"}`,
      department: `Department ${activity.name || ""} modified`,
      completed: `Appointment completed for ${activity.patientName || "Patient"}`,
      alert: `${activity.title || "Alert"}: ${activity.message || ""}`,
      message: `${activity.from || activity.userName || "User"} sent a helpdesk message`,
    };
    return (
      texts[type] ||
      `${activity.action || "System event"} ${activity.resource || ""} performed`.trim()
    );
  };

  const getActivityRoute = (activity) => {
    if (activity.link) return activity.link;
    const type = resolveType(activity);
    if (type === "patient" || type === "user" || type === "medical_record") {
      return "/admin/patients";
    }
    if (type === "doctor") return "/admin/doctors";
    if (type === "appointment" || type === "cancel" || type === "completed") {
      return "/admin/appointments";
    }
    if (type === "message" || type === "support_message") {
      return "/admin/support";
    }
    if (type === "settings") return "/admin/settings";
    return "/admin/audit-logs";
  };

  const getStatusBadge = (status) => {
    if (!status) return null;

    const badges = {
      completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
      complete: "bg-emerald-50 text-emerald-700 border-emerald-200",
      pending: "bg-amber-50 text-amber-700 border-amber-200",
      cancelled: "bg-rose-50 text-rose-700 border-rose-200",
      cancel: "bg-rose-50 text-rose-700 border-rose-200",
      delete: "bg-rose-50 text-rose-700 border-rose-200",
      confirmed: "bg-sky-50 text-sky-700 border-sky-200",
      book: "bg-violet-50 text-violet-700 border-violet-200",
      create: "bg-emerald-50 text-emerald-700 border-emerald-200",
      update: "bg-sky-50 text-sky-700 border-sky-200",
      active: "bg-emerald-50 text-emerald-700 border-emerald-200",
      inactive: "bg-slate-100 text-slate-600 border-slate-200",
    };

    const color =
      badges[status.toLowerCase()] ||
      "bg-slate-100 text-slate-600 border-slate-200";
    return (
      <span
        className={`text-[10px] sm:text-xs font-semibold px-2.5 py-0.5 rounded-full border uppercase ${color}`}
      >
        {status}
      </span>
    );
  };

  const filterOptions = [
    { value: "all", label: "All" },
    { value: "appointment", label: "Appointments" },
    { value: "patient", label: "Patients" },
    { value: "doctor", label: "Doctors" },
    { value: "message", label: "Support" },
  ];

  const formatTime = (timestamp) => {
    if (!timestamp) return "Just now";

    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return "Just now";
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  if (loading && activities.length === 0) {
    return (
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xs border border-slate-100 overflow-hidden font-sans">
        <div className="p-4 sm:p-6 border-b border-slate-100">
          <div className="flex justify-between items-center">
            <div className="h-6 w-36 bg-slate-200 rounded-lg animate-pulse" />
            <div className="h-8 w-24 bg-slate-200 rounded-lg animate-pulse" />
          </div>
        </div>
        <div className="divide-y divide-slate-100">
          {[...Array(5)].map((_, index) => (
            <div key={index} className="p-4 animate-pulse">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 bg-slate-200 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-3/4 bg-slate-200 rounded" />
                  <div className="h-3 w-1/3 bg-slate-200 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xs border border-slate-100 hover:border-rose-200 transition-all p-6 sm:p-8 font-sans">
        <div className="text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
          <p className="text-sm font-semibold text-rose-600">{error}</p>
          <button
            type="button"
            onClick={() => fetchActivities(true)}
            className="px-4 py-2 bg-emerald-700 text-white text-xs sm:text-sm font-semibold rounded-xl hover:bg-emerald-800 transition cursor-pointer shadow-xs"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl sm:rounded-3xl shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 transition-all duration-300 overflow-hidden font-sans"
    >
      {/* Activity Section Header */}
      <div className="p-4 sm:p-6 border-b border-slate-100 bg-slate-50/40">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-xl shrink-0">
              <Clock size={20} />
            </div>
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-extrabold text-slate-900 truncate">
                Recent Activity
              </h3>
              {activities.length > 0 && (
                <p className="text-xs text-slate-500 font-medium">
                  {activities.length} recent events
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => fetchActivities(true)}
              disabled={refreshing}
              className="p-2 hover:bg-emerald-50 text-slate-500 hover:text-emerald-700 rounded-xl border border-transparent hover:border-emerald-200 transition-all cursor-pointer"
              title="Refresh"
              aria-label="Refresh activities"
            >
              <RefreshCw
                size={16}
                className={refreshing ? "animate-spin text-emerald-700" : ""}
              />
            </button>
            <Link
              to="/admin/audit-logs"
              className="text-xs text-emerald-700 font-bold hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1"
            >
              View All
              <ChevronRight size={14} />
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 mt-3.5">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilter(option.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer ${
                filter === option.value
                  ? "bg-emerald-700 text-white shadow-2xs"
                  : "bg-white text-slate-600 border border-slate-200/80 hover:border-emerald-300 hover:text-emerald-700 hover:bg-emerald-50/40"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-slate-100 max-h-[460px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200">
        {activities.length === 0 ? (
          <div className="p-8 sm:p-10 text-center text-slate-400">
            <Clock size={42} className="mx-auto mb-3 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600">
              No recent activities
            </p>
            {filter !== "all" && (
              <p className="text-xs mt-1 text-slate-400">
                Try switching back to "All" filter
              </p>
            )}
          </div>
        ) : (
          activities.map((activity, index) => {
            const Icon = getActivityIcon(activity);
            const colorClass = getActivityColor(activity);
            const destination = getActivityRoute(activity);
            const actorName =
              activity.user || activity.userName || activity.performedBy;
            const badgeStatus = activity.status || activity.action;

            return (
              <motion.div
                key={activity._id || index}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(index * 0.04, 0.4) }}
                onClick={() => navigate(destination)}
                className="group flex items-start gap-3 sm:gap-4 p-3.5 sm:p-4 hover:bg-emerald-50/40 transition-all duration-200 cursor-pointer"
              >
                <div
                  className={`p-2.5 rounded-xl shrink-0 group-hover:scale-110 transition-transform duration-200 ${colorClass}`}
                >
                  <Icon size={18} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-slate-800 group-hover:text-emerald-900 transition-colors leading-snug">
                    {getActivityText(activity)}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-1.5">
                    <span className="text-[11px] text-slate-500 font-medium">
                      {formatTime(
                        activity.createdAt ||
                          activity.time ||
                          activity.timestamp,
                      )}
                    </span>
                    {actorName && (
                      <span className="text-[11px] text-slate-400 truncate max-w-[160px] sm:max-w-none">
                        by {actorName}
                      </span>
                    )}
                    {getStatusBadge(badgeStatus)}
                  </div>
                </div>

                <span className="text-xs text-emerald-700 opacity-0 group-hover:opacity-100 font-bold whitespace-nowrap self-center transition-opacity hidden sm:inline-flex items-center gap-0.5">
                  View <ChevronRight size={14} />
                </span>
              </motion.div>
            );
          })
        )}
      </div>

      {activities.length > 0 && (
        <div className="px-4 sm:px-6 py-3 border-t border-slate-100 bg-slate-50/70 flex justify-between items-center">
          <span className="text-xs text-slate-500 font-medium">
            Showing {activities.length} activities
          </span>
          <Link
            to="/admin/audit-logs"
            className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1"
          >
            View all <ChevronRight size={14} />
          </Link>
        </div>
      )}
    </motion.div>
  );
};

export default RecentActivity;