const express = require("express");
const protect = require("../middleware/auth");
const auditLogger = require("../middleware/auditLogger");
const allowRoles = require("../middleware/rbac");
const { listExercises, createExercise } = require("../controllers/rehabController");

const router = express.Router();

router.use(protect, auditLogger);
router.get("/exercises", allowRoles("hospital_admin", "doctor", "patient"), listExercises);
router.post("/exercises", allowRoles("hospital_admin", "doctor"), createExercise);

module.exports = router;
