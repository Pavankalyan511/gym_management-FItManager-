
const readline = require("readline");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./config/db");
const User = require("./models/User");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

const askQuestion = (question) => {
    return new Promise((resolve) => {
        rl.question(question, resolve);
    });
};

const createAdmin = async () => {
    try {
        await connectDB();

        console.log("\n--- FitManager Admin Setup ---\n");

        const name = await askQuestion("Enter admin name: ");
        const email = (
            await askQuestion("Enter admin email: ")
        ).trim().toLowerCase();

        const password = await askQuestion("Create admin password: ");

        if (!name.trim() || !email || !password) {
            throw new Error("All fields are required");
        }

        if (password.length < 8) {
            throw new Error("Password must contain at least 8 characters");
        }

        const existingAdmin = await User.findOne({ email });

        if (existingAdmin) {
            throw new Error("This email is already registered");
        }

        const admin = await User.create({
            name: name.trim(),
            email,
            password,
            role: "admin",
            is_active: true
        });

        console.log("\nAdmin created successfully!");
        console.log("Admin ID:", admin._id);
        console.log("Admin Email:", admin.email);
        console.log("Admin Role:", admin.role);

    } catch (error) {
        console.error("\nAdmin creation failed:", error.message);

    } finally {
        rl.close();
        process.exit();
    }
};

createAdmin();
