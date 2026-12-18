const RehabExercise = require("../models/RehabExercise");

async function listExercises(req, res) {
  try {
    const { category, search } = req.query;
    const filter = {};
    if (category && category !== "All") filter.category = category;
    if (search) {
      const escaped = String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { title: { $regex: escaped, $options: "i" } },
        { targetArea: { $regex: escaped, $options: "i" } },
        { benefits: { $regex: escaped, $options: "i" } },
      ];
    }

    const exercises = await RehabExercise.find(filter).sort({ category: 1, title: 1 }).lean();
    res.json(exercises);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error while listing rehab exercises." });
  }
}

async function createExercise(req, res) {
  try {
    const { title, category, targetArea, dosage, steps, benefits, precautions, image } = req.body;
    if (!String(title || "").trim() || !String(category || "").trim()) {
      return res.status(400).json({ message: "Exercise title and category are required." });
    }
    if (steps !== undefined && (!Array.isArray(steps) || steps.some((step) => typeof step !== "string"))) {
      return res.status(400).json({ message: "Exercise steps must be an array of text instructions." });
    }

    const exercise = await RehabExercise.create({
      title,
      category,
      targetArea,
      dosage,
      steps,
      benefits,
      precautions,
      image,
      createdBy: req.user.userId,
    });
    res.status(201).json(exercise);
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: "Please check the exercise details." });
    }
    console.error(err);
    res.status(500).json({ message: "Server error while saving the rehab exercise." });
  }
}

module.exports = { listExercises, createExercise };
