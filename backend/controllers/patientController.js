import Patient from "../models/Patient.js";
import Doctor from "../models/Doctor.js";
import Appointment from "../models/Appointment.js";
import User from "../models/User.js";
import SupportMessage from "../models/SupportMessage.js";
import { logUserActivity } from "../utils/authHelpers.js";
import { logAudit } from "../middleware/auditLog.js";
import mongoose from "mongoose";
import Review from "../models/Review.js";
import dns from "node:dns/promises";
import nodemailer from "nodemailer";

// Retrieve profile record for currently authenticated patient
export const getProfile = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const patient = await Patient.findOne({ user: userId })
      .populate("user", "fullName email phoneNumber profilePhoto")
      .populate("medicalHistory.doctor", "specialization department");

    if (!patient) {
      return res
        .status(404)
        .json({ success: false, error: "Patient profile not found" });
    }

    res.json({ success: true, patient });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch profile" });
  }
};

// Update patient profile details and synchronize changes with linked user record
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const { fullName, phoneNumber, ...updateData } = req.body;

    if (fullName || phoneNumber) {
      const userUpdate = {};
      if (fullName) userUpdate.fullName = fullName;
      if (phoneNumber) userUpdate.phoneNumber = phoneNumber;
      await User.findByIdAndUpdate(userId, userUpdate, { runValidators: true });
    }

    const patient = await Patient.findOneAndUpdate(
      { user: userId },
      updateData,
      { new: true, runValidators: true },
    ).populate("user", "fullName email phoneNumber profilePhoto");

    if (!patient) {
      return res
        .status(404)
        .json({ success: false, error: "Patient profile not found" });
    }

    await logUserActivity(userId, "UPDATE_PATIENT_PROFILE");
    await logAudit(
      req,
      "UPDATE",
      "PATIENT",
      patient._id,
      patient.user?.fullName || "Patient",
      `Patient profile updated`,
    );

    res.json({
      success: true,
      message: "Profile updated successfully",
      patient,
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ success: false, error: "Failed to update profile" });
  }
};

// Reserve an appointment slot with specified doctor
export const bookAppointment = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const {
      doctorId,
      date,
      timeSlot,
      symptoms,
      appointmentType,
      reason,
      notes,
    } = req.body;

    const patient = await Patient.findOne({ user: userId }).populate(
      "user",
      "fullName",
    );
    if (!patient) {
      return res
        .status(404)
        .json({ success: false, error: "Patient profile not found" });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res
        .status(404)
        .json({ success: false, error: "Doctor not found" });
    }

    const startDate = new Date(date);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(date);
    endDate.setHours(23, 59, 59, 999);

    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      date: { $gte: startDate, $lte: endDate },
      timeSlot,
      status: { $nin: ["cancelled", "rejected"] },
    });

    if (existingAppointment) {
      return res
        .status(400)
        .json({ success: false, error: "Time slot is already booked" });
    }

    const appointment = new Appointment({
      patient: patient._id,
      doctor: doctorId,
      department: doctor.department,
      consultationFee: doctor.consultationFee,
      date: new Date(date),
      timeSlot,
      appointmentType:
        appointmentType === "physical"
          ? "In-Person"
          : appointmentType || "In-Person",
      reason,
      symptoms,
      notes,
      status: "pending",
    });

    await appointment.save();

    await logUserActivity(userId, "BOOK_APPOINTMENT", {
      doctorId,
      date,
      timeSlot,
    });
    await logAudit(
      req,
      "BOOK",
      "APPOINTMENT",
      appointment._id,
      `${patient.user?.fullName || "Patient"} booked appointment`,
      `Appointment booked for ${new Date(date).toLocaleDateString()} at ${timeSlot}`,
    );

    res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    console.error("Book appointment error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to book appointment" });
  }
};

// Fetch paginated list of appointments with linked review states for logged-in patient
export const getMyAppointments = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const { status, page = 1, limit = 10 } = req.query;

    const patient = await Patient.findOne({ user: userId });
    if (!patient) {
      return res
        .status(404)
        .json({ success: false, error: "Patient profile not found" });
    }

    const filter = { patient: patient._id };
    if (status) filter.status = status;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    // Fetch appointments & patient's reviews in parallel
    const [rawAppointments, total, reviews] = await Promise.all([
      Appointment.find(filter)
        .populate({
          path: "doctor",
          select:
            "specialization department consultationFee averageRating experience user",
          populate: {
            path: "user",
            select: "fullName email phoneNumber profilePhoto",
          },
        })
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ date: -1 })
        .lean(),
      Appointment.countDocuments(filter),
      Review.find({ patient: patient._id }).lean(),
    ]);

    // Attach submitted review data & status flag directly to appointments
    const appointments = rawAppointments.map((apt) => {
      const existingReview = reviews.find(
        (rev) =>
          rev.appointment && rev.appointment.toString() === apt._id.toString(),
      );

      if (existingReview) {
        return {
          ...apt,
          isReviewed: true,
          review: existingReview.comment,
          comment: existingReview.comment,
          feedback: existingReview.comment,
          rating: existingReview.rating || apt.rating,
        };
      }

      return {
        ...apt,
        isReviewed: false,
      };
    });

    res.json({
      success: true,
      appointments,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get appointments error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to fetch appointments" });
  }
};

// Fetch specific appointment details ensuring patient ownership
export const getAppointmentById = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const { id } = req.params;

    const appointment = await Appointment.findById(id)
      .populate("doctor", "specialization department consultationFee")
      .populate("doctor.user", "fullName")
      .populate("patient", "dateOfBirth gender bloodGroup");

    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, error: "Appointment not found" });
    }

    const patient = await Patient.findOne({ user: userId });
    if (!patient || appointment.patient.toString() !== patient._id.toString()) {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    res.json({ success: true, appointment });
  } catch (error) {
    console.error("Get appointment error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to fetch appointment" });
  }
};

// Cancel an upcoming or pending appointment order
export const cancelAppointment = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const { id } = req.params;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, error: "Appointment not found" });
    }

    const patient = await Patient.findOne({ user: userId });
    if (!patient || appointment.patient.toString() !== patient._id.toString()) {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    if (
      appointment.status === "completed" ||
      appointment.status === "cancelled"
    ) {
      return res
        .status(400)
        .json({ success: false, error: "Cannot cancel this appointment" });
    }

    appointment.status = "cancelled";
    await appointment.save();

    await logUserActivity(userId, "CANCEL_APPOINTMENT", { appointmentId: id });
    await logAudit(
      req,
      "CANCEL",
      "APPOINTMENT",
      appointment._id,
      `Appointment cancelled`,
      `Appointment cancelled`,
    );

    res.json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment,
    });
  } catch (error) {
    console.error("Cancel appointment error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to cancel appointment" });
  }
};

// Submit one-time feedback rating for completed appointment consultation
export const rateAppointment = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const { id } = req.params;
    const { rating } = req.body;

    const ratingNum = Number(rating);
    if (!ratingNum || ratingNum < 1 || ratingNum > 5) {
      return res
        .status(400)
        .json({ success: false, error: "Rating must be between 1 and 5" });
    }

    const patient = await Patient.findOne({ user: userId });
    if (!patient) {
      return res
        .status(404)
        .json({ success: false, error: "Patient profile not found" });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res
        .status(404)
        .json({ success: false, error: "Appointment not found" });
    }

    if (appointment.patient.toString() !== patient._id.toString()) {
      return res.status(403).json({ success: false, error: "Access denied" });
    }

    if (appointment.status !== "completed") {
      return res.status(400).json({
        success: false,
        error: "Only completed appointments can be rated",
      });
    }

    // Lock rating once submitted
    if (appointment.rating && Number(appointment.rating) > 0) {
      return res.status(400).json({
        success: false,
        error: "Rating has already been submitted and cannot be changed",
      });
    }

    appointment.rating = ratingNum;
    await appointment.save();

    const doctor = await Doctor.findById(appointment.doctor);
    if (doctor) {
      if (!Array.isArray(doctor.ratings)) {
        doctor.ratings = [];
      }

      const existingIndex = doctor.ratings.findIndex(
        (r) => r.patient && r.patient.toString() === patient._id.toString(),
      );

      if (existingIndex > -1) {
        doctor.ratings[existingIndex].rating = ratingNum;
        doctor.ratings[existingIndex].date = new Date();
      } else {
        doctor.ratings.push({
          patient: patient._id,
          rating: ratingNum,
          date: new Date(),
        });
      }

      await doctor.save();
    }

    await logUserActivity(userId, "RATE_DOCTOR", {
      appointmentId: id,
      rating: ratingNum,
    });

    res.json({
      success: true,
      message: "Rating submitted successfully",
      rating: appointment.rating,
      averageRating: doctor?.averageRating || 0,
    });
  } catch (error) {
    console.error("Rate appointment error:", error);
    res.status(500).json({ success: false, error: "Failed to submit rating" });
  }
};

// Fetch medical history entries for active patient profile
export const getMedicalHistory = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const patient = await Patient.findOne({ user: userId })
      .populate("medicalHistory.doctor", "specialization department")
      .populate("medicalHistory.doctor.user", "fullName");

    if (!patient) {
      return res
        .status(404)
        .json({ success: false, error: "Patient not found" });
    }

    res.json({
      success: true,
      medicalHistory: patient.medicalHistory || [],
    });
  } catch (error) {
    console.error("Get medical history error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to fetch medical history" });
  }
};

// Append new medical condition entry to patient history record
export const addMedicalHistory = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const { condition, diagnosedDate, treatment, doctorId, status, notes } =
      req.body;

    const patient = await Patient.findOne({ user: userId });
    if (!patient) {
      return res
        .status(404)
        .json({ success: false, error: "Patient profile not found" });
    }

    patient.medicalHistory.push({
      condition,
      diagnosedDate: new Date(diagnosedDate),
      treatment,
      doctor: doctorId,
      status: status || "Active",
      notes,
    });

    await patient.save();

    await logUserActivity(userId, "ADD_MEDICAL_HISTORY", { condition });
    await logAudit(
      req,
      "CREATE",
      "MEDICAL_RECORD",
      patient._id,
      `Medical history added`,
      `Condition: ${condition}`,
    );

    res.status(201).json({
      success: true,
      message: "Medical history added successfully",
      medicalHistory: patient.medicalHistory,
    });
  } catch (error) {
    console.error("Add medical history error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to add medical history" });
  }
};

// Query list of verified available doctors with guaranteed user profile fallback
export const getAvailableDoctors = async (req, res) => {
  try {
    const { department, specialization, page = 1, limit = 50 } = req.query;

    const filter = { isAvailable: true, isVerified: true };
    if (department) filter.department = department;
    if (specialization)
      filter.specialization = { $regex: specialization, $options: "i" };

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [rawDoctors, total] = await Promise.all([
      Doctor.find(filter)
        .populate("user", "fullName name email phoneNumber profilePhoto")
        .skip(skip)
        .limit(parseInt(limit))
        .sort({ averageRating: -1 })
        .lean(),
      Doctor.countDocuments(filter),
    ]);

    // Ensure doctor.user always resolves cleanly even if legacy/direct fields exist
    const doctors = rawDoctors.map((doc) => {
      const userObj = doc.user && typeof doc.user === "object" ? doc.user : {};
      const resolvedName =
        userObj.fullName ||
        userObj.name ||
        doc.fullName ||
        doc.name ||
        "Specialist";
      const resolvedEmail = userObj.email || doc.email || "";
      const resolvedPhone = userObj.phoneNumber || doc.phoneNumber || "";

      return {
        ...doc,
        user: {
          ...userObj,
          fullName: resolvedName,
          email: resolvedEmail,
          phoneNumber: resolvedPhone,
        },
      };
    });

    res.json({
      success: true,
      doctors,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    console.error("Get available doctors error:", error);
    res.status(500).json({ success: false, error: "Failed to fetch doctors" });
  }
};

// Fetch public profile details and ratings for selected doctor
export const getDoctorDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const doctor = await Doctor.findById(id)
      .populate("user", "fullName email phoneNumber profilePhoto")
      .populate("ratings.patient", "fullName");

    if (!doctor) {
      return res
        .status(404)
        .json({ success: false, error: "Doctor not found" });
    }

    res.json({ success: true, doctor });
  } catch (error) {
    console.error("Get doctor details error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to fetch doctor details" });
  }
};

// Retrieve active medication list extracted from appointment prescriptions
export const getMedications = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const patient = await Patient.findOne({ user: userId });
    if (!patient) {
      return res
        .status(404)
        .json({ success: false, error: "Patient not found" });
    }

    const appointments = await Appointment.find({
      patient: patient._id,
      status: { $in: ["confirmed", "completed"] },
      prescription: { $exists: true, $ne: null },
    })
      .sort({ date: -1, createdAt: -1 })
      .limit(20);

    const medications = [];

    appointments.forEach((appointment) => {
      const prescription = appointment.prescription;
      if (!prescription) return;

      if (Array.isArray(prescription.medications)) {
        prescription.medications.forEach((med, index) => {
          const times = Array.isArray(med.times)
            ? med.times
            : getMedicationTimes(med.frequency);

          medications.push({
            _id: `${appointment._id}-${index}`,
            name: med.name,
            dosage: med.dosage,
            frequency: med.frequency,
            duration: med.duration,
            times,
            taken: [],
            takenCount: 0,
            totalDoses: times.length,
            progress: 0,
            appointmentId: appointment._id,
            prescribedDate: appointment.date,
          });
        });
      }
    });

    res.json({ success: true, medications });
  } catch (error) {
    console.error("Get medications error:", error);
    res
      .status(500)
      .json({ success: false, error: "Failed to fetch medications" });
  }
};

// Parse medication frequency string into scheduled daily time slots
const getMedicationTimes = (frequency = "") => {
  const value = frequency.toLowerCase();

  if (
    value.includes("three") ||
    value.includes("3") ||
    value.includes("thrice")
  ) {
    return ["Morning", "Afternoon", "Night"];
  }

  if (value.includes("twice") || value.includes("2") || value.includes("two")) {
    return ["Morning", "Night"];
  }

  return ["Morning"];
};

// Return placeholder array for patient health metrics tracking
export const getHealthMetrics = async (req, res) => {
  try {
    res.json({ success: true, metrics: [] });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch health metrics" });
  }
};

// Return emergency contact numbers associated with patient
export const getEmergencyContacts = async (req, res) => {
  try {
    res.json({ success: true, contacts: [] });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Failed to fetch emergency contacts" });
  }
};

// Helper: Check if email syntax is valid AND domain actually has MX mail servers
const verifyRealEmail = async (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(email)) return false;

  const domain = email.split("@")[1];
  try {
    const mxRecords = await dns.resolveMx(domain);
    return Array.isArray(mxRecords) && mxRecords.length > 0;
  } catch (err) {
    return false;
  }
};

// Create support ticket, save to DB, and forward email to admin
export const sendSupportMessage = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const { subject, message, email } = req.body;

    if (!subject?.trim() || !message?.trim() || !email?.trim()) {
      return res.status(400).json({
        success: false,
        error: "Subject, message, and email are required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. Real Email Verification (Checks domain MX records)
    const isRealEmail = await verifyRealEmail(cleanEmail);
    if (!isRealEmail) {
      return res.status(400).json({
        success: false,
        error: "Invalid email address! This email domain does not exist.",
      });
    }

    // 2. Fetch Credentials from .env
    const adminEmail = process.env.ADMIN_EMAIL;
    const smtpUser = process.env.SMTP_USER || adminEmail;
    const smtpPass = (process.env.SMTP_PASS || "").replace(/\s+/g, "");

    if (!adminEmail || !smtpPass) {
      console.error("Missing ADMIN_EMAIL or SMTP_PASS in .env");
      return res.status(500).json({
        success: false,
        error: "Server email configuration is incomplete.",
      });
    }

    // 3. Save Support Ticket in MongoDB
    const user = userId ? await User.findById(userId) : null;
    const supportMessage = await SupportMessage.create({
      user: userId,
      email: cleanEmail,
      subject: subject.trim(),
      message: message.trim(),
      status: "open",
    });

    // 4. Send Email Directly to Admin via Nodemailer
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"MediCare Support" <${smtpUser}>`,
      to: adminEmail,
      replyTo: cleanEmail,
      subject: `Support Ticket: ${subject.trim()}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 16px; background-color: #ffffff;">
          <div style="background-color: #047857; color: #ffffff; padding: 16px 20px; border-radius: 12px; margin-bottom: 20px;">
            <h2 style="margin: 0; font-size: 18px;">New Patient Support Ticket</h2>
            <p style="margin: 4px 0 0; font-size: 12px; color: #d1fae5;">MediCare Hospital Management System</p>
          </div>
          
          <p style="margin: 8px 0; font-size: 14px; color: #334155;">
            <strong>Patient Name:</strong> ${user?.fullName || "Registered Patient"}
          </p>
          <p style="margin: 8px 0; font-size: 14px; color: #334155;">
            <strong>From Patient Email:</strong> 
            <a href="mailto:${cleanEmail}" style="color: #047857; text-decoration: none;">${cleanEmail}</a>
          </p>
          <p style="margin: 8px 0; font-size: 14px; color: #334155;">
            <strong>Subject:</strong> ${subject.trim()}
          </p>
          
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
          
          <p style="margin: 0 0 8px; font-size: 13px; font-weight: bold; color: #475569; text-transform: uppercase;">Message Details:</p>
          <div style="background: #f8fafc; padding: 14px 16px; border-radius: 10px; border: 1px solid #e2e8f0; font-size: 14px; color: #1e293b; line-height: 1.6; white-space: pre-wrap;">${message.trim()}</div>
          
          <p style="margin-top: 20px; font-size: 11px; color: #94a3b8;">
            Tip: Click "Reply" in your email client to respond directly to the patient.
          </p>
        </div>
      `,
    });

    // 5. Log Activity & Audit
    if (userId) {
      await logUserActivity(userId, "SUPPORT_MESSAGE", {
        supportMessageId: supportMessage._id,
        subject: subject.trim(),
      });

      await logAudit(
        req,
        "CREATE",
        "SUPPORT_MESSAGE",
        supportMessage._id,
        user?.fullName || "Patient",
        `Support message created & emailed: ${subject.trim()}`,
      );
    }

    return res.status(201).json({
      success: true,
      message: "Support ticket sent to admin successfully!",
      supportMessage,
    });
  } catch (error) {
    console.error("Send support message error:", error);
    return res.status(500).json({
      success: false,
      error: "Failed to submit support message. Please try again later.",
      details: error.message,
    });
  }
};

// GET: Logged-in patient's review
export const getMyReview = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;

    const patient = await Patient.findOne({ user: userId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    const review = await Review.findOne({ patient: patient._id })
      .populate("doctor", "name specialization")
      .populate("appointment", "date");

    return res.status(200).json({
      success: true,
      review,
    });
  } catch (error) {
    console.error("Get review error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch review",
    });
  }
};

// PUT: Submit one-time review per appointment (Locked once submitted)
export const saveOrUpdateReview = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id || req.userId;
    const { appointmentId, rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: "Valid appointment is required",
      });
    }

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5",
      });
    }

    if (!comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: "Review comment is required",
      });
    }

    const patient = await Patient.findOne({ user: userId });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      patient: patient._id,
      status: "completed",
    });

    if (!appointment) {
      return res.status(403).json({
        success: false,
        message: "Review allowed only for your completed appointments",
      });
    }

    // Strict One-Time Lock: Prevent modifying an already submitted review
    const existingReview = await Review.findOne({
      patient: patient._id,
      appointment: appointment._id,
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: "Review has already been submitted and cannot be modified",
      });
    }

    const review = await Review.create({
      patient: patient._id,
      appointment: appointment._id,
      doctor: appointment.doctor,
      rating: Number(rating),
      comment: comment.trim(),
    });

    // Also sync rating onto appointment record
    appointment.rating = Number(rating);
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: "Review submitted successfully",
      review,
    });
  } catch (error) {
    console.error("Save review error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to save review",
    });
  }
};

// GET: All public hospital reviews
export const getAllReviews = async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate({
        path: "patient",
        populate: {
          path: "user",
          select: "fullName name firstName lastName",
        },
      })
      .populate({
        path: "doctor",
        select: "specialization department user",
        populate: {
          path: "user",
          select: "fullName name",
        },
      })
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      reviews,
    });
  } catch (error) {
    console.error("Get all reviews error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
      details: error.message,
    });
  }
};
