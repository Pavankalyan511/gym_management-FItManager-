
const mongoose = require("mongoose");

const Membership = require("../models/Membership");
const User = require("../models/User");
const TrainerChangeRequest = require("../models/TrainerChangeRequest");

// 1. MEMBER REQUESTS A TRAINER CHANGE
const createTrainerChangeRequest = async (req, res) => {
    try {
        const { membership_id } = req.params;
        const { requested_trainer_id } = req.body;

        // Validate IDs
        if (
            !mongoose.Types.ObjectId.isValid(membership_id) ||
            !mongoose.Types.ObjectId.isValid(requested_trainer_id)
        ) {
            return res.status(422).json({
                detail: "Valid membership ID and trainer ID are required"
            });
        }

        // Find membership belonging to logged-in member
        const membership = await Membership.findOne({
            _id: membership_id,
            member_id: req.user.id,
            is_active: true,
            end_date: { $gte: new Date() }
        });

        if (!membership) {
            return res.status(404).json({
                detail: "Active membership not found"
            });
        }

        // Check requested trainer
        const trainer = await User.findOne({
            _id: requested_trainer_id,
            role: "trainer",
            is_active: true
        });

        if (!trainer) {
            return res.status(404).json({
                detail: "Active trainer not found"
            });
        }

        // Prevent requesting the same trainer
        if (
            membership.trainer_id.toString() ===
            requested_trainer_id.toString()
        ) {
            return res.status(422).json({
                detail: "You are already assigned to this trainer"
            });
        }

        // Check for an existing pending request
        const existingRequest = await TrainerChangeRequest.findOne({
            membership_id: membership._id,
            status: "pending"
        });

        if (existingRequest) {
            return res.status(409).json({
                detail: "A trainer change request is already pending"
            });
        }

        // Create request
        const request = await TrainerChangeRequest.create({
            member_id: req.user.id,
            membership_id: membership._id,
            current_trainer_id: membership.trainer_id,
            requested_trainer_id: trainer._id
        });

        return res.status(201).json({
            id: request._id,
            membership_id: request.membership_id,
            current_trainer_id: request.current_trainer_id,
            requested_trainer_id: request.requested_trainer_id,
            status: request.status,
            createdAt: request.createdAt
        });

    } catch (error) {
        console.error("Create trainer change request error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                detail: "A trainer change request is already pending"
            });
        }

        return res.status(500).json({
            detail: "Failed to create trainer change request"
        });
    }
};


// 2. MEMBER VIEWS THEIR TRAINER CHANGE REQUESTS
const getMyTrainerChangeRequests = async (req, res) => {
    try {
        const requests = await TrainerChangeRequest.find({
            member_id: req.user.id
        })
            .populate("current_trainer_id", "name email")
            .populate("requested_trainer_id", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json(requests);

    } catch (error) {
        console.error("Get trainer change requests error:", error.message);

        return res.status(500).json({
            detail: "Failed to fetch trainer change requests"
        });
    }
};


module.exports = {
    createTrainerChangeRequest,
    getMyTrainerChangeRequests
};
