import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  Clock,
  User,
  Video,
  Search,
  ArrowUpDown,
  X,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Sparkles,
  RefreshCw,
  Eye,
  Shield,
  Tag,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../services/api";

const MyAppointments = () => {
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  // Retrieve patient appointments schedule
  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const response = await api.get("/patients/appointments");
      setAppointments(response.data.appointments || []);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      toast.error(error.response?.data?.error || "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;

    try {
      await api.put(`/patients/appointments/${appointmentId}/cancel`);
      toast.success("Appointment cancelled successfully");
      await fetchAppointments();
    } catch (error) {
      console.error("Error cancelling appointment:", error);
      toast.error(error.response?.data?.error || "Failed to cancel appointment");
    }
  };

  const handleReschedule = (appointment) => {
    if (!appointment?._id) return;
    navigate("/patient/doctors", {
      state: { reschedule: true, appointment },
    });
  };

  const getStatusConfig = (status) => {
    const configs = {
      pending: { color: "bg-amber-50 text-amber-700 border-amber-200/80", icon: Clock, label: "Pending" },
      confirmed: { color: "bg-teal-50 text-teal-700 border-teal-200/80", icon: CalendarCheck, label: "Confirmed" },
      completed: { color: "bg-emerald-50 text-emerald-700 border-emerald-200/80", icon: CheckCircle2, label: "Completed" },
      cancelled: { color: "bg-rose-50 text-rose-700 border-rose-200/80", icon: XCircle, label: "Cancelled" },
    };
    return configs[status?.toLowerCase()] || configs.pending;
  };

  // Filter, search, and sort appointment records
  const filteredAndSortedAppointments = useMemo(() => {
    let filtered = [...appointments];

    if (filter !== "all") {
      filtered = filtered.filter((apt) => apt.status === filter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter((apt) => {
        const docName = apt.doctor?.user?.fullName?.toLowerCase() || "";
        const spec = apt.doctor?.specialization?.toLowerCase() || "";
        const dept = apt.doctor?.department?.toLowerCase() || "";
        return docName.includes(query) || spec.includes(query) || dept.includes(query);
      });
    }

    switch (sortBy) {
      case "latest":
        filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
        break;
      case "oldest":
        filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
        break;
      case "upcoming":
        filtered = filtered
          .filter((apt) => new Date(apt.date) >= new Date())
          .sort((a, b) => new Date(a.date) - new Date(b.date));
        break;
      default:
        break;
    }

    return filtered;
  }, [appointments, filter, searchQuery, sortBy]);

  const stats = useMemo(() => {
    const total = appointments.length;
    const upcoming = appointments.filter(
      (apt) => apt.status === "confirmed" && new Date(apt.date) >= new Date()
    ).length;
    const completed = appointments.filter((apt) => apt.status === "completed").length;
    const cancelled = appointments.filter((apt) => apt.status === "cancelled").length;

    return { total, upcoming, completed, cancelled };
  }, [appointments]);

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-slate-50/70 p-6 flex flex-col items-center justify-center space-y-3">
        <Clock className="w-8 h-8 text-emerald-700 animate-spin" />
        <p className="text-slate-600 font-bold text-xs">Loading appointments schedule...</p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-50/70 pb-16 font-sans">
      <main className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
        
        {/* Appointments Hero Banner */}
        <div className="w-full bg-emerald-700 text-white rounded-3xl p-6 sm:p-10 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
          <div className="relative z-10 text-left space-y-2">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span className="text-xs font-bold text-emerald-100">Patient Dashboard</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              My Appointments
            </h2>
            <p className="text-emerald-100/90 text-xs sm:text-sm font-medium leading-relaxed max-w-xl">
              View, reschedule, or check the status of all your scheduled consultations.
            </p>
          </div>
          <div className="absolute -right-16 -bottom-16 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none group-hover:bg-white/20 transition-all duration-500" />
        </div>

        {/* Appointment Status Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Visits", value: stats.total, color: "text-slate-900 bg-white border-slate-200/80 hover:border-slate-300" },
            { label: "Upcoming", value: stats.upcoming, color: "text-emerald-700 bg-white border-slate-200/80 hover:border-emerald-300" },
            { label: "Completed", value: stats.completed, color: "text-teal-700 bg-white border-slate-200/80 hover:border-teal-300" },
            { label: "Cancelled", value: stats.cancelled, color: "text-rose-600 bg-white border-slate-200/80 hover:border-rose-300" },
          ].map((stat) => (
            <div key={stat.label} className={`p-4 sm:p-5 rounded-3xl border shadow-xs hover:shadow-md hover:scale-[1.02] transition-all duration-300 text-left ${stat.color}`}>
              <p className="text-[11px] font-extrabold uppercase text-slate-400 tracking-wider">{stat.label}</p>
              <p className="text-2xl sm:text-3xl font-black mt-1 leading-none">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Search & Status Filter Controls */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all duration-300 space-y-4 text-left">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search by doctor or specialization..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-8 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 font-semibold text-slate-800 transition-all"
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery("")} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-slate-400 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full sm:w-auto bg-slate-50/80 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-700 outline-none focus:bg-white focus:border-emerald-500 font-bold cursor-pointer transition-all"
              >
                <option value="latest">Latest First</option>
                <option value="oldest">Oldest First</option>
                <option value="upcoming">Upcoming First</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
            {["all", "pending", "confirmed", "completed", "cancelled"].map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all duration-300 cursor-pointer ${
                  filter === status
                    ? "bg-emerald-700 text-white shadow-xs scale-105"
                    : "bg-slate-100/80 hover:bg-slate-200 text-slate-600 hover:scale-105"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Appointments Feed Grid */}
        {filteredAndSortedAppointments.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 sm:p-12 text-center shadow-xs max-w-lg mx-auto my-6 space-y-3">
            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto text-slate-400 border border-slate-100">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-slate-800">No Appointments Found</h3>
              <p className="text-xs text-slate-500 mt-1 font-medium">Try adjusting your search query or status filter.</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAndSortedAppointments.map((appointment) => {
              const statusConfig = getStatusConfig(appointment.status);
              const StatusIcon = statusConfig.icon;

              return (
                <div 
                  key={appointment._id} 
                  className="group relative overflow-hidden bg-white rounded-3xl border border-slate-200/80 hover:border-emerald-300 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 p-5 sm:p-6 space-y-4 text-left"
                >
                  {/* Soft Radial Glow on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                  <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 font-bold overflow-hidden shrink-0 group-hover:scale-105 transition-transform duration-300">
                        {appointment.doctor?.profilePhoto || appointment.doctor?.user?.profilePhoto ? (
                          <img 
                            src={appointment.doctor?.profilePhoto || appointment.doctor?.user?.profilePhoto} 
                            alt="Doctor" 
                            className="w-full h-full object-cover" 
                          />
                        ) : (
                          <User className="w-6 h-6" />
                        )}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-slate-800 text-sm sm:text-base group-hover:text-emerald-700 transition-colors">
                          Dr. {(appointment.doctor?.user?.fullName || appointment.doctor?.fullName || "Doctor").replace(/^Dr\.\s*/i, "")}
                        </h3>
                        <p className="text-xs text-emerald-700 font-bold">{appointment.doctor?.specialization || "General Medicine"}</p>
                      </div>
                    </div>

                    <span className={`px-3.5 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 shrink-0 ${statusConfig.color}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {statusConfig.label}
                    </span>
                  </div>

                  <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-slate-50/80 p-3.5 rounded-2xl border border-slate-100">
                    <div>
                      <span className="text-[11px] text-slate-400 font-semibold block">Date</span>
                      <p className="font-extrabold text-slate-800 mt-0.5">
                        {new Date(appointment.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                      </p>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 font-semibold block">Time Slot</span>
                      <p className="font-extrabold text-slate-800 mt-0.5">{appointment.timeSlot || "N/A"}</p>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 font-semibold block">Type</span>
                      <p className="font-extrabold text-slate-800 mt-0.5">{appointment.type === "video" ? "Video Call" : "In-Person"}</p>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-400 font-semibold block">Fee</span>
                      <p className="font-extrabold text-slate-800 mt-0.5">₹{appointment.fee || appointment.doctor?.consultationFee || 0}</p>
                    </div>
                  </div>

                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedAppointment(appointment)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 cursor-pointer hover:underline"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Full Details
                    </button>

                    <div className="flex items-center gap-2">
                      {appointment.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => handleCancelAppointment(appointment._id)}
                          className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer hover:scale-105 active:scale-95 border border-rose-100"
                        >
                          Cancel
                        </button>
                      )}

                      {appointment.status === "confirmed" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleReschedule(appointment)}
                            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all duration-300 cursor-pointer hover:scale-105 active:scale-95 border border-slate-200/80"
                          >
                            Reschedule
                          </button>
                          {appointment.type === "video" && (
                            <button
                              type="button"
                              onClick={() => navigate(`/patient/video-call/${appointment._id}`)}
                              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition-all duration-300 flex items-center gap-1.5 cursor-pointer hover:scale-105 active:scale-95 shadow-xs"
                            >
                              <Video className="w-3.5 h-3.5" /> Join Call
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* Appointment Detail Modal */}
      <AnimatePresence>
        {selectedAppointment && (
          <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5 text-left border border-slate-100"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base sm:text-lg">Appointment Overview</h3>
                  <p className="text-xs text-slate-500 font-medium">Complete consultation booking summary</p>
                </div>
                <button onClick={() => setSelectedAppointment(null)} className="p-1.5 text-slate-400 hover:text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-full transition cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3.5 text-xs">
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Doctor</span>
                  <p className="font-extrabold text-slate-800 text-sm mt-0.5">
                    Dr. {(selectedAppointment.doctor?.user?.fullName || selectedAppointment.doctor?.fullName || "Doctor").replace(/^Dr\.\s*/i, "")}
                  </p>
                  <p className="text-emerald-700 font-semibold">{selectedAppointment.doctor?.specialization || "General Medicine"}</p>
                </div>
                {selectedAppointment.reason && (
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Reason for Visit</span>
                    <p className="text-slate-700 font-semibold mt-0.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">{selectedAppointment.reason}</p>
                  </div>
                )}
                {selectedAppointment.symptoms && (
                  <div>
                    <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Symptoms</span>
                    <p className="text-slate-700 font-semibold mt-0.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">{selectedAppointment.symptoms}</p>
                  </div>
                )}
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Booking Reference ID</span>
                  <p className="font-mono text-slate-600 font-bold mt-0.5 bg-slate-50 p-2 rounded-lg border border-slate-100 w-fit">{selectedAppointment.bookingId || selectedAppointment._id}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-right">
                <button
                  onClick={() => setSelectedAppointment(null)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MyAppointments;