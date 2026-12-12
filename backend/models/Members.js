
const mongoose = require("mongoose");

const memberSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    phone: {
        type: String,
        required: true
    },

    age: {
        type: Number,
        required: true,
        min: 16
    },

    gender: {
        type: String,
        enum: ["Male", "Female", "Other"],
        required: true
    },

    joinedDate: {
        type: Date,
        default: Date.now
    }

}, {
    timestamps: true
});

const Member = mongoose.model("Member", memberSchema);

module.exports = Member;
