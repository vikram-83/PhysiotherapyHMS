/**
 * Seeds the multi-hospital physiotherapy network so patients can choose from
 * multiple hospitals (Pathak Hospital, Sarthak Hospital, MAA Sharda Hospital,
 * Birla Hospital, Chitrakoot Hospital) and book any of the 8 physiotherapy
 * specialists at those hospitals, with rich profiles and initial reviews.
 *
 * Idempotent: safe to re-run without duplicating hospitals, doctors, schedules, or reviews.
 * Usage:
 *   npm run seed:hospitals
 */
require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

const connectDB = require("../config/db");
const Hospital = require("../models/Hospital");
const User = require("../models/User");
const DoctorSchedule = require("../models/DoctorSchedule");
const DoctorReview = require("../models/DoctorReview");
const { runWithTenantContext } = require("../utils/tenantContext");

const DEFAULT_PASSWORD = process.env.DEMO_PASSWORD || "Physiotherapy@123";

const PHYSIO_HOSPITALS = [
  { name: "Pathak Hospital", slug: "pathak", city: "Satna", area: "Civil Lines" },
  { name: "Sarthak Hospital", slug: "sarthak", city: "Satna", area: "Semaria Chowk" },
  { name: "MAA Sharda Hospital", slug: "maa-sharda", city: "Maihar", area: "Station Road" },
  { name: "Birla Hospital", slug: "birla", city: "Satna", area: "Bharhut Nagar" },
  { name: "Chitrakoot Hospital", slug: "chitrakoot", city: "Chitrakoot", area: "Main Road" },
];

const DOCTORS = [
  {
    name: "Dr. Vikash Verma",
    email: "Vikashverma.a@careflowdemo.pk",
    department: "Sports Physiotherapy",
    fee: 3500,
    slot: 20,
    phone: "+91 98261 44101",
    photoUrl: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80",
    qualifications: "MPT (Sports), BPT, Certified Dry Needling & Kinesio Taping",
    experience: "8+ years",
    bio: "Specializes in ACL/rotator cuff rehabilitation, sports ligament sprains, runner's knee, and athletic return-to-play conditioning.",
    weekdays: [["09:00", "13:00"], ["14:00", "17:00"]],
    sunday: [["09:00", "13:00"], ["14:00", "17:00"]],
    reviews: [
      { patientName: "Rohan Tiwari", rating: 5, treatmentType: "Sports Injury Rehab", title: "Fast ACL recovery", comment: "Bahut hi badhiya assessment aur guided knee exercises se 2 hafte me kaafi aaram mila." },
      { patientName: "Ankit Mishra", rating: 5, treatmentType: "Shoulder Rehab", title: "Clear recovery plan", comment: "Explained every movement clearly and tailored the home exercise plan." },
    ],
  },
  {
    name: "Dr. Deependra Kushwaha",
    email: "Deependra.kf@careflowdemo.pk",
    department: "Neurological Physiotherapy",
    fee: 2000,
    slot: 15,
    phone: "+91 98930 55210",
    photoUrl: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80",
    qualifications: "MPT (Neurology), BPT, PNF & Stroke Rehab Certified",
    experience: "10+ years",
    bio: "Focused on post-stroke motor recovery, gait & balance training, Bell's palsy, and Parkinson's mobility programs.",
    weekdays: [["09:00", "13:00"], ["14:00", "17:00"]],
    sunday: [["09:00", "13:00"], ["14:00", "17:00"]],
    reviews: [
      { patientName: "Harshvardhan Patel", rating: 5, treatmentType: "Stroke & Balance", title: "Steady progress", comment: "Patient-centered neuro therapy that helped restore walking confidence." },
      { patientName: "Rajesh Sharma", rating: 4, treatmentType: "Nerve Recovery", title: "Very supportive", comment: "Consistent follow-up and clear milestone tracking every week." },
    ],
  },
  {
    name: "Dr. Dharmesh Chakravarty",
    email: "Dharmesh.C@careflowdemo.pk",
    department: "Cardiopulmonary Physiotherapy",
    fee: 1800,
    slot: 15,
    phone: "+91 94251 77890",
    photoUrl: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80",
    qualifications: "MPT (Cardiopulmonary), BPT, Pulmonary Rehab Specialist",
    experience: "7+ years",
    bio: "Helps patients rebuild stamina, breathing efficiency, chest clearance, and post-surgical cardiopulmonary endurance safely.",
    weekdays: [["09:00", "13:00"], ["14:00", "17:00"]],
    sunday: [["09:00", "13:00"], ["14:00", "17:00"]],
    reviews: [
      { patientName: "Suresh Gupta", rating: 5, treatmentType: "Breathing Rehab", title: "Much better stamina", comment: "Breathing exercises improved post-surgery recovery noticeably." },
    ],
  },
  {
    name: "Dr. Mahi Singh",
    email: "ayesha.Mahi.S@careflowdemo.pk",
    department: "Geriatric Physiotherapy",
    fee: 3000,
    slot: 20,
    phone: "+91 97550 88231",
    photoUrl: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=300&q=80",
    qualifications: "MPT (Geriatrics), BPT, Fall Prevention & Osteoarthritis Specialist",
    experience: "9+ years",
    bio: "Gentle joint preservation, arthritis pain management, balance confidence, and daily mobility independence for senior citizens.",
    weekdays: [["09:00", "13:00"], ["14:00", "17:00"]],
    sunday: [["09:00", "13:00"], ["14:00", "17:00"]],
    reviews: [
      { patientName: "Kamla Devi", rating: 5, treatmentType: "Senior Joint Care", title: "Gentle and caring", comment: "My mother's knee stiffness reduced greatly after four sessions." },
      { patientName: "Brijesh Singh", rating: 5, treatmentType: "Balance Therapy", title: "Highly recommended", comment: "Very patient with elderly patients and monitors posture closely." },
    ],
  },
  {
    name: "Dr. Anil Kumar Raikwar",
    email: "Anil.R@careflowdemo.pk",
    department: "Pediatric Physiotherapy (Children)",
    fee: 3000,
    slot: 20,
    phone: "+91 98270 11904",
    photoUrl: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=300&q=80",
    qualifications: "MPT (Pediatrics), BPT, Sensory & Developmental Integration",
    experience: "6+ years",
    bio: "Child-friendly motor milestone therapy, cerebral palsy support, gait training, and posture alignment for children.",
    weekdays: [["09:00", "13:00"], ["14:00", "17:00"]],
    sunday: [["09:00", "13:00"], ["14:00", "17:00"]],
    reviews: [
      { patientName: "Pooja Verma", rating: 5, treatmentType: "Pediatric Mobility", title: "Great with kids", comment: "Makes therapy playful and encouraging for children." },
    ],
  },
  {
    name: "Dr. Ananya Panday",
    email: "Ananya.panday@careflowdemo.pk",
    department: "Women's Health / Pelvic Floor Physiotherapy",
    fee: 2500,
    slot: 15,
    phone: "+91 99931 60412",
    photoUrl: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80",
    qualifications: "MPT (Women's Health), BPT, Prenatal & Postnatal Rehab",
    experience: "7+ years",
    bio: "Compassionate care for postpartum recovery, diastasis recti, pelvic floor strengthening, and pregnancy-related back pain.",
    weekdays: [["09:00", "13:00"], ["14:00", "17:00"]],
    sunday: [["09:00", "13:00"], ["14:00", "17:00"]],
    reviews: [
      { patientName: "Neha Dubey", rating: 5, treatmentType: "Postnatal Recovery", title: "Compassionate care", comment: "Very comfortable environment and effective core recovery sessions." },
    ],
  },
  {
    name: "Dr. Simran Singh",
    email: "Simran.S@careflowdemo.pk",
    department: "Musculoskeletal / Orthopedic Physiotherapy",
    fee: 2000,
    slot: 15,
    phone: "+91 98268 33490",
    photoUrl: "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=300&q=80",
    qualifications: "MPT (Orthopedics), BPT, Manual Therapy & McKenzie MDT",
    experience: "8+ years",
    bio: "Targeted relief for cervical spondylosis, sciatica, lower back stiffness, frozen shoulder, and post-fracture stiffness.",
    weekdays: [["09:00", "13:00"], ["14:00", "17:00"]],
    sunday: [["09:00", "13:00"], ["14:00", "17:00"]],
    reviews: [
      { patientName: "Meena Chaturvedi", rating: 5, treatmentType: "Back & Spine Care", title: "Very effective manual therapy", comment: "Morning stiffness kam ho gayi aur posture tips bahut helpful the." },
      { patientName: "Prashant Jain", rating: 4, treatmentType: "Frozen Shoulder", title: "Good pain relief", comment: "Structured sessions and on-time appointments." },
    ],
  },
  {
    name: "Dr. Rakesh Patwa",
    email: "Rakesh.P@careflowdemo.pk",
    department: "Sports Physiotherapy",
    fee: 1800,
    slot: 15,
    phone: "+91 98262 77105",
    photoUrl: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80",
    qualifications: "MPT (Sports), BPT, Orthopedic & Injury Rehab",
    experience: "6+ years",
    bio: "Focused on ankle sprains, ligament recovery, taping techniques, and functional strength conditioning.",
    weekdays: [["09:00", "13:00"], ["14:00", "17:00"]],
    sunday: [["09:00", "13:00"], ["14:00", "17:00"]],
    reviews: [
      { patientName: "Vivek Soni", rating: 4, treatmentType: "Ankle Sprain", title: "Quick recovery", comment: "Got back to jogging within 3 weeks following his rehab protocol." },
    ],
  },
];

function hospitalDoctorEmail(baseEmail, slug) {
  const [local, domain] = baseEmail.toLowerCase().split("@");
  return `${local}+${slug}@${domain}`;
}

function buildWeeklyAvailability(spec) {
  return [0, 1, 2, 3, 4, 5, 6].flatMap((dayOfWeek) => {
    const blocks = dayOfWeek === 0 ? spec.sunday : spec.weekdays;
    return blocks.map(([startTime, endTime]) => ({ dayOfWeek, startTime, endTime }));
  });
}

async function seedPhysioHospitals() {
  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 10);
  const summary = [];

  for (const entry of PHYSIO_HOSPITALS) {
    let hospital = await Hospital.findOne({
      name: new RegExp(`^${entry.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i"),
    });

    if (!hospital) {
      hospital = await Hospital.create({ name: entry.name, status: "active" });
    } else if (hospital.status !== "active" || hospital.name !== entry.name) {
      await Hospital.updateOne(
        { _id: hospital._id },
        { $set: { name: entry.name, status: "active" }, $unset: { trialStartDate: "", trialEndDate: "" } }
      );
      hospital.name = entry.name;
      hospital.status = "active";
    }

    const hospitalId = hospital._id;
    let syncedDoctors = 0;

    await runWithTenantContext({ hospitalId, role: "hospital_admin" }, async () => {
      for (const spec of DOCTORS) {
        const email = hospitalDoctorEmail(spec.email, entry.slug);
        let doctor = await User.findOne({ email }).setOptions({ skipTenantScope: true });

        if (doctor && String(doctor.hospitalId) !== String(hospitalId)) {
          throw new Error(`Doctor email ${email} already belongs to another hospital.`);
        }

        const profileFields = {
          name: spec.name,
          department: spec.department,
          phone: spec.phone,
          photoUrl: spec.photoUrl,
          qualifications: spec.qualifications,
          experience: spec.experience,
          bio: spec.bio,
          clinicName: entry.name,
          city: entry.city,
          area: entry.area,
          availabilityStatus: "Available",
          role: "doctor",
          status: "active",
        };

        if (!doctor) {
          const inserted = await User.collection.insertOne({
            hospitalId,
            email,
            password: passwordHash,
            mustChangePassword: false,
            failedLoginAttempts: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
            ...profileFields,
          });
          doctor = { _id: inserted.insertedId };
        } else {
          await User.updateOne({ _id: doctor._id }, { $set: profileFields });
        }

        await DoctorSchedule.findOneAndUpdate(
          { doctorId: doctor._id },
          {
            $set: {
              consultationFee: spec.fee,
              slotDurationMinutes: spec.slot,
              weeklyAvailability: buildWeeklyAvailability(spec),
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );

        const existingReviews = await DoctorReview.countDocuments({ doctorId: doctor._id });
        if (existingReviews === 0 && Array.isArray(spec.reviews) && spec.reviews.length > 0) {
          await DoctorReview.insertMany(
            spec.reviews.map((rev) => ({
              hospitalId,
              doctorId: doctor._id,
              patientName: rev.patientName,
              rating: rev.rating,
              treatmentType: rev.treatmentType,
              title: rev.title,
              comment: rev.comment,
            }))
          );
        }

        syncedDoctors += 1;
      }
    });

    summary.push({ hospital: hospital.name, hospitalId: String(hospitalId), doctors: syncedDoctors });
  }

  return summary;
}

async function main() {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set in hms-backend/.env");
    process.exitCode = 1;
    return;
  }

  await connectDB();
  const summary = await seedPhysioHospitals();
  console.log("Seeded physiotherapy hospitals:");
  summary.forEach((row) => console.log(`  - ${row.hospital} (${row.hospitalId}): ${row.doctors} doctors`));
  await mongoose.disconnect();
}

if (require.main === module) {
  main().catch(async (err) => {
    console.error("Failed to seed physiotherapy hospitals:", err);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
}

module.exports = { seedPhysioHospitals, PHYSIO_HOSPITALS, DOCTORS };
