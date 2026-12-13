
const User = require("../models/User");
const Membership = require("../models/Membership");
const Attendance = require("../models/Attendance");

// 1. GET TRAINER DASHBOARD
const getTrainerDashboard = async (req, res) => {
    try {
        const trainerId = req.user.id;

        const trainer = await User.findById(trainerId)
            .select("name email role is_active");

        if (!trainer) {
            return res.status(404).json({
                detail: "Trainer not found"
            });
        }

        const memberships = await Membership.find({
            trainer_id: trainerId,
            is_active: true,
            end_date: { $gte: new Date() }
        }).select("_id member_id");

        const memberIds = memberships.map(
            membership => membership.member_id
        );
        const membershipIds = memberships.map(
            membership => membership._id
        );

        const totalAttendance = await Attendance.countDocuments({
            membership_id: { $in: membershipIds }
        });

        return res.status(200).json({
            trainer,
            total_members: new Set(
                memberIds.map(id => id.toString())
            ).size,
            active_memberships: memberships.length,
            total_checkins: totalAttendance
        });

    } catch (error) {
        console.error("Trainer dashboard error:", error.message);

        return res.status(500).json({
            detail: "Failed to fetch trainer dashboard"
        });
    }
};


// 2. GET ATTENDANCE OF ASSIGNED MEMBERS
const getTrainerAttendance = async (req, res) => {
    try {
        const trainerId = req.user.id;

        const memberships = await Membership.find({
            trainer_id: trainerId,
            is_active: true,
            end_date: { $gte: new Date() }
        }).select("_id");

        const membershipIds = memberships.map(
            membership => membership._id
        );

        const attendance = await Attendance.find({
            membership_id: { $in: membershipIds }
        })
            .populate("member_id", "name email")
            .populate("membership_id", "start_date end_date is_active")
            .sort({ check_in: -1 });

        return res.status(200).json(attendance);

    } catch (error) {
        console.error("Trainer attendance error:", error.message);

        return res.status(500).json({
            detail: "Failed to fetch trainer attendance"
        });
    }
};


// 3. GET MEMBERS ASSIGNED TO TRAINER
const getTrainerMembers = async (req, res) => {
    try {
        const trainerId = req.user.id;

        const memberships = await Membership.find({
            trainer_id: trainerId,
            is_active: true,
            end_date: { $gte: new Date() }
        })
            .populate("member_id", "name email role is_active")
            .populate("plan_id", "name duration_months price")
            .sort({ createdAt: -1 });

        return res.status(200).json(memberships);

    } catch (error) {
        console.error("Trainer members error:", error.message);

        return res.status(500).json({
            detail: "Failed to fetch trainer members"
        });
    }
};


module.exports = {
    getTrainerDashboard,
    getTrainerAttendance,
    getTrainerMembers
};
