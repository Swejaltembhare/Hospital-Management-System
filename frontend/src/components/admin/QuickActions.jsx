import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  Users,
  Download,
  Stethoscope,
  Clock,
  RefreshCw,
  ChevronRight,
  Activity,
} from "lucide-react";
import api, { adminAPI } from "../../services/api";

const QuickActions = () => {
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    pendingAppointments: 0,
    newPatients: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      const response = await adminAPI.getStats();
      const data = response.data || response.stats || response || {};

      setStats({
        pendingAppointments: data.pendingAppointments || 0,
        newPatients: data.totalPatients || 0,
      });
    } catch (error) {
      console.error("Error fetching quick action stats:", error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleExport = async () => {
    setLoading(true);

    try {
      let response;
      try {
        response = await api.get("/admin/reports/export/all", {
          responseType: "blob",
        });
      } catch {
        response = await api.get("/admin/export", {
          responseType: "blob",
        });
      }

      const blob = new Blob([response.data], {
        type: response.headers?.["content-type"] || "text/csv;charset=utf-8;",
      });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `hospital-export-${new Date().toISOString().split("T")[0]}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Data exported successfully");
    } catch (error) {
      console.error("Error exporting data:", error);
      toast.error("Failed to export data");
    } finally {
      setLoading(false);
    }
  };

  const actions = [
    {
      title: "Manage Patients",
      icon: Users,
      iconBg: "bg-emerald-600",
      hoverBg: "hover:bg-emerald-50/80 hover:border-emerald-300",
      link: "/admin/patients",
      badge: stats.newPatients > 0 ? stats.newPatients : null,
    },
    {
      title: "Manage Doctors",
      icon: Stethoscope,
      iconBg: "bg-sky-600",
      hoverBg: "hover:bg-sky-50/80 hover:border-sky-300",
      link: "/admin/doctors",
    },
    {
      title: "Appointments",
      icon: Clock,
      iconBg: "bg-amber-500",
      hoverBg: "hover:bg-amber-50/80 hover:border-amber-300",
      link: "/admin/appointments",
      badge: stats.pendingAppointments > 0 ? stats.pendingAppointments : null,
    },
    {
      title: "Export Data",
      icon: Download,
      iconBg: "bg-rose-500",
      hoverBg: "hover:bg-rose-50/80 hover:border-rose-300",
      onClick: handleExport,
      loading: loading,
    },
  ];

  const showcaseImages = [
    {
      src: "/images/hospital.png",
      alt: "Modern hospital facility",
      caption: "24/7 Emergency & Critical Care",
    },
    {
      src: "/images/hospital.png",
      alt: "Doctor consulting patient",
      caption: "Specialized Outpatient Departments",
    },
    {
      src: "/images/hospital2.png",
      alt: "Medical equipment",
      caption: "Advanced Diagnostic Infrastructure",
    },
  ];

  return (
    <div className="flex flex-col gap-5 sm:gap-6 h-full font-sans">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 transition-all duration-300 p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3.5 border-b border-slate-100 pb-3">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
              <Activity size={16} />
            </span>
            Quick Actions
          </h3>

          <button
            type="button"
            onClick={() => fetchStats(true)}
            disabled={refreshing}
            className="p-1.5 hover:bg-emerald-50 text-slate-400 hover:text-emerald-700 rounded-lg transition-colors cursor-pointer"
            title="Refresh Stats"
            aria-label="Refresh Stats"
          >
            <RefreshCw
              size={14}
              className={refreshing ? "animate-spin text-emerald-700" : ""}
            />
          </button>
        </div>

        {/* Responsive Action Buttons Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
          {actions.map((action, index) => {
            const ActionIcon = action.icon;

            const cardContent = (
              <div
                className={`
                  w-full flex items-center justify-between p-3
                  bg-slate-50/90 ${action.hoverBg} border border-slate-200/70
                  rounded-xl transition-all duration-200 group shadow-2xs hover:shadow-sm hover:-translate-y-0.5 cursor-pointer
                `}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`
                      p-2 ${action.iconBg} text-white rounded-xl
                      group-hover:scale-110 transition-transform duration-200 shadow-xs shrink-0
                    `}
                  >
                    {action.loading ? (
                      <div className="animate-spin rounded-full h-3.5 w-3.5 border-b-2 border-white" />
                    ) : (
                      <ActionIcon size={15} />
                    )}
                  </div>

                  <span className="text-xs sm:text-[13px] font-bold text-slate-700 group-hover:text-slate-900 truncate">
                    {action.loading ? "Exporting..." : action.title}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {action.badge && (
                    <span className="px-2 py-0.5 bg-rose-500 text-white text-[10px] font-extrabold rounded-full shadow-2xs">
                      {action.badge > 99 ? "99+" : action.badge}
                    </span>
                  )}

                  <ChevronRight
                    size={15}
                    className="text-slate-400 group-hover:text-emerald-700 group-hover:translate-x-0.5 transition-all"
                  />
                </div>
              </div>
            );

            return (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="w-full"
              >
                {action.link ? (
                  <Link to={action.link} className="block w-full">
                    {cardContent}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={action.onClick}
                    disabled={action.loading}
                    className="w-full text-left disabled:opacity-50"
                  >
                    {cardContent}
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4">
        {showcaseImages.map((img, idx) => (
          <div
            key={idx}
            className="group relative w-full overflow-hidden rounded-2xl border border-slate-200/80 hover:border-emerald-300 shadow-xs hover:shadow-lg transition-all duration-300"
          >
            <img
              src={img.src}
              alt={img.alt}
              loading="lazy"
              className="w-full h-44 sm:h-40 lg:h-[190px] object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 via-slate-900/15 to-transparent opacity-85 group-hover:opacity-95 transition-opacity" />
            <p className="absolute bottom-3 left-3.5 right-3.5 text-xs font-bold text-white tracking-wide drop-shadow-xs">
              {img.caption}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;