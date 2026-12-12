
const mongoose = require("mongoose");

const User = require("../models/User");
const Plan = require("../models/Plan");
const Membership = require("../models/Membership");

// 1. GET AVAILABLE TRAINERS
const getTrainers = async (req, res) => {
    try {
        const trainers = await User.find({
            role: "trainer",
            is_active: true
        }).select("name email role is_active");

        return res.status(200).json(trainers);

    } catch (error) {
        console.error("Get trainers error:", error.message);

        return res.status(500).json({
            detail: "Failed to fetch trainers"
        });
    }
};


// 2. CREATE A NEW MEMBERSHIP
const createMembership = async (req, res) => {
    try {
        const { plan_id, trainer_id } = req.body;

        if (!plan_id || !trainer_id) {
            return res.status(422).json({
                detail: "Plan ID and Trainer ID are required"
            });
        }

        const plan = await Plan.findById(plan_id);

        if (!plan) {
            return res.status(404).json({
                detail: "Plan not found"
            });
        }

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

        const startDate = new Date();
        const endDate = new Date(startDate);

        endDate.setMonth(
            endDate.getMonth() + plan.duration_months
        );

        const membership = await Membership.create({
            member_id: req.user.id,
            plan_id: plan._id,
            trainer_id: trainer._id,
            start_date: startDate,
            end_date: endDate,
            is_active: true
        });

        return res.status(201).json({
            id: membership._id,
            member_id: membership.member_id,
            plan_id: membership.plan_id,
            trainer_id: membership.trainer_id,
            start_date: membership.start_date,
            end_date: membership.end_date,
            is_active: membership.is_active
        });

    } catch (error) {
        console.error("Create membership error:", error.message);

        if (error.name === "CastError") {
            return res.status(422).json({
                detail: "Invalid plan or trainer ID"
            });
        }

        return res.status(500).json({
            detail: "Failed to create membership"
        });
    }
};


// 3. GET MY MEMBERSHIPS
const getMyMemberships = async (req, res) => {
    try {
        const memberships = await Membership.find({
            member_id: req.user.id
        });

        return res.status(200).json(memberships);

    } catch (error) {
        console.error("Get memberships error:", error.message);

        return res.status(500).json({
            detail: "Failed to fetch memberships"
        });
    }
};


// 4. RENEW MEMBERSHIP
const renewMembership = async (req, res) => {
    try {
        const { membership_id } = req.params;

        // Validate membership ID
        if (!mongoose.Types.ObjectId.isValid(membership_id)) {
            return res.status(422).json({
                detail: "Invalid membership ID"
            });
        }

        // Find membership belonging to logged-in member
        const membership = await Membership.findOne({
            _id: membership_id,
            member_id: req.user.id
        });

        if (!membership) {
            return res.status(404).json({
                detail: "Membership not found"
            });
        }

        // Find associated plan
        const plan = await Plan.findById(membership.plan_id);

        if (!plan) {
            return res.status(404).json({
                detail: "Associated plan not found"
            });
        }

        // Extend from the later of today or current expiry date
        const currentDate = new Date();

        const renewalStartDate =
            membership.end_date > currentDate
                ? membership.end_date
                : currentDate;

        const newEndDate = new Date(renewalStartDate);

        newEndDate.setMonth(
            newEndDate.getMonth() + plan.duration_months
        );

        membership.end_date = newEndDate;
        membership.is_active = true;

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
        console.error("Renew membership error:", error.message);

        return res.status(500).json({
            detail: "Failed to renew membership"
        });
    }
};


module.exports = {
    getTrainers,
    createMembership,
    getMyMemberships,
    renewMembership
};
