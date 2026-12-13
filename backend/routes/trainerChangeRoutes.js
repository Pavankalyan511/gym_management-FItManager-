
const express = require("express");

const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");
const requireActiveMembership = require("../middleware/requireActiveMembership");

const {
    createTrainerChangeRequest,
    getMyTrainerChangeRequests,
    approveTrainerChangeRequest,
    rejectTrainerChangeRequest
} = require("../controllers/trainerChangeController");

// 1. MEMBER REQUESTS A TRAINER CHANGE
router.post(
    "/:membership_id/trainer-change-requests",
    protect,
    authorize("member"),
    requireActiveMembership,
    createTrainerChangeRequest
);

// 2. MEMBER VIEWS THEIR TRAINER CHANGE REQUESTS
router.get(
    "/trainer-change-requests/my",
    protect,
    authorize("member"),
    requireActiveMembership,
    getMyTrainerChangeRequests
);

// 3. ADMIN APPROVES A TRAINER CHANGE
router.patch(
    "/trainer-change-requests/:request_id/approve",
    protect,
    authorize("admin"),
    approveTrainerChangeRequest
);

// 4. ADMIN REJECTS A TRAINER CHANGE
router.patch(
    "/trainer-change-requests/:request_id/reject",
    protect,
    authorize("admin"),
    rejectTrainerChangeRequest
);

module.exports = router;
