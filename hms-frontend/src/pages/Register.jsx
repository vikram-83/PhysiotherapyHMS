// File: src/pages/Register.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Stethoscope,
  Users,
  UserCheck,
  ShieldCheck,
  Upload,
  CheckCircle2,
  Building2,
  MapPin,
  Award,
} from "lucide-react";
import {
  PHYSIO_SPECIALIZATIONS,
  CITIES_AND_AREAS,
  physioStore,
} from "../data/physioSeedData";

const DEFAULT_WEEKDAYS = ["09:00 AM", "10:00 AM", "11:00 AM", "04:00 PM", "05:00 PM"];
const DEFAULT_SUNDAY = ["10:00 AM", "11:00 AM", "12:00 PM"];

export default function Register() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("doctor");
  const [successMsg, setSuccessMsg] = useState("");

  // Doctor state
  const [docForm, setDocForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    clinicName: "",
    city: "Satna",
    area: "Civil Lines",
    department: PHYSIO_SPECIALIZATIONS[0],
    qualifications: "MPT (Orthopedics), BPT",
    experience: "5+ years",
    bio: "",
    fee: 500,
    slotMinutes: 20,
    photo:
      "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80",
    weekdays: DEFAULT_WEEKDAYS.join(", "),
    sunday: DEFAULT_SUNDAY.join(", "),
  });

  // Staff state
  const [staffForm, setStaffForm] = useState({
    name: "",
    email: "",
    phone: "",
    role: "Receptionist",
    clinicName: "",
    city: "Satna",
    shift: "Morning (09:00 AM - 05:00 PM)",
  });

  // Patient state
  const [patientForm, setPatientForm] = useState({
    name: "",
    email: "",
    phone: "",
    age: "",
    gender: "Male",
    city: "Satna",
    area: "Civil Lines",
    painArea: "Lower Back / Sciatica",
    notes: "",
  });

  // Admin state
  const [adminForm, setAdminForm] = useState({
    name: "",
    email: "",
    phone: "",
    networkName: "",
    city: "Satna",
    verificationCode: "",
  });

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setDocForm((prev) => ({ ...prev, photo: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleDoctorSubmit = (e) => {
    e.preventDefault();
    if (!docForm.name.trim() || !docForm.clinicName.trim()) return;

    const newDoc = {
      id: `doc-${Date.now()}`,
      name: docForm.name.trim(),
      email: docForm.email.trim() || "doctor@physiocare.in",
      phone: docForm.phone.trim() || "+91 98260 00000",
      photo: docForm.photo,
      clinicName: docForm.clinicName.trim(),
      city: docForm.city,
      area: docForm.area,
      department: docForm.department,
      qualifications: docForm.qualifications.trim(),
      experience: docForm.experience.trim() || "3+ years",
      bio:
        docForm.bio.trim() ||
        `Dedicated ${docForm.department} specialist practicing at ${docForm.clinicName.trim()}.`,
      fee: Number(docForm.fee) || 500,
      slotMinutes: Number(docForm.slotMinutes) || 20,
      availabilityStatus: "Available",
      weekdays: docForm.weekdays
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      sunday: docForm.sunday
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    physioStore.addDoctor(newDoc);
    physioStore.setSession({
      role: "doctor",
      doctorId: newDoc.id,
      name: newDoc.name,
      email: newDoc.email,
      clinicName: newDoc.clinicName,
      city: newDoc.city,
    });

    setSuccessMsg(`${newDoc.name} registered at ${newDoc.clinicName}! Redirecting to Doctor Dashboard...`);
    setTimeout(() => navigate("/doctor/dashboard"), 1000);
  };

  const handleStaffSubmit = (e) => {
    e.preventDefault();
    if (!staffForm.name.trim() || !staffForm.clinicName.trim()) return;
    physioStore.addStaff({
      id: `stf-${Date.now()}`,
      name: staffForm.name.trim(),
      role: staffForm.role,
      clinicName: staffForm.clinicName.trim(),
      city: staffForm.city,
      phone: staffForm.phone.trim() || "+91 98260 11111",
      shift: staffForm.shift,
      status: "Active",
    });
    setSuccessMsg("Clinic staff registered and added to Staff Directory!");
    setTimeout(() => navigate("/hospital/staff-directory"), 1000);
  };

  const handlePatientSubmit = (e) => {
    e.preventDefault();
    if (!patientForm.name.trim()) return;
    physioStore.addPatient({
      id: `pat-${Date.now()}`,
      name: patientForm.name.trim(),
      age: Number(patientForm.age) || 30,
      gender: patientForm.gender,
      phone: patientForm.phone.trim() || "+91 98260 22222",
      city: patientForm.city,
      area: patientForm.area,
      doctorName: "Dr. Vikash Verma",
      clinicName: "Satna Sports & Spine Rehab Clinic",
      diagnosis: patientForm.painArea,
      painScore: 5,
      sessionsCompleted: 0,
      totalSessions: 8,
      milestone: patientForm.notes || "Initial intake registered; awaiting first physio evaluation.",
      assignedExercises: ["Quad Sets & Straight Leg Raise"],
      history: [{ date: new Date().toISOString().split("T")[0], note: "Patient self-registered." }],
    });
    physioStore.setSession({
      role: "patient",
      name: patientForm.name.trim(),
      city: patientForm.city,
    });
    setSuccessMsg("Patient profile created! Redirecting to Appointment Booking...");
    setTimeout(() => navigate("/portal/book-appointment"), 1000);
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    if (!adminForm.name.trim()) return;
    physioStore.setSession({
      role: "admin",
      name: adminForm.name.trim(),
      email: adminForm.email.trim() || "admin@physiocare.in",
      clinicName: adminForm.networkName.trim() || "PhysioCare Multi-City Network",
      city: adminForm.city,
    });
    setSuccessMsg("Admin onboarding complete! Redirecting to Staff & Clinic Directory...");
    setTimeout(() => navigate("/hospital/staff-directory"), 1000);
  };

  const cityList = Object.keys(CITIES_AND_AREAS);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-8 px-4">
      <div className="max-w-4xl mx-auto bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-2xl font-bold">Role-Based Registration</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Register as a Physiotherapist with your clinic details, Clinic Staff, Patient, or Admin.
            </p>
          </div>
          <Link
            to="/login"
            className="text-sm font-semibold text-teal-600 dark:text-teal-400 hover:underline"
          >
            Already have an account? Login
          </Link>
        </div>

        {/* Role Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 my-6">
          {[
            { id: "doctor", label: "Doctor (Physio)", icon: Stethoscope },
            { id: "staff", label: "Clinic Staff", icon: UserCheck },
            { id: "patient", label: "Patient", icon: Users },
            { id: "admin", label: "Admin", icon: ShieldCheck },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setTab(item.id);
                  setSuccessMsg("");
                }}
                className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-semibold transition ${
                  active
                    ? "bg-teal-600 text-white border-teal-600 shadow-sm"
                    : "bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {successMsg && (
          <div className="mb-6 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-sm flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {successMsg}
          </div>
        )}

        {/* DOCTOR REGISTRATION */}
        {tab === "doctor" && (
          <form onSubmit={handleDoctorSubmit} className="space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700">
              <img
                src={docForm.photo}
                alt="Doctor preview"
                className="w-20 h-20 rounded-2xl object-cover border-2 border-teal-500 shrink-0"
              />
              <div className="space-y-2">
                <p className="text-sm font-semibold">Profile Photo & Preview</p>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 text-xs font-semibold cursor-pointer hover:bg-slate-50">
                  <Upload className="w-4 h-4 text-teal-600" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Full Name *
                </label>
                <input
                  required
                  type="text"
                  placeholder="Dr. Aayush Tiwari"
                  value={docForm.name}
                  onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Clinic / Hospital Name *
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    required
                    type="text"
                    placeholder="e.g., Satna Advance Physio & Spine Clinic"
                    value={docForm.clinicName}
                    onChange={(e) => setDocForm({ ...docForm, clinicName: e.target.value })}
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Email *
                </label>
                <input
                  required
                  type="email"
                  placeholder="dr.aayush@clinic.in"
                  value={docForm.email}
                  onChange={(e) => setDocForm({ ...docForm, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Mobile Number *
                </label>
                <input
                  required
                  type="text"
                  placeholder="+91 98261 XXXXX"
                  value={docForm.phone}
                  onChange={(e) => setDocForm({ ...docForm, phone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Password *
                </label>
                <input
                  required
                  type="password"
                  placeholder="Create strong password"
                  value={docForm.password}
                  onChange={(e) => setDocForm({ ...docForm, password: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Physiotherapy Specialization
                </label>
                <select
                  value={docForm.department}
                  onChange={(e) => setDocForm({ ...docForm, department: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  {PHYSIO_SPECIALIZATIONS.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  City
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <select
                    value={docForm.city}
                    onChange={(e) => {
                      const nextCity = e.target.value;
                      setDocForm({
                        ...docForm,
                        city: nextCity,
                        area: CITIES_AND_AREAS[nextCity]?.[0] || "Main Area",
                      });
                    }}
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    {cityList.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Local Area
                </label>
                <select
                  value={docForm.area}
                  onChange={(e) => setDocForm({ ...docForm, area: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  {(CITIES_AND_AREAS[docForm.city] || ["Main Area"]).map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Degrees & Higher Qualifications
                </label>
                <div className="relative">
                  <Award className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={docForm.qualifications}
                    onChange={(e) => setDocForm({ ...docForm, qualifications: e.target.value })}
                    placeholder="MPT, BPT, Manual Therapy / Dry Needling"
                    className="w-full pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                    Fee (₹)
                  </label>
                  <input
                    type="number"
                    min={100}
                    value={docForm.fee}
                    onChange={(e) => setDocForm({ ...docForm, fee: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                    Slot (Mins)
                  </label>
                  <select
                    value={docForm.slotMinutes}
                    onChange={(e) => setDocForm({ ...docForm, slotMinutes: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                  >
                    <option value={15}>15 mins</option>
                    <option value={20}>20 mins</option>
                    <option value={30}>30 mins</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Weekday Slots (comma separated)
                </label>
                <input
                  type="text"
                  value={docForm.weekdays}
                  onChange={(e) => setDocForm({ ...docForm, weekdays: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Sunday Slots (comma separated)
                </label>
                <input
                  type="text"
                  value={docForm.sunday}
                  onChange={(e) => setDocForm({ ...docForm, sunday: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Skills, Experience & Clinical Bio
              </label>
              <textarea
                rows={3}
                value={docForm.bio}
                onChange={(e) => setDocForm({ ...docForm, bio: e.target.value })}
                placeholder="Describe your therapy approach, rehab specialties, and recovery philosophy..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition"
            >
              Register Physiotherapist & Clinic
            </button>
          </form>
        )}

        {/* STAFF REGISTRATION */}
        {tab === "staff" && (
          <form onSubmit={handleStaffSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Full Name *
              </label>
              <input
                required
                type="text"
                value={staffForm.name}
                onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Staff Role
              </label>
              <select
                value={staffForm.role}
                onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                <option value="Receptionist">Receptionist</option>
                <option value="Therapy Assistant">Therapy Assistant</option>
                <option value="Billing Executive">Billing Executive</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Clinic / Hospital Name *
              </label>
              <input
                required
                type="text"
                value={staffForm.clinicName}
                onChange={(e) => setStaffForm({ ...staffForm, clinicName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                City
              </label>
              <select
                value={staffForm.city}
                onChange={(e) => setStaffForm({ ...staffForm, city: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                {cityList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={staffForm.phone}
                onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Shift Timing
              </label>
              <input
                type="text"
                value={staffForm.shift}
                onChange={(e) => setStaffForm({ ...staffForm, shift: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm"
              >
                Register Clinic Staff
              </button>
            </div>
          </form>
        )}

        {/* PATIENT REGISTRATION */}
        {tab === "patient" && (
          <form onSubmit={handlePatientSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Full Name *
              </label>
              <input
                required
                type="text"
                value={patientForm.name}
                onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Age
                </label>
                <input
                  type="number"
                  value={patientForm.age}
                  onChange={(e) => setPatientForm({ ...patientForm, age: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                  Gender
                </label>
                <select
                  value={patientForm.gender}
                  onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Phone Number
              </label>
              <input
                type="text"
                value={patientForm.phone}
                onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                City
              </label>
              <select
                value={patientForm.city}
                onChange={(e) =>
                  setPatientForm({
                    ...patientForm,
                    city: e.target.value,
                    area: CITIES_AND_AREAS[e.target.value]?.[0] || "Main Area",
                  })
                }
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                {cityList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Primary Pain / Rehab Concern
              </label>
              <input
                type="text"
                value={patientForm.painArea}
                onChange={(e) => setPatientForm({ ...patientForm, painArea: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Medical / Rehab Notes
              </label>
              <textarea
                rows={2}
                value={patientForm.notes}
                onChange={(e) => setPatientForm({ ...patientForm, notes: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm"
              >
                Create Patient Account & Book Slot
              </button>
            </div>
          </form>
        )}

        {/* ADMIN REGISTRATION */}
        {tab === "admin" && (
          <form onSubmit={handleAdminSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Admin Full Name *
              </label>
              <input
                required
                type="text"
                value={adminForm.name}
                onChange={(e) => setAdminForm({ ...adminForm, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Clinic / Hospital Network Name
              </label>
              <input
                type="text"
                placeholder="Vindhya Physio Care Network"
                value={adminForm.networkName}
                onChange={(e) => setAdminForm({ ...adminForm, networkName: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Admin Email *
              </label>
              <input
                required
                type="email"
                value={adminForm.email}
                onChange={(e) => setAdminForm({ ...adminForm, email: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Headquarters City
              </label>
              <select
                value={adminForm.city}
                onChange={(e) => setAdminForm({ ...adminForm, city: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm"
              >
                {cityList.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm"
              >
                Activate Clinic Admin Access
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}