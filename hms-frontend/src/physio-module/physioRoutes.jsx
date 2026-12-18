import { Navigate, Route } from 'react-router-dom';
import PhysioLogin from './PhysioLogin';
import PhysioRegister from './PhysioRegister';

export const physioModuleRoutes = (
  <>
    <Route path="/physio/login" element={<PhysioLogin />} />
    <Route path="/register" element={<PhysioRegister />} />
    <Route path="/doctor/dashboard" element={<Navigate to="/dashboard/physiotherapy" replace />} />
    <Route path="/doctor/patient-records" element={<Navigate to="/dashboard/physiotherapy/patients" replace />} />
    <Route path="/doctor/clinical-assessment" element={<Navigate to="/dashboard/physiotherapy/assessment" replace />} />
    <Route path="/hospital/staff-directory" element={<Navigate to="/dashboard/physiotherapy/staff" replace />} />
    <Route path="/rehab/exercises" element={<Navigate to="/dashboard/physiotherapy/exercises" replace />} />
  </>
);
