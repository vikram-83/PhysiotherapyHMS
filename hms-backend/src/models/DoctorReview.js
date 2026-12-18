const mongoose = require("mongoose");
const tenantPlugin = require("../utils/tenantPlugin");

const doctorReviewSchema = new mongoose.Schema(
  {
    doctorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    patientId: { type: mongoose.Schema.Types.ObjectId, ref: "Patient" },
    authorUserId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    patientName: { type: String, required: true, trim: true, maxlength: 100 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    treatmentType: { type: String, trim: true, maxlength: 120 },
    title: { type: String, trim: true, maxlength: 150 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

doctorReviewSchema.plugin(tenantPlugin);
doctorReviewSchema.index({ hospitalId: 1, doctorId: 1, createdAt: -1 });
doctorReviewSchema.index({ rating: -1, createdAt: -1 });

module.exports = mongoose.model("DoctorReview", doctorReviewSchema);
