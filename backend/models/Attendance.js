
const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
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

        check_in: {
            type: Date,
            required: true,
            default: Date.now
        },

        attendance_date: {
            type: String,
            required: true,
            match: /^\d{4}-\d{2}-\d{2}$/
        }
    },
    {
        timestamps: true
    }
);

// Prevent multiple check-ins by the same member on the same day
attendanceSchema.index(
    {
        member_id: 1,
        attendance_date: 1
    },
    {
        unique: true
    }
);

const Attendance = mongoose.model("Attendance", attendanceSchema);

module.exports = Attendance;
