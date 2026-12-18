const mongoose = require("mongoose");
const Hospital = require("../models/Hospital");
const User = require("../models/User");
const { ROLES } = require("../models/User");
const Patient = require("../models/Patient");
const DoctorSchedule = require("../models/DoctorSchedule");
const DoctorReview = require("../models/DoctorReview");
const generateToken = require("../utils/generateToken");
const { runWithTenantContext } = require("../utils/tenantContext");
const { HHMM_REGEX } = require("../utils/scheduleSlots");

const STAFF_ROLES = ROLES.filter(
  (r) => !["platform_super_admin", "hospital_admin", "patient"].includes(r)
);
const AVAILABILITY_STATUSES = ["Available", "In Session", "Off Duty"];
const MIN_PASSWORD_LENGTH = 8;
const DEFAULT_DAY_BLOCKS = [
  ["09:00", "13:00"],
  ["14:00", "17:00"],
];

function sanitizePhotoUrl(raw) {
  if (raw === undefined) return undefined;
  const val = String(raw || "").trim();
  if (!val) return "";
  if (/^(https?:\/\/|data:image\/(?:png|jpeg|jpg|webp|gif);base64,)/i.test(val)) {
    return val.slice(0, 500000);
  }
  throw { status: 400, message: "Photo must be a valid http(s) URL or image upload." };
}

function cleanStr(val, max = 300) {
  if (val === undefined) return undefined;
  return String(val || "").trim().slice(0, max);
}

function buildWeeklyAvailability(body = {}) {
  if (Array.isArray(body.weeklyAvailability) && body.weeklyAvailability.length > 0) {
    for (const block of body.weeklyAvailability) {
      if (
        !Number.isInteger(block.dayOfWeek) ||
        block.dayOfWeek < 0 ||
        block.dayOfWeek > 6 ||
        !HHMM_REGEX.test(block.startTime || "") ||
        !HHMM_REGEX.test(block.endTime || "") ||
        block.startTime === block.endTime
      ) {
        throw {
          status: 400,
          message: "Each availability block needs dayOfWeek (0-6) and valid HH:MM start and end times.",
        };
      }
    }
    return body.weeklyAvailability;
  }

  const weekdays = Array.isArray(body.weekdays) && body.weekdays.length > 0 ? body.weekdays : DEFAULT_DAY_BLOCKS;
  const sunday = Array.isArray(body.sunday) && body.sunday.length > 0 ? body.sunday : DEFAULT_DAY_BLOCKS;
  return [0, 1, 2, 3, 4, 5, 6].flatMap((dayOfWeek) => {
    const blocks = dayOfWeek === 0 ? sunday : weekdays;
    return blocks
      .filter((pair) => Array.isArray(pair) && HHMM_REGEX.test(pair[0] || "") && HHMM_REGEX.test(pair[1] || "") && pair[0] !== pair[1])
      .map(([startTime, endTime]) => ({ dayOfWeek, startTime, endTime }));
  });
}

async function getActiveHospitals(hospitalIdFilter) {
  const filter = {
    $or: [{ status: "active" }, { status: "trial", trialEndDate: { $gt: new Date() } }],
  };
  if (hospitalIdFilter) {
    if (!mongoose.Types.ObjectId.isValid(hospitalIdFilter)) {
      throw { status: 400, message: "Invalid hospitalId." };
    }
    filter._id = new mongoose.Types.ObjectId(hospitalIdFilter);
  }
  return Hospital.find(filter).select("name logoUrl status trialEndDate").sort({ name: 1 }).lean();
}

function computeRankScore(avgRating, reviewCount) {
  // Bayesian-like smoothing so 1-review 5.0 doesn't outrank a 20-review 4.9 doctor by accident,
  // while still sorting unreviewed doctors after reviewed ones.
  if (!reviewCount) return 0;
  const priorWeight = 2;
  const priorMean = 4.2;
  return (reviewCount * avgRating + priorWeight * priorMean) / (reviewCount + priorWeight);
}

function serializeMember(user, hospitalMap, scheduleMap, ratingMap, rankMap) {
  const hospital = hospitalMap.get(String(user.hospitalId));
  const schedule = scheduleMap.get(String(user._id));
  const rating = ratingMap.get(String(user._id)) || { avgRating: 0, reviewCount: 0 };
  return {
    id: user._id,
    _id: user._id,
    name: user.name,
    role: user.role,
    department: user.department || "",
    hospitalId: user.hospitalId,
    hospitalName: hospital?.name || "",
    phone: user.phone || "",
    photoUrl: user.photoUrl || "",
    qualifications: user.qualifications || "",
    experience: user.experience || "",
    bio: user.bio || "",
    clinicName: user.clinicName || hospital?.name || "",
    city: user.city || "",
    area: user.area || "",
    shift: user.shift || "",
    availabilityStatus: user.availabilityStatus || "Available",
    consultationFee: schedule?.consultationFee ?? 0,
    slotDurationMinutes: schedule?.slotDurationMinutes ?? 20,
    weeklyAvailability: schedule?.weeklyAvailability || [],
    avgRating: rating.avgRating,
    reviewCount: rating.reviewCount,
    rank: rankMap.get(String(user._id)) || null,
  };
}

async function loadDirectoryData({ hospitalId } = {}) {
  const hospitals = await getActiveHospitals(hospitalId);
  const hospitalIds = hospitals.map((h) => h._id);
  const hospitalMap = new Map(hospitals.map((h) => [String(h._id), h]));

  if (hospitalIds.length === 0) {
    return { hospitals, hospitalMap, members: [], scheduleMap: new Map(), ratingMap: new Map(), rankMap: new Map() };
  }

  const [users, schedules, reviewStats] = await Promise.all([
    User.find({ hospitalId: { $in: hospitalIds }, role: { $in: STAFF_ROLES }, status: "active" })
      .setOptions({ skipTenantScope: true })
      .select("name role department hospitalId phone photoUrl qualifications experience bio clinicName city area shift availabilityStatus")
      .lean(),
    DoctorSchedule.find({ hospitalId: { $in: hospitalIds } })
      .setOptions({ skipTenantScope: true })
      .select("doctorId consultationFee slotDurationMinutes weeklyAvailability")
      .lean(),
    DoctorReview.aggregate([
      { $match: { hospitalId: { $in: hospitalIds } } },
      {
        $group: {
          _id: "$doctorId",
          avgRating: { $avg: "$rating" },
          reviewCount: { $sum: 1 },
        },
      },
    ]).option({ skipTenantScope: true }),
  ]);

  const scheduleMap = new Map(schedules.map((s) => [String(s.doctorId), s]));
  const ratingMap = new Map(
    reviewStats.map((r) => [
      String(r._id),
      { avgRating: Math.round(r.avgRating * 10) / 10, reviewCount: r.reviewCount },
    ])
  );

  const doctorsSorted = users
    .filter((u) => u.role === "doctor")
    .sort((a, b) => {
      const ra = ratingMap.get(String(a._id)) || { avgRating: 0, reviewCount: 0 };
      const rb = ratingMap.get(String(b._id)) || { avgRating: 0, reviewCount: 0 };
      const scoreDiff = computeRankScore(rb.avgRating, rb.reviewCount) - computeRankScore(ra.avgRating, ra.reviewCount);
      if (Math.abs(scoreDiff) > 0.0001) return scoreDiff;
      if (rb.reviewCount !== ra.reviewCount) return rb.reviewCount - ra.reviewCount;
      return a.name.localeCompare(b.name);
    });

  const rankMap = new Map(doctorsSorted.map((doc, idx) => [String(doc._id), idx + 1]));
  const members = users.map((u) => serializeMember(u, hospitalMap, scheduleMap, ratingMap, rankMap));

  return { hospitals, hospitalMap, members, scheduleMap, ratingMap, rankMap };
}

/** Public directory of doctors and staff across active hospitals. */
async function getPublicDirectory(req, res) {
  try {
    const { hospitalId, role = "all", department = "", search = "" } = req.query;
    const { members } = await loadDirectoryData({ hospitalId });

    const q = String(search || "").trim().toLowerCase();
    const deptFilter = String(department || "").trim().toLowerCase();

    const filtered = members
      .filter((m) => {
        if (role === "doctor") return m.role === "doctor";
        if (role === "staff") return m.role !== "doctor";
        if (role && role !== "all") return m.role === role;
        return true;
      })
      .filter((m) => !deptFilter || deptFilter === "all" || m.department.toLowerCase().includes(deptFilter))
      .filter((m) => {
        if (!q) return true;
        const haystack = [m.name, m.department, m.qualifications, m.bio, m.hospitalName, m.clinicName, m.city, m.area, m.role]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        if (a.role === "doctor" && b.role !== "doctor") return -1;
        if (a.role !== "doctor" && b.role === "doctor") return 1;
        if (a.rank && b.rank) return a.rank - b.rank;
        return a.name.localeCompare(b.name);
      });

    res.json(filtered);
  } catch (err) {
    if (err && err.status) return res.status(err.status).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: "Server error while loading directory." });
  }
}

/** Full public profile of one doctor or staff member, including schedule and reviews. */
async function getPublicProfileById(req, res) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid profile id." });
    }

    const { members } = await loadDirectoryData();
    const profile = members.find((m) => String(m._id) === String(id));
    if (!profile) {
      return res.status(404).json({ message: "Profile not found." });
    }

    const reviews = await DoctorReview.find({ doctorId: profile._id, hospitalId: profile.hospitalId })
      .setOptions({ skipTenantScope: true })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    res.json({ ...profile, reviews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while loading profile." });
  }
}

/** Ranked doctors leaderboard + patient reviews across active hospitals. */
async function getPublicReviews(req, res) {
  try {
    const { hospitalId, department = "", minRating = 0, doctorId } = req.query;
    const { hospitals, members } = await loadDirectoryData({ hospitalId });
    const hospitalIds = hospitals.map((h) => h._id);
    const hospitalMap = new Map(hospitals.map((h) => [String(h._id), h]));
    const memberMap = new Map(members.map((m) => [String(m._id), m]));

    const deptFilter = String(department || "").trim().toLowerCase();
    const minStars = Number(minRating) || 0;

    const rankedDoctors = members
      .filter((m) => m.role === "doctor")
      .filter((m) => !deptFilter || deptFilter === "all" || m.department.toLowerCase().includes(deptFilter))
      .filter((m) => m.avgRating >= minStars || (!minStars && m.reviewCount === 0))
      .sort((a, b) => (a.rank || 9999) - (b.rank || 9999));

    const reviewFilter = { hospitalId: { $in: hospitalIds } };
    if (doctorId && mongoose.Types.ObjectId.isValid(doctorId)) {
      reviewFilter.doctorId = new mongoose.Types.ObjectId(doctorId);
    }
    if (minStars > 0) {
      reviewFilter.rating = { $gte: minStars };
    }

    const rawReviews = hospitalIds.length
      ? await DoctorReview.find(reviewFilter)
          .setOptions({ skipTenantScope: true })
          .sort({ createdAt: -1 })
          .limit(100)
          .lean()
      : [];

    const reviews = rawReviews
      .map((rev) => {
        const doc = memberMap.get(String(rev.doctorId));
        if (deptFilter && deptFilter !== "all" && !(doc?.department || "").toLowerCase().includes(deptFilter)) {
          return null;
        }
        return {
          ...rev,
          doctorName: doc?.name || "Doctor",
          doctorDepartment: doc?.department || "",
          doctorPhotoUrl: doc?.photoUrl || "",
          doctorRank: doc?.rank || null,
          hospitalName: hospitalMap.get(String(rev.hospitalId))?.name || "",
        };
      })
      .filter(Boolean);

    res.json({ rankedDoctors, reviews });
  } catch (err) {
    if (err && err.status) return res.status(err.status).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: "Server error while loading reviews." });
  }
}

/** Doctor / Staff self-registration into a selected active hospital. */
async function staffSelfRegister(req, res) {
  try {
    const {
      hospitalId,
      name,
      email,
      password,
      role = "doctor",
      department,
      phone,
      photoUrl,
      qualifications,
      experience,
      bio,
      clinicName,
      city,
      area,
      shift,
      availabilityStatus,
      consultationFee,
      slotDurationMinutes,
      weeklyAvailability,
      weekdays,
      sunday,
    } = req.body;

    if (!hospitalId || !name || !email || !password) {
      return res.status(400).json({ message: "hospitalId, name, email and password are required." });
    }
    if (!mongoose.Types.ObjectId.isValid(hospitalId)) {
      return res.status(400).json({ message: "Please select a valid hospital." });
    }
    if (!STAFF_ROLES.includes(role)) {
      return res.status(400).json({ message: `role must be one of: ${STAFF_ROLES.join(", ")}` });
    }
    if (String(password).length < MIN_PASSWORD_LENGTH) {
      return res.status(400).json({ message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.` });
    }

    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) return res.status(404).json({ message: "Selected hospital not found." });
    if (hospital.status === "suspended") {
      return res.status(403).json({ message: "This hospital's account is suspended." });
    }
    if (hospital.isTrialExpired()) {
      return res.status(403).json({ message: "This hospital's free trial has expired." });
    }

    const safePhoto = sanitizePhotoUrl(photoUrl);
    const safeAvailability = AVAILABILITY_STATUSES.includes(availabilityStatus) ? availabilityStatus : "Available";

    const createdUser = await runWithTenantContext({ hospitalId }, async () => {
      const user = await User.create({
        name: String(name).trim(),
        email: String(email).trim().toLowerCase(),
        password,
        role,
        department: cleanStr(department, 120) || (role === "doctor" ? "Physiotherapy" : "General"),
        phone: cleanStr(phone, 40),
        photoUrl: safePhoto || "",
        qualifications: cleanStr(qualifications, 300),
        experience: cleanStr(experience, 100),
        bio: cleanStr(bio, 2000),
        clinicName: cleanStr(clinicName, 150) || hospital.name,
        city: cleanStr(city, 100),
        area: cleanStr(area, 150),
        shift: cleanStr(shift, 120),
        availabilityStatus: safeAvailability,
        status: "active",
        mustChangePassword: false,
      });

      if (role === "doctor") {
        const fee = Number(consultationFee);
        const slot = Number(slotDurationMinutes);
        await DoctorSchedule.create({
          doctorId: user._id,
          consultationFee: Number.isFinite(fee) && fee >= 0 ? fee : 1500,
          slotDurationMinutes: Number.isFinite(slot) && slot >= 5 && slot <= 240 ? slot : 20,
          weeklyAvailability: buildWeeklyAvailability({ weeklyAvailability, weekdays, sunday }),
        });
      }

      return user;
    });

    const token = generateToken(createdUser);
    res.status(201).json({
      token,
      user: {
        id: createdUser._id,
        name: createdUser.name,
        email: createdUser.email,
        role: createdUser.role,
        department: createdUser.department,
        hospitalId: createdUser.hospitalId,
        hospitalName: hospital.name,
        hospitalLogoUrl: hospital.logoUrl || null,
        hospitalStatus: hospital.status,
        trialEndDate: hospital.trialEndDate || null,
      },
    });
  } catch (err) {
    if (err && err.status) return res.status(err.status).json({ message: err.message });
    if (err && err.code === 11000) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    console.error(err);
    res.status(500).json({ message: "Server error while registering profile." });
  }
}

/** Logged-in user reads their own full profile + schedule (for doctors). */
async function getMyProfile(req, res) {
  try {
    const user = await User.findById(req.user.userId).setOptions({ skipTenantScope: true }).select("-password").lean();
    if (!user) return res.status(404).json({ message: "Account not found." });

    const [hospital, schedule] = await Promise.all([
      user.hospitalId ? Hospital.findById(user.hospitalId).select("name logoUrl").lean() : null,
      user.role === "doctor" ? DoctorSchedule.findOne({ doctorId: user._id }).lean() : null,
    ]);

    res.json({
      ...user,
      hospitalName: hospital?.name || null,
      hospitalLogoUrl: hospital?.logoUrl || null,
      schedule: schedule || null,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while loading your profile." });
  }
}

/** Logged-in doctor/staff updates their own profile, qualifications, bio, and schedule. */
async function updateMyProfile(req, res) {
  try {
    const {
      name,
      phone,
      photoUrl,
      department,
      qualifications,
      experience,
      bio,
      clinicName,
      city,
      area,
      shift,
      availabilityStatus,
      consultationFee,
      slotDurationMinutes,
      weeklyAvailability,
    } = req.body;

    const updates = {};
    if (name !== undefined) {
      const trimmed = String(name).trim();
      if (!trimmed) return res.status(400).json({ message: "Name cannot be empty." });
      updates.name = trimmed;
    }
    if (phone !== undefined) updates.phone = cleanStr(phone, 40);
    if (photoUrl !== undefined) updates.photoUrl = sanitizePhotoUrl(photoUrl);
    if (department !== undefined) updates.department = cleanStr(department, 120);
    if (qualifications !== undefined) updates.qualifications = cleanStr(qualifications, 300);
    if (experience !== undefined) updates.experience = cleanStr(experience, 100);
    if (bio !== undefined) updates.bio = cleanStr(bio, 2000);
    if (clinicName !== undefined) updates.clinicName = cleanStr(clinicName, 150);
    if (city !== undefined) updates.city = cleanStr(city, 100);
    if (area !== undefined) updates.area = cleanStr(area, 150);
    if (shift !== undefined) updates.shift = cleanStr(shift, 120);
    if (availabilityStatus !== undefined) {
      if (!AVAILABILITY_STATUSES.includes(availabilityStatus)) {
        return res.status(400).json({ message: `availabilityStatus must be one of: ${AVAILABILITY_STATUSES.join(", ")}` });
      }
      updates.availabilityStatus = availabilityStatus;
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updates },
      { new: true, runValidators: true, skipTenantScope: true }
    )
      .select("-password")
      .lean();

    if (!user) return res.status(404).json({ message: "Account not found." });

    let schedule = null;
    if (user.role === "doctor") {
      const scheduleUpdates = {};
      if (consultationFee !== undefined) {
        const fee = Number(consultationFee);
        if (!Number.isFinite(fee) || fee < 0) {
          return res.status(400).json({ message: "consultationFee must be zero or positive." });
        }
        scheduleUpdates.consultationFee = fee;
      }
      if (slotDurationMinutes !== undefined) {
        const slot = Number(slotDurationMinutes);
        if (!Number.isFinite(slot) || slot < 5 || slot > 240) {
          return res.status(400).json({ message: "slotDurationMinutes must be between 5 and 240." });
        }
        scheduleUpdates.slotDurationMinutes = slot;
      }
      if (weeklyAvailability !== undefined) {
        scheduleUpdates.weeklyAvailability = buildWeeklyAvailability({ weeklyAvailability });
      }

      if (Object.keys(scheduleUpdates).length > 0) {
        schedule = await DoctorSchedule.findOneAndUpdate(
          { doctorId: user._id },
          {
            $set: scheduleUpdates,
            $setOnInsert: {
              weeklyAvailability: scheduleUpdates.weeklyAvailability || buildWeeklyAvailability(),
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        ).lean();
      } else {
        schedule = await DoctorSchedule.findOne({ doctorId: user._id }).lean();
      }
    }

    res.json({ ...user, schedule });
  } catch (err) {
    if (err && err.status) return res.status(err.status).json({ message: err.message });
    console.error(err);
    res.status(500).json({ message: "Server error while updating your profile." });
  }
}

/** Logged-in patient/user posts a star rating & review for any active doctor. */
async function createDoctorReview(req, res) {
  try {
    const { doctorId, rating, treatmentType, title, comment, patientName } = req.body;
    if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
      return res.status(400).json({ message: "Please select a valid doctor." });
    }
    const stars = Number(rating);
    if (!Number.isFinite(stars) || stars < 1 || stars > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5 stars." });
    }
    const cleanComment = String(comment || "").trim();
    if (cleanComment.length < 3) {
      return res.status(400).json({ message: "Please write a short review comment." });
    }

    const doctor = await User.findOne({ _id: doctorId, role: "doctor", status: "active" })
      .setOptions({ skipTenantScope: true })
      .select("hospitalId name department")
      .lean();
    if (!doctor) return res.status(404).json({ message: "Doctor not found." });

    const hospital = await Hospital.findById(doctor.hospitalId).select("name status trialEndDate");
    if (!hospital || hospital.status === "suspended" || hospital.isTrialExpired()) {
      return res.status(403).json({ message: "This hospital is currently unavailable." });
    }

    const review = await runWithTenantContext(
      { hospitalId: doctor.hospitalId, role: req.user.role, userId: req.user.userId },
      async () => {
        const linkedPatient = await Patient.findOne({ userId: req.user.userId }).select("_id name").lean();
        return DoctorReview.create({
          doctorId: doctor._id,
          patientId: linkedPatient?._id,
          authorUserId: req.user.userId,
          patientName: cleanStr(patientName, 100) || linkedPatient?.name || req.user.name || "Verified Patient",
          rating: Math.round(stars),
          treatmentType: cleanStr(treatmentType, 120),
          title: cleanStr(title, 150),
          comment: cleanComment.slice(0, 1000),
        });
      }
    );

    res.status(201).json({
      ...review.toObject(),
      doctorName: doctor.name,
      doctorDepartment: doctor.department || "",
      hospitalName: hospital.name,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while submitting review." });
  }
}

module.exports = {
  getPublicDirectory,
  getPublicProfileById,
  getPublicReviews,
  staffSelfRegister,
  getMyProfile,
  updateMyProfile,
  createDoctorReview,
};
