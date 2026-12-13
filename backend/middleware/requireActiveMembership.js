const Membership = require("../models/Membership");

const requireActiveMembership = async (req, res, next) => {
    try {
        const membership = await Membership.findOne({
            member_id: req.user.id,
            is_active: true,
            end_date: { $gte: new Date() }
        });

        if (!membership) {
            return res.status(403).json({
                detail: "An active membership is required to access this feature"
            });
        }

        return next();
    } catch (error) {
        console.error("Active membership check error:", error.message);
        return res.status(500).json({
            detail: "Failed to verify membership access"
        });
    }
};

module.exports = requireActiveMembership;
