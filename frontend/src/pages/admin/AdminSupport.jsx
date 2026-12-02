import React, { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  RefreshCw,
  Inbox,
  User,
  Mail,
  Phone,
  Search,
  CheckCircle2,
  Clock,
  Trash2,
  LifeBuoy,
} from "lucide-react";
import api from "../../services/api";

const AdminSupport = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Retrieve patient support tickets from backend API
  const fetchTickets = async () => {
    try {
      setLoading(true);
      const response = await api.get("/admin/support-messages");

      const ticketsData =
        response.data?.data ||
        response.data?.tickets ||
        (Array.isArray(response.data) ? response.data : []);

      setTickets(ticketsData);
    } catch (error) {
      console.error("Fetch support tickets error:", error);
      toast.error("Failed to load support tickets");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  // Update support ticket resolution status
  const handleStatusChange = async (ticketId, newStatus) => {
    try {
      const response = await api.patch(
        `/admin/support-messages/${ticketId}/status`,
        { status: newStatus }
      );

      if (response.data?.success) {
        toast.success(`Ticket marked as ${newStatus}`);
        setTickets((prev) =>
          prev.map((t) => (t._id === ticketId ? { ...t, status: newStatus } : t))
        );
      }
    } catch (error) {
      console.error("Status update error:", error);
      toast.error(
        error.response?.data?.error || "Failed to update ticket status"
      );
    }
  };

  // Permanently delete ticket record
  const handleDeleteTicket = async (ticketId) => {
    if (!window.confirm("Are you sure you want to delete this ticket?")) return;

    try {
      const response = await api.delete(`/admin/support-messages/${ticketId}`);
      if (response.data?.success) {
        toast.success("Ticket deleted successfully");
        setTickets((prev) => prev.filter((t) => t._id !== ticketId));
      }
    } catch (error) {
      console.error("Delete ticket error:", error);
      toast.error(
        error.response?.data?.error || "Failed to delete support ticket"
      );
    }
  };

  const filteredTickets = tickets.filter((ticket) => {
    const currentStatus = (ticket.status || "open").toLowerCase();
    const matchesStatus =
      filterStatus === "all" ? true : currentStatus === filterStatus.toLowerCase();

    const matchesSearch =
      ticket.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.message?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.user?.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.user?.email?.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  const totalCount = tickets.length;
  const openCount = tickets.filter((t) => (t.status || "open").toLowerCase() === "open").length;
  const progressCount = tickets.filter((t) => (t.status || "").toLowerCase() === "in-progress").length;

  return (
    <div className="w-full min-h-screen bg-slate-50/60 pb-8 sm:pb-12 font-sans overflow-x-hidden">
      <div className="w-full max-w-[1920px] mx-auto px-3.5 sm:px-6 lg:px-8 xl:px-10 py-4 sm:py-6 space-y-5 sm:space-y-6">
        
        {/* Support Help Desk Hero Banner */}
        <div className="w-full bg-emerald-700 text-white rounded-2xl sm:rounded-3xl p-5 sm:p-8 shadow-md hover:shadow-xl transition-shadow duration-300 relative overflow-hidden">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
                <span>Patient Support Help Desk</span>
              </h1>
              <p className="text-emerald-100 text-xs sm:text-sm mt-1.5 font-medium">
                Monitor patient inquiries, manage issues, and technical support logs.
              </p>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={fetchTickets}
              disabled={loading}
              className="w-full sm:w-auto justify-center bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 sm:px-5 py-2.5 rounded-xl flex items-center gap-2 backdrop-blur-sm transition-all duration-300 font-bold text-xs sm:text-sm cursor-pointer whitespace-nowrap disabled:opacity-70"
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${loading ? "animate-spin" : ""}`} />
              <span>{loading ? "Refreshing..." : "Reload Messages"}</span>
            </motion.button>
          </div>
          <div className="absolute -right-10 -bottom-10 w-40 sm:w-48 h-40 sm:h-48 bg-white/10 rounded-full blur-xl pointer-events-none" />
        </div>

        {/* Support Metric Counters */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-6"
        >
          <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-lg border border-slate-200/80 hover:border-emerald-300 hover:-translate-y-0.5 transition-all duration-300">
            <p className="text-[10px] sm:text-xs font-bold text-slate-400 uppercase tracking-wider">Total Tickets</p>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 mt-1">{totalCount}</p>
          </div>
          <div className="bg-emerald-50/40 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-lg border border-emerald-200/80 hover:border-emerald-400 hover:-translate-y-0.5 transition-all duration-300">
            <p className="text-[10px] sm:text-xs font-bold text-emerald-600 uppercase tracking-wider">Open</p>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-emerald-700 mt-1">{openCount}</p>
          </div>
          <div className="bg-amber-50/40 rounded-2xl p-4 sm:p-5 shadow-sm hover:shadow-lg border border-amber-200/80 hover:border-amber-400 hover:-translate-y-0.5 transition-all duration-300">
            <p className="text-[10px] sm:text-xs font-bold text-amber-600 uppercase tracking-wider">In Progress</p>
            <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-amber-700 mt-1">{progressCount}</p>
          </div>
        </motion.div>

        {/* Filter and Search Controls Bar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-100 hover:border-emerald-200 shadow-sm hover:shadow-md transition-all duration-300"
        >
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {[
              { label: "All Tickets", value: "all" },
              { label: "Open", value: "open" },
              { label: "In Progress", value: "in-progress" },
              { label: "Resolved", value: "resolved" },
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => setFilterStatus(tab.value)}
                className={`px-3 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                  filterStatus === tab.value
                    ? "bg-emerald-700 text-white shadow-sm"
                    : "text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search subject, user or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 sm:py-2.5 bg-slate-50 border border-slate-200 hover:border-emerald-300 rounded-xl text-xs sm:text-sm font-medium outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 placeholder:text-slate-400"
            />
          </div>
        </motion.div>

        {/* Support Tickets List */}
        {loading ? (
          <div className="bg-white rounded-2xl p-8 sm:p-12 text-center border border-slate-100 shadow-sm">
            <RefreshCw className="w-6 h-6 text-emerald-600 animate-spin mx-auto mb-2" />
            <p className="text-xs sm:text-sm font-bold text-slate-400">Loading support tickets...</p>
          </div>
        ) : filteredTickets.length === 0 ? (
          <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-100 text-center space-y-2 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-2">
              <Inbox className="w-6 h-6" />
            </div>
            <h3 className="text-base sm:text-lg font-bold text-slate-800">No Tickets Found</h3>
            <p className="text-xs sm:text-sm text-slate-500">No patient requests matching the current filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filteredTickets.map((ticket, index) => {
              const statusLower = (ticket.status || "open").toLowerCase();
              const isResolved = statusLower === "resolved";

              return (
                <motion.div
                  key={ticket._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                  className="group bg-white rounded-2xl border border-slate-100 hover:border-emerald-300 p-4 sm:p-6 shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col md:flex-row md:items-start justify-between gap-4 sm:gap-6 min-w-0"
                >
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-wider border ${
                          isResolved
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : statusLower === "in-progress"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-teal-50 text-teal-700 border-teal-200"
                        }`}
                      >
                        {ticket.status || "open"}
                      </span>

                      <span className="text-[11px] sm:text-xs text-slate-400 font-medium">
                        {new Date(ticket.createdAt).toLocaleString("en-US", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </div>

                    <h3 className="font-bold text-slate-900 group-hover:text-emerald-800 transition-colors text-base sm:text-lg break-words">
                      {ticket.subject}
                    </h3>

                    <div className="bg-slate-50 group-hover:bg-emerald-50/30 transition-colors p-3.5 sm:p-4 rounded-xl border border-slate-100">
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed font-normal whitespace-pre-line break-words">
                        {ticket.message}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                        <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        {ticket.user?.fullName || "Patient User"}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 break-all">
                        <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        {ticket.email || ticket.user?.email || "No Email"}
                      </span>
                      {ticket.user?.phoneNumber && (
                        <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          {ticket.user.phoneNumber}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row md:flex-col gap-2 w-full md:w-auto flex-shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100 md:min-w-[165px]">
                    {isResolved ? (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleStatusChange(ticket._id, "in-progress")}
                        className="w-full flex-1 px-4 py-2.5 bg-amber-50 hover:bg-amber-100 text-amber-700 font-semibold text-xs sm:text-sm rounded-xl border border-amber-200 hover:shadow-xs transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <Clock className="w-4 h-4 shrink-0" />
                        <span>Mark In Progress</span>
                      </motion.button>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleStatusChange(ticket._id, "resolved")}
                        className="w-full flex-1 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs sm:text-sm rounded-xl shadow-xs hover:shadow-md transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Mark Resolved</span>
                      </motion.button>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleDeleteTicket(ticket._id)}
                      className="w-full flex-1 px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold text-xs sm:text-sm rounded-xl border border-rose-200 hover:shadow-xs transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
                    >
                      <Trash2 className="w-4 h-4 shrink-0" />
                      <span>Delete Ticket</span>
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminSupport;