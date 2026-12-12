
const express = require("express");

const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    checkIn,
    getMyAttendance,
    getAllAttendance,
    getDailyReport,
    getWeeklyReport
} = require("../controllers/attendanceController");

// 1. MEMBER CHECK-IN
router.post("/", protect, checkIn);

// 2. GET MY ATTENDANCE
router.get("/my", protect, getMyAttendance);

// 3. GET ALL ATTENDANCE RECORDS (ADMIN AND TRAINER)
router.get(
    "/",
    protect,
    authorize("admin", "trainer"),
    getAllAttendance
);

// 4. DAILY ATTENDANCE REPORT (ADMIN AND TRAINER)
router.get(
    "/reports/daily",
    protect,
    authorize("admin", "trainer"),
    getDailyReport
);

// 5. WEEKLY ATTENDANCE REPORT (ADMIN AND TRAINER)
router.get(
    "/reports/weekly",
    protect,
    authorize("admin", "trainer"),
    getWeeklyReport
);

module.exports = router;
