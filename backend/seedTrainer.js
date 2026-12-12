
const dotenv = require("dotenv");
const mongoose = require("mongoose");
const readline = require("readline");

const User = require("./models/User");

dotenv.config();

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const ask = (question) => {
    return new Promise((resolve) => {
        rl.question(question, resolve);
    });
};

const createTrainer = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        console.log("\nConnected to MongoDB");

        const name = (await ask("Enter trainer name: ")).trim();
        const email = (await ask("Enter trainer email: ")).trim().toLowerCase();
        const password = await ask("Enter trainer password: ");

        if (!name || !email || !password) {
            throw new Error("All fields are required");
        }

        const existingTrainer = await User.findOne({ email });

        if (existingTrainer) {
            throw new Error("An account with this email already exists");
        }

        const trainer = await User.create({
            name,
            email,
            password,
            role: "trainer"
        });

        console.log("\nTrainer created successfully!");
        console.log("Trainer ID:", trainer._id.toString());
        console.log("Trainer Name:", trainer.name);
        console.log("Trainer Email:", trainer.email);
        console.log("Role:", trainer.role);

    } catch (error) {
        console.error("\nError:", error.message);
    } finally {
        rl.close();
        await mongoose.disconnect();
    }
};

createTrainer();
