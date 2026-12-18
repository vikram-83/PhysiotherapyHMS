const express = require("express");
const protect = require("../middleware/auth");
const { getMyProfile, updateMyProfile, createDoctorReview } = require("../controllers/profileController");

const router = express.Router();

router.use(protect);

router.get("/me", getMyProfile);
router.patch("/me", updateMyProfile);
router.post("/reviews", createDoctorReview);

module.exports = router;
