const mongoose = require("mongoose");
const Hospital = require("../models/Hospital");
const { getCurrentHospitalId, runWithTenantContext } = require("./tenantContext");

/**
 * Resolves the target hospital for patient self-service booking/lookup.
 * Staff roles are always locked to their own tenant hospitalId; only a patient
 * may query or book at another active/trial hospital explicitly selected in UI.
 */
async function resolvePatientTargetHospital(req, requestedHospitalId) {
  const currentHospitalId = getCurrentHospitalId();
  if (!requestedHospitalId || req.user?.role !== "patient") {
    return { hospitalId: currentHospitalId, hospital: null };
  }

  const trimmed = String(requestedHospitalId).trim();
  if (!trimmed || (currentHospitalId && trimmed === String(currentHospitalId))) {
    return { hospitalId: currentHospitalId, hospital: null };
  }

  if (!mongoose.Types.ObjectId.isValid(trimmed)) {
    throw { status: 400, message: "Please select a valid hospital." };
  }

  const hospital = await Hospital.findById(trimmed).select("name status trialEndDate");
  if (!hospital) {
    throw { status: 404, message: "Selected hospital not found." };
  }
  if (hospital.status === "suspended") {
    throw { status: 403, message: "This hospital's account is suspended." };
  }
  if (hospital.isTrialExpired()) {
    throw { status: 403, message: "This hospital's free trial has expired." };
  }

  return { hospitalId: hospital._id, hospital };
}

function runInHospitalScope(req, targetHospitalId, fn) {
  const currentHospitalId = getCurrentHospitalId();
  if (!targetHospitalId || (currentHospitalId && String(targetHospitalId) === String(currentHospitalId))) {
    return fn();
  }
  return runWithTenantContext(
    { hospitalId: targetHospitalId, role: req.user.role, userId: req.user.userId },
    fn
  );
}

module.exports = { resolvePatientTargetHospital, runInHospitalScope };
