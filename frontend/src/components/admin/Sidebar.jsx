import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Calendar,
  Settings,
  LogOut,
  Stethoscope,
  ChevronDown,
  X,
  Receipt,
  Activity,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

// Sub-menu item component handling nested route links
const SubMenu = ({ item, open, onItemClick }) => {
  const [subOpen, setSubOpen] = useState(false);

  if (!item.subItems) {
    return (
      <NavLink
        to={item.path}
        onClick={onItemClick}
        className={({ isActive }) =>
          `group relative flex items-center gap-3.5 px-3.5 py-3 rounded-2xl text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
            isActive
              ? "bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-transparent text-emerald-800 shadow-2xs border-l-4 border-emerald-600 font-bold"
              : "text-slate-600 hover:bg-slate-100/80 hover:text-emerald-800 hover:translate-x-1"
          }`
        }
      >
        <item.icon
          size={19}
          className="shrink-0 transition-transform duration-200 group-hover:scale-110 text-emerald-600"
        />
        <span className="truncate">{item.label}</span>
      </NavLink>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => open && setSubOpen(!subOpen)}
        className="flex items-center gap-3.5 w-full px-3.5 py-3 rounded-2xl text-xs sm:text-sm font-medium transition-all duration-200 text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 cursor-pointer"
      >
        <item.icon size={19} className="shrink-0 text-emerald-600" />
        <span className="flex-1 text-left truncate">{item.label}</span>
        <ChevronDown
          size={16}
          className={`transition-transform duration-300 ${
            subOpen ? "rotate-180 text-emerald-600" : "text-slate-400"
          }`}
        />
      </button>

      <AnimatePresence>
        {subOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="ml-7 mt-1 space-y-1 pl-3 border-l border-slate-200/80 overflow-hidden"
          >
            {item.subItems.map((subItem) => (
              <NavLink
                key={subItem.path}
                to={subItem.path}
                onClick={onItemClick}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700 font-semibold"
                      : "text-slate-500 hover:bg-slate-100/60 hover:text-slate-800"
                  }`
                }
              >
                <subItem.icon size={15} className="shrink-0" />
                <span className="truncate">{subItem.label}</span>
                {subItem.badge && (
                  <span className="ml-auto text-[10px] font-bold bg-rose-500 text-white px-2 py-0.5 rounded-full shadow-2xs">
                    {subItem.badge}
                  </span>
                )}
              </NavLink>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Sidebar = ({ open, setOpen, mobile = false, onClose }) => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const menuItems = [
    {
      icon: LayoutDashboard,
      label: "Dashboard",
      path: "/admin/dashboard",
    },
    {
      icon: Stethoscope,
      label: "Doctor Management",
      path: "/admin/doctors",
    },
    {
      icon: Users,
      label: "Patient Management",
      path: "/admin/patients",
    },
    {
      icon: Calendar,
      label: "Appointment Management",
      path: "/admin/appointments",
    },
    {
      icon: Receipt,
      label: "Billing",
      path: "/admin/billing",
    },
    {
      icon: MessageSquare,
      label: "Support Tickets",
      path: "/admin/support",
    },
    {
      icon: Activity,
      label: "Audit Logs",
      path: "/admin/audit-logs",
    },
    {
      icon: Settings,
      label: "Settings",
      path: "/admin/settings",
    },
  ];

  const closeDrawer = () => {
    if (mobile && onClose) {
      onClose();
    } else if (setOpen) {
      setOpen(false);
    }
  };

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully");
    navigate("/login");
    closeDrawer();
  };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40"
            onClick={closeDrawer}
          />
        )}
      </AnimatePresence>

      <motion.aside
        initial={{ x: -300 }}
        animate={{ x: open ? 0 : -300 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="fixed top-0 left-0 w-[82vw] max-w-[288px] sm:w-72 h-[100dvh] bg-white/95 backdrop-blur-md border-r border-slate-200/80 z-50 shadow-2xl flex flex-col justify-between select-none font-sans"
      >
        <div className="flex flex-col h-full overflow-hidden pt-4">
          <div className="px-4 pb-3">
            <div className="group relative p-3.5 rounded-2xl bg-gradient-to-r from-emerald-50/90 via-teal-50/50 to-emerald-50/80 border border-emerald-200/70 hover:border-emerald-300 shadow-2xs transition-all duration-300 flex items-center gap-3">
              <button
                type="button"
                onClick={closeDrawer}
                className="absolute top-2.5 right-2.5 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-white/80 transition-colors cursor-pointer"
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>

              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-xl bg-emerald-700 flex items-center justify-center text-white font-bold text-sm shadow-md group-hover:scale-105 transition-transform">
                  {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
              </div>

              <div className="flex-1 min-w-0 pr-6 text-left">
                <p className="text-xs font-extrabold text-slate-900 truncate">
                  {user?.fullName || user?.name || "Admin User"}
                </p>

                <div className="flex items-center gap-1 mt-0.5">
                  <ShieldCheck size={12} className="text-emerald-600 shrink-0" />
                  <p className="text-[11px] font-semibold text-slate-500 capitalize truncate">
                    {user?.role || "Super Admin"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-3.5 py-2 space-y-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
            {menuItems.map((item) => (
              <SubMenu
                key={item.path}
                item={item}
                open={true}
                onItemClick={closeDrawer}
              />
            ))}
          </nav>

          <div className="p-4 border-t border-slate-100 bg-slate-50/70">
            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-2.5 w-full py-2.5 rounded-2xl bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white border border-rose-200/70 font-bold text-xs transition-all duration-200 shadow-2xs cursor-pointer"
            >
              <LogOut size={16} />
              <span>Sign Out</span>
            </motion.button>
          </div>
        </div>
      </motion.aside>
    </>
  );
};

export default Sidebar;