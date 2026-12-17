// File: src/data/physioSeedData.js
const STORAGE_KEYS = {
  DOCTORS: "physio_hms_doctors_v1",
  APPOINTMENTS: "physio_hms_appointments_v1",
  PATIENTS: "physio_hms_patients_v1",
  STAFF: "physio_hms_staff_v1",
  EXERCISES: "physio_hms_exercises_v1",
  REVIEWS: "physio_hms_reviews_v1",
  SESSION: "physio_hms_active_session_v1",
};

export const PHYSIO_HOSPITALS = [
  "Pathak Hospital",
  "Sarthak Hospital",
  "MAA Sharda Hospital",
  "Birla Hospital",
  "Chitrakoot Hospital",
];

export const PHYSIO_SPECIALIZATIONS = [
  "Sports Physiotherapy",
  "Neurological Physiotherapy",
  "Cardiopulmonary Physiotherapy",
  "Geriatric Physiotherapy",
  "Pediatric Physiotherapy (Children)",
  "Women's Health / Pelvic Floor Physiotherapy",
  "Musculoskeletal / Orthopedic Physiotherapy",
];

export const CITIES_AND_AREAS = {
  Satna: ["Civil Lines", "Semaria Chowk", "Bharhut Nagar", "Mukhtyar Ganj", "Pater", "Sindhi Camp"],
  Rewa: ["Sirmour Chowk", "Padra", "Civil Lines", "Nehru Nagar", "Indira Nagar"],
  Katni: ["Mission Chowk", "Barhi Road", "Station Road", "NKJ", "Madhav Nagar"],
  Bhopal: ["MP Nagar", "Arera Colony", "Kolar Road", "Habibganj", "Bairagarh"],
  Maihar: ["Station Road", "Katni Road", "Sharda Devi Marg", "Civil Lines"],
  Nagod: ["Main Market", "Satna Road", "Bus Stand Area", "Civil Ward"],
  Majhgawan: ["Main Road", "Panna Road", "Block Colony", "Station Area"],
};

export const INITIAL_DOCTORS = [
  {
    id: "doc-1",
    name: "Dr. Vikash Verma",
    email: "Vikashverma.a@careflowdemo.pk",
    phone: "+91 98261 44101",
    photo: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80",
    clinicName: "Pathak Hospital",
    city: "Satna",
    area: "Civil Lines",
    department: "Sports Physiotherapy",
    qualifications: "MPT (Sports), BPT, Certified Dry Needling & Kinesio Taping",
    experience: "8+ years",
    bio: "Specializes in ACL/rotator cuff rehab, sprains, runner's knee, and athletic return-to-play conditioning.",
    fee: 3500,
    slotMinutes: 20,
    availabilityStatus: "Available",
    weekdays: ["09:00 AM", "09:20 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"],
    sunday: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM"],
  },
  {
    id: "doc-2",
    name: "Dr. Deependra kushwaha",
    email: "Deependra.kf@careflowdemo.pk",
    phone: "+91 98930 55210",
    photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=300&q=80",
    clinicName: "Sarthak Hospital",
    city: "Rewa",
    area: "Sirmour Chowk",
    department: "Neurological Physiotherapy",
    qualifications: "MPT (Neurology), BPT, PNF & Stroke Rehab Certified",
    experience: "10+ years",
    bio: "Focused on post-stroke motor recovery, balance training, Bell's palsy, and Parkinson's mobility programs.",
    fee: 2000,
    slotMinutes: 15,
    availabilityStatus: "Available",
    weekdays: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"],
    sunday: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM"],
  },
  {
    id: "doc-3",
    name: "Dr. Dharmesh Chakravarty",
    email: "Dharmesh.C@careflowdemo.pk",
    phone: "+91 94251 77890",
    photo: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=300&q=80",
    clinicName: "MAA Sharda Hospital",
    city: "Katni",
    area: "Mission Chowk",
    department: "Cardiopulmonary Physiotherapy",
    qualifications: "MPT (Cardiopulmonary), BPT, Pulmonary Rehab Specialist",
    experience: "7+ years",
    bio: "Helps patients rebuild stamina, breathing efficiency, and post-surgical chest mobility safely.",
    fee: 1800,
    slotMinutes: 15,
    availabilityStatus: "In Session",
    weekdays: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"],
    sunday: ["09:00 AM", "10:30 AM", "02:00 PM"],
  },
  {
    id: "doc-4",
    name: "Dr. Mahi Singh",
    email: "ayesha.Mahi.S@careflowdemo.pk",
    phone: "+91 97550 88231",
    photo: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=300&q=80",
    clinicName: "Birla Hospital",
    city: "Satna",
    area: "Civil Lines",
    department: "Geriatric Physiotherapy",
    qualifications: "MPT (Geriatrics), BPT, Fall Prevention & Osteoarthritis Specialist",
    experience: "9+ years",
    bio: "Gentle joint preservation, balance confidence, and daily living independence for senior citizens.",
    fee: 3000,
    slotMinutes: 20,
    availabilityStatus: "Available",
    weekdays: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"],
    sunday: ["09:00 AM", "10:00 AM", "02:00 PM"],
  },
  {
    id: "doc-5",
    name: "Dr. Anil kumar Raikwar",
    email: "Anil.R@careflowdemo.pk",
    phone: "+91 98270 11904",
    photo: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=300&q=80",
    clinicName: "Chitrakoot Hospital",
    city: "Maihar",
    area: "Station Road",
    department: "Pediatric Physiotherapy (Children)",
    qualifications: "MPT (Pediatrics), BPT, Sensory & Developmental Integration",
    experience: "6+ years",
    bio: "Child-friendly motor milestone therapy, cerebral palsy support, and posture alignment for kids.",
    fee: 3000,
    slotMinutes: 20,
    availabilityStatus: "Available",
    weekdays: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM"],
    sunday: ["09:00 AM", "10:00 AM", "02:00 PM"],
  },
  {
    id: "doc-6",
    name: "Dr. Ananya panday",
    email: "Ananya.panday@careflowdemo.pk",
    phone: "+91 99931 60412",
    photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=300&q=80",
    clinicName: "Pathak Hospital",
    city: "Nagod",
    area: "Main Market",
    department: "Women's Health / Pelvic Floor Physiotherapy",
    qualifications: "MPT (Women's Health), BPT, Prenatal & Postnatal Rehab",
    experience: "7+ years",
    bio: "Compassionate care for postpartum recovery, diastasis recti, pelvic floor health, and back pain.",
    fee: 2500,
    slotMinutes: 15,
    availabilityStatus: "Available",
    weekdays: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"],
    sunday: ["09:00 AM", "10:00 AM", "02:00 PM"],
  },
  {
    id: "doc-7",
    name: "Dr. Simran Singh",
    email: "Simran.S@careflowdemo.pk",
    phone: "+91 98268 33490",
    photo: "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?auto=format&fit=crop&w=300&q=80",
    clinicName: "Birla Hospital",
    city: "Satna",
    area: "Bharhut Nagar",
    department: "Musculoskeletal / Orthopedic Physiotherapy",
    qualifications: "MPT (Orthopedics), BPT, Manual Therapy & McKenzie MDT",
    experience: "8+ years",
    bio: "Targeted relief for cervical spondylosis, sciatica, frozen shoulder, and post-fracture stiffness.",
    fee: 2000,
    slotMinutes: 15,
    availabilityStatus: "Available",
    weekdays: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"],
    sunday: ["09:00 AM", "10:00 AM", "02:00 PM"],
  },
  {
    id: "doc-8",
    name: "Dr. Rakesh patwA",
    email: "Rakesh.P@careflowdemo.pk",
    phone: "+91 98262 77105",
    photo: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=300&q=80",
    clinicName: "Chitrakoot Hospital",
    city: "Satna",
    area: "Civil Lines",
    department: "Sports Physiotherapy",
    qualifications: "MPT (Sports), BPT, Orthopedic & Injury Rehab",
    experience: "6+ years",
    bio: "Focused on sports injury rehabilitation, ligament recovery, and functional strength conditioning.",
    fee: 1800,
    slotMinutes: 15,
    availabilityStatus: "Available",
    weekdays: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"],
    sunday: ["09:00 AM", "10:00 AM", "02:00 PM"],
  },
];

export const INITIAL_APPOINTMENTS = [
  {
    id: "apt-101",
    patientName: "Rohan Tiwari",
    patientPhone: "+91 98265 10293",
    doctorId: "doc-1",
    doctorName: "Dr. Vikash Verma",
    clinicName: "Satna Sports & Spine Rehab Clinic",
    city: "Satna",
    specialization: "Sports Physiotherapy",
    date: new Date().toISOString().split("T")[0],
    time: "10:20 AM",
    painScore: 7,
    chiefComplaint: "Right knee ligament strain during cricket match",
    status: "Checked-In",
    fee: 600,
    sessionNotes: "Mild swelling; starting isometric quad sets and ice therapy.",
  },
  {
    id: "apt-102",
    patientName: "Meena Chaturvedi",
    patientPhone: "+91 94253 88712",
    doctorId: "doc-7",
    doctorName: "Dr. Simran Singh",
    clinicName: "Satna Ortho & Spine Alignment Hub",
    city: "Satna",
    specialization: "Musculoskeletal / Orthopedic Physiotherapy",
    date: new Date().toISOString().split("T")[0],
    time: "11:00 AM",
    painScore: 6,
    chiefComplaint: "Lower back stiffness & mild radiating ache",
    status: "Pending",
    fee: 500,
    sessionNotes: "",
  },
  {
    id: "apt-103",
    patientName: "Harshvardhan Patel",
    patientPhone: "+91 98934 22190",
    doctorId: "doc-2",
    doctorName: "Dr. Deependra Kushwaha",
    clinicName: "Vindhya Neuro & Gait Center",
    city: "Rewa",
    specialization: "Neurological Physiotherapy",
    date: new Date().toISOString().split("T")[0],
    time: "11:30 AM",
    painScore: 4,
    chiefComplaint: "Left arm grip & balance improvement post-recovery",
    status: "Completed",
    fee: 500,
    sessionNotes: "Improved standing balance by 20%; progressed to resistance band reach.",
  },
];

export const INITIAL_PATIENTS = [
  {
    id: "pat-1",
    name: "Rohan Tiwari",
    age: 24,
    gender: "Male",
    phone: "+91 98265 10293",
    city: "Satna",
    area: "Civil Lines",
    doctorName: "Dr. Vikash Verma",
    clinicName: "Satna Sports & Spine Rehab Clinic",
    diagnosis: "Grade I MCL / Patellofemoral Strain",
    painScore: 6,
    sessionsCompleted: 5,
    totalSessions: 12,
    milestone: "Pain-free 90° knee flexion achieved; working on single-leg stability.",
    assignedExercises: ["Quad Sets & Straight Leg Raise", "Wall Sit Isometric Hold"],
    history: [
      { date: "2026-12-05", note: "Initial assessment, pain 8/10, cryotherapy + patellar mobilization." },
      { date: "2026-12-12", note: "Pain reduced to 6/10, added terminal knee extensions." },
    ],
  },
  {
    id: "pat-2",
    name: "Meena Chaturvedi",
    age: 46,
    gender: "Female",
    phone: "+91 94253 88712",
    city: "Satna",
    area: "Bharhut Nagar",
    doctorName: "Dr. Simran Singh",
    clinicName: "Satna Ortho & Spine Alignment Hub",
    diagnosis: "Lumbar Mechanical Strain & Core Weakness",
    painScore: 6,
    sessionsCompleted: 3,
    totalSessions: 10,
    milestone: "Morning stiffness down from 45 mins to 15 mins.",
    assignedExercises: ["Cat-Camel Lumbar Mobility", "Bird-Dog Core Stabilization"],
    history: [
      { date: "2026-12-08", note: "Postural correction coaching + TENS pain relief." },
      { date: "2026-12-14", note: "Started gentle pelvic tilts and walking protocol." },
    ],
  },
  {
    id: "pat-3",
    name: "Harshvardhan Patel",
    age: 58,
    gender: "Male",
    phone: "+91 98934 22190",
    city: "Rewa",
    area: "Sirmour Chowk",
    doctorName: "Dr. Deependra Kushwaha",
    clinicName: "Vindhya Neuro & Gait Center",
    diagnosis: "Post-Stroke Hemiparesis Recovery",
    painScore: 3,
    sessionsCompleted: 14,
    totalSessions: 24,
    milestone: "Walking 150m with minimal cane support.",
    assignedExercises: ["Cat-Camel Lumbar Mobility", "Diaphragmatic Breathing & Rib Expansion"],
    history: [
      { date: "2026-11-25", note: "Focus on weight shifting and ankle dorsiflexion control." },
      { date: "2026-12-15", note: "Steady gait cadence; continue home balance drills twice daily." },
    ],
  },
];

export const INITIAL_STAFF = [
  {
    id: "stf-1",
    name: "Pooja Dubey",
    role: "Receptionist",
    clinicName: "Satna Sports & Spine Rehab Clinic",
    city: "Satna",
    phone: "+91 98260 40112",
    shift: "Morning (08:30 AM - 04:30 PM)",
    status: "Active",
  },
  {
    id: "stf-2",
    name: "Amitesh Pandey",
    role: "Therapy Assistant",
    clinicName: "Satna Ortho & Spine Alignment Hub",
    city: "Satna",
    phone: "+91 97551 61209",
    shift: "Full Day (09:30 AM - 06:00 PM)",
    status: "Active",
  },
  {
    id: "stf-3",
    name: "Neha Soni",
    role: "Billing Executive",
    clinicName: "Vindhya Neuro & Gait Center",
    city: "Rewa",
    phone: "+91 94250 73821",
    shift: "Morning (09:00 AM - 05:00 PM)",
    status: "Active",
  },
  {
    id: "stf-4",
    name: "Saurabh Mishra",
    role: "Therapy Assistant",
    clinicName: "Katni Chest & Cardiac Rehab",
    city: "Katni",
    phone: "+91 98932 90145",
    shift: "Evening (01:00 PM - 08:00 PM)",
    status: "On Leave",
  },
];

export const INITIAL_EXERCISES = [
  {
    id: "ex-1",
    title: "Quad Sets & Straight Leg Raise",
    category: "Musculoskeletal / Orthopedic Physiotherapy",
    targetArea: "Quadriceps & Knee Joint",
    dosage: "3 sets × 12 reps • 5 sec hold",
    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee92f3b?auto=format&fit=crop&w=600&q=80",
    steps: [
      "Lie flat on your back with one leg straight and the other knee bent with foot flat.",
      "Tighten the thigh muscle of the straight leg by pressing the back of the knee gently down.",
      "Lift the straight leg about 6–8 inches off the floor without bending the knee.",
      "Hold for 5 seconds, lower slowly, and relax for 3 seconds.",
    ],
    benefits: "Strengthens quadriceps without heavy joint compression, improves knee stability, and reduces post-injury stiffness.",
    precautions: "Stop immediately if you feel sharp joint pain or pinching.",
    assignedTo: "Rohan Tiwari",
  },
  {
    id: "ex-2",
    title: "Cat-Camel Lumbar Mobility",
    category: "Musculoskeletal / Orthopedic Physiotherapy",
    targetArea: "Thoracic & Lumbar Spine",
    dosage: "2–3 sets × 10 slow cycles",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=600&q=80",
    steps: [
      "Start on hands and knees (tabletop position) with wrists under shoulders and knees under hips.",
      "Inhale as you gently drop your belly and lift your chest and tailbone slightly (Cow/Camel extension).",
      "Exhale as you round your spine upward toward the ceiling and tuck your chin gently.",
      "Move smoothly within a comfortable, pain-free range.",
    ],
    benefits: "Lubricates spinal facet joints, eases lower back tightness, and promotes healthy spinal movement.",
    precautions: "Avoid forcing end-range extension if you have acute disc flare-ups.",
    assignedTo: "Meena Chaturvedi",
  },
  {
    id: "ex-3",
    title: "Diaphragmatic Breathing & Rib Expansion",
    category: "Cardiopulmonary Physiotherapy",
    targetArea: "Diaphragm & Lower Ribcage",
    dosage: "3 sets × 8 breaths • Twice daily",
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=600&q=80",
    steps: [
      "Sit upright with relaxed shoulders or lie semi-reclined with knees supported.",
      "Place one hand on your upper chest and the other on your abdomen/lower ribs.",
      "Breathe in slowly through your nose so your belly and lower ribs expand while your chest stays calm.",
      "Exhale slowly through pursed lips for twice as long as your inhale.",
    ],
    benefits: "Improves ventilation efficiency, lowers work of breathing, and calms nervous system tension.",
    precautions: "Sit down and rest if you feel lightheaded.",
    assignedTo: "Harshvardhan Patel",
  },
  {
    id: "ex-4",
    title: "Tandem Stance & Balance Progression",
    category: "Geriatric Physiotherapy",
    targetArea: "Ankles, Core & Vestibular Balance",
    dosage: "3 sets × 20–30 sec per side",
    image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=600&q=80",
    steps: [
      "Stand near a sturdy counter or wall so you can lightly touch it if needed.",
      "Place one foot directly in front of the other (heel-to-toe) in a straight line.",
      "Keep your posture tall and look straight ahead at a fixed point.",
      "Switch which foot is in front after each set.",
    ],
    benefits: "Enhances postural stability, ankle proprioception, and confidence against slips or falls.",
    precautions: "Always practice near solid support for safety.",
    assignedTo: "Harshvardhan Patel",
  },
];

export const INITIAL_REVIEWS = [
  {
    id: "rev-1",
    patientName: "Rohan Tiwari",
    doctorOrClinic: "Dr. Vikash Verma • Satna Sports & Spine Rehab Clinic",
    rating: 5,
    comment: "Mere knee sprain mein 2 hafte mein kaafi relief mila. Step-by-step exercises samajhna bahut aasan tha.",
    date: "2026-12-12",
  },
  {
    id: "rev-2",
    patientName: "Meena Chaturvedi",
    doctorOrClinic: "Dr. Simran Singh • Satna Ortho & Spine Alignment Hub",
    rating: 5,
    comment: "Very polite staff and clear explanation of posture habits. Appointment slot timing was right on schedule.",
    date: "2026-12-14",
  },
];

function loadList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function saveList(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export const physioStore = {
  getDoctors: () => loadList(STORAGE_KEYS.DOCTORS, INITIAL_DOCTORS),
  saveDoctors: (list) => saveList(STORAGE_KEYS.DOCTORS, list),
  addDoctor: (doc) => {
    const list = loadList(STORAGE_KEYS.DOCTORS, INITIAL_DOCTORS);
    const updated = [doc, ...list];
    saveList(STORAGE_KEYS.DOCTORS, updated);
    return updated;
  },
  getAppointments: () => loadList(STORAGE_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS),
  saveAppointments: (list) => saveList(STORAGE_KEYS.APPOINTMENTS, list),
  addAppointment: (apt) => {
    const list = loadList(STORAGE_KEYS.APPOINTMENTS, INITIAL_APPOINTMENTS);
    const updated = [apt, ...list];
    saveList(STORAGE_KEYS.APPOINTMENTS, updated);
    return updated;
  },
  getPatients: () => loadList(STORAGE_KEYS.PATIENTS, INITIAL_PATIENTS),
  savePatients: (list) => saveList(STORAGE_KEYS.PATIENTS, list),
  addPatient: (pat) => {
    const list = loadList(STORAGE_KEYS.PATIENTS, INITIAL_PATIENTS);
    const updated = [pat, ...list];
    saveList(STORAGE_KEYS.PATIENTS, updated);
    return updated;
  },
  getStaff: () => loadList(STORAGE_KEYS.STAFF, INITIAL_STAFF),
  saveStaff: (list) => saveList(STORAGE_KEYS.STAFF, list),
  addStaff: (member) => {
    const list = loadList(STORAGE_KEYS.STAFF, INITIAL_STAFF);
    const updated = [member, ...list];
    saveList(STORAGE_KEYS.STAFF, updated);
    return updated;
  },
  getExercises: () => loadList(STORAGE_KEYS.EXERCISES, INITIAL_EXERCISES),
  saveExercises: (list) => saveList(STORAGE_KEYS.EXERCISES, list),
  addExercise: (ex) => {
    const list = loadList(STORAGE_KEYS.EXERCISES, INITIAL_EXERCISES);
    const updated = [ex, ...list];
    saveList(STORAGE_KEYS.EXERCISES, updated);
    return updated;
  },
  getReviews: () => loadList(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS),
  addReview: (rev) => {
    const list = loadList(STORAGE_KEYS.REVIEWS, INITIAL_REVIEWS);
    const updated = [rev, ...list];
    saveList(STORAGE_KEYS.REVIEWS, updated);
    return updated;
  },
  setSession: (session) => saveList(STORAGE_KEYS.SESSION, session),
  getSession: () => loadList(STORAGE_KEYS.SESSION, null),
};