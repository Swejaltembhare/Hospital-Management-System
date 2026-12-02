import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  ArrowLeft,
  HelpCircle,
  Send,
  CheckCircle2,
  Phone,
  AlertTriangle,
  Loader2,
  Headphones,
  LifeBuoy,
  Calendar,
  Wrench,
  MessageSquare,
  Check,
  Mail,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

const PatientSupport = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [email, setEmail] = useState(user?.email || "");
  const [emailError, setEmailError] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (user?.email) setEmail(user.email);
  }, [user]);

  const supportOptions = [
    {
      id: "general",
      badge: "General",
      title: "General Help",
      description: "Hospital services, timing & general inquiries.",
      prefix: "[General Query] ",
      icon: MessageSquare,
      iconBg: "bg-emerald-50 text-emerald-700",
      borderClass: "border-emerald-200/80 hover:border-emerald-400",
      activeClass: "border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/30",
      badgeColor: "text-emerald-700",
    },
    {
      id: "appointment",
      badge: "Booking",
      title: "Appointment Help",
      description: "Booking, cancelling or rescheduling visits.",
      prefix: "[Appointment Support] ",
      icon: Calendar,
      iconBg: "bg-sky-50 text-sky-700",
      borderClass: "border-sky-200/80 hover:border-sky-400",
      activeClass: "border-sky-600 ring-2 ring-sky-500/20 bg-sky-50/30",
      badgeColor: "text-sky-700",
    },
    {
      id: "technical",
      badge: "System",
      title: "Technical Support",
      description: "Portal errors, login issues or bugs.",
      prefix: "[Technical Issue] ",
      icon: Wrench,
      iconBg: "bg-teal-50 text-teal-700",
      borderClass: "border-teal-200/80 hover:border-teal-400",
      activeClass: "border-teal-600 ring-2 ring-teal-500/20 bg-teal-50/30",
      badgeColor: "text-teal-700",
    },
    {
      id: "emergency",
      badge: "Priority",
      title: "Medical Emergency",
      description: "Immediate urgent assistance & helpline.",
      prefix: "[EMERGENCY] ",
      icon: AlertTriangle,
      iconBg: "bg-amber-50 text-amber-600",
      borderClass: "border-amber-200/80 hover:border-amber-400",
      activeClass: "border-amber-600 ring-2 ring-amber-500/20 bg-amber-50/30",
      badgeColor: "text-amber-600",
    },
  ];

  const handleSelectCategory = (option) => {
    setSelectedCategory(option.id);
    if (!subject.startsWith(option.prefix)) {
      setSubject(`${option.prefix}`);
    }
  };

  const validateEmailFormat = (val) => {
    const regex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
    if (!val.trim()) {
      setEmailError("Email address is required");
      return false;
    }
    if (!regex.test(val.trim())) {
      setEmailError("Invalid email format (e.g. name@gmail.com)");
      return false;
    }
    setEmailError("");
    return true;
  };

  // Submit patient support ticket payload
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateEmailFormat(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    if (!subject.trim() || !message.trim()) {
      toast.error("Please provide both a subject and detailed message");
      return;
    }

    try {
      setSending(true);
      setEmailError("");

      await api.post("/patients/support", {
        subject: subject.trim(),
        message: message.trim(),
        email: email.trim(),
      });

      setSuccess(true);
      setSubject("");
      setMessage("");
      setSelectedCategory("");
      toast.success("Support ticket sent to Admin's email!");
    } catch (error) {
      console.error("Support submission error:", error);
      const errMsg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "Failed to send message. Please try again.";

      if (errMsg.toLowerCase().includes("email")) {
        setEmailError(errMsg);
      }
      toast.error(errMsg);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-slate-50/70 pb-14 font-sans">
      <div className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
        
        {/* Hero Green Banner Box */}
        <div className="w-full bg-gradient-to-r from-[#047857] via-[#05825f] to-[#0d9488] text-white rounded-3xl p-6 sm:p-9 shadow-md relative overflow-hidden">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
                <LifeBuoy className="w-7 h-7 text-emerald-200" />
                Help & Support Desk
              </h1>
              <p className="text-emerald-50/90 text-xs sm:text-sm mt-1.5 font-medium">
                Get quick assistance for your medical appointments, portal inquiries, and urgent support.
              </p>
            </div>

            <button
              onClick={() => navigate("/patient/dashboard")}
              className="bg-white/15 hover:bg-white/25 backdrop-blur-sm text-white border border-white/25 px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </button>
          </div>
          <div className="absolute -right-12 -bottom-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        </div>

        {/* Step 1: 4 Category Cards */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              1. Select Support Category
            </span>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory("");
                  setSubject("");
                }}
                className="text-xs font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                Clear selection
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {supportOptions.map((option) => {
              const isSelected = selectedCategory === option.id;
              const IconComponent = option.icon;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleSelectCategory(option)}
                  className={`group bg-white rounded-2xl p-5 border transition-all duration-200 text-left shadow-xs hover:shadow-md cursor-pointer flex flex-col justify-between ${
                    isSelected ? option.activeClass : option.borderClass
                  }`}
                >
                  <div className="flex items-center justify-between w-full mb-4">
                    <div className={`p-3 rounded-xl ${option.iconBg} group-hover:scale-105 transition-transform`}>
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <span className={`text-sm font-extrabold tracking-tight ${option.badgeColor} flex items-center gap-1`}>
                      {isSelected && <Check className="w-4 h-4" />}
                      {option.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {option.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 font-medium leading-relaxed">
                      {option.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quick Helpline Bar */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-xs">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl border border-emerald-100">
                <Headphones className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">Need Immediate Assistance?</h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Direct contact helplines for hospital front desk and medical emergencies
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <a
                href="tel:+911234567890"
                className="flex-1 md:flex-initial justify-center px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-2"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-700" />
                Help Desk: +91 12345 67890
              </a>
              <a
                href="tel:108"
                className="flex-1 md:flex-initial justify-center px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition flex items-center gap-2"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                Emergency: 102 / 108
              </a>
            </div>
          </div>
        </div>

        {/* Step 2: Ticket Form Container */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-700" />
                2. Submit Support Ticket
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Your ticket will be emailed directly to our hospital admin team.
              </p>
            </div>
          </div>

          {success ? (
            <div className="p-12 text-center max-w-md mx-auto space-y-4">
              <div className="w-14 h-14 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Support Ticket Sent to Admin!
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed font-medium">
                  Your request has been delivered to our admin email. We will respond to your email address shortly.
                </p>
              </div>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  onClick={() => setSuccess(false)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer shadow-xs"
                >
                  Create Another Ticket
                </button>
                <button
                  onClick={() => navigate("/patient/dashboard")}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                >
                  Go to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Verified Email Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Your Valid Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (emailError) validateEmailFormat(e.target.value);
                      }}
                      onBlur={(e) => validateEmailFormat(e.target.value)}
                      placeholder="Enter a real existing email (e.g. tejas@gmail.com)"
                      className={`w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50/60 border outline-none transition text-xs sm:text-sm font-semibold text-slate-800 ${
                        emailError
                          ? "border-rose-500 bg-rose-50/30 focus:ring-2 focus:ring-rose-500/20"
                          : "border-slate-200 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15"
                      }`}
                      required
                    />
                  </div>
                  {emailError && (
                    <p className="text-[11px] font-bold text-rose-600 mt-1.5 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      {emailError}
                    </p>
                  )}
                </div>

                {/* Subject Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Subject *
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Need help rescheduling my cardiology appointment"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50/60 border border-slate-200 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15 outline-none transition text-xs sm:text-sm font-semibold text-slate-800"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Detailed Description *
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write complete details about your inquiry, appointment ID, or technical issue..."
                  rows={5}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50/60 border border-slate-200 focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/15 outline-none transition resize-none text-xs sm:text-sm font-medium text-slate-800"
                  required
                />
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSubject("");
                    setMessage("");
                    setSelectedCategory("");
                    setEmailError("");
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition cursor-pointer"
                >
                  Reset Form
                </button>
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white font-bold text-xs transition shadow-sm cursor-pointer flex items-center justify-center gap-2"
                >
                  {sending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Verifying & Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Support Ticket</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};

export default PatientSupport;