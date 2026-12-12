
const express = require("express");

const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    getTrainerDashboard,
    getTrainerAttendance,
    getTrainerMembers
} = require("../controllers/trainerController");

// 1. TRAINER DASHBOARD
router.get(
    "/",
    protect,
    authorize("trainer"),
    getTrainerDashboard
);

// 2. TRAINER ATTENDANCE
router.get(
    "/attendance",
    protect,
    authorize("trainer"),
    getTrainerAttendance
);

// 3. TRAINER MEMBERS
router.get(
    "/members",
    protect,
    authorize("trainer"),
    getTrainerMembers
);

module.exports = router;
