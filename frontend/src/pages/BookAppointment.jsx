import React, { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  Calendar,
  User,
  Stethoscope,
  Award,
  Star,
  CheckCircle,
  Search,
  Filter,
  Loader2,
  Check,
  Shield,
  Clock,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import api from "../services/api";

const BookAppointment = () => {
  const { doctorId } = useParams();
  const { user } = useAuth();

  // Core Booking States
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [filteredDoctors, setFilteredDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDepartment, setSelectedDepartment] = useState("All");
  const [departments, setDepartments] = useState([]);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [bookingData, setBookingData] = useState(null);
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Filters State
  const [filters, setFilters] = useState({
    gender: "All",
    experience: "All",
    availableToday: false,
    minRating: 0,
    sortBy: "rating",
  });

  // Booking Form Fields State
  const [formData, setFormData] = useState({
    patientName: user?.fullName || "",
    patientEmail: user?.email || "",
    patientPhone: user?.phoneNumber || user?.phone || "",
    doctor: "",
    department: "",
    date: "",
    timeSlot: "",
    appointmentType: "physical",
    reason: "",
    symptoms: "",
    notes: "",
  });

  // Fetch active doctors list from API
  const fetchDoctors = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/doctors");

      let doctorsData =
        response.data.doctors ||
        response.data.data ||
        (Array.isArray(response.data) ? response.data : []);

      const activeDoctors = doctorsData.filter(
        (doc) => doc.status === "active" || doc.status === "approved" || !doc.status
      );

      setDoctors(activeDoctors);
      setFilteredDoctors(activeDoctors);

      const depts = [
        ...new Set(
          activeDoctors
            .map((doc) => doc.department || doc.specialization)
            .filter(Boolean)
        ),
      ];
      setDepartments(depts);

      if (doctorId) {
        const doctor = activeDoctors.find((doc) => doc._id === doctorId);
        if (doctor) {
          setSelectedDoctor(doctor);
          setFormData((prev) => ({
            ...prev,
            doctor: doctor._id,
            department: doctor.department || doctor.specialization || "",
          }));
          setShowBookingForm(true);
        }
      }
    } catch (error) {
      console.error("Error fetching doctors:", error);
      toast.error("Failed to load doctors list");
    } finally {
      setLoading(false);
    }
  }, [doctorId]);

  useEffect(() => {
    fetchDoctors();
  }, [fetchDoctors]);

  // Fetch available slots on date or doctor change
  useEffect(() => {
    const fetchAvailableSlots = async () => {
      if (!selectedDoctor || !formData.date || !showBookingForm) {
        setAvailableSlots([]);
        return;
      }

      try {
        setLoadingSlots(true);
        const response = await api.get(
          `/doctors/available-slots/${selectedDoctor._id}`,
          {
            params: { date: formData.date },
          }
        );

        const rawSlots =
          response.data.slots ||
          response.data.availableSlots ||
          response.data ||
          [];

        const normalized = rawSlots.map((slot) => {
          if (typeof slot === "string") {
            return { time: slot, booked: false };
          }
          return {
            time: slot.time || slot.startTime || `${slot.startTime} - ${slot.endTime}`,
            booked: !!slot.booked || !!slot.isBooked,
          };
        });

        setAvailableSlots(normalized);
      } catch (error) {
        console.error("Error fetching available slots:", error);
        setAvailableSlots([]);
        toast.error("Could not load slots for the selected date");
      } finally {
        setLoadingSlots(false);
      }
    };

    fetchAvailableSlots();
  }, [selectedDoctor, formData.date, showBookingForm]);

  // Filter doctors by search query and category parameters
  useEffect(() => {
    let filtered = [...doctors];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (doc) =>
          doc.fullName?.toLowerCase().includes(term) ||
          doc.user?.fullName?.toLowerCase().includes(term) ||
          doc.specialization?.toLowerCase().includes(term) ||
          doc.department?.toLowerCase().includes(term)
      );
    }

    if (selectedDepartment !== "All") {
      filtered = filtered.filter(
        (doc) =>
          doc.department === selectedDepartment ||
          doc.specialization === selectedDepartment
      );
    }

    if (filters.gender !== "All") {
      filtered = filtered.filter(
        (doc) => (doc.gender || doc.user?.gender) === filters.gender
      );
    }

    if (filters.experience !== "All") {
      filtered = filtered.filter(
        (doc) => (doc.experience || 0) >= parseInt(filters.experience)
      );
    }

    setFilteredDoctors(filtered);
  }, [searchTerm, selectedDepartment, doctors, filters]);

  const handleDoctorSelect = (doctor) => {
    setSelectedDoctor(doctor);
    setFormData((prev) => ({
      ...prev,
      doctor: doctor._id,
      department: doctor.department || doctor.specialization || "",
    }));
    setShowBookingForm(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
      ...(name === "date" ? { timeSlot: "" } : {}),
    }));
  };

  // Submit appointment payload to backend API
  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.doctor ||
      !formData.date ||
      !formData.timeSlot ||
      !formData.reason
    ) {
      toast.error("Please complete all required fields.");
      return;
    }

    try {
      setSubmitting(true);
      const payload = { ...formData, doctorId: formData.doctor };
      const response = await api.post("/patients/appointments", payload);

      setBookingData(response.data.appointment);
      setShowSuccessModal(true);
      toast.success("Appointment booked successfully!");
    } catch (error) {
      console.error("Error booking appointment:", error);
      toast.error(
        error.response?.data?.message ||
          error.response?.data?.error ||
          "Failed to book appointment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <BookingSkeleton />;

  return (
    <div className="w-full min-h-screen bg-slate-50/70 pb-16 font-sans">
      <main className="w-full max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 py-6 space-y-6">
        
        {/* Book Appointment Hero Banner */}
        <div className="w-full bg-emerald-700 text-white rounded-3xl p-6 sm:p-10 shadow-lg hover:shadow-xl transition-shadow duration-300 relative overflow-hidden group">
          <div className="relative z-10 text-left space-y-2">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
              <span className="text-xs font-bold text-emerald-100">Direct Doctor Scheduling</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              {showBookingForm ? "Confirm Your Visit" : "Book Appointment"}
            </h2>
            <p className="text-emerald-100/90 text-xs sm:text-sm font-medium leading-relaxed max-w-xl">
              {showBookingForm
                ? "Fill in the required information to schedule your consultation."
                : "Find top specialists and schedule your appointment seamlessly."}
            </p>
          </div>
          <div className="absolute -right-16 -bottom-16 w-72 h-72 bg-white/10 rounded-full blur-3xl pointer-events-none group-hover:bg-white/20 transition-all duration-500" />
        </div>

        {/* Dynamic Booking Grid Layout */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className={`${showBookingForm ? "xl:col-span-8" : "xl:col-span-12"} space-y-6`}>
            {!showBookingForm ? (
              <>
                <SearchFilters
                  searchTerm={searchTerm}
                  setSearchTerm={setSearchTerm}
                  selectedDepartment={selectedDepartment}
                  setSelectedDepartment={setSelectedDepartment}
                  departments={departments}
                  filters={filters}
                  setFilters={setFilters}
                />
                <DoctorsGrid
                  doctors={filteredDoctors}
                  onSelectDoctor={handleDoctorSelect}
                  selectedDoctorId={selectedDoctor?._id}
                />
              </>
            ) : (
              <BookingForm
                formData={formData}
                handleInputChange={handleInputChange}
                handleSubmit={handleBookingSubmit}
                submitting={submitting}
                selectedDoctor={selectedDoctor}
                availableSlots={availableSlots}
                loadingSlots={loadingSlots}
                onBack={() => setShowBookingForm(false)}
              />
            )}
          </div>

          {showBookingForm && (
            <div className="xl:col-span-4">
              <AppointmentSummary 
                selectedDoctor={selectedDoctor} 
                formData={formData} 
              />
            </div>
          )}
        </div>
      </main>

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        bookingData={bookingData}
      />
    </div>
  );
};

// Search & Specialty Filter Controls Sub-Component
const SearchFilters = ({
  searchTerm,
  setSearchTerm,
  selectedDepartment,
  setSelectedDepartment,
  departments,
  filters,
  setFilters,
}) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-4 sm:p-5 shadow-xs hover:shadow-md transition-all duration-300 space-y-4">
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by doctor, specialty, or hospital..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50/80 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 transition-all font-medium text-slate-800"
          />
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={selectedDepartment}
            onChange={(e) => setSelectedDepartment(e.target.value)}
            className="px-3.5 py-2.5 bg-slate-50/80 border border-slate-200 rounded-xl text-xs sm:text-sm outline-none focus:bg-white focus:border-emerald-500 font-bold text-slate-700 transition-all cursor-pointer"
          >
            <option value="All">All Specialties</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowAdvanced(!showAdvanced)}
            className={`px-4 py-2.5 border rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              showAdvanced
                ? "bg-emerald-50 border-emerald-300 text-emerald-700 shadow-2xs"
                : "bg-slate-50/80 hover:bg-slate-100 border-slate-200 text-slate-700"
            }`}
          >
            <Filter className="w-3.5 h-3.5" /> Filters
          </button>
        </div>
      </div>
    </div>
  );
};

// Doctors List Display Sub-Component with Responsive & Interactive Hover Effects
const DoctorsGrid = ({ doctors, onSelectDoctor, selectedDoctorId }) => {
  if (doctors.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 sm:p-12 text-center space-y-3">
        <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center mx-auto text-slate-400 border border-slate-100">
          <Stethoscope className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-sm sm:text-base font-bold text-slate-800">
            No Doctors Match Your Search
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-1">Try resetting your search query or selecting a different specialty category.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {doctors.map((doctor) => {
        const isSelected = selectedDoctorId === doctor._id;
        const name = doctor.user?.fullName || doctor.fullName || "Doctor";

        const currentRating =
          doctor.averageRating !== undefined && doctor.averageRating !== null && doctor.averageRating > 0
            ? Number(doctor.averageRating).toFixed(1)
            : doctor.rating !== undefined && doctor.rating !== null && doctor.rating > 0
            ? Number(doctor.rating).toFixed(1)
            : "5.0";

        return (
          <div
            key={doctor._id}
            className={`group bg-white rounded-3xl border p-5 transition-all duration-300 shadow-xs hover:shadow-xl hover:-translate-y-1.5 flex flex-col justify-between space-y-4 relative overflow-hidden ${
              isSelected
                ? "border-emerald-500 ring-2 ring-emerald-200"
                : "border-slate-200/80 hover:border-emerald-300"
            }`}
          >
            {/* Soft Radial Glow on Hover */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-50/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

            <div className="relative z-10 flex items-start gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-base flex-shrink-0 border border-emerald-100 overflow-hidden group-hover:scale-105 transition-transform duration-300">
                {doctor.user?.profilePhoto || doctor.profilePhoto ? (
                  <img
                    src={doctor.user?.profilePhoto || doctor.profilePhoto}
                    alt={name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-6 h-6" />
                )}
              </div>
              <div className="flex-1 min-w-0 text-left">
                <h3 className="font-extrabold text-slate-800 text-sm sm:text-base truncate group-hover:text-emerald-700 transition-colors">
                  Dr. {name.replace(/^Dr\.\s*/i, "")}
                </h3>
                <p className="text-xs text-emerald-700 font-bold truncate mt-0.5">
                  {doctor.specialization || "General Physician"}
                </p>
                <div className="flex items-center gap-3 mt-2 text-xs text-slate-500 font-semibold">
                  <span className="flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-amber-500" />{" "}
                    {doctor.experience || 0} yrs exp
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />{" "}
                    {currentRating}
                  </span>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between text-xs pt-3.5 border-t border-slate-100">
              <div className="text-left">
                <span className="text-[11px] text-slate-400 block font-semibold">
                  Consultation Fee
                </span>
                <span className="font-extrabold text-slate-900 text-sm sm:text-base">
                  ₹{doctor.consultationFee || doctor.fee || 500}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectDoctor(doctor)}
                className={`px-4 py-2 rounded-xl font-bold text-xs transition-all duration-300 flex items-center gap-1.5 shadow-xs cursor-pointer ${
                  isSelected
                    ? "bg-emerald-700 text-white shadow-md scale-105"
                    : "bg-emerald-700 text-white hover:bg-emerald-800 hover:scale-105 hover:shadow-md"
                }`}
              >
                {isSelected ? <Check className="w-3.5 h-3.5" /> : "Select Doctor"}
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

// Appointment Details Form Sub-Component
const BookingForm = ({
  formData,
  handleInputChange,
  handleSubmit,
  submitting,
  selectedDoctor,
  availableSlots,
  loadingSlots,
  onBack,
}) => (
  <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs hover:shadow-md transition-all duration-300 space-y-6 text-left">
    <div className="flex justify-between items-center border-b border-slate-100 pb-4">
      <div>
        <h2 className="font-extrabold text-slate-800 text-base sm:text-lg">
          Appointment Details
        </h2>
        <p className="text-xs text-slate-500 font-medium mt-0.5">Provide patient information and select a slot.</p>
      </div>
      <button
        type="button"
        onClick={onBack}
        className="text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 rounded-xl transition cursor-pointer"
      >
        Change Doctor
      </button>
    </div>

    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5">
            Patient Name *
          </label>
          <input
            type="text"
            name="patientName"
            value={formData.patientName}
            onChange={handleInputChange}
            required
            placeholder="Full Name"
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 font-semibold text-slate-800 transition-all"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-700 block mb-1.5">
            Phone Number *
          </label>
          <input
            type="tel"
            name="patientPhone"
            value={formData.patientPhone}
            onChange={handleInputChange}
            required
            placeholder="Mobile Number"
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 font-semibold text-slate-800 transition-all"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-700 block mb-1.5">
          Select Date *
        </label>
        <div className="relative">
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleInputChange}
            required
            min={new Date().toISOString().split("T")[0]}
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 text-slate-800 font-bold cursor-pointer transition-all"
          />
        </div>
      </div>

      <div>
        <label className="text-xs font-bold text-slate-700 block mb-1.5">
          Available Time Slots *
        </label>

        {loadingSlots ? (
          <div className="p-4 bg-slate-50 border border-slate-200 text-slate-500 text-xs rounded-xl flex items-center justify-center gap-2 font-semibold">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-600" />
            Checking available slots...
          </div>
        ) : !formData.date ? (
          <p className="text-xs text-slate-500 italic bg-slate-50 p-3.5 rounded-xl font-semibold border border-slate-200/80">
            Please select a date above to view available time slots.
          </p>
        ) : availableSlots.length === 0 ? (
          <p className="text-xs text-rose-600 bg-rose-50 p-3.5 rounded-xl font-bold border border-rose-100">
            No available time slots for the selected date. Please select a different day.
          </p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {availableSlots.map((slot, index) => (
              <button
                key={`${slot.time}-${index}`}
                type="button"
                disabled={slot.booked}
                onClick={() =>
                  handleInputChange({
                    target: {
                      name: "timeSlot",
                      value: slot.time,
                    },
                  })
                }
                className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all duration-300 border cursor-pointer flex items-center justify-center gap-1.5 ${
                  slot.booked
                    ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through opacity-70"
                    : formData.timeSlot === slot.time
                      ? "bg-emerald-700 text-white border-emerald-700 shadow-md scale-105"
                      : "bg-slate-50 hover:bg-emerald-50 text-slate-700 border-slate-200 hover:border-emerald-300 hover:scale-105"
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {slot.time}
              </button>
            ))}
          </div>
        )}
      </div>

      <div>
        <label className="text-xs font-bold text-slate-700 block mb-1.5">
          Reason for Visit *
        </label>
        <textarea
          name="reason"
          rows="3"
          value={formData.reason}
          onChange={handleInputChange}
          required
          placeholder="Briefly describe your main health concern or symptoms..."
          className="w-full p-3.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 resize-none font-medium text-slate-800 transition-all"
        ></textarea>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold rounded-xl text-xs sm:text-sm transition-all duration-300 flex items-center justify-center gap-2 shadow-md hover:shadow-lg cursor-pointer disabled:opacity-50 hover:scale-[1.01]"
      >
        {submitting ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Check className="w-4 h-4" />
        )}
        Confirm & Book Appointment
      </button>
    </form>
  </div>
);

// Selection Summary Sidebar Sub-Component
const AppointmentSummary = ({ selectedDoctor, formData }) => {
  if (!selectedDoctor) return null;

  const docName =
    selectedDoctor.user?.fullName || selectedDoctor.fullName || "Doctor";
  const total = selectedDoctor.consultationFee || selectedDoctor.fee || 500;

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs hover:shadow-md transition-all duration-300 space-y-4 sticky top-24 text-left">
      <h3 className="font-extrabold text-slate-800 text-sm sm:text-base border-b border-slate-100 pb-3">
        Appointment Summary
      </h3>

      <div className="space-y-3 text-xs">
        <div className="flex justify-between items-center">
          <span className="text-slate-400 font-semibold">Doctor</span>
          <span className="font-bold text-slate-800">
            Dr. {docName.replace(/^Dr\.\s*/i, "")}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400 font-semibold">Specialty</span>
          <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md">
            {selectedDoctor.specialization || "General"}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400 font-semibold">Date</span>
          <span className="font-bold text-slate-700">
            {formData.date || "Not set"}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400 font-semibold">Time Slot</span>
          <span className="font-bold text-slate-700">
            {formData.timeSlot || "Not set"}
          </span>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
        <div className="flex justify-between items-center font-extrabold text-sm sm:text-base text-slate-900 pt-1">
          <span>Total Fee</span>
          <span className="text-emerald-700">₹{total}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-2 font-semibold border-t border-slate-100">
        <Shield className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>Secure consultation backed by verified medical care</span>
      </div>
    </div>
  );
};

// Booking Confirmation Success Modal Sub-Component
const SuccessModal = ({ isOpen, onClose, bookingData }) => {
  if (!isOpen || !bookingData) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 w-full max-w-sm text-center shadow-2xl space-y-5 animate-in fade-in zoom-in-95 duration-200">
        <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto border border-emerald-200">
          <CheckCircle className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h2 className="font-extrabold text-slate-900 text-lg">
            Booking Confirmed!
          </h2>
          <p className="text-xs text-slate-500 font-medium">Your consultation appointment has been scheduled.</p>
        </div>

        <div className="space-y-2.5 pt-2">
          <Link
            to="/patient/appointments"
            className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold block transition-all duration-300 text-center shadow-md hover:shadow-lg cursor-pointer"
          >
            My Appointments
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold block transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

// Loading Skeleton Placeholder Component
const BookingSkeleton = () => (
  <div className="w-full min-h-screen bg-slate-50/60 p-6 flex flex-col items-center justify-center space-y-3">
    <Loader2 className="w-8 h-8 text-emerald-700 animate-spin" />
    <p className="text-xs font-bold text-slate-600">
      Loading appointment workspace...
    </p>
  </div>
);

export default BookAppointment;