
const User = require("../models/User");
const Membership = require("../models/Membership");
const mongoose = require("mongoose");

// 1. GET ALL USERS (ADMIN ONLY)
const getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        return res.status(200).json(users);

    } catch (error) {
        console.error("Get all users error:", error.message);

        return res.status(500).json({
            detail: "Failed to fetch users"
        });
    }
};


// 2. ASSIGN MEMBERSHIP TO A MEMBER (ADMIN ONLY)
const assignMembership = async (req, res) => {
    try {
        const { membership_id } = req.params;
        const { trainer_id } = req.body;

        // Validate membership ID
        if (!mongoose.Types.ObjectId.isValid(membership_id)) {
            return res.status(422).json({
                detail: "Invalid membership ID"
            });
        }

        // Validate trainer ID
        if (!trainer_id || !mongoose.Types.ObjectId.isValid(trainer_id)) {
            return res.status(422).json({
                detail: "Valid trainer ID is required"
            });
        }

        // Find membership
        const membership = await Membership.findById(membership_id);

        if (!membership) {
            return res.status(404).json({
                detail: "Membership not found"
            });
        }

        if (
            !membership.is_active ||
            !(membership.end_date instanceof Date) ||
            !Number.isFinite(membership.end_date.getTime()) ||
            membership.end_date < new Date()
        ) {
            return res.status(409).json({
                detail: "Cannot assign a trainer to an inactive or expired membership"
            });
        }

        // Check trainer
        const trainer = await User.findOne({
            _id: trainer_id,
            role: "trainer",
            is_active: true
        });

        if (!trainer) {
            return res.status(404).json({
                detail: "Active trainer not found"
            });
        }

        // Assign trainer
        membership.trainer_id = trainer._id;

        await membership.save();

        return res.status(200).json({
            id: membership._id,
            member_id: membership.member_id,
            plan_id: membership.plan_id,
            trainer_id: membership.trainer_id,
            start_date: membership.start_date,
            end_date: membership.end_date,
            is_active: membership.is_active
        });

    } catch (error) {
        console.error("Assign membership error:", error.message);

        return res.status(500).json({
            detail: "Failed to assign membership"
        });
    }
};


module.exports = {
    getAllUsers,
    assignMembership
};
