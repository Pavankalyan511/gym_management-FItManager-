
const mongoose = require("mongoose");

const trainerChangeRequestSchema = new mongoose.Schema(
    {
        member_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        membership_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Membership",
            required: true
        },

        current_trainer_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        requested_trainer_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        reviewed_by: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        reviewed_at: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent multiple pending requests for one membership
trainerChangeRequestSchema.index(
    { membership_id: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: "pending"
        }
    }
);

const TrainerChangeRequest = mongoose.model(
    "TrainerChangeRequest",
    trainerChangeRequestSchema
);

module.exports = TrainerChangeRequest;
