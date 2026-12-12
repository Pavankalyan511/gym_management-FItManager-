
const express = require("express");

const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    getPlans,
    createPlan,
    updatePlan,
    deletePlan
} = require("../controllers/planController");

// GET: Retrieve all plans
router.get("/", getPlans);

// POST: Create a new plan
router.post("/", protect, authorize("admin"), createPlan);

// PUT: Update an existing plan
router.put("/:plan_id", protect, authorize("admin"), updatePlan);

// DELETE: Delete a plan
router.delete("/:plan_id", protect, authorize("admin"), deletePlan);

module.exports = router;
