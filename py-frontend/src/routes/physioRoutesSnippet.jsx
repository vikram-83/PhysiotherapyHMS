// File: src/routes/physioRoutesSnippet.jsx
import React from "react";
import { Route } from "react-router-dom";
import Login from "../pages/Login";
import Register from "../pages/Register";
import DoctorDashboard from "../pages/doctor/DoctorDashboard";
import PatientRecords from "../pages/doctor/PatientRecords";
import BookAppointment from "../pages/portal/BookAppointment";
import StaffDirectory from "../pages/hospital/StaffDirectory";
import ExercisesLibrary from "../pages/rehab/ExercisesLibrary";

// Add these <Route /> entries inside your <Routes> in src/App.jsx or src/routes/
export const physioRoutes = (
  <>
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
    <Route path="/doctor/patient-records" element={<PatientRecords />} />
    <Route path="/portal/book-appointment" element={<BookAppointment />} />
    <Route path="/hospital/staff-directory" element={<StaffDirectory />} />
    <Route path="/rehab/exercises" element={<ExercisesLibrary />} />
  </>
);