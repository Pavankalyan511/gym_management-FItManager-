
const express = require("express");

const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const {
    getTrainers,
    createMembership,
    getMyMemberships,
    renewMembership
} = require("../controllers/membershipController");

// 1. GET: Retrieve available trainers
router.get("/trainers", getTrainers);

// 2. POST: Create a new membership
router.post("/", protect, authorize("member"), createMembership);

// 3. GET: Retrieve logged-in member's memberships
router.get("/my", protect, getMyMemberships);

// 4. PATCH: Renew an existing membership
router.patch(
    "/:membership_id/renew",
    protect,
    authorize("member"),
    renewMembership
);

module.exports = router;
