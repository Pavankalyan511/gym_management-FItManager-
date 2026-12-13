
const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000,
        });

        console.log("MongoDB Connected Successfully");
        console.log("Database:", mongoose.connection.name);

    } catch (error) {
        console.error("MongoDB Connection Failed");
        console.error("Error Name:", error.name);
        console.error("Error Code:", error.code || "Not available");
        console.error("Error Message:", error.message);

        if (error.reason?.servers) {
            console.error("MongoDB Server Details:");

            for (const [address, server] of error.reason.servers) {
                console.error({
                    address,
                    type: server.type,
                    error: server.error?.message || "No additional error",
                });
            }
        }

        process.exit(1);
    }
};

module.exports = connectDB;
