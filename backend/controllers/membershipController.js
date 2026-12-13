
const mongoose = require("mongoose");

const User = require("../models/User");
const Plan = require("../models/Plan");
const Membership = require("../models/Membership");

const addMonthsClamped = (date, months) => {
    const result = new Date(date);
    const dayOfMonth = result.getUTCDate();

    result.setUTCDate(1);
    result.setUTCMonth(result.getUTCMonth() + months);

    const lastDayOfMonth = new Date(
        Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)
    ).getUTCDate();

    result.setUTCDate(Math.min(dayOfMonth, lastDayOfMonth));

    return result;
};

// 1. GET AVAILABLE TRAINERS
const getTrainers = async (req, res) => {
    try {
        const trainers = await User.find({
            role: "trainer",
            is_active: true
        }).select("name");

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
        const { plan_id, trainer_id } = req.body || {};

        if (req.user.role !== "member") {
            return res.status(403).json({
                detail: "Only members can create memberships"
            });
        }

        if (!plan_id || !trainer_id) {
            return res.status(422).json({
                detail: "Plan ID and Trainer ID are required"
            });
        }

        if (
            !mongoose.Types.ObjectId.isValid(plan_id) ||
            !mongoose.Types.ObjectId.isValid(trainer_id)
        ) {
            return res.status(422).json({
                detail: "Invalid plan or trainer ID"
            });
        }

        const plan = await Plan.findById(plan_id);

        if (!plan) {
            return res.status(404).json({
                detail: "Plan not found"
            });
        }

        if (
            !Number.isInteger(plan.duration_months) ||
            plan.duration_months < 1
        ) {
            return res.status(422).json({
                detail: "Plan has an invalid duration"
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
        const endDate = addMonthsClamped(startDate, plan.duration_months);

        if (!Number.isFinite(endDate.getTime()) || endDate <= startDate) {
            return res.status(422).json({
                detail: "Plan duration does not produce a valid membership date"
            });
        }

        await Membership.updateMany(
            {
                member_id: req.user.id,
                is_active: true,
                end_date: { $lt: startDate }
            },
            { $set: { is_active: false } }
        );

        const existingMembership = await Membership.findOne({
            member_id: req.user.id,
            is_active: true,
            end_date: { $gte: startDate }
        });

        if (existingMembership) {
            return res.status(409).json({
                detail: "An active membership already exists"
            });
        }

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

        if (error.code === 11000) {
            return res.status(409).json({
                detail: "An active membership already exists"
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

        if (req.user.role !== "member") {
            return res.status(403).json({
                detail: "Only members can renew memberships"
            });
        }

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

        if (
            !(membership.end_date instanceof Date) ||
            !Number.isFinite(membership.end_date.getTime())
        ) {
            return res.status(422).json({
                detail: "Membership has an invalid end date"
            });
        }

        // Find associated plan
        const plan = await Plan.findById(membership.plan_id);

        if (!plan) {
            return res.status(404).json({
                detail: "Associated plan not found"
            });
        }

        if (
            !Number.isInteger(plan.duration_months) ||
            plan.duration_months < 1
        ) {
            return res.status(422).json({
                detail: "Associated plan has an invalid duration"
            });
        }

        // Extend from the later of today or current expiry date
        const currentDate = new Date();

        await Membership.updateMany(
            {
                member_id: req.user.id,
                _id: { $ne: membership._id },
                is_active: true,
                end_date: { $lt: currentDate }
            },
            { $set: { is_active: false } }
        );

        const renewalStartDate =
            membership.end_date > currentDate
                ? membership.end_date
                : currentDate;

        const newEndDate = addMonthsClamped(
            renewalStartDate,
            plan.duration_months
        );

        if (
            !Number.isFinite(newEndDate.getTime()) ||
            newEndDate <= renewalStartDate
        ) {
            return res.status(422).json({
                detail: "Renewal would produce an invalid membership date"
            });
        }

        const otherActiveMembership = await Membership.findOne({
            member_id: req.user.id,
            _id: { $ne: membership._id },
            is_active: true,
            end_date: { $gte: currentDate }
        });

        if (otherActiveMembership) {
            return res.status(409).json({
                detail: "Another active membership already exists"
            });
        }

        const renewedMembership = await Membership.findOneAndUpdate(
            {
                _id: membership._id,
                member_id: req.user.id,
                end_date: membership.end_date
            },
            {
                $set: {
                    end_date: newEndDate,
                    is_active: true
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!renewedMembership) {
            return res.status(409).json({
                detail: "Membership changed during renewal; please try again"
            });
        }

        return res.status(200).json({
            id: renewedMembership._id,
            member_id: renewedMembership.member_id,
            plan_id: renewedMembership.plan_id,
            trainer_id: renewedMembership.trainer_id,
            start_date: renewedMembership.start_date,
            end_date: renewedMembership.end_date,
            is_active: renewedMembership.is_active
        });

    } catch (error) {
        console.error("Renew membership error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                detail: "Another active membership already exists"
            });
        }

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
