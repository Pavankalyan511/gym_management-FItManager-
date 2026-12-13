const { randomBytes } = require("crypto");
const dotenv = require("dotenv");
const path = require("path");
const mongoose = require("mongoose");

dotenv.config({ path: path.resolve(__dirname, "..", ".env") });

const User = require("../models/User");
const Plan = require("../models/Plan");

const demoTrainers = [
    { name: "Aarav Mehta", email: "aarav.mehta.demo@example.com" },
    { name: "Priya Nair", email: "priya.nair.demo@example.com" },
    { name: "Rohan Kulkarni", email: "rohan.kulkarni.demo@example.com" },
    { name: "Ananya Iyer", email: "ananya.iyer.demo@example.com" }
];

const seedDemoData = async () => {
    await mongoose.connect(process.env.MONGO_URI);

    const plan = await Plan.findOne({
        name: "Premium Plan",
        duration_months: 3
    });

    if (!plan) {
        throw new Error("Premium Plan for 3 months was not found");
    }

    plan.price = 6000;
    await plan.save();

    const createdNames = [];
    for (const trainer of demoTrainers) {
        const existing = await User.findOne({ email: trainer.email });

        if (existing) {
            if (existing.role !== "trainer") {
                throw new Error(`${trainer.email} is already assigned to another role`);
            }
            continue;
        }

        await User.create({
            ...trainer,
            password: randomBytes(32).toString("hex"),
            role: "trainer",
            is_active: true
        });
        createdNames.push(trainer.name);
    }

    console.log("Premium Plan updated to INR 6,000 for 3 months.");
    console.log(
        createdNames.length
            ? `Created demo trainers: ${createdNames.join(", ")}`
            : "Demo trainer accounts already exist."
    );
};

seedDemoData()
    .catch(error => {
        console.error("Demo data update failed:", error.message);
        process.exitCode = 1;
    })
    .finally(async () => {
        await mongoose.disconnect();
    });
