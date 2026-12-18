const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");

const { startTestServer, stopTestServer, resetDatabase } = require("./helpers/harness");
const { createTenant } = require("./helpers/factories");

let request;
let tenant;
let otherTenant;

before(async () => {
  request = await startTestServer();
  await resetDatabase();
  tenant = await createTenant({ name: "Physio Rehab Hospital" });
  otherTenant = await createTenant({ name: "Other Rehab Hospital" });
});

after(async () => {
  await stopTestServer();
});

test("rehab exercises can be saved by clinical staff and remain tenant isolated", async () => {
  const created = await request
    .post("/api/rehab/exercises")
    .set("Authorization", tenant.tokens.doctor)
    .send({
      title: "Supported knee extension",
      category: "Musculoskeletal / Orthopedic Physiotherapy",
      targetArea: "Knee",
      dosage: "2 sets x 8 reps",
      steps: ["Sit with the leg supported.", "Extend gently and return."],
      benefits: "Builds controlled quadriceps strength.",
      precautions: "Stop if pain worsens.",
    });

  assert.equal(created.status, 201);
  assert.equal(created.body.title, "Supported knee extension");
  assert.equal(created.body.steps.length, 2);

  const ownLibrary = await request
    .get("/api/rehab/exercises")
    .set("Authorization", tenant.tokens.hospital_admin);
  assert.equal(ownLibrary.status, 200);
  assert.ok(ownLibrary.body.some((exercise) => String(exercise._id) === String(created.body._id)));

  const foreignLibrary = await request
    .get("/api/rehab/exercises")
    .set("Authorization", otherTenant.tokens.hospital_admin);
  assert.equal(foreignLibrary.status, 200);
  assert.deepEqual(foreignLibrary.body, []);
});

test("consultation rehab plans persist and can be retrieved from the patient's EMR", async () => {
  const exercise = await request
    .post("/api/rehab/exercises")
    .set("Authorization", tenant.tokens.hospital_admin)
    .send({
      title: "Ankle mobility",
      category: "Sports Physiotherapy",
      precautions: "Work within a comfortable range.",
    });
  assert.equal(exercise.status, 201);

  const created = await request
    .post("/api/consultations")
    .set("Authorization", tenant.tokens.doctor)
    .send({
      patientId: tenant.patient._id,
      diagnosis: "Reduced ankle mobility",
      rehabPlan: {
        painScore: 4,
        milestone: "Improve comfortable dorsiflexion.",
        exercises: [{
          exerciseId: exercise.body._id,
          title: exercise.body.title,
          dosage: "2 sets x 10 reps",
          precautions: exercise.body.precautions,
        }],
      },
    });

  assert.equal(created.status, 201);
  assert.equal(created.body.rehabPlan.painScore, 4);
  assert.equal(created.body.rehabPlan.exercises[0].title, "Ankle mobility");

  const emr = await request
    .get(`/api/consultations/patient/${tenant.patient._id}`)
    .set("Authorization", tenant.tokens.doctor);
  assert.equal(emr.status, 200);
  assert.equal(emr.body[0].rehabPlan.milestone, "Improve comfortable dorsiflexion.");
  assert.equal(String(emr.body[0].rehabPlan.exercises[0].exerciseId), String(exercise.body._id));
});
