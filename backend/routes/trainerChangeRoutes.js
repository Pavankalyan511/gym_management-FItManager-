
const express = require("express");

const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    createTrainerChangeRequest,
    getMyTrainerChangeRequests
} = require("../controllers/trainerChangeController");

// 1. MEMBER REQUESTS A TRAINER CHANGE
router.post(
    "/:membership_id/trainer-change-requests",
    protect,
    authorize("member"),
    createTrainerChangeRequest
);

// 2. MEMBER VIEWS THEIR TRAINER CHANGE REQUESTS
router.get(
    "/trainer-change-requests/my",
    protect,
    authorize("member"),
    getMyTrainerChangeRequests
);

module.exports = router;
