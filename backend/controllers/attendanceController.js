
const mongoose = require("mongoose");
const Attendance = require("../models/Attendance");
const Membership = require("../models/Membership");

// Helper: Format attendance response
const formatAttendance = (attendance) => ({
    id: attendance._id,
    member_id: attendance.member_id?._id || attendance.member_id,
    checked_in_at: attendance.check_in
});

const getGymDateString = (date = new Date()) => {
    const timeZone = process.env.GYM_TIMEZONE || "UTC";
    const parts = new Intl.DateTimeFormat("en-US", {
        timeZone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(date);
    const values = Object.fromEntries(
        parts.map(part => [part.type, part.value])
    );

    return `${values.year}-${values.month}-${values.day}`;
};

// 1. MEMBER CHECK-IN
const checkIn = async (req, res) => {
    try {
        if (req.user.role !== "member") {
            return res.status(403).json({
                detail: "Only members can check in"
            });
        }

        const memberId = req.user.id;
        const checkInDate = new Date();

        // Find an active membership
        const membership = await Membership.findOne({
            member_id: memberId,
            is_active: true,
            end_date: { $gte: checkInDate }
        }).sort({ end_date: -1 });

        if (!membership) {
            return res.status(403).json({
                detail: "You need an active membership to check in"
            });
        }

        const today = getGymDateString(checkInDate);

        // Prevent duplicate check-in
        const existingAttendance = await Attendance.findOne({
            member_id: memberId,
            attendance_date: today
        });

        if (existingAttendance) {
            return res.status(409).json({
                detail: "Attendance already marked for today"
            });
        }

        // Create attendance record
        const attendance = await Attendance.create({
            member_id: memberId,
            membership_id: membership._id,
            check_in: checkInDate,
            attendance_date: today
        });

        return res.status(201).json({
            id: attendance._id,
            member_id: attendance.member_id,
            checked_in_at: attendance.check_in
        });

    } catch (error) {
        console.error("Check-in error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                detail: "Attendance already marked for today"
            });
        }

        return res.status(500).json({
            detail: "Failed to mark attendance"
        });
    }
};


// 2. GET MY ATTENDANCE
const getMyAttendance = async (req, res) => {
    try {
        const attendance = await Attendance.find({
            member_id: req.user.id
        })
            .sort({ check_in: -1 });

        const formattedAttendance = attendance.map(record => ({
            id: record._id,
            member_id: record.member_id,
            checked_in_at: record.check_in
        }));

        return res.status(200).json(formattedAttendance);

    } catch (error) {
        console.error("Get attendance error:", error.message);

        return res.status(500).json({
            detail: "Failed to fetch attendance"
        });
    }
};


// COMMON DATE VALIDATION
const validateDateFilters = (start_date, end_date) => {
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;

    if (
        (start_date && (
            typeof start_date !== "string" ||
            !datePattern.test(start_date)
        )) ||
        (end_date && (
            typeof end_date !== "string" ||
            !datePattern.test(end_date)
        ))
    ) {
        return "Dates must use YYYY-MM-DD format";
    }

    const isValidDate = (value) => {
        if (!value) return true;

        const date = new Date(`${value}T00:00:00.000Z`);

        return !Number.isNaN(date.getTime()) &&
            date.toISOString().startsWith(value);
    };

    if (!isValidDate(start_date) || !isValidDate(end_date)) {
        return "Invalid calendar date";
    }

    if (start_date && end_date && start_date > end_date) {
        return "Start date cannot be after end date";
    }

    return null;
};


// 3. GET ALL ATTENDANCE RECORDS (ADMIN ONLY)
const getAllAttendance = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        const validationError = validateDateFilters(
            start_date,
            end_date
        );

        if (validationError) {
            return res.status(422).json({
                detail: validationError
            });
        }

        const filter = {};

        if (start_date || end_date) {
            filter.attendance_date = {};

            if (start_date) {
                filter.attendance_date.$gte = start_date;
            }

            if (end_date) {
                filter.attendance_date.$lte = end_date;
            }
        }

        const attendance = await Attendance.find(filter)
            .sort({ check_in: -1 });

        const formattedAttendance = attendance.map(record => ({
            id: record._id,
            member_id: record.member_id,
            checked_in_at: record.check_in
        }));

        return res.status(200).json(formattedAttendance);

    } catch (error) {
        console.error("Get all attendance error:", error.message);

        return res.status(500).json({
            detail: "Failed to fetch attendance records"
        });
    }
};


// 4. GET DAILY ATTENDANCE REPORT
const getDailyReport = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        const validationError = validateDateFilters(
            start_date,
            end_date
        );

        if (validationError) {
            return res.status(422).json({
                detail: validationError
            });
        }

        const matchStage = {};

        if (start_date || end_date) {
            matchStage.attendance_date = {};

            if (start_date) {
                matchStage.attendance_date.$gte = start_date;
            }

            if (end_date) {
                matchStage.attendance_date.$lte = end_date;
            }
        }

        const report = await Attendance.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: "$attendance_date",
                    total_checkins: { $sum: 1 }
                }
            },
            {
                $project: {
                    _id: 0,
                    date: "$_id",
                    total_checkins: 1
                }
            },
            { $sort: { date: 1 } }
        ]);

        return res.status(200).json(report);

    } catch (error) {
        console.error("Daily report error:", error.message);

        return res.status(500).json({
            detail: "Failed to generate daily attendance report"
        });
    }
};


// 5. GET WEEKLY ATTENDANCE REPORT
const getWeeklyReport = async (req, res) => {
    try {
        const { start_date, end_date } = req.query;

        const validationError = validateDateFilters(
            start_date,
            end_date
        );

        if (validationError) {
            return res.status(422).json({
                detail: validationError
            });
        }

        const matchStage = {};

        if (start_date || end_date) {
            matchStage.attendance_date = {};

            if (start_date) {
                matchStage.attendance_date.$gte = start_date;
            }

            if (end_date) {
                matchStage.attendance_date.$lte = end_date;
            }
        }

        const report = await Attendance.aggregate([
            { $match: matchStage },
            {
                $group: {
                    _id: {
                        year: {
                            $isoWeekYear: {
                                $dateFromString: {
                                    dateString: "$attendance_date"
                                }
                            }
                        },
                        week: {
                            $isoWeek: {
                                $dateFromString: {
                                    dateString: "$attendance_date"
                                }
                            }
                        }
                    },
                    total_checkins: { $sum: 1 }
                }
            },
            {
                $project: {
                    _id: 0,
                    year: "$_id.year",
                    week: "$_id.week",
                    total_checkins: 1
                }
            },
            { $sort: { year: 1, week: 1 } }
        ]);

        return res.status(200).json(report);

    } catch (error) {
        console.error("Weekly report error:", error.message);

        return res.status(500).json({
            detail: "Failed to generate weekly attendance report"
        });
    }
};


// EXPORT ALL CONTROLLERS
module.exports = {
    checkIn,
    getMyAttendance,
    getAllAttendance,
    getDailyReport,
    getWeeklyReport,
    getGymDateString
};
