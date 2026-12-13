
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");

// Verify JWT token
const protect = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            detail: "Authentication token is missing"
        });
    }

    const match = authHeader.match(/^Bearer\s+(\S+)$/i);

    if (!match) {
        return res.status(401).json({
            detail: "Invalid or expired authentication token"
        });
    }

    if (!process.env.JWT_SECRET) {
        return res.status(500).json({
            detail: "JWT configuration is missing"
        });
    }

    let decoded;

    try {
        decoded = jwt.verify(match[1], process.env.JWT_SECRET);
    } catch (error) {
        return res.status(401).json({
            detail: "Invalid or expired authentication token"
        });
    }

    if (!decoded.id || !mongoose.Types.ObjectId.isValid(decoded.id)) {
        return res.status(401).json({
            detail: "Invalid or expired authentication token"
        });
    }

    try {
        const user = await User.findById(decoded.id).select("role is_active");

        if (!user || !user.is_active) {
            return res.status(401).json({
                detail: "Invalid or expired authentication token"
            });
        }

        req.user = {
            id: user._id.toString(),
            role: user.role
        };

        return next();
    } catch (error) {
        console.error("Authentication lookup error:", error.message);

        return res.status(500).json({
            detail: "Failed to authenticate user"
        });
    }
};

// Check user role
const authorize = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                detail: "You are not authorized to access this resource"
            });
        }

        next();
    };
};

module.exports = {
    protect,
    authorize
};
