const mongoose = require("mongoose");
const tenantPlugin = require("../utils/tenantPlugin");

const rehabExerciseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 100 },
    targetArea: { type: String, trim: true, maxlength: 120 },
    dosage: { type: String, trim: true, maxlength: 120 },
    steps: [{ type: String, trim: true, maxlength: 500 }],
    benefits: { type: String, trim: true, maxlength: 1000 },
    precautions: { type: String, trim: true, maxlength: 1000 },
    image: { type: String, trim: true, maxlength: 1000 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

rehabExerciseSchema.plugin(tenantPlugin);
rehabExerciseSchema.index({ hospitalId: 1, category: 1, title: 1 });

module.exports = mongoose.model("RehabExercise", rehabExerciseSchema);
