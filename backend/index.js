
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");

dotenv.config();

const connectDB = require("./config/db");

// Import Routes
const authRoutes = require("./routes/authRoutes");
const planRoutes = require("./routes/planRoutes");
const membershipRoutes = require("./routes/membershipRoutes");
const attendanceRoutes = require("./routes/attendanceRoutes");
const adminRoutes = require("./routes/adminRoutes");
const trainerRoutes = require("./routes/trainerRoutes");
const trainerChangeRoutes = require("./routes/trainerChangeRoutes");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Home Route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to FitManager API"
    });
});

// Health Check Route
app.get("/health", (req, res) => {
    const isDatabaseConnected = mongoose.connection.readyState === 1;

    res.status(isDatabaseConnected ? 200 : 503).json({
        success: isDatabaseConnected,
        message: isDatabaseConnected
            ? "FitManager API is healthy"
            : "Database connection unavailable",
        database: isDatabaseConnected ? "Connected" : "Disconnected"
    });
});

// Authentication Routes
app.use("/auth", authRoutes);

// Plans Routes
app.use("/plans", planRoutes);

// Membership Routes
app.use("/memberships", membershipRoutes);

// Trainer Change Request Routes
app.use("/memberships", trainerChangeRoutes);

// Attendance Routes
app.use("/attendance", attendanceRoutes);

// Admin Routes
app.use("/admin", adminRoutes);

// Trainer Routes
app.use("/trainer", trainerRoutes);

// Start Server After Database Connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
