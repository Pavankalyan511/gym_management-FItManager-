
const express = require("express");

const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    getAllUsers,
    assignMembership
} = require("../controllers/adminController");

// 1. GET ALL USERS (ADMIN ONLY)
router.get(
    "/users",
    protect,
    authorize("admin"),
    getAllUsers
);

// 2. ASSIGN TRAINER TO MEMBERSHIP (ADMIN ONLY)
router.patch(
    "/memberships/:membership_id/assign",
    protect,
    authorize("admin"),
    assignMembership
);

module.exports = router;
