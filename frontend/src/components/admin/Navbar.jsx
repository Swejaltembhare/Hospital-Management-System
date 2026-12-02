// import React, { useState, useEffect, useRef } from "react";
// import { motion, AnimatePresence } from "framer-motion";
// import toast from "react-hot-toast";
// import { useAuth } from "../../context/AuthContext";
// import { Link, useNavigate } from "react-router-dom";
// import {
//   Menu,
//   Search,
//   Bell,
//   User,
//   Settings,
//   LogOut,
//   ChevronDown,
//   HeartPulse,
//   X,
// } from "lucide-react";
// import { adminAPI } from "../../services/api";

// const Navbar = ({
//   sidebarOpen,
//   setSidebarOpen,
//   mobileSidebarOpen,
//   setMobileSidebarOpen,
// }) => {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [notificationsOpen, setNotificationsOpen] = useState(false);
//   const [profileOpen, setProfileOpen] = useState(false);
//   const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [notifications, setNotifications] = useState([]);
//   const [unreadCount, setUnreadCount] = useState(0);
//   const [loading, setLoading] = useState(false);
//   const notificationRef = useRef(null);
//   const profileRef = useRef(null);

//   // Fetch admin notifications from backend API
//   const fetchNotifications = async () => {
//     try {
//       setLoading(true);
//       const response = await adminAPI.getNotifications();
//       const data = response.data || response;
//       const list = data.notifications || (Array.isArray(data) ? data : []);

//       setNotifications(list);
//       setUnreadCount(data.unreadCount ?? list.filter((n) => !n.read).length);
//     } catch (err) {
//       console.error("Error fetching notifications:", err);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Setup notification polling interval and click outside listener
//   useEffect(() => {
//     fetchNotifications();

//     const interval = setInterval(fetchNotifications, 30000);

//     const handleClickOutside = (event) => {
//       if (
//         notificationRef.current &&
//         !notificationRef.current.contains(event.target)
//       ) {
//         setNotificationsOpen(false);
//       }
//       if (profileRef.current && !profileRef.current.contains(event.target)) {
//         setProfileOpen(false);
//       }
//     };

//     document.addEventListener("mousedown", handleClickOutside);

//     return () => {
//       clearInterval(interval);
//       document.removeEventListener("mousedown", handleClickOutside);
//     };
//   }, []);

//   // Mark single notification as read (guarded against duplicate decrements)
//   const markAsRead = async (notificationId) => {
//     const target = notifications.find((n) => n._id === notificationId);
//     if (!target || target.read) return;

//     try {
//       await adminAPI.markNotificationRead(notificationId);

//       setNotifications((prev) =>
//         prev.map((notif) =>
//           notif._id === notificationId ? { ...notif, read: true } : notif,
//         ),
//       );

//       setUnreadCount((prev) => Math.max(0, prev - 1));
//     } catch (err) {
//       console.error("Error marking notification as read:", err);
//     }
//   };

//   // Mark all notifications as read
//   const markAllAsRead = async () => {
//     try {
//       await adminAPI.markAllNotificationsRead();
//       setNotifications((prev) =>
//         prev.map((notif) => ({ ...notif, read: true })),
//       );
//       setUnreadCount(0);
//       toast.success("All notifications marked as read");
//     } catch (err) {
//       console.error("Error marking all as read:", err);
//       toast.error("Failed to mark all as read");
//     }
//   };

//   // Resolve destination route for notification click
//   const getNotificationRoute = (notification) => {
//     if (notification.link || notification.route) {
//       return notification.link || notification.route;
//     }

//     const context =
//       `${notification.type || ""} ${notification.entityType || ""} ${notification.title || ""} ${notification.message || ""}`.toLowerCase();

//     if (context.includes("appointment")) return "/admin/appointments";
//     if (context.includes("patient")) return "/admin/patients";
//     if (context.includes("doctor")) return "/admin/doctors";
//     if (
//       context.includes("invoice") ||
//       context.includes("billing") ||
//       context.includes("payment")
//     ) {
//       return "/admin/billing";
//     }
//     if (
//       context.includes("support") ||
//       context.includes("ticket") ||
//       context.includes("message")
//     ) {
//       return "/admin/support";
//     }

//     return "/admin/dashboard";
//   };

//   const handleNotificationClick = async (notification) => {
//     if (!notification.read) {
//       await markAsRead(notification._id);
//     }

//     setNotificationsOpen(false);
//     navigate(getNotificationRoute(notification));
//   };

//   const handleLogout = () => {
//     logout();
//     toast.success("Logged out successfully");
//     navigate("/login");
//   };

//   const handleSearch = (e) => {
//     e.preventDefault();
//     if (searchQuery.trim()) {
//       navigate(`/admin/search?q=${encodeURIComponent(searchQuery.trim())}`);
//       setSearchQuery("");
//       setMobileSearchOpen(false);
//     }
//   };

//   return (
//     <motion.nav
//       initial={{ y: -20, opacity: 0 }}
//       animate={{ y: 0, opacity: 1 }}
//       className="fixed top-0 right-0 left-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs font-sans"
//     >
//       <div className="flex items-center justify-between h-16 px-3 sm:px-6 lg:px-8 gap-2">
//         <div className="flex items-center gap-2 sm:gap-4 min-w-0">
//           <button
//             type="button"
//             onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
//             aria-label="Toggle mobile sidebar"
//             className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 active:scale-95 transition lg:hidden cursor-pointer shrink-0"
//           >
//             <Menu size={21} />
//           </button>
//           <button
//             type="button"
//             onClick={() => setSidebarOpen(!sidebarOpen)}
//             aria-label="Toggle desktop sidebar"
//             className="hidden lg:block p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition cursor-pointer shrink-0"
//           >
//             <Menu size={22} />
//           </button>

//           <Link
//             to="/"
//             className="flex items-center gap-2.5 sm:gap-3 group min-w-0"
//           >
//             <div className="relative shrink-0">
//               <div className="absolute inset-0 rounded-xl sm:rounded-2xl bg-emerald-600 blur-xs opacity-30 group-hover:opacity-60 transition" />
//               <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-700 flex items-center justify-center shadow-sm">
//                 <HeartPulse className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
//               </div>
//             </div>

//             <div className="min-w-0">
//               <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight leading-none truncate">
//                 MediCare
//               </h1>
//               <p className="hidden sm:block text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-0.5 truncate">
//                 Hospital Management System
//               </p>
//             </div>
//           </Link>
//         </div>

//         {/* Desktop Global Search Input */}
//         <form
//           onSubmit={handleSearch}
//           className="flex-1 max-w-md mx-2 lg:mx-4 hidden md:block"
//         >
//           <div className="relative">
//             <Search
//               className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
//               size={16}
//             />
//             <input
//               type="text"
//               placeholder="Search doctors, patients, appointments..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200/90 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all text-xs font-medium"
//             />
//           </div>
//         </form>

//         <div className="flex items-center gap-1 sm:gap-2 shrink-0">
//           <button
//             type="button"
//             onClick={() => {
//               setMobileSearchOpen(!mobileSearchOpen);
//               setNotificationsOpen(false);
//               setProfileOpen(false);
//             }}
//             aria-label="Search"
//             className="md:hidden p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition cursor-pointer"
//           >
//             {mobileSearchOpen ? <X size={19} /> : <Search size={19} />}
//           </button>

//           <div className="relative" ref={notificationRef}>
//             <button
//               type="button"
//               onClick={() => {
//                 setNotificationsOpen(!notificationsOpen);
//                 setProfileOpen(false);
//                 setMobileSearchOpen(false);
//               }}
//               className="p-2 sm:p-2.5 rounded-xl hover:bg-slate-100 text-slate-600 transition relative cursor-pointer"
//               aria-label="Notifications"
//             >
//               <Bell size={20} />
//               {unreadCount > 0 && (
//                 <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 animate-pulse shadow-2xs">
//                   {unreadCount > 99 ? "99+" : unreadCount}
//                 </span>
//               )}
//             </button>

//             <AnimatePresence>
//               {notificationsOpen && (
//                 <motion.div
//                   initial={{ opacity: 0, y: 10, scale: 0.96 }}
//                   animate={{ opacity: 1, y: 0, scale: 1 }}
//                   exit={{ opacity: 0, y: 10, scale: 0.96 }}
//                   transition={{ duration: 0.2 }}
//                   className="fixed inset-x-3 top-16 sm:inset-x-auto sm:absolute sm:right-0 sm:top-12 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-50 font-sans"
//                 >
//                   <div className="p-3.5 sm:p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
//                     <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
//                       Notifications ({unreadCount})
//                     </h3>
//                     <div className="flex items-center gap-2">
//                       {unreadCount > 0 && (
//                         <button
//                           type="button"
//                           onClick={markAllAsRead}
//                           className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold cursor-pointer"
//                         >
//                           Mark all read
//                         </button>
//                       )}
//                       <button
//                         type="button"
//                         onClick={() => setNotificationsOpen(false)}
//                         className="p-1 hover:bg-slate-200/60 rounded-lg transition text-slate-400 cursor-pointer"
//                       >
//                         <X size={15} />
//                       </button>
//                     </div>
//                   </div>

//                   <div className="max-h-[65vh] sm:max-h-72 overflow-y-auto divide-y divide-slate-100 scrollbar-thin scrollbar-thumb-slate-200">
//                     {loading && notifications.length === 0 ? (
//                       <div className="p-6 text-center text-xs text-slate-400">
//                         Loading...
//                       </div>
//                     ) : notifications.length === 0 ? (
//                       <div className="p-8 text-center text-slate-400">
//                         <p className="text-xs font-semibold">
//                           No notifications
//                         </p>
//                       </div>
//                     ) : (
//                       notifications.map((notification) => (
//                         <div
//                           key={notification._id}
//                           onClick={() => handleNotificationClick(notification)}
//                           className={`p-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
//                             notification.read
//                               ? "bg-white hover:bg-slate-50 opacity-75"
//                               : "bg-emerald-50/30 hover:bg-emerald-50/70"
//                           }`}
//                         >
//                           <div className="mt-1 shrink-0">
//                             <span
//                               className={`w-2 h-2 rounded-full block ${
//                                 notification.read
//                                   ? "bg-slate-300"
//                                   : "bg-emerald-600 animate-pulse"
//                               }`}
//                             ></span>
//                           </div>

//                           <div className="flex-1 min-w-0 text-left">
//                             <div className="flex items-center justify-between gap-2">
//                               <p
//                                 className={`text-xs ${
//                                   notification.read
//                                     ? "text-slate-600 font-medium"
//                                     : "font-bold text-slate-900"
//                                 } truncate`}
//                               >
//                                 {notification.title}
//                               </p>
//                               <span className="text-[9px] text-slate-400 font-medium shrink-0">
//                                 {new Date(
//                                   notification.createdAt,
//                                 ).toLocaleTimeString([], {
//                                   hour: "2-digit",
//                                   minute: "2-digit",
//                                 })}
//                               </span>
//                             </div>

//                             {notification.message && (
//                               <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-snug">
//                                 {notification.message}
//                               </p>
//                             )}
//                           </div>
//                         </div>
//                       ))
//                     )}
//                   </div>
//                 </motion.div>
//               )}
//             </AnimatePresence>
//           </div>

//           {/* User Profile Menu Dropdown */}
//           <div className="relative" ref={profileRef}>
//             <button
//               type="button"
//               onClick={() => {
//                 setProfileOpen(!profileOpen);
//                 setNotificationsOpen(false);
//                 setMobileSearchOpen(false);
//               }}
//               className="flex items-center gap-2 p-1 sm:p-1.5 rounded-2xl hover:bg-slate-100 transition cursor-pointer"
//             >
//               <div className="w-8 h-8 bg-emerald-700 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-2xs shrink-0">
//                 {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
//               </div>
//               <span className="hidden lg:block text-xs font-bold text-slate-800 max-w-[140px] truncate">
//                 {user?.fullName || "Admin"}
//               </span>
//               <ChevronDown
//                 size={14}
//                 className="hidden lg:block text-slate-400"
//               />
//             </button>

//             <AnimatePresence>
//               {profileOpen && (
//                 <motion.div
//                   initial={{ opacity: 0, y: 10, scale: 0.96 }}
//                   animate={{ opacity: 1, y: 0, scale: 1 }}
//                   exit={{ opacity: 0, y: 10, scale: 0.96 }}
//                   transition={{ duration: 0.2 }}
//                   className="absolute right-0 top-12 w-56 max-w-[calc(100vw-1.5rem)] bg-white rounded-3xl shadow-2xl border border-slate-100 p-2 z-50 font-sans space-y-1 text-left"
//                 >
//                   <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100/80">
//                     <p className="text-xs font-bold text-slate-900 truncate">
//                       {user?.fullName || "Admin User"}
//                     </p>
//                     <p className="text-[10px] text-slate-500 truncate mt-0.5">
//                       {user?.email || "admin@hospital.com"}
//                     </p>
//                   </div>

//                   <Link
//                     to="/admin/profile"
//                     onClick={() => setProfileOpen(false)}
//                     className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
//                   >
//                     <User size={15} className="text-emerald-700 shrink-0" />{" "}
//                     Profile
//                   </Link>
//                   <Link
//                     to="/admin/settings"
//                     onClick={() => setProfileOpen(false)}
//                     className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
//                   >
//                     <Settings size={15} className="text-emerald-700 shrink-0" />{" "}
//                     Settings
//                   </Link>
//                   <button
//                     type="button"
//                     onClick={handleLogout}
//                     className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
//                   >
//                     <LogOut size={15} className="shrink-0" /> Logout
//                   </button>
//                 </motion.div>
//               )}
//             </AnimatePresence>
//           </div>
//         </div>
//       </div>

//       <AnimatePresence>
//         {mobileSearchOpen && (
//           <motion.div
//             initial={{ height: 0, opacity: 0 }}
//             animate={{ height: "auto", opacity: 1 }}
//             exit={{ height: 0, opacity: 0 }}
//             className="md:hidden border-t border-slate-100 bg-white px-3 py-2.5 overflow-hidden"
//           >
//             <form onSubmit={handleSearch} className="relative">
//               <Search
//                 className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
//                 size={15}
//               />
//               <input
//                 type="text"
//                 autoFocus
//                 placeholder="Search doctors, patients, appointments..."
//                 value={searchQuery}
//                 onChange={(e) => setSearchQuery(e.target.value)}
//                 className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-xs font-medium"
//               />
//             </form>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </motion.nav>
//   );
// };

// export default Navbar;




import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import {
  Menu,
  Search,
  Bell,
  User,
  Settings,
  LogOut,
  ChevronDown,
  HeartPulse,
  X,
  Stethoscope,
  Users,
  Calendar,
  ArrowRight,
} from "lucide-react";
import { adminAPI } from "../../services/api";

const ADMIN_PAGES = [
  {
    label: "Dashboard Overview",
    path: "/admin/dashboard",
    keywords: "home analytics stats overview",
  },
  {
    label: "Manage Doctors",
    path: "/admin/doctors",
    keywords: "doctor specialist schedule",
  },
  {
    label: "Manage Patients",
    path: "/admin/patients",
    keywords: "patient users records",
  },
  {
    label: "Appointments",
    path: "/admin/appointments",
    keywords: "booking slots schedule",
  },
  {
    label: "Departments",
    path: "/admin/departments",
    keywords: "cardiology neurology ortho department",
  },
  {
    label: "Billing & Invoices",
    path: "/admin/billing",
    keywords: "payment fee invoice",
  },
  {
    label: "Audit Logs & Activity",
    path: "/admin/audit-logs",
    keywords: "activity logs history",
  },
  {
    label: "Admin Profile",
    path: "/admin/profile",
    keywords: "account profile details",
  },
  {
    label: "Admin Settings",
    path: "/admin/settings",
    keywords: "config settings password",
  },
];

const Navbar = ({
  sidebarOpen,
  setSidebarOpen,
  mobileSidebarOpen,
  setMobileSidebarOpen,
}) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchData, setSearchData] = useState({ doctors: [], patients: [] });
  const [searchLoaded, setSearchLoaded] = useState(false);

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const notificationRef = useRef(null);
  const profileRef = useRef(null);
  const searchRef = useRef(null);

  // Fetch doctors & patients once when user interacts with search
  const loadSearchData = async () => {
    if (searchLoaded) return;
    try {
      const [docRes, patRes] = await Promise.allSettled([
        adminAPI.getDoctors?.() || adminAPI.getAllDoctors?.(),
        adminAPI.getPatients?.() || adminAPI.getAllPatients?.(),
      ]);

      const extract = (res, key) => {
        if (res.status !== "fulfilled" || !res.value) return [];
        const d = res.value.data || res.value;
        return d[key] || d.data || (Array.isArray(d) ? d : []);
      };

      setSearchData({
        doctors: extract(docRes, "doctors"),
        patients: extract(patRes, "patients"),
      });
      setSearchLoaded(true);
    } catch (err) {
      console.error("Search data load error:", err);
    }
  };

  // Fetch admin notifications from backend API
  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await adminAPI.getNotifications();
      const data = response.data || response;
      const list = data.notifications || (Array.isArray(data) ? data : []);

      setNotifications(list);
      setUnreadCount(data.unreadCount ?? list.filter((n) => !n.read).length);
    } catch (err) {
      console.error("Error fetching notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  // Setup notification polling interval and click outside listener
  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(fetchNotifications, 30000);

    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      clearInterval(interval);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Mark single notification as read (guarded against duplicate decrements)
  const markAsRead = async (notificationId) => {
    const target = notifications.find((n) => n._id === notificationId);
    if (!target || target.read) return;

    try {
      await adminAPI.markNotificationRead(notificationId);

      setNotifications((prev) =>
        prev.map((notif) =>
          notif._id === notificationId ? { ...notif, read: true } : notif,
        ),
      );

      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error("Error marking notification as read:", err);
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await adminAPI.markAllNotificationsRead();
      setNotifications((prev) =>
        prev.map((notif) => ({ ...notif, read: true })),
      );
      setUnreadCount(0);
      toast.success("All notifications marked as read");
    } catch (err) {
      console.error("Error marking all as read:", err);
      toast.error("Failed to mark all as read");
    }
  };

  // Resolve destination route for notification click
  const getNotificationRoute = (notification) => {
    if (notification.link || notification.route) {
      return notification.link || notification.route;
    }

    const context =
      `${notification.type || ""} ${notification.entityType || ""} ${notification.title || ""} ${notification.message || ""}`.toLowerCase();

    if (context.includes("appointment")) return "/admin/appointments";
    if (context.includes("patient")) return "/admin/patients";
    if (context.includes("doctor")) return "/admin/doctors";
    if (
      context.includes("invoice") ||
      context.includes("billing") ||
      context.includes("payment")
    ) {
      return "/admin/billing";
    }
    if (
      context.includes("support") ||
      context.includes("ticket") ||
      context.includes("message")
    ) {
      return "/admin/support";
    }

    return "/admin/dashboard";
  };

  const handleNotificationClick = async (notification) => {
    if (!notification.read) {
      await markAsRead(notification._id);
    }

    setNotificationsOpen(false);
    navigate(getNotificationRoute(notification));
  };

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
  };

  // Live search filtering
  const q = searchQuery.trim().toLowerCase();

  const matchedPages = q
    ? ADMIN_PAGES.filter(
        (p) => p.label.toLowerCase().includes(q) || p.keywords.includes(q),
      )
    : [];

  const matchedDoctors = q
    ? searchData.doctors
        .filter((d) => {
          const name = (
            d.user?.fullName ||
            d.fullName ||
            d.name ||
            ""
          ).toLowerCase();
          const spec = (
            d.specialization ||
            d.department?.name ||
            ""
          ).toLowerCase();
          return name.includes(q) || spec.includes(q);
        })
        .slice(0, 4)
    : [];

  const matchedPatients = q
    ? searchData.patients
        .filter((p) => {
          const name = (
            p.user?.fullName ||
            p.fullName ||
            p.name ||
            ""
          ).toLowerCase();
          const email = (p.user?.email || p.email || "").toLowerCase();
          return name.includes(q) || email.includes(q);
        })
        .slice(0, 4)
    : [];

  const handleSelectResult = (path) => {
    setSearchQuery("");
    setSearchFocused(false);
    setMobileSearchOpen(false);
    navigate(path);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (!q) return;
    if (matchedPages.length > 0) return handleSelectResult(matchedPages[0].path);
    if (matchedDoctors.length > 0) return handleSelectResult("/admin/doctors");
    if (matchedPatients.length > 0)
      return handleSelectResult("/admin/patients");
    toast.error(`No results found for "${searchQuery.trim()}"`);
  };

  // Reusable Search Results Dropdown UI
  const renderSearchDropdown = () => (
    <div className="bg-white rounded-2xl shadow-2xl border border-slate-200/90 overflow-hidden z-50 max-h-80 overflow-y-auto divide-y divide-slate-100 text-left">
      {matchedPages.length === 0 &&
      matchedDoctors.length === 0 &&
      matchedPatients.length === 0 ? (
        <div className="p-4 text-center text-xs text-slate-400 font-medium">
          No matches found for "{searchQuery}"
        </div>
      ) : (
        <>
          {matchedPages.length > 0 && (
            <div className="p-2">
              <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Admin Pages
              </p>
              {matchedPages.map((page) => (
                <button
                  key={page.path}
                  type="button"
                  onClick={() => handleSelectResult(page.path)}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-emerald-50 text-xs font-semibold text-slate-700 hover:text-emerald-800 transition cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Calendar size={14} className="text-emerald-600" />
                    {page.label}
                  </span>
                  <ArrowRight size={13} className="text-slate-400" />
                </button>
              ))}
            </div>
          )}

          {matchedDoctors.length > 0 && (
            <div className="p-2">
              <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Doctors
              </p>
              {matchedDoctors.map((doc) => (
                <button
                  key={doc._id || doc.id}
                  type="button"
                  onClick={() => handleSelectResult("/admin/doctors")}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-emerald-50 text-xs transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Stethoscope
                      size={14}
                      className="text-emerald-600 shrink-0"
                    />
                    <span className="font-bold text-slate-800 truncate">
                      {doc.user?.fullName || doc.fullName || doc.name}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 ml-2 shrink-0">
                    {doc.specialization || "Specialist"}
                  </span>
                </button>
              ))}
            </div>
          )}

          {matchedPatients.length > 0 && (
            <div className="p-2">
              <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Patients
              </p>
              {matchedPatients.map((pat) => (
                <button
                  key={pat._id || pat.id}
                  type="button"
                  onClick={() => handleSelectResult("/admin/patients")}
                  className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl hover:bg-emerald-50 text-xs transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Users size={14} className="text-emerald-600 shrink-0" />
                    <span className="font-bold text-slate-800 truncate">
                      {pat.user?.fullName || pat.fullName || pat.name}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400 ml-2 truncate">
                    {pat.user?.email || pat.email || ""}
                  </span>
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );

  return (
    <motion.nav
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 right-0 left-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs font-sans"
    >
      <div className="flex items-center justify-between h-16 px-3 sm:px-6 lg:px-8 gap-2">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            aria-label="Toggle mobile sidebar"
            className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 active:scale-95 transition lg:hidden cursor-pointer shrink-0"
          >
            <Menu size={21} />
          </button>
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label="Toggle desktop sidebar"
            className="hidden lg:block p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition cursor-pointer shrink-0"
          >
            <Menu size={22} />
          </button>

          <Link
            to="/"
            className="flex items-center gap-2.5 sm:gap-3 group min-w-0"
          >
            <div className="relative shrink-0">
              <div className="absolute inset-0 rounded-xl sm:rounded-2xl bg-emerald-600 blur-xs opacity-30 group-hover:opacity-60 transition" />
              <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-emerald-700 flex items-center justify-center shadow-sm">
                <HeartPulse className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
              </div>
            </div>

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight leading-none truncate">
                MediCare
              </h1>
              <p className="hidden sm:block text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-0.5 truncate">
                Hospital Management System
              </p>
            </div>
          </Link>
        </div>

        {/* Desktop Global Search Input with Live Dropdown */}
        <div
          ref={searchRef}
          className="flex-1 max-w-md mx-2 lg:mx-4 hidden md:block relative"
        >
          <form onSubmit={handleSearch}>
            <div className="relative">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={16}
              />
              <input
                type="text"
                placeholder="Search doctors, patients, pages..."
                value={searchQuery}
                onFocus={() => {
                  setSearchFocused(true);
                  loadSearchData();
                }}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200/90 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 transition-all text-xs font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </form>

          {searchFocused && q.length > 0 && (
            <div className="absolute left-0 right-0 top-12">
              {renderSearchDropdown()}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const nextState = !mobileSearchOpen;
              setMobileSearchOpen(nextState);
              if (nextState) loadSearchData();
              setNotificationsOpen(false);
              setProfileOpen(false);
            }}
            aria-label="Search"
            className="md:hidden p-2 rounded-xl hover:bg-slate-100 text-slate-600 transition cursor-pointer"
          >
            {mobileSearchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          <div className="relative" ref={notificationRef}>
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setProfileOpen(false);
                setMobileSearchOpen(false);
              }}
              className="p-2 sm:p-2.5 rounded-xl hover:bg-slate-100 text-slate-600 transition relative cursor-pointer"
              aria-label="Notifications"
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1 animate-pulse shadow-2xs">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {notificationsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-x-3 top-16 sm:inset-x-auto sm:absolute sm:right-0 sm:top-12 sm:w-96 bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden z-50 font-sans"
                >
                  <div className="p-3.5 sm:p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
                    <h3 className="font-bold text-slate-900 text-xs uppercase tracking-wider">
                      Notifications ({unreadCount})
                    </h3>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllAsRead}
                          className="text-[11px] text-emerald-700 hover:text-emerald-800 font-bold cursor-pointer"
                        >
                          Mark all read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setNotificationsOpen(false)}
                        className="p-1 hover:bg-slate-200/60 rounded-lg transition text-slate-400 cursor-pointer"
                      >
                        <X size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-[65vh] sm:max-h-72 overflow-y-auto divide-y divide-slate-100 scrollbar-thin scrollbar-thumb-slate-200">
                    {loading && notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">
                        Loading...
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-400">
                        <p className="text-xs font-semibold">
                          No notifications
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification._id}
                          onClick={() => handleNotificationClick(notification)}
                          className={`p-3.5 cursor-pointer transition-colors flex items-start gap-3 ${
                            notification.read
                              ? "bg-white hover:bg-slate-50 opacity-75"
                              : "bg-emerald-50/30 hover:bg-emerald-50/70"
                          }`}
                        >
                          <div className="mt-1 shrink-0">
                            <span
                              className={`w-2 h-2 rounded-full block ${
                                notification.read
                                  ? "bg-slate-300"
                                  : "bg-emerald-600 animate-pulse"
                              }`}
                            ></span>
                          </div>

                          <div className="flex-1 min-w-0 text-left">
                            <div className="flex items-center justify-between gap-2">
                              <p
                                className={`text-xs ${
                                  notification.read
                                    ? "text-slate-600 font-medium"
                                    : "font-bold text-slate-900"
                                } truncate`}
                              >
                                {notification.title}
                              </p>
                              <span className="text-[9px] text-slate-400 font-medium shrink-0">
                                {new Date(
                                  notification.createdAt,
                                ).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>

                            {notification.message && (
                              <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-snug">
                                {notification.message}
                              </p>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User Profile Menu Dropdown */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => {
                setProfileOpen(!profileOpen);
                setNotificationsOpen(false);
                setMobileSearchOpen(false);
              }}
              className="flex items-center gap-2 p-1 sm:p-1.5 rounded-2xl hover:bg-slate-100 transition cursor-pointer"
            >
              <div className="w-8 h-8 bg-emerald-700 rounded-xl flex items-center justify-center text-white font-bold text-xs shadow-2xs shrink-0">
                {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
              </div>
              <span className="hidden lg:block text-xs font-bold text-slate-800 max-w-[140px] truncate">
                {user?.fullName || "Admin"}
              </span>
              <ChevronDown
                size={14}
                className="hidden lg:block text-slate-400"
              />
            </button>

            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.96 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 top-12 w-56 max-w-[calc(100vw-1.5rem)] bg-white rounded-3xl shadow-2xl border border-slate-100 p-2 z-50 font-sans space-y-1 text-left"
                >
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100/80">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      {user?.fullName || "Admin User"}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">
                      {user?.email || "admin@hospital.com"}
                    </p>
                  </div>

                  <Link
                    to="/admin/profile"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
                  >
                    <User size={15} className="text-emerald-700 shrink-0" />{" "}
                    Profile
                  </Link>
                  <Link
                    to="/admin/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 transition"
                  >
                    <Settings size={15} className="text-emerald-700 shrink-0" />{" "}
                    Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-2.5 w-full px-3 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  >
                    <LogOut size={15} className="shrink-0" /> Logout
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Mobile Search Bar with Live Dropdown */}
      <AnimatePresence>
        {mobileSearchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden border-t border-slate-100 bg-white px-3 py-2.5 overflow-visible"
          >
            <form onSubmit={handleSearch} className="relative">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                size={15}
              />
              <input
                type="text"
                autoFocus
                placeholder="Search doctors, patients, pages..."
                value={searchQuery}
                onFocus={loadSearchData}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 text-xs font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </form>

            {q.length > 0 && (
              <div className="mt-2">{renderSearchDropdown()}</div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
};

export default Navbar;