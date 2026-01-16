const mongoose = require("mongoose");
const Admin = require("./models/admin"); // Adjust path to your admin model

async function createAdmin() {
  try {
    // Connect to MongoDB Atlas
    await mongoose.connect(
      "mongodb+srv://bethel:bethelbethel@cluster0.cfvdmuj.mongodb.net/ecomm",
      { useNewUrlParser: true, useUnifiedTopology: true }
    );
    console.log("Connected to DB");

    const email = "bethel.me123@gmail.com";
    const password = "123456";  // Plain text password (not secure)

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      console.log("Admin already exists. No new admin created.");
    } else {
      const newAdmin = new Admin({
        email,
        password,  // Store plain text password
      });

      await newAdmin.save();
      console.log("Admin created successfully!");
    }

    // Disconnect from MongoDB
    await mongoose.disconnect();
    console.log("Disconnected from DB");
  } catch (error) {
    console.error("Error:", error.message);
    process.exit(1);
  }
}

createAdmin();