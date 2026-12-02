import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, Link } from "react-router-dom";
import toast from "react-hot-toast";
import {
  FileText,
  Calendar,
  Stethoscope,
  RefreshCw,
  Search,
  Building2,
  ClipboardCheck,
  Clock,
  CheckCircle2,
  Eye,
  X,
  Plus,
  Filter,
  Sparkles,
  ArrowLeft,
} from "lucide-react";
import api from "../services/api";

const MedicalRecords = () => {
  const navigate = useNavigate();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Interactive Search, Filter & Detail Modal State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [selectedRecord, setSelectedRecord] = useState(null);

  // Fetch completed consultation records
  const fetchMedicalRecords = async () => {
    try {
      setLoading(true);
      const response = await api.get("/patients/appointments?limit=100");
      const appointments = response.data?.appointments || [];

      const completedAppointments = appointments
        .filter((apt) => apt.status?.toLowerCase() === "completed")
        .map((apt) => ({
          id: apt._id,
          date: apt.date,
          timeSlot: apt.timeSlot || "Scheduled Slot",
          appointmentType: apt.appointmentType || "In-Person",
          doctor:
            apt.doctor?.user?.fullName || apt.doctor?.fullName || "Doctor",
          specialization: apt.doctor?.specialization || "General Medicine",
          department: apt.department || apt.doctor?.department || "Outpatient",
          reason: apt.reason || apt.symptoms || "Regular Health Checkup",
          diagnosis: apt.diagnosis || apt.notes || "",
          prescription: apt.prescription || null,
          fee: apt.consultationFee || apt.doctor?.consultationFee || null,
          status: apt.status,
        }));

      setRecords(completedAppointments);
    } catch (error) {
      console.error("Medical records fetch error:", error);
      toast.error("Failed to load medical records");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchMedicalRecords();
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchMedicalRecords();
    toast.success("Medical records updated");
  };

  const formatDate = (date) => {
    if (!date) return "N/A";
    const parsedDate = new Date(date);
    return isNaN(parsedDate.getTime())
      ? "N/A"
      : parsedDate.toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  // Unique departments for filter pills
  const departments = useMemo(() => {
    const unique = new Set(records.map((r) => r.department).filter(Boolean));
    return ["All", ...Array.from(unique)];
  }, [records]);

  // Filtered records based on search & department
  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const matchesDept =
        selectedDepartment === "All" || rec.department === selectedDepartment;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !query ||
        rec.doctor.toLowerCase().includes(query) ||
        rec.specialization.toLowerCase().includes(query) ||
        rec.department.toLowerCase().includes(query) ||
        rec.reason.toLowerCase().includes(query) ||
        rec.diagnosis.toLowerCase().includes(query);

      return matchesDept && matchesSearch;
    });
  }, [records, searchQuery, selectedDepartment]);

  // Quick KPI stats
  const latestVisitDate = records.length > 0 ? formatDate(records[0].date) : "—";
  const uniqueDoctorsCount = new Set(records.map((r) => r.doctor)).size;

  if (loading) {
    return (
      <div className="w-full min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shadow-sm">
          <RefreshCw className="w-6 h-6 text-emerald-700 animate-spin" />
        </div>
        <p className="text-slate-600 font-semibold text-sm">
          Retrieving your health records...
        </p>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-slate-50/70 pb-14 font-sans text-slate-900">
      {/* Main Container */}
      <main className="w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-10 pt-5 sm:pt-7 space-y-5 sm:space-y-6">
        {/* 1. Emerald Green Rounded Header Box (Exact Find Doctors Style) */}
        <section className="w-full rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#046c4e] via-[#057a55] to-[#0e9f6e] px-5 py-6 sm:px-8 sm:py-8 text-white shadow-md relative overflow-hidden">
          <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/10 blur-2xl" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  Medical Records
                </h1>
              </div>
              <p className="text-xs sm:text-sm text-emerald-50/90 font-medium pl-0.5">
                Verified clinical visit summaries, diagnoses, and consultation logs.
              </p>
            </div>
          </div>
        </section>

        {/* 2. KPI Overview Strip (3 Cards - Same Layout, Styled with Pastel Borders & Hover Lift) */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
          {/* Card 1: Total Consultations */}
          <div className="group bg-white rounded-2xl border border-emerald-200/80 hover:border-emerald-400 p-5 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex items-center justify-between cursor-default">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Total Consultations
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-emerald-800 mt-1">
                {records.length}
              </p>
              <p className="text-xs text-emerald-700 font-semibold mt-1">
                Completed clinical visits
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>

          {/* Card 2: Specialists Consulted */}
          <div className="group bg-white rounded-2xl border border-sky-200/80 hover:border-sky-400 p-5 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex items-center justify-between cursor-default">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Specialists Consulted
              </p>
              <p className="text-2xl sm:text-3xl font-extrabold text-sky-700 mt-1">
                {uniqueDoctorsCount}
              </p>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Across {Math.max(departments.length - 1, 0)} departments
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 group-hover:bg-sky-600 group-hover:text-white transition-colors">
              <Stethoscope className="w-5 h-5" />
            </div>
          </div>

          {/* Card 3: Last Consultation */}
          <div className="group bg-amber-50/30 rounded-2xl border border-amber-200/80 hover:border-amber-400 p-5 shadow-xs hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex items-center justify-between cursor-default">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Last Consultation
              </p>
              <p className="text-xl sm:text-2xl font-extrabold text-amber-700 mt-1">
                {latestVisitDate}
              </p>
              <p className="text-xs text-slate-500 font-medium mt-1">
                Most recent health summary
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-100/80 border border-amber-200/60 flex items-center justify-center text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition-colors">
              <Calendar className="w-5 h-5" />
            </div>
          </div>
        </section>

        {/* 3. Search & Department Filter Toolbar */}
        {records.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200/80 p-3.5 sm:p-4 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search doctor, diagnosis, symptoms, or specialty..."
                className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/15 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Department Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
              {departments.map((dept) => {
                const active = selectedDepartment === dept;
                return (
                  <button
                    key={dept}
                    onClick={() => setSelectedDepartment(dept)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 cursor-pointer active:scale-95 ${
                      active
                        ? "bg-emerald-700 text-white shadow-xs"
                        : "bg-slate-100/80 text-slate-600 hover:bg-emerald-50 hover:text-emerald-700"
                    }`}
                  >
                    {dept}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* 4. Consultation Record Cards Grid (2 Columns Desktop, 1 Column Mobile) */}
        {records.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 p-10 sm:p-14 text-center shadow-xs max-w-xl mx-auto my-8 space-y-4">
            <div className="w-14 h-14 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center justify-center mx-auto">
              <Stethoscope className="w-7 h-7 text-emerald-700" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                No Consultation Records Yet
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 font-medium leading-relaxed">
                Your completed appointment history, clinical notes, and diagnoses
                will automatically appear here once your consultations are completed.
              </p>
            </div>
            <Link
              to="/book-appointment"
              className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white rounded-xl text-xs sm:text-sm font-bold transition-all shadow-sm cursor-pointer"
            >
              <Calendar className="w-4 h-4" />
              Book Your First Consultation
            </Link>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center shadow-xs space-y-3">
            <p className="text-sm font-bold text-slate-800">
              No matching records found
            </p>
            <p className="text-xs text-slate-500">
              Try clearing your search term or switching the department filter.
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedDepartment("All");
              }}
              className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold transition cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
            {filteredRecords.map((record) => {
              const cleanDoctorName = record.doctor.replace(/^Dr\.\s*/i, "");
              return (
                <div
                  key={record.id}
                  onClick={() => setSelectedRecord(record)}
                  className="group bg-white rounded-2xl border border-slate-200/80 hover:border-emerald-400 shadow-xs hover:shadow-lg hover:-translate-y-1 active:scale-[0.99] transition-all duration-200 p-5 sm:p-6 space-y-4 cursor-pointer relative overflow-hidden"
                >
                  {/* Card Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                    <div className="flex items-start gap-3">
                      <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold text-sm flex items-center justify-center shrink-0 group-hover:bg-emerald-700 group-hover:text-white transition-colors">
                        {cleanDoctorName.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-slate-900 text-base group-hover:text-emerald-800 transition-colors">
                            Dr. {cleanDoctorName}
                          </h3>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70">
                            <CheckCircle2 className="w-3 h-3" />
                            Completed
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-emerald-700 mt-1 flex items-center gap-1.5 flex-wrap">
                          <span>{record.specialization}</span>
                          {record.department && (
                            <>
                              <span className="text-slate-300">•</span>
                              <span className="text-slate-500 inline-flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {record.department}
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold bg-emerald-50/70 px-3 py-1.5 rounded-xl border border-emerald-200/60">
                        <Calendar className="w-3.5 h-3.5 text-emerald-700" />
                        <span>{formatDate(record.date)}</span>
                      </div>
                      {record.timeSlot && (
                        <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {record.timeSlot}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body: Reason & Diagnosis Boxes */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-slate-50/90 group-hover:bg-slate-50 rounded-xl p-3.5 border border-slate-100 transition-colors">
                      <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                        Reason for Visit
                      </span>
                      <p className="text-xs font-semibold text-slate-800 mt-1 line-clamp-2">
                        {record.reason}
                      </p>
                    </div>

                    <div
                      className={`rounded-xl p-3.5 border transition-colors ${
                        record.diagnosis
                          ? "bg-emerald-50/60 border-emerald-100"
                          : "bg-slate-50/60 border-slate-100"
                      }`}
                    >
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider ${
                          record.diagnosis
                            ? "text-emerald-700"
                            : "text-slate-400"
                        }`}
                      >
                        Diagnosis / Clinical Notes
                      </span>
                      <p className="text-xs font-semibold text-slate-800 mt-1 line-clamp-2">
                        {record.diagnosis || "Routine consultation completed"}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-slate-400 font-medium">
                      Mode:{" "}
                      <strong className="text-slate-600">
                        {record.appointmentType}
                      </strong>
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-bold text-emerald-700 bg-emerald-50/80 group-hover:bg-emerald-700 group-hover:text-white px-3 py-1 rounded-lg transition-all">
                      <Eye className="w-3.5 h-3.5" />
                      View Summary
                    </span>
                  </div>
                </div>
              );
            })}
          </section>
        )}
      </main>

      {/* Clinical Visit Summary Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-[#046c4e] to-[#0e9f6e] px-6 py-5 text-white flex items-start justify-between">
              <div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider bg-white/15 px-2.5 py-0.5 rounded-full text-emerald-50">
                  <Sparkles className="w-3 h-3" />
                  Consultation Summary
                </span>
                <h2 className="text-lg font-bold mt-2">
                  Dr. {selectedRecord.doctor.replace(/^Dr\.\s*/i, "")}
                </h2>
                <p className="text-xs text-emerald-100 font-medium">
                  {selectedRecord.specialization} • {selectedRecord.department}
                </p>
              </div>
              <button
                onClick={() => setSelectedRecord(null)}
                className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-90 text-white transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 sm:p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">
                    Visit Date
                  </span>
                  <p className="font-bold text-slate-800 mt-0.5">
                    {formatDate(selectedRecord.date)}
                  </p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">
                    Time & Mode
                  </span>
                  <p className="font-bold text-slate-800 mt-0.5">
                    {selectedRecord.timeSlot} ({selectedRecord.appointmentType})
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">
                  Reason for Visit / Symptoms
                </span>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-1 leading-relaxed">
                  {selectedRecord.reason}
                </p>
              </div>

              <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-100">
                <span className="text-[10px] font-extrabold uppercase text-emerald-700 tracking-wider">
                  Diagnosis & Doctor Notes
                </span>
                <p className="text-xs sm:text-sm font-semibold text-slate-800 mt-1 leading-relaxed">
                  {selectedRecord.diagnosis ||
                    "No additional clinical notes recorded for this visit."}
                </p>
              </div>

              {selectedRecord.prescription?.medications?.length > 0 && (
                <div className="bg-teal-50/60 p-4 rounded-2xl border border-teal-100 space-y-2">
                  <span className="text-[10px] font-extrabold uppercase text-teal-800 tracking-wider">
                    Prescribed Medications ({selectedRecord.prescription.medications.length})
                  </span>
                  <ul className="space-y-1.5">
                    {selectedRecord.prescription.medications.map((med, idx) => (
                      <li
                        key={idx}
                        className="text-xs font-semibold text-slate-700 flex items-center justify-between bg-white px-3 py-2 rounded-xl border border-teal-100/80"
                      >
                        <span>{med.name}</span>
                        <span className="text-emerald-700 font-bold">
                          {med.dosage} • {med.frequency}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
              <Link
                to="/patient/medications"
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800 transition"
              >
                View All Medications →
              </Link>
              <button
                onClick={() => setSelectedRecord(null)}
                className="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white text-xs font-bold transition cursor-pointer"
              >
                Close Summary
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicalRecords;