const DoctorSchedule = require("../models/DoctorSchedule");
const User = require("../models/User");
const Hospital = require("../models/Hospital");
const Appointment = require("../models/Appointment");
const { HHMM_REGEX, dayOfWeekFor, slotsForDate, hospitalNow } = require("../utils/scheduleSlots");
const { resolvePatientTargetHospital, runInHospitalScope } = require("../utils/patientHospitalScope");

/** Upsert a doctor's weekly working hours, fee and slot length. Hospital admin only. */
async function upsertSchedule(req, res) {
  try {
    const { doctorId } = req.params;
    const { consultationFee, slotDurationMinutes, weeklyAvailability } = req.body;

    const doctor = await User.findOne({ _id: doctorId, role: "doctor" });
    if (!doctor) return res.status(404).json({ message: "Doctor not found." });

    if (consultationFee !== undefined && !(Number(consultationFee) >= 0)) {
      return res.status(400).json({ message: "consultationFee must be zero or a positive number." });
    }
    if (slotDurationMinutes !== undefined && !(Number(slotDurationMinutes) >= 5 && Number(slotDurationMinutes) <= 240)) {
      return res.status(400).json({ message: "slotDurationMinutes must be between 5 and 240." });
    }

    if (weeklyAvailability !== undefined) {
      if (!Array.isArray(weeklyAvailability)) {
        return res.status(400).json({ message: "weeklyAvailability must be an array." });
      }
      for (const block of weeklyAvailability) {
        if (
          !Number.isInteger(block.dayOfWeek) ||
          block.dayOfWeek < 0 ||
          block.dayOfWeek > 6 ||
          !HHMM_REGEX.test(block.startTime || "") ||
          !HHMM_REGEX.test(block.endTime || "") ||
          block.startTime === block.endTime // endTime before startTime is fine: an overnight shift, e.g. 21:00-02:00
        ) {
          return res.status(400).json({
            message:
              "Each availability block needs a dayOfWeek (0-6) and different HH:MM start and end times (an end time earlier than the start means the shift runs past midnight).",
          });
        }
      }
    }

    const schedule = await DoctorSchedule.findOneAndUpdate(
      { doctorId },
      {
        $set: {
          ...(consultationFee !== undefined && { consultationFee: Number(consultationFee) }),
          ...(slotDurationMinutes !== undefined && { slotDurationMinutes: Number(slotDurationMinutes) }),
          ...(weeklyAvailability !== undefined && { weeklyAvailability }),
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true, runValidators: true }
    );

    res.json(schedule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while saving doctor schedule." });
  }
}

async function getSchedule(req, res) {
  try {
    const schedule = await DoctorSchedule.findOne({ doctorId: req.params.doctorId });
    if (!schedule) return res.status(404).json({ message: "No schedule set for this doctor yet." });
    res.json(schedule);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while fetching doctor schedule." });
  }
}

async function loadDoctorsForDate(req, date, targetHospitalId, hospitalNameMap) {
  const dayOfWeek = dayOfWeekFor(date);
  return runInHospitalScope(req, targetHospitalId, async () => {
    const schedules = await DoctorSchedule.find({
      "weeklyAvailability.dayOfWeek": { $in: [dayOfWeek, (dayOfWeek + 6) % 7] },
    }).populate("doctorId", "name department status");

    return schedules
      .filter((s) => s.doctorId && s.doctorId.status === "active")
      .filter((s) => slotsForDate(s, date).length > 0)
      .map((s) => ({
        id: s.doctorId._id,
        name: s.doctorId.name,
        department: s.doctorId.department,
        consultationFee: s.consultationFee,
        hospitalId: targetHospitalId,
        hospitalName: hospitalNameMap.get(String(targetHospitalId)) || undefined,
      }));
  });
}

/** Which doctors actually work on the given date - real availability, not "pick any time". */
async function getAvailableDoctors(req, res) {
  try {
    const { date, hospitalId, hospitalIds } = req.query;
    if (!date) return res.status(400).json({ message: "date query param is required (YYYY-MM-DD)." });

    const requestedIds =
      req.user?.role === "patient" && hospitalIds
        ? [...new Set(String(hospitalIds).split(",").map((id) => id.trim()).filter(Boolean))]
        : [hospitalId].filter(Boolean);

    const targets = [];
    const hospitalNameMap = new Map();

    if (req.user?.role === "patient" && requestedIds.length > 0) {
      for (const id of requestedIds) {
        const resolved = await resolvePatientTargetHospital(req, id);
        if (resolved.hospitalId && !hospitalNameMap.has(String(resolved.hospitalId))) {
          targets.push(resolved.hospitalId);
          hospitalNameMap.set(String(resolved.hospitalId), resolved.hospital?.name || "");
        }
      }
      const missingNameIds = targets.filter((id) => !hospitalNameMap.get(String(id)));
      if (missingNameIds.length > 0) {
        const hospitals = await Hospital.find({ _id: { $in: missingNameIds } }).select("name").lean();
        hospitals.forEach((h) => hospitalNameMap.set(String(h._id), h.name));
      }
    } else {
      const resolved = await resolvePatientTargetHospital(req, hospitalId);
      targets.push(resolved.hospitalId);
    }

    const lists = await Promise.all(
      targets.map((targetId) => loadDoctorsForDate(req, date, targetId, hospitalNameMap))
    );
    const doctors = lists
      .flat()
      .sort((a, b) => a.name.localeCompare(b.name) || String(a.hospitalName || "").localeCompare(String(b.hospitalName || "")));

    res.json(doctors);
  } catch (err) {
    if (err && err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Server error while fetching available doctors." });
  }
}

/** Real open slots for one doctor on one date, with already-booked times excluded. */
async function getAvailableSlots(req, res) {
  try {
    const { doctorId, date, hospitalId } = req.query;
    if (!doctorId || !date) {
      return res.status(400).json({ message: "doctorId and date query params are required." });
    }

    const { hospitalId: targetHospitalId } = await resolvePatientTargetHospital(req, hospitalId);

    const payload = await runInHospitalScope(req, targetHospitalId, async () => {
      const schedule = await DoctorSchedule.findOne({ doctorId });
      if (!schedule) {
        return { slots: [], consultationFee: 0, message: "This doctor has no schedule configured yet." };
      }

      let allSlots = slotsForDate(schedule, date);
      if (allSlots.length === 0) {
        return { slots: [], consultationFee: schedule.consultationFee, message: "Doctor is not available on this day." };
      }

      // A slot that has already started today can't be booked any more.
      const now = hospitalNow();
      if (date < now.date) {
        return { slots: [], consultationFee: schedule.consultationFee, message: "This date is in the past." };
      }
      if (date === now.date) {
        allSlots = allSlots.filter((t) => t > now.time);
        if (allSlots.length === 0) {
          return { slots: [], consultationFee: schedule.consultationFee, message: "This doctor has no more slots left today." };
        }
      }

      const bookedAppointments = await Appointment.find({
        doctorId,
        date,
        status: { $nin: ["cancelled", "no_show"] },
      }).select("time");
      const booked = new Set(bookedAppointments.map((a) => a.time));

      const openSlots = allSlots.filter((t) => !booked.has(t));

      return {
        slots: openSlots,
        consultationFee: schedule.consultationFee,
        ...(openSlots.length === 0 && { message: "All slots for this day are already booked." }),
      };
    });

    res.json(payload);
  } catch (err) {
    if (err && err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    console.error(err);
    res.status(500).json({ message: "Server error while fetching available slots." });
  }
}

module.exports = { upsertSchedule, getSchedule, getAvailableDoctors, getAvailableSlots };
