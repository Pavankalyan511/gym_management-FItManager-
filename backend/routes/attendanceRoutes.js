
const express = require("express");

const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");
const requireActiveMembership = require("../middleware/requireActiveMembership");

const {
    checkIn,
    getMyAttendance,
    getAllAttendance,
    getDailyReport,
    getWeeklyReport
} = require("../controllers/attendanceController");

// 1. MEMBER CHECK-IN
router.post("/", protect, authorize("member"), requireActiveMembership, checkIn);

// 2. GET MY ATTENDANCE
router.get(
    "/my",
    protect,
    authorize("member"),
    requireActiveMembership,
    getMyAttendance
);

// 3. GET ALL ATTENDANCE RECORDS (ADMIN ONLY)
router.get(
    "/",
    protect,
    authorize("admin"),
    getAllAttendance
);

// 4. DAILY ATTENDANCE REPORT (ADMIN ONLY)
router.get(
    "/reports/daily",
    protect,
    authorize("admin"),
    getDailyReport
);

// 5. WEEKLY ATTENDANCE REPORT (ADMIN ONLY)
router.get(
    "/reports/weekly",
    protect,
    authorize("admin"),
    getWeeklyReport
);

module.exports = router;
