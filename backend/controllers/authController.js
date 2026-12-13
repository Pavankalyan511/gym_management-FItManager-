
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER USER
const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(422).json({
                detail: "Name, email and password are required"
            });
        }

        // Only members can register publicly
        if (role && role !== "member") {
            return res.status(403).json({
                detail: "Public registration is only allowed for members"
            });
        }

        // Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // Check whether user already exists
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                detail: "User already exists"
            });
        }

        // Create new member
        const user = await User.create({
            name,
            email: normalizedEmail,
            password,
            role: "member"
        });

        // Return response matching reference API
        return res.status(201).json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            is_active: user.is_active
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                detail: "Email already registered"
            });
        }

        if (error.name === "ValidationError") {
            return res.status(422).json({
                detail: error.message
            });
        }

        return res.status(500).json({
            detail: "Registration failed"
        });
    }
};


// LOGIN USER
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(422).json({
                detail: "Email and password are required"
            });
        }

        // Check JWT secret configuration
        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                detail: "JWT configuration is missing"
            });
        }

        // Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // Find user and retrieve password hash
        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                detail: "Invalid email or password"
            });
        }

        // Check whether account is active
        if (!user.is_active) {
            return res.status(403).json({
                detail: "Account is inactive"
            });
        }

        // Compare password with stored hash
        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                detail: "Invalid email or password"
            });
        }

        // Generate JWT access token
        const accessToken = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        // Return response matching reference API
        return res.status(200).json({
            access_token: accessToken,
            token_type: "bearer"
        });

    } catch (error) {
        return res.status(500).json({
            detail: "Login failed"
        });
    }
};

const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-password");

        if (!user) {
            return res.status(404).json({
                detail: "User not found"
            });
        }

        return res.status(200).json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            is_active: user.is_active,
            createdAt: user.createdAt
        });
    } catch (error) {
        console.error("Get current user error:", error.message);
        return res.status(500).json({
            detail: "Failed to fetch profile"
        });
    }
};

const updateCurrentUser = async (req, res) => {
    try {
        const { name, current_password, new_password } = req.body || {};
        const hasName = name !== undefined;
        const hasPassword = new_password !== undefined;

        if (!hasName && !hasPassword) {
            return res.status(422).json({
                detail: "Provide a name or password to update"
            });
        }

        if (
            hasName &&
            (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 100)
        ) {
            return res.status(422).json({
                detail: "Name must be between 2 and 100 characters"
            });
        }

        if (
            hasPassword &&
            (typeof new_password !== "string" || new_password.length < 8 || new_password.length > 128)
        ) {
            return res.status(422).json({
                detail: "New password must be between 8 and 128 characters"
            });
        }

        const user = await User.findById(req.user.id).select("+password");

        if (!user) {
            return res.status(404).json({
                detail: "User not found"
            });
        }

        if (hasPassword) {
            if (typeof current_password !== "string" || !current_password) {
                return res.status(422).json({
                    detail: "Current password is required"
                });
            }

            const passwordMatches = await bcrypt.compare(
                current_password,
                user.password
            );

            if (!passwordMatches) {
                return res.status(401).json({
                    detail: "Current password is incorrect"
                });
            }

            user.password = new_password;
        }

        if (hasName) {
            user.name = name.trim();
        }

        await user.save();

        return res.status(200).json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            is_active: user.is_active,
            createdAt: user.createdAt
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(422).json({
                detail: error.message
            });
        }

        console.error("Update current user error:", error.message);
        return res.status(500).json({
            detail: "Failed to update profile"
        });
    }
};


module.exports = {
    registerUser,
    loginUser,
    getCurrentUser,
    updateCurrentUser
};
