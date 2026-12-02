// import React, { useState, useEffect, useCallback } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";
// import {
//   CalendarCheck,
//   Clock,
//   Calendar,
//   FileText,
//   ChevronRight,
//   CheckCircle,
//   XCircle,
//   Phone,
//   PhoneCall,
//   Sparkles,
//   MessageSquare,
//   CalendarPlus,
//   Star,
//   MessageCircle,
//   Send,
//   X,
//   CheckCircle2,
//   RefreshCw,
// } from "lucide-react";
// import toast from "react-hot-toast";
// import api from "../services/api";

// // Status Badge Component
// const StatusBadge = ({ status }) => {
//   const statusMap = {
//     pending: {
//       color: "bg-amber-50 text-amber-700 border-amber-200",
//       icon: Clock,
//     },
//     confirmed: {
//       color: "bg-teal-50 text-teal-700 border-teal-200",
//       icon: CalendarCheck,
//     },
//     completed: {
//       color: "bg-emerald-50 text-emerald-700 border-emerald-200",
//       icon: CheckCircle,
//     },
//     cancelled: {
//       color: "bg-rose-50 text-rose-700 border-rose-200",
//       icon: XCircle,
//     },
//   };
//   const current = statusMap[status?.toLowerCase()] || statusMap.pending;
//   const StatusIcon = current.icon;

//   return (
//     <span
//       className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${current.color}`}
//     >
//       <StatusIcon className="w-3.5 h-3.5 mr-1.5" />
//       {status?.charAt(0).toUpperCase() + status?.slice(1) || "Pending"}
//     </span>
//   );
// };

// const PatientDashboard = () => {
//   const { user } = useAuth();
//   const navigate = useNavigate();
//   const [loading, setLoading] = useState(true);
//   const [syncing, setSyncing] = useState(false);
//   const [lastUpdated, setLastUpdated] = useState(new Date());
//   const [stats, setStats] = useState({
//     upcomingAppointments: 0,
//     completedAppointments: 0,
//     pendingReports: 0,
//   });
//   const [nextAppointment, setNextAppointment] = useState(null);
//   const [recentAppointments, setRecentAppointments] = useState([]);
//   const [emergencyContacts, setEmergencyContacts] = useState([]);

//   // Feedback Form Modal State
//   const [selectedAppointment, setSelectedAppointment] = useState(null);
//   const [feedbackRating, setFeedbackRating] = useState(5);
//   const [feedbackComment, setFeedbackComment] = useState("");
//   const [submittingFeedback, setSubmittingFeedback] = useState(false);

//   // Success Thank You Modal State
//   const [showThankYouModal, setShowThankYouModal] = useState(false);

//   // Helper to check if review is already submitted & locked
//   const isAppointmentReviewed = (apt) =>
//     Boolean(apt?.isReviewed);

//   // Real-time fetch function
//   const fetchDashboardData = useCallback(async (silent = false) => {
//     try {
//       if (!silent) {
//         setLoading(true);
//       } else {
//         setSyncing(true);
//       }

//       const [appointmentsRes, emergencyRes] = await Promise.allSettled([
//         api.get("/patients/appointments"),
//         api.get("/patients/emergency-contacts"),
//       ]);

//       if (appointmentsRes.status === "fulfilled") {
//         const appointments =
//           appointmentsRes.value.data?.appointments ||
//           appointmentsRes.value.data ||
//           [];

//         const todayStart = new Date();
//         todayStart.setHours(0, 0, 0, 0);

//         const upcoming = appointments
//           .filter((apt) => {
//             const aptDate = new Date(apt.date);
//             aptDate.setHours(0, 0, 0, 0);
//             return (
//               aptDate >= todayStart && apt.status?.toLowerCase() === "confirmed"
//             );
//           })
//           .sort((a, b) => new Date(a.date) - new Date(b.date));

//         const completed = appointments.filter(
//           (apt) => apt.status?.toLowerCase() === "completed",
//         );

//         const pending = appointments.filter(
//           (apt) => apt.status?.toLowerCase() === "pending",
//         );

//         setStats({
//           upcomingAppointments: upcoming.length,
//           completedAppointments: completed.length,
//           pendingReports: pending.length,
//         });

//         setNextAppointment(upcoming.length > 0 ? upcoming[0] : null);

//         const sortedRecent = [...appointments].sort(
//           (a, b) =>
//             new Date(b.updatedAt || b.createdAt || b.date) -
//             new Date(a.updatedAt || a.createdAt || a.date),
//         );
//         setRecentAppointments(sortedRecent.slice(0, 5));
//         setLastUpdated(new Date());
//       } else if (!silent) {
//         toast.error("Could not fetch appointments schedule");
//       }

//       if (emergencyRes.status === "fulfilled") {
//         const contactsList =
//           emergencyRes.value.data?.contacts ||
//           emergencyRes.value.data?.emergencyContacts ||
//           [];
//         setEmergencyContacts(contactsList);
//       }
//     } catch (error) {
//       console.error("Dashboard parallel fetch error:", error);
//       if (!silent) {
//         toast.error("Failed to sync dashboard data");
//       }
//     } finally {
//       setLoading(false);
//       setSyncing(false);
//     }
//   }, []);

//   // Initial load + Real-time auto-polling (15s) + Instant refresh on tab visibility
//   useEffect(() => {
//     fetchDashboardData(false);

//     const pollInterval = setInterval(() => {
//       if (document.visibilityState === "visible") {
//         fetchDashboardData(true);
//       }
//     }, 15000);

//     const handleVisibilityChange = () => {
//       if (document.visibilityState === "visible") {
//         fetchDashboardData(true);
//       }
//     };

//     document.addEventListener("visibilitychange", handleVisibilityChange);

//     return () => {
//       clearInterval(pollInterval);
//       document.removeEventListener("visibilitychange", handleVisibilityChange);
//     };
//   }, [fetchDashboardData]);

//   // One-Time Quick Star Rating Trigger (Locked once rated/reviewed)
//   const handleRateDoctor = async (apt, ratingValue) => {
//     if (isAppointmentReviewed(apt) || Number(apt.rating) > 0) {
//       toast.error("Rating already submitted and cannot be changed.");
//       return;
//     }

//     try {
//       const response = await api.put(
//         `/patients/appointments/${apt._id}/rating`,
//         { rating: Number(ratingValue) },
//       );

//       if (response.data?.success || response.status === 200) {
//         toast.success("Thank you for rating the doctor!");
//         setRecentAppointments((prev) =>
//           prev.map((item) =>
//             item._id === apt._id ? { ...item, rating: ratingValue } : item,
//           ),
//         );
//         fetchDashboardData(true);
//       }
//     } catch (error) {
//       console.error("Error rating doctor:", error);
//       toast.error(error.response?.data?.error || "Failed to submit rating");
//     }
//   };

//   // Open Feedback Modal ONLY if not already submitted
//   const handleOpenFeedbackModal = (apt) => {
//     if (isAppointmentReviewed(apt)) {
//       toast.error("You have already submitted a review for this visit.");
//       return;
//     }
//     setSelectedAppointment(apt);
//     setFeedbackRating(apt.rating || 5);
//     setFeedbackComment("");
//   };

//   // One-Time Detailed Feedback Submission
//   const handleSubmitFeedback = async (e) => {
//     e.preventDefault();
//     console.log("SUBMIT REVIEW BUTTON CLICKED");
//     if (!selectedAppointment) return;

//     if (isAppointmentReviewed(selectedAppointment)) {
//       toast.error("Review is already submitted and cannot be modified.");
//       setSelectedAppointment(null);
//       return;
//     }

//     if (!feedbackComment.trim()) {
//       toast.error("Please write your review");
//       return;
//     }

//     try {
//       setSubmittingFeedback(true);

//       const payload = {
//         appointmentId: selectedAppointment._id,
//         rating: Number(feedbackRating),
//         comment: feedbackComment.trim(),
//       };

//       const response = await api.put("/patients/reviews", payload);

//       if (response.data?.success || response.status === 200) {
//         const reviewText = feedbackComment.trim();

//         // Permanently lock review in local state immediately
//         setRecentAppointments((prev) =>
//           prev.map((apt) =>
//             apt._id === selectedAppointment._id
//               ? {
//                   ...apt,
//                   rating: feedbackRating,
//                   review: reviewText,
//                   comment: reviewText,
//                   isReviewed: true,
//                 }
//               : apt,
//           ),
//         );

//         setSelectedAppointment(null);
//         setFeedbackComment("");
//         setShowThankYouModal(true);
//         fetchDashboardData(true);
//       } else {
//         toast.error(response.data?.message || "Failed to save review");
//       }
//     } catch (error) {
//       console.error("Feedback submit error:", error);
//       toast.error(
//         error.response?.data?.message ||
//           error.response?.data?.error ||
//           "Failed to submit review",
//       );
//     } finally {
//       setSubmittingFeedback(false);
//     }
//   };

//   const getGreeting = () => {
//     const hour = new Date().getHours();
//     if (hour < 12) return "Good Morning";
//     if (hour < 17) return "Good Afternoon";
//     return "Good Evening";
//   };

//   const handleCallEmergency = async (contact) => {
//     const number = typeof contact === "string" ? contact : contact.number;
//     const label =
//       typeof contact === "string" ? "Emergency Helpline" : contact.name;

//     try {
//       if (navigator.clipboard?.writeText) {
//         await navigator.clipboard.writeText(number);
//       }
//       toast.success(`Calling ${label} (${number}) — Number copied!`, {
//         duration: 4000,
//       });
//     } catch {
//       toast.success(`Dialing ${label}: ${number}`);
//     }

//     window.location.href = `tel:${number}`;
//   };

//   if (loading) return <DashboardSkeleton />;

//   return (
//     <div className="w-full min-h-screen bg-slate-50/60 pb-12 font-sans">
//       <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-8">
//         {/* Patient Welcome Banner */}
//         <WelcomeSection
//           user={user}
//           getGreeting={getGreeting}
//           syncing={syncing}
//           lastUpdated={lastUpdated}
//           onManualRefresh={() => fetchDashboardData(true)}
//         />

//         {/* Patient Overview Metrics */}
//         <HealthStats stats={stats} />

//         {/* Patient Quick Actions */}
//         <QuickActions navigate={navigate} />

//         {/* Schedule & Emergency Assistance Grid */}
//         <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
//           <div className="xl:col-span-8 space-y-6">
//             <NextAppointmentCard
//               appointment={nextAppointment}
//               navigate={navigate}
//             />
//             <RecentAppointments
//               appointments={recentAppointments}
//               onOpenFeedback={handleOpenFeedbackModal}
//             />
//           </div>

//           <div className="xl:col-span-4 space-y-6">
//             <EmergencyContact
//               contacts={emergencyContacts}
//               onCall={handleCallEmergency}
//             />
//           </div>
//         </div>
//       </div>

//       {/* Doctor Review & Feedback Input Modal (One-Time Only) */}
//       {selectedAppointment && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
//           <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-200 text-left relative">
//             <button
//               onClick={() => setSelectedAppointment(null)}
//               className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
//             >
//               <X className="w-4 h-4" />
//             </button>

//             <div className="flex items-center gap-3 mb-4">
//               <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
//                 <MessageCircle className="w-6 h-6" />
//               </div>
//               <div>
//                 <h3 className="text-base font-bold text-slate-900">
//                   Doctor Feedback
//                 </h3>
//                 <p className="text-xs text-slate-500 font-medium">
//                   Review for Dr.{" "}
//                   {(
//                     selectedAppointment.doctor?.user?.fullName ||
//                     selectedAppointment.doctor?.fullName ||
//                     "Doctor"
//                   ).replace(/^Dr\.\s*/i, "")}
//                 </p>
//               </div>
//             </div>

//             <form onSubmit={handleSubmitFeedback} className="space-y-4">
//               <div>
//                 <label className="block text-xs font-bold text-slate-700 mb-1.5">
//                   Rating
//                 </label>
//                 <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 justify-center">
//                   <RatingStars
//                     currentRating={feedbackRating}
//                     onRate={setFeedbackRating}
//                     locked={false}
//                   />
//                   <span className="text-xs font-bold text-slate-700 ml-2">
//                     {feedbackRating} / 5
//                   </span>
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-xs font-bold text-slate-700 mb-1.5">
//                   Your Patient Experience / Review
//                 </label>
//                 <textarea
//                   rows={4}
//                   value={feedbackComment}
//                   onChange={(e) => setFeedbackComment(e.target.value)}
//                   placeholder="Share details about doctor consultation, diagnosis, and experience..."
//                   required
//                   className="w-full text-xs font-medium bg-white border border-slate-200 rounded-2xl p-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all resize-none"
//                 />
//                 <p className="text-[10px] text-amber-600 font-semibold mt-1">
//                   Note: Once submitted, your review is final and cannot be
//                   edited later.
//                 </p>
//               </div>

//               <div className="flex items-center justify-end gap-2 pt-2">
//                 <button
//                   type="button"
//                   onClick={() => setSelectedAppointment(null)}
//                   className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={submittingFeedback}
//                   className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
//                 >
//                   <Send className="w-3.5 h-3.5" />
//                   {submittingFeedback ? "Submitting..." : "Submit Review"}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {/* Thank You Feedback Popup Modal */}
//       {showThankYouModal && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
//           <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center animate-in fade-in zoom-in duration-300 relative">
//             <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
//               <CheckCircle2 className="w-10 h-10 animate-bounce" />
//             </div>

//             <h3 className="text-xl font-extrabold text-slate-900">
//               Thank You!
//             </h3>
//             <p className="text-xs text-slate-500 font-medium mt-2 leading-relaxed">
//               Your valuable feedback has been submitted successfully. It helps
//               us improve patient care and support our healthcare professionals!
//             </p>

//             <button
//               onClick={() => setShowThankYouModal(false)}
//               className="mt-6 w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
//             >
//               Close
//             </button>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// // Skeleton Placeholder Component
// const DashboardSkeleton = () => (
//   <div className="w-full min-h-screen bg-slate-50 py-6 px-4 sm:px-6 lg:px-8 font-sans">
//     <div className="w-full max-w-[1920px] mx-auto space-y-6 animate-pulse">
//       <div className="bg-slate-200 rounded-3xl h-36"></div>
//       <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
//         {[...Array(3)].map((_, i) => (
//           <div
//             key={i}
//             className="bg-white rounded-2xl p-6 h-24 shadow-sm"
//           ></div>
//         ))}
//       </div>
//     </div>
//   </div>
// );

// // Welcome Header Section Sub-Component with Live Sync Indicator
// const WelcomeSection = ({
//   user,
//   getGreeting,
//   syncing,
//   lastUpdated,
//   onManualRefresh,
// }) => (
//   <div className="w-full bg-emerald-700 text-white rounded-3xl p-6 sm:p-8 shadow-md hover:shadow-xl transition-all duration-300 relative overflow-hidden group text-left">
//     <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
//       <div>
//         <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
//           {getGreeting()}, {user?.fullName?.split(" ")[0] || "Patient"}!
//         </h1>
//         <p className="text-emerald-100 text-xs sm:text-sm mt-1.5 font-medium">
//           Welcome to your health portal •{" "}
//           {new Date().toLocaleDateString("en-IN", {
//             weekday: "long",
//             month: "long",
//             day: "numeric",
//             year: "numeric",
//           })}
//         </p>
//       </div>

//       <div className="flex items-center gap-2.5 self-start sm:self-auto">
//         <button
//           type="button"
//           onClick={onManualRefresh}
//           title="Sync live data now"
//           className="bg-white/10 hover:bg-white/20 backdrop-blur-sm px-3.5 py-2.5 rounded-xl border border-white/20 transition-all duration-300 flex items-center gap-2 cursor-pointer"
//         >
//           <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
//           <div className="text-left">
//             <p className="text-[10px] uppercase font-bold text-emerald-200 leading-none">
//               Live Sync
//             </p>
//             <p className="text-[11px] font-bold text-white mt-0.5">
//               {lastUpdated.toLocaleTimeString("en-IN", {
//                 hour: "2-digit",
//                 minute: "2-digit",
//               })}
//             </p>
//           </div>
//           <RefreshCw
//             className={`w-3.5 h-3.5 text-emerald-200 ml-1 ${
//               syncing ? "animate-spin" : ""
//             }`}
//           />
//         </button>

//         <div className="bg-white/10 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-white/20 hover:bg-white/20 transition-all duration-300">
//           <p className="text-[10px] uppercase font-bold text-emerald-200 leading-none">
//             Account Role
//           </p>
//           <p className="text-xs font-extrabold text-white capitalize mt-0.5">
//             {user?.role || "Patient"}
//           </p>
//         </div>
//       </div>
//     </div>
//     <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none group-hover:bg-white/20 transition-all duration-500" />
//   </div>
// );

// // Health Statistics Cards Sub-Component
// const HealthStats = ({ stats }) => {
//   const statItems = [
//     {
//       icon: CalendarCheck,
//       label: "Upcoming Visits",
//       value: stats.upcomingAppointments,
//       color: "text-blue-600 bg-blue-50",
//     },
//     {
//       icon: CheckCircle,
//       label: "Completed Consults",
//       value: stats.completedAppointments,
//       color: "text-emerald-600 bg-emerald-50",
//     },
//     {
//       icon: FileText,
//       label: "Pending Requests",
//       value: stats.pendingReports,
//       color: "text-amber-600 bg-amber-50",
//     },
//   ];

//   return (
//     <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-left">
//       {statItems.map((stat) => (
//         <div
//           key={stat.label}
//           className="group bg-white rounded-2xl p-5 shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 hover:-translate-y-1.5 transition-all duration-300 flex items-center justify-between relative overflow-hidden"
//         >
//           <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
//           <div className="relative z-10">
//             <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
//               {stat.label}
//             </p>
//             <p className="text-2xl font-extrabold text-slate-900 mt-1 group-hover:text-emerald-700 transition-colors">
//               {stat.value}
//             </p>
//           </div>
//           <div
//             className={`p-3 rounded-xl ${stat.color} group-hover:scale-110 transition-transform duration-300 relative z-10`}
//           >
//             <stat.icon className="w-5 h-5" />
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// };

// // Quick Actions Navigation Grid Sub-Component
// const QuickActions = ({ navigate }) => {
//   const actions = [
//     {
//       icon: CalendarPlus,
//       title: "Book Appointment",
//       desc: "Schedule consultation",
//       bg: "bg-emerald-700",
//       path: "/patient/book-appointment",
//       prominent: true,
//     },
//     {
//       icon: CalendarCheck,
//       title: "My Appointments",
//       desc: "View your schedule",
//       bg: "bg-teal-600",
//       path: "/patient/appointments",
//     },
//     {
//       icon: FileText,
//       title: "Medical Records",
//       desc: "Prescriptions & history",
//       bg: "bg-indigo-600",
//       path: "/patient/medical-records",
//     },
//     {
//       icon: MessageSquare,
//       title: "Support Ticket",
//       desc: "Inquiries & assistance",
//       bg: "bg-amber-600",
//       path: "/patient/support",
//     },
//   ];

//   return (
//     <div className="space-y-4 text-left">
//       <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
//         <Sparkles className="w-4 h-4 text-emerald-600" />
//         Quick Actions
//       </h2>
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//         {actions.map((action) => (
//           <button
//             key={action.title}
//             onClick={() => navigate(action.path)}
//             className={`group bg-white rounded-2xl p-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 text-left border cursor-pointer relative overflow-hidden ${
//               action.prominent
//                 ? "border-emerald-300 ring-2 ring-emerald-500/10"
//                 : "border-slate-100 hover:border-emerald-300"
//             }`}
//           >
//             <div className="flex items-center justify-between mb-3">
//               <div
//                 className={`${action.bg} p-3 rounded-xl w-11 h-11 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-xs`}
//               >
//                 <action.icon className="w-5 h-5 text-white" />
//               </div>
//               <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
//             </div>
//             <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
//               {action.title}
//             </h3>
//             <p className="text-xs text-slate-500 mt-0.5 font-medium">
//               {action.desc}
//             </p>
//           </button>
//         ))}
//       </div>
//     </div>
//   );
// };

// // Next Scheduled Appointment Highlight Sub-Component
// const NextAppointmentCard = ({ appointment, navigate }) => {
//   if (!appointment) {
//     return (
//       <div className="group bg-white rounded-3xl shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 transition-all duration-300 p-8 text-center space-y-3">
//         <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 group-hover:scale-110 transition-transform">
//           <Calendar className="w-6 h-6" />
//         </div>
//         <div>
//           <h3 className="text-base font-bold text-slate-900">
//             No Upcoming Appointments
//           </h3>
//           <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto font-medium">
//             You don't have any visits scheduled. Easily find a specialist and
//             book a convenient slot.
//           </p>
//         </div>
//         <button
//           onClick={() => navigate("/patient/book-appointment")}
//           className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs hover:scale-105 transition-all shadow-md cursor-pointer"
//         >
//           Book an Appointment
//         </button>
//       </div>
//     );
//   }

//   const rawDoctorName =
//     appointment.doctor?.user?.fullName ||
//     appointment.doctor?.fullName ||
//     "Doctor";
//   const cleanDoctorName = rawDoctorName.replace(/^Dr\.\s*/i, "");
//   const doctorPhoto =
//     appointment.doctor?.photo ||
//     appointment.doctor?.user?.avatar ||
//     `https://ui-avatars.com/api/?name=${encodeURIComponent(
//       cleanDoctorName,
//     )}&background=059669&color=fff`;

//   return (
//     <div className="group bg-white rounded-3xl shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 transition-all duration-300 overflow-hidden text-left">
//       <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
//         <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
//           <Calendar className="w-5 h-5 text-emerald-600" />
//           Next Scheduled Visit
//         </h2>
//         <StatusBadge status={appointment.status} />
//       </div>

//       <div className="p-5 sm:p-6 space-y-5">
//         <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
//           <img
//             src={doctorPhoto}
//             alt={`Dr. ${cleanDoctorName}`}
//             className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-4 ring-slate-50 flex-shrink-0 group-hover:scale-105 transition-transform"
//           />
//           <div>
//             <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
//               Dr. {cleanDoctorName}
//             </h3>
//             <p className="text-xs font-semibold text-emerald-700 mt-0.5">
//               {appointment.doctor?.specialization || "General Physician"}
//             </p>
//           </div>
//         </div>

//         <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 group-hover:bg-emerald-50/40 transition-colors rounded-2xl p-4 text-xs border border-slate-100">
//           <div>
//             <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">
//               Date
//             </span>
//             <p className="font-bold text-slate-900 text-xs sm:text-sm mt-0.5">
//               {new Date(appointment.date).toLocaleDateString("en-IN", {
//                 day: "2-digit",
//                 month: "short",
//                 year: "numeric",
//               })}
//             </p>
//           </div>
//           <div>
//             <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">
//               Time
//             </span>
//             <p className="font-bold text-slate-900 text-xs sm:text-sm mt-0.5">
//               {appointment.timeSlot || "Scheduled"}
//             </p>
//           </div>
//           <div className="col-span-2 sm:col-span-1">
//             <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">
//               Mode
//             </span>
//             <p className="font-bold text-emerald-700 text-xs sm:text-sm mt-0.5">
//               {appointment.appointmentType || "In-Person"}
//             </p>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// // Recent Activity & Strict One-Time Rating/Feedback Sub-Component
// const RecentAppointments = ({ appointments, onOpenFeedback }) => (
//   <div className="group bg-white rounded-3xl shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 transition-all duration-300 overflow-hidden text-left">
//     <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
//       <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
//         <Clock className="w-4 h-4 text-emerald-600" />
//         Recent Activity & Doctor Feedback
//       </h2>
//       <Link
//         to="/patient/appointments"
//         className="text-xs text-emerald-700 font-bold flex items-center gap-1 hover:underline"
//       >
//         View All <ChevronRight className="w-3.5 h-3.5" />
//       </Link>
//     </div>

//     {appointments.length === 0 ? (
//       <div className="p-8 text-center text-slate-400 text-xs font-medium">
//         No recent appointment history found.
//       </div>
//     ) : (
//       <div className="overflow-x-auto">
//         <table className="w-full text-left text-xs sm:text-sm">
//           <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px]">
//             <tr>
//               <th className="px-6 py-3">Doctor</th>
//               <th className="px-6 py-3 hidden sm:table-cell">Specialty</th>
//               <th className="px-6 py-3">Status</th>
//               <th className="px-6 py-3 text-center">Rating & Review</th>
//             </tr>
//           </thead>
//           <tbody className="divide-y divide-slate-100 font-medium">
//             {appointments.map((apt) => {
//               const hasSubmittedReview = Boolean(apt.isReviewed);

//               return (
//                 <tr
//                   key={apt._id}
//                   className="hover:bg-slate-50/80 transition-colors"
//                 >
//                   <td className="px-6 py-4 font-bold text-slate-900">
//                     Dr.{" "}
//                     {(
//                       apt.doctor?.user?.fullName ||
//                       apt.doctor?.fullName ||
//                       "Doctor"
//                     ).replace(/^Dr\.\s*/i, "")}
//                   </td>
//                   <td className="px-6 py-4 hidden sm:table-cell text-slate-600">
//                     {apt.doctor?.specialization || "General"}
//                   </td>
//                   <td className="px-6 py-4">
//                     <StatusBadge status={apt.status} />
//                   </td>
//                   <td className="px-6 py-4 text-center">
//                     {apt.status?.toLowerCase() === "completed" ? (
//                       <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
//                         <RatingStars
//                           currentRating={apt.rating || 0}
//                           onRate={(stars) => onRateDoctor(apt, stars)}
//                           locked={isRatingLocked}
//                         />
//                         {hasSubmittedReview ? (
//                           <span
//                             title="Review submitted and locked"
//                             className="px-3 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1 select-none"
//                           >
//                             <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
//                             Submitted
//                           </span>
//                         ) : (
//                           <button
//                             type="button"
//                             onClick={() => onOpenFeedback(apt)}
//                             className="px-3 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors flex items-center gap-1 cursor-pointer"
//                           >
//                             <MessageCircle className="w-3 h-3" />
//                             Write Review
//                           </button>
//                         )}
//                       </div>
//                     ) : (
//                       <span className="text-[11px] text-slate-400 italic font-normal">
//                         Available after visit
//                       </span>
//                     )}
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     )}
//   </div>
// );

// // Interactive Star Rating Input Sub-Component (Supports Read-Only Lock After Submit)
// const RatingStars = ({ currentRating, onRate, locked = false }) => {
//   const [hover, setHover] = useState(0);

//   return (
//     <div
//       className="flex items-center justify-center gap-1"
//       onClick={(e) => e.stopPropagation()}
//     >
//       {[1, 2, 3, 4, 5].map((star) => (
//         <button
//           key={star}
//           type="button"
//           disabled={locked}
//           onClick={(e) => {
//             e.preventDefault();
//             e.stopPropagation();
//             if (!locked && onRate) {
//               onRate(star);
//             }
//           }}
//           onMouseEnter={() => {
//             if (!locked) setHover(star);
//           }}
//           onMouseLeave={() => {
//             if (!locked) setHover(0);
//           }}
//           className={`p-0.5 focus:outline-none transition-transform ${
//             locked ? "cursor-default" : "hover:scale-125 cursor-pointer"
//           }`}
//         >
//           <Star
//             className={`w-4 h-4 transition-colors ${
//               star <= ((locked ? 0 : hover) || currentRating)
//                 ? "text-amber-400 fill-amber-400"
//                 : "text-slate-300"
//             }`}
//           />
//         </button>
//       ))}
//     </div>
//   );
// };

// // Emergency Contacts Quick Trigger Sub-Component
// const EmergencyContact = ({ contacts, onCall }) => {
//   const displayContacts =
//     contacts?.length > 0
//       ? contacts
//       : [
//           { name: "National Emergency", number: "112" },
//           { name: "Ambulance Direct", number: "108" },
//           { name: "Medical Helpline", number: "102" },
//         ];

//   return (
//     <div className="group bg-gradient-to-br from-rose-600 to-red-700 rounded-3xl shadow-md hover:shadow-2xl hover:scale-[1.01] transition-all duration-300 p-6 text-white relative overflow-hidden text-left">
//       <div className="relative z-10">
//         <div className="flex items-center gap-3 mb-4">
//           <div className="p-2.5 bg-white/20 rounded-xl group-hover:scale-110 transition-transform">
//             <Phone className="w-5 h-5 text-white animate-bounce" />
//           </div>
//           <div>
//             <h3 className="font-extrabold text-base">Emergency Assistance</h3>
//             <p className="text-xs text-rose-100 font-medium">
//               24/7 rapid response • Tap to call or copy
//             </p>
//           </div>
//         </div>

//         <div className="space-y-2.5">
//           {displayContacts.slice(0, 3).map((contact, index) => (
//             <button
//               key={contact._id || index}
//               type="button"
//               onClick={() => onCall(contact)}
//               className="w-full py-3 px-4 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-[0.98] text-white font-bold text-xs transition-all flex items-center justify-between border border-white/15 cursor-pointer"
//             >
//               <span className="flex items-center gap-2">
//                 <PhoneCall className="w-4 h-4 shrink-0" />
//                 <span>{contact.name}</span>
//               </span>
//               <span className="px-2.5 py-0.5 rounded-lg bg-white text-rose-700 font-extrabold text-xs">
//                 {contact.number}
//               </span>
//             </button>
//           ))}
//         </div>
//       </div>
//       <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all duration-500 pointer-events-none" />
//     </div>
//   );
// };

// export default PatientDashboard;















import React, { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  CalendarCheck,
  Clock,
  Calendar,
  FileText,
  ChevronRight,
  CheckCircle,
  XCircle,
  Phone,
  PhoneCall,
  Sparkles,
  MessageSquare,
  CalendarPlus,
  Star,
  MessageCircle,
  Send,
  X,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusMap = {
    pending: {
      color: "bg-amber-50 text-amber-700 border-amber-200",
      icon: Clock,
    },
    confirmed: {
      color: "bg-teal-50 text-teal-700 border-teal-200",
      icon: CalendarCheck,
    },
    completed: {
      color: "bg-emerald-50 text-emerald-700 border-emerald-200",
      icon: CheckCircle,
    },
    cancelled: {
      color: "bg-rose-50 text-rose-700 border-rose-200",
      icon: XCircle,
    },
  };
  const current = statusMap[status?.toLowerCase()] || statusMap.pending;
  const StatusIcon = current.icon;

  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${current.color}`}
    >
      <StatusIcon className="w-3.5 h-3.5 mr-1.5" />
      {status?.charAt(0).toUpperCase() + status?.slice(1) || "Pending"}
    </span>
  );
};

const PatientDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    completedAppointments: 0,
    pendingReports: 0,
  });
  const [nextAppointment, setNextAppointment] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [emergencyContacts, setEmergencyContacts] = useState([]);

  // Feedback Form Modal State
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Success Thank You Modal State
  const [showThankYouModal, setShowThankYouModal] = useState(false);

  // Helper to check if review is already submitted & locked
  const isAppointmentReviewed = (apt) =>
    Boolean(apt?.isReviewed || apt?.review || apt?.comment || apt?.feedback);

  // Real-time fetch function
  const fetchDashboardData = useCallback(async (silent = false) => {
    try {
      if (!silent) {
        setLoading(true);
      } else {
        setSyncing(true);
      }

      const [appointmentsRes, emergencyRes] = await Promise.allSettled([
        api.get("/patients/appointments"),
        api.get("/patients/emergency-contacts"),
      ]);

      if (appointmentsRes.status === "fulfilled") {
        const appointments =
          appointmentsRes.value.data?.appointments ||
          appointmentsRes.value.data ||
          [];

        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const upcoming = appointments
          .filter((apt) => {
            const aptDate = new Date(apt.date);
            aptDate.setHours(0, 0, 0, 0);
            return (
              aptDate >= todayStart && apt.status?.toLowerCase() === "confirmed"
            );
          })
          .sort((a, b) => new Date(a.date) - new Date(b.date));

        const completed = appointments.filter(
          (apt) => apt.status?.toLowerCase() === "completed",
        );

        const pending = appointments.filter(
          (apt) => apt.status?.toLowerCase() === "pending",
        );

        setStats({
          upcomingAppointments: upcoming.length,
          completedAppointments: completed.length,
          pendingReports: pending.length,
        });

        setNextAppointment(upcoming.length > 0 ? upcoming[0] : null);

        const sortedRecent = [...appointments].sort(
          (a, b) =>
            new Date(b.updatedAt || b.createdAt || b.date) -
            new Date(a.updatedAt || a.createdAt || a.date),
        );
        setRecentAppointments(sortedRecent.slice(0, 5));
        setLastUpdated(new Date());
      } else if (!silent) {
        toast.error("Could not fetch appointments schedule");
      }

      if (emergencyRes.status === "fulfilled") {
        const contactsList =
          emergencyRes.value.data?.contacts ||
          emergencyRes.value.data?.emergencyContacts ||
          [];
        setEmergencyContacts(contactsList);
      }
    } catch (error) {
      console.error("Dashboard parallel fetch error:", error);
      if (!silent) {
        toast.error("Failed to sync dashboard data");
      }
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, []);

  // Initial load + Real-time auto-polling (15s) + Instant refresh on tab visibility
  useEffect(() => {
    fetchDashboardData(false);

    const pollInterval = setInterval(() => {
      if (document.visibilityState === "visible") {
        fetchDashboardData(true);
      }
    }, 15000);

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchDashboardData(true);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      clearInterval(pollInterval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchDashboardData]);

  // One-Time Quick Star Rating Trigger (Locked once rated/reviewed)
  const handleRateDoctor = async (apt, ratingValue) => {
    if (isAppointmentReviewed(apt) || Number(apt.rating) > 0) {
      toast.error("Rating already submitted and cannot be changed.");
      return;
    }

    try {
      const response = await api.put(
        `/patients/appointments/${apt._id}/rating`,
        { rating: Number(ratingValue) },
      );

      if (response.data?.success || response.status === 200) {
        toast.success("Thank you for rating the doctor!");
        setRecentAppointments((prev) =>
          prev.map((item) =>
            item._id === apt._id ? { ...item, rating: ratingValue } : item,
          ),
        );
        fetchDashboardData(true);
      }
    } catch (error) {
      console.error("Error rating doctor:", error);
      toast.error(error.response?.data?.error || "Failed to submit rating");
    }
  };

  // Open Feedback Modal ONLY if not already submitted
  const handleOpenFeedbackModal = (apt) => {
    if (isAppointmentReviewed(apt)) {
      toast.error("You have already submitted a review for this visit.");
      return;
    }
    setSelectedAppointment(apt);
    setFeedbackRating(apt.rating || 5);
    setFeedbackComment("");
  };

  // One-Time Detailed Feedback Submission
  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!selectedAppointment) return;

    if (isAppointmentReviewed(selectedAppointment)) {
      toast.error("Review is already submitted and cannot be modified.");
      setSelectedAppointment(null);
      return;
    }

    if (!feedbackComment.trim()) {
      toast.error("Please write your review");
      return;
    }

    try {
      setSubmittingFeedback(true);

      const payload = {
        appointmentId: selectedAppointment._id,
        rating: Number(feedbackRating),
        comment: feedbackComment.trim(),
      };

      const response = await api.put("/patients/reviews", payload);

      if (response.data?.success || response.status === 200) {
        const reviewText = feedbackComment.trim();

        // Permanently lock review in local state immediately
        setRecentAppointments((prev) =>
          prev.map((apt) =>
            apt._id === selectedAppointment._id
              ? {
                  ...apt,
                  rating: feedbackRating,
                  review: reviewText,
                  comment: reviewText,
                  isReviewed: true,
                }
              : apt,
          ),
        );

        setSelectedAppointment(null);
        setFeedbackComment("");
        setShowThankYouModal(true);
        fetchDashboardData(true);
      } else {
        toast.error(response.data?.message || "Failed to save review");
      }
    } catch (error) {
      console.error("Feedback submit error:", error);
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to submit review",
      );
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const handleCallEmergency = async (contact) => {
    const number = typeof contact === "string" ? contact : contact.number;
    const label =
      typeof contact === "string" ? "Emergency Helpline" : contact.name;

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(number);
      }
      toast.success(`Calling ${label} (${number}) — Number copied!`, {
        duration: 4000,
      });
    } catch {
      toast.success(`Dialing ${label}: ${number}`);
    }

    window.location.href = `tel:${number}`;
  };

  if (loading) return <DashboardSkeleton />;

  return (
    <div className="w-full min-h-screen bg-slate-50/60 pb-12 font-sans">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-8">
        {/* Patient Welcome Banner */}
        <WelcomeSection
          user={user}
          getGreeting={getGreeting}
          syncing={syncing}
          lastUpdated={lastUpdated}
          onManualRefresh={() => fetchDashboardData(true)}
        />

        {/* Patient Overview Metrics */}
        <HealthStats stats={stats} />

        {/* Patient Quick Actions */}
        <QuickActions navigate={navigate} />

        {/* Schedule & Emergency Assistance Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-8 space-y-6">
            <NextAppointmentCard
              appointment={nextAppointment}
              navigate={navigate}
            />
            <RecentAppointments
              appointments={recentAppointments}
              onRateDoctor={handleRateDoctor}
              onOpenFeedback={handleOpenFeedbackModal}
            />
          </div>

          <div className="xl:col-span-4 space-y-6">
            <EmergencyContact
              contacts={emergencyContacts}
              onCall={handleCallEmergency}
            />
          </div>
        </div>
      </div>

      {/* Doctor Review & Feedback Input Modal (One-Time Only) */}
      {selectedAppointment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-200 text-left relative">
            <button
              onClick={() => setSelectedAppointment(null)}
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Doctor Feedback
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Review for Dr.{" "}
                  {(
                    selectedAppointment.doctor?.user?.fullName ||
                    selectedAppointment.doctor?.fullName ||
                    "Doctor"
                  ).replace(/^Dr\.\s*/i, "")}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Rating
                </label>
                <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-2xl border border-slate-200/80 justify-center">
                  <RatingStars
                    currentRating={feedbackRating}
                    onRate={(stars) => setFeedbackRating(stars)}
                    locked={false}
                  />
                  <span className="text-xs font-bold text-slate-700 ml-2">
                    {feedbackRating} / 5
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Your Patient Experience / Review
                </label>
                <textarea
                  rows={4}
                  value={feedbackComment}
                  onChange={(e) => setFeedbackComment(e.target.value)}
                  placeholder="Share details about doctor consultation, diagnosis, and experience..."
                  required
                  className="w-full text-xs font-medium bg-white border border-slate-200 rounded-2xl p-3 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all resize-none"
                />
                <p className="text-[10px] text-amber-600 font-semibold mt-1">
                  Note: Once submitted, your review is final and cannot be
                  edited later.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedAppointment(null)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingFeedback}
                  className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submittingFeedback ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Thank You Feedback Popup Modal */}
      {showThankYouModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-100 text-center animate-in fade-in zoom-in duration-300 relative">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
              <CheckCircle2 className="w-10 h-10 animate-bounce" />
            </div>

            <h3 className="text-xl font-extrabold text-slate-900">
              Thank You!
            </h3>
            <p className="text-xs text-slate-500 font-medium mt-2 leading-relaxed">
              Your valuable feedback has been submitted successfully. It helps
              us improve patient care and support our healthcare professionals!
            </p>

            <button
              onClick={() => setShowThankYouModal(false)}
              className="mt-6 w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Skeleton Placeholder Component
const DashboardSkeleton = () => (
  <div className="w-full min-h-screen bg-slate-50 py-6 px-4 sm:px-6 lg:px-8 font-sans">
    <div className="w-full max-w-[1920px] mx-auto space-y-6 animate-pulse">
      <div className="bg-slate-200 rounded-3xl h-36"></div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="bg-white rounded-2xl p-6 h-24 shadow-sm"
          ></div>
        ))}
      </div>
    </div>
  </div>
);

// Welcome Header Section Sub-Component with Live Sync Indicator
const WelcomeSection = ({
  user,
  getGreeting,
  syncing,
  lastUpdated,
  onManualRefresh,
}) => (
  <div className="w-full bg-emerald-700 text-white rounded-3xl p-6 sm:p-8 shadow-md hover:shadow-xl transition-all duration-300 relative overflow-hidden group text-left">
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          {getGreeting()}, {user?.fullName?.split(" ")[0] || "Patient"}!
        </h1>
        <p className="text-emerald-100 text-xs sm:text-sm mt-1.5 font-medium">
          Welcome to your health portal •{" "}
          {new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
      </div>

      <div className="flex items-center gap-2.5 self-start sm:self-auto">
        <button
          type="button"
          onClick={onManualRefresh}
          title="Sync live data now"
          className="bg-white/10 hover:bg-white/20 backdrop-blur-sm px-3.5 py-2.5 rounded-xl border border-white/20 transition-all duration-300 flex items-center gap-2 cursor-pointer"
        >
          <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
          <div className="text-left">
            <p className="text-[10px] uppercase font-bold text-emerald-200 leading-none">
              Live Sync
            </p>
            <p className="text-[11px] font-bold text-white mt-0.5">
              {lastUpdated.toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <RefreshCw
            className={`w-3.5 h-3.5 text-emerald-200 ml-1 ${
              syncing ? "animate-spin" : ""
            }`}
          />
        </button>

        <div className="bg-white/10 backdrop-blur-sm px-4 py-2.5 rounded-xl border border-white/20 hover:bg-white/20 transition-all duration-300">
          <p className="text-[10px] uppercase font-bold text-emerald-200 leading-none">
            Account Role
          </p>
          <p className="text-xs font-extrabold text-white capitalize mt-0.5">
            {user?.role || "Patient"}
          </p>
        </div>
      </div>
    </div>
    <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none group-hover:bg-white/20 transition-all duration-500" />
  </div>
);

// Health Statistics Cards Sub-Component
const HealthStats = ({ stats }) => {
  const statItems = [
    {
      icon: CalendarCheck,
      label: "Upcoming Visits",
      value: stats.upcomingAppointments,
      color: "text-blue-600 bg-blue-50",
    },
    {
      icon: CheckCircle,
      label: "Completed Consults",
      value: stats.completedAppointments,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      icon: FileText,
      label: "Pending Requests",
      value: stats.pendingReports,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-left">
      {statItems.map((stat) => (
        <div
          key={stat.label}
          className="group bg-white rounded-2xl p-5 shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 hover:-translate-y-1.5 transition-all duration-300 flex items-center justify-between relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
          <div className="relative z-10">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              {stat.label}
            </p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1 group-hover:text-emerald-700 transition-colors">
              {stat.value}
            </p>
          </div>
          <div
            className={`p-3 rounded-xl ${stat.color} group-hover:scale-110 transition-transform duration-300 relative z-10`}
          >
            <stat.icon className="w-5 h-5" />
          </div>
        </div>
      ))}
    </div>
  );
};

// Quick Actions Navigation Grid Sub-Component
const QuickActions = ({ navigate }) => {
  const actions = [
    {
      icon: CalendarPlus,
      title: "Book Appointment",
      desc: "Schedule consultation",
      bg: "bg-emerald-700",
      path: "/patient/book-appointment",
      prominent: true,
    },
    {
      icon: CalendarCheck,
      title: "My Appointments",
      desc: "View your schedule",
      bg: "bg-teal-600",
      path: "/patient/appointments",
    },
    {
      icon: FileText,
      title: "Medical Records",
      desc: "Prescriptions & history",
      bg: "bg-indigo-600",
      path: "/patient/medical-records",
    },
    {
      icon: MessageSquare,
      title: "Support Ticket",
      desc: "Inquiries & assistance",
      bg: "bg-amber-600",
      path: "/patient/support",
    },
  ];

  return (
    <div className="space-y-4 text-left">
      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-emerald-600" />
        Quick Actions
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action) => (
          <button
            key={action.title}
            onClick={() => navigate(action.path)}
            className={`group bg-white rounded-2xl p-5 shadow-xs hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 text-left border cursor-pointer relative overflow-hidden ${
              action.prominent
                ? "border-emerald-300 ring-2 ring-emerald-500/10"
                : "border-slate-100 hover:border-emerald-300"
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div
                className={`${action.bg} p-3 rounded-xl w-11 h-11 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-xs`}
              >
                <action.icon className="w-5 h-5 text-white" />
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-emerald-600 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
              {action.title}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">
              {action.desc}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};

// Next Scheduled Appointment Highlight Sub-Component
const NextAppointmentCard = ({ appointment, navigate }) => {
  if (!appointment) {
    return (
      <div className="group bg-white rounded-3xl shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 transition-all duration-300 p-8 text-center space-y-3">
        <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center mx-auto text-emerald-600 group-hover:scale-110 transition-transform">
          <Calendar className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-base font-bold text-slate-900">
            No Upcoming Appointments
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto font-medium">
            You don't have any visits scheduled. Easily find a specialist and
            book a convenient slot.
          </p>
        </div>
        <button
          onClick={() => navigate("/patient/book-appointment")}
          className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs hover:scale-105 transition-all shadow-md cursor-pointer"
        >
          Book an Appointment
        </button>
      </div>
    );
  }

  const rawDoctorName =
    appointment.doctor?.user?.fullName ||
    appointment.doctor?.fullName ||
    "Doctor";
  const cleanDoctorName = rawDoctorName.replace(/^Dr\.\s*/i, "");
  const doctorPhoto =
    appointment.doctor?.photo ||
    appointment.doctor?.user?.avatar ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      cleanDoctorName,
    )}&background=059669&color=fff`;

  return (
    <div className="group bg-white rounded-3xl shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 transition-all duration-300 overflow-hidden text-left">
      <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-emerald-600" />
          Next Scheduled Visit
        </h2>
        <StatusBadge status={appointment.status} />
      </div>

      <div className="p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <img
            src={doctorPhoto}
            alt={`Dr. ${cleanDoctorName}`}
            className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-4 ring-slate-50 flex-shrink-0 group-hover:scale-105 transition-transform"
          />
          <div>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-700 transition-colors">
              Dr. {cleanDoctorName}
            </h3>
            <p className="text-xs font-semibold text-emerald-700 mt-0.5">
              {appointment.doctor?.specialization || "General Physician"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-slate-50 group-hover:bg-emerald-50/40 transition-colors rounded-2xl p-4 text-xs border border-slate-100">
          <div>
            <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">
              Date
            </span>
            <p className="font-bold text-slate-900 text-xs sm:text-sm mt-0.5">
              {new Date(appointment.date).toLocaleDateString("en-IN", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>
          <div>
            <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">
              Time
            </span>
            <p className="font-bold text-slate-900 text-xs sm:text-sm mt-0.5">
              {appointment.timeSlot || "Scheduled"}
            </p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="text-slate-400 font-medium uppercase text-[10px] tracking-wider">
              Mode
            </span>
            <p className="font-bold text-emerald-700 text-xs sm:text-sm mt-0.5">
              {appointment.appointmentType || "In-Person"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Recent Activity & Strict One-Time Rating/Feedback Sub-Component
const RecentAppointments = ({
  appointments,
  onRateDoctor,
  onOpenFeedback,
}) => (
  <div className="group bg-white rounded-3xl shadow-xs hover:shadow-xl border border-slate-100 hover:border-emerald-300 transition-all duration-300 overflow-hidden text-left">
    <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
      <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
        <Clock className="w-4 h-4 text-emerald-600" />
        Recent Activity & Doctor Feedback
      </h2>
      <Link
        to="/patient/appointments"
        className="text-xs text-emerald-700 font-bold flex items-center gap-1 hover:underline"
      >
        View All <ChevronRight className="w-3.5 h-3.5" />
      </Link>
    </div>

    {appointments.length === 0 ? (
      <div className="p-8 text-center text-slate-400 text-xs font-medium">
        No recent appointment history found.
      </div>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-slate-50 text-slate-400 font-bold uppercase text-[10px]">
            <tr>
              <th className="px-6 py-3">Doctor</th>
              <th className="px-6 py-3 hidden sm:table-cell">Specialty</th>
              <th className="px-6 py-3">Status</th>
              <th className="px-6 py-3 text-center">Rating & Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-medium">
            {appointments.map((apt) => {
              const hasSubmittedReview = Boolean(
                apt.isReviewed || apt.review || apt.comment || apt.feedback,
              );
              const isRatingLocked =
                hasSubmittedReview || Number(apt.rating) > 0;

              return (
                <tr
                  key={apt._id}
                  className="hover:bg-slate-50/80 transition-colors"
                >
                  <td className="px-6 py-4 font-bold text-slate-900">
                    Dr.{" "}
                    {(
                      apt.doctor?.user?.fullName ||
                      apt.doctor?.fullName ||
                      "Doctor"
                    ).replace(/^Dr\.\s*/i, "")}
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell text-slate-600">
                    {apt.doctor?.specialization || "General"}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={apt.status} />
                  </td>
                  <td className="px-6 py-4 text-center">
                    {apt.status?.toLowerCase() === "completed" ? (
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-2">
                        <RatingStars
                          currentRating={apt.rating || 0}
                          onRate={(stars) => onRateDoctor(apt, stars)}
                          locked={isRatingLocked}
                        />
                        {hasSubmittedReview ? (
                          <span
                            title="Review submitted and locked"
                            className="px-3 py-1 rounded-lg text-[11px] font-bold bg-slate-100 text-slate-600 border border-slate-200 flex items-center gap-1 select-none"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                            Submitted
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onOpenFeedback(apt)}
                            className="px-3 py-1 rounded-lg text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors flex items-center gap-1 cursor-pointer"
                          >
                            <MessageCircle className="w-3 h-3" />
                            Write Review
                          </button>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 italic font-normal">
                        Available after visit
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

// Interactive Star Rating Input Sub-Component (Supports Read-Only Lock After Submit)
const RatingStars = ({ currentRating, onRate, locked = false }) => {
  const [hover, setHover] = useState(0);

  return (
    <div
      className="flex items-center justify-center gap-1"
      onClick={(e) => e.stopPropagation()}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={locked}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!locked && onRate) {
              onRate(star);
            }
          }}
          onMouseEnter={() => {
            if (!locked) setHover(star);
          }}
          onMouseLeave={() => {
            if (!locked) setHover(0);
          }}
          className={`p-0.5 focus:outline-none transition-transform ${
            locked ? "cursor-default" : "hover:scale-125 cursor-pointer"
          }`}
        >
          <Star
            className={`w-4 h-4 transition-colors ${
              star <= ((locked ? 0 : hover) || currentRating)
                ? "text-amber-400 fill-amber-400"
                : "text-slate-300"
            }`}
          />
        </button>
      ))}
    </div>
  );
};

// Emergency Contacts Quick Trigger Sub-Component
const EmergencyContact = ({ contacts, onCall }) => {
  const displayContacts =
    contacts?.length > 0
      ? contacts
      : [
          { name: "National Emergency", number: "112" },
          { name: "Ambulance Direct", number: "108" },
          { name: "Medical Helpline", number: "102" },
        ];

  return (
    <div className="group bg-gradient-to-br from-rose-600 to-red-700 rounded-3xl shadow-md hover:shadow-2xl hover:scale-[1.01] transition-all duration-300 p-6 text-white relative overflow-hidden text-left">
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2.5 bg-white/20 rounded-xl group-hover:scale-110 transition-transform">
            <Phone className="w-5 h-5 text-white animate-bounce" />
          </div>
          <div>
            <h3 className="font-extrabold text-base">Emergency Assistance</h3>
            <p className="text-xs text-rose-100 font-medium">
              24/7 rapid response • Tap to call or copy
            </p>
          </div>
        </div>

        <div className="space-y-2.5">
          {displayContacts.slice(0, 3).map((contact, index) => (
            <button
              key={contact._id || index}
              type="button"
              onClick={() => onCall(contact)}
              className="w-full py-3 px-4 rounded-2xl bg-white/15 hover:bg-white/25 active:scale-[0.98] text-white font-bold text-xs transition-all flex items-center justify-between border border-white/15 cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 shrink-0" />
                <span>{contact.name}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-white text-rose-700 font-extrabold text-xs">
                {contact.number}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all duration-500 pointer-events-none" />
    </div>
  );
};

export default PatientDashboard;