
const mongoose = require("mongoose");

const Membership = require("../models/Membership");
const User = require("../models/User");
const TrainerChangeRequest = require("../models/TrainerChangeRequest");

// 1. MEMBER REQUESTS A TRAINER CHANGE
const createTrainerChangeRequest = async (req, res) => {
    try {
        const { membership_id } = req.params;
        const { requested_trainer_id } = req.body || {};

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

const reviewTrainerChangeRequest = decision => async (req, res) => {
    const { request_id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(request_id)) {
        return res.status(422).json({
            detail: "Invalid trainer change request ID"
        });
    }

    let session;

    try {
        session = await mongoose.startSession();
        let reviewedRequest;

        await session.withTransaction(async () => {
            const request = await TrainerChangeRequest.findOne({
                _id: request_id,
                status: "pending"
            }).session(session);

            if (!request) {
                const error = new Error("Pending trainer change request not found");
                error.statusCode = 404;
                throw error;
            }

            if (decision === "approved") {
                const membership = await Membership.findOne({
                    _id: request.membership_id,
                    member_id: request.member_id,
                    is_active: true,
                    end_date: { $gte: new Date() }
                }).session(session);

                if (!membership) {
                    const error = new Error("Active membership not found");
                    error.statusCode = 409;
                    throw error;
                }

                if (
                    membership.trainer_id.toString() !==
                    request.current_trainer_id.toString()
                ) {
                    const error = new Error("Membership trainer has changed");
                    error.statusCode = 409;
                    throw error;
                }

                const trainer = await User.findOne({
                    _id: request.requested_trainer_id,
                    role: "trainer",
                    is_active: true
                }).session(session);

                if (!trainer) {
                    const error = new Error("Requested trainer is no longer active");
                    error.statusCode = 409;
                    throw error;
                }

                membership.trainer_id = trainer._id;
                await membership.save({ session });
            }

            request.status = decision;
            request.reviewed_by = req.user.id;
            request.reviewed_at = new Date();
            await request.save({ session });

            reviewedRequest = request;
        });

        return res.status(200).json({
            id: reviewedRequest._id,
            membership_id: reviewedRequest.membership_id,
            current_trainer_id: reviewedRequest.current_trainer_id,
            requested_trainer_id: reviewedRequest.requested_trainer_id,
            status: reviewedRequest.status,
            reviewed_by: reviewedRequest.reviewed_by,
            reviewed_at: reviewedRequest.reviewed_at
        });
    } catch (error) {
        console.error("Review trainer change request error:", error.message);

        return res.status(error.statusCode || 500).json({
            detail: error.statusCode
                ? error.message
                : "Failed to review trainer change request"
        });
    } finally {
        if (session) {
            await session.endSession();
        }
    }
};


module.exports = {
    createTrainerChangeRequest,
    getMyTrainerChangeRequests,
    approveTrainerChangeRequest: reviewTrainerChangeRequest("approved"),
    rejectTrainerChangeRequest: reviewTrainerChangeRequest("rejected")
};
