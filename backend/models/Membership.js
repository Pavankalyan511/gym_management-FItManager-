
const mongoose = require("mongoose");

const membershipSchema = new mongoose.Schema(
    {
        member_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        plan_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Plan",
            required: true
        },

        trainer_id: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        start_date: {
            type: Date,
            required: true,
            default: Date.now
        },

        end_date: {
            type: Date,
            required: true
        },

        is_active: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

membershipSchema.index(
    { member_id: 1 },
    {
        unique: true,
        partialFilterExpression: { is_active: true }
    }
);

const Membership = mongoose.model(
    "Membership",
    membershipSchema
);

module.exports = Membership;
