import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";

// Load environment variables
dotenv.config({ path: ".env.local" });

const MONGODB_URI = process.env.MONGODB_URI || "";

if (!MONGODB_URI) {
  console.error("Please define MONGODB_URI in .env.local");
  process.exit(1);
}

// User Schema
const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  role: String,
});

// Employee Schema
const employeeSchema = new mongoose.Schema({
  name: String,
  email: String,
  department: String,
  role: String,
  joinedDate: Date,
  salary: Number,
});

const User = mongoose.models.User || mongoose.model("User", userSchema);
const Employee =
  mongoose.models.Employee || mongoose.model("Employee", employeeSchema);

async function seed() {
  try {
    console.log("Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Clear existing data
    console.log("Clearing existing data...");
    await User.deleteMany({});
    await Employee.deleteMany({});

    // Create demo users
    console.log("Creating demo users...");
    const hashedPassword = await bcrypt.hash("password123", 12);

    const users = [
      {
        name: "Admin User",
        email: "admin@example.com",
        password: hashedPassword,
        role: "Admin",
      },
      {
        name: "HR Manager",
        email: "hr@example.com",
        password: hashedPassword,
        role: "HR",
      },
      {
        name: "Regular Employee",
        email: "employee@example.com",
        password: hashedPassword,
        role: "Employee",
      },
    ];

    await User.insertMany(users);
    console.log("✓ Created 3 demo users");

    // Create demo employees
    console.log("Creating demo employees...");
    const employees = [
      {
        name: "John Doe",
        email: "john.doe@company.com",
        department: "Engineering",
        role: "Senior Developer",
        joinedDate: new Date("2022-01-15"),
        salary: 95000,
      },
      {
        name: "Jane Smith",
        email: "jane.smith@company.com",
        department: "Engineering",
        role: "Tech Lead",
        joinedDate: new Date("2021-06-01"),
        salary: 120000,
      },
      {
        name: "Mike Johnson",
        email: "mike.johnson@company.com",
        department: "Sales",
        role: "Sales Manager",
        joinedDate: new Date("2020-03-10"),
        salary: 85000,
      },
      {
        name: "Sarah Williams",
        email: "sarah.williams@company.com",
        department: "Marketing",
        role: "Marketing Director",
        joinedDate: new Date("2019-09-20"),
        salary: 110000,
      },
      {
        name: "David Brown",
        email: "david.brown@company.com",
        department: "Engineering",
        role: "Developer",
        joinedDate: new Date("2023-02-14"),
        salary: 75000,
      },
      {
        name: "Emily Davis",
        email: "emily.davis@company.com",
        department: "HR",
        role: "HR Manager",
        joinedDate: new Date("2020-11-05"),
        salary: 80000,
      },
      {
        name: "Robert Miller",
        email: "robert.miller@company.com",
        department: "Finance",
        role: "Financial Analyst",
        joinedDate: new Date("2022-07-18"),
        salary: 70000,
      },
      {
        name: "Jennifer Wilson",
        email: "jennifer.wilson@company.com",
        department: "Engineering",
        role: "QA Engineer",
        joinedDate: new Date("2023-01-09"),
        salary: 68000,
      },
      {
        name: "Michael Moore",
        email: "michael.moore@company.com",
        department: "Sales",
        role: "Account Executive",
        joinedDate: new Date("2023-04-03"),
        salary: 65000,
      },
      {
        name: "Lisa Taylor",
        email: "lisa.taylor@company.com",
        department: "Design",
        role: "UX Designer",
        joinedDate: new Date("2022-10-12"),
        salary: 78000,
      },
      {
        name: "Christopher Anderson",
        email: "chris.anderson@company.com",
        department: "Engineering",
        role: "DevOps Engineer",
        joinedDate: new Date("2021-12-01"),
        salary: 92000,
      },
      {
        name: "Amanda Thomas",
        email: "amanda.thomas@company.com",
        department: "Marketing",
        role: "Content Manager",
        joinedDate: new Date("2023-03-15"),
        salary: 62000,
      },
      {
        name: "Daniel Jackson",
        email: "daniel.jackson@company.com",
        department: "Engineering",
        role: "Backend Developer",
        joinedDate: new Date("2022-08-22"),
        salary: 88000,
      },
      {
        name: "Jessica White",
        email: "jessica.white@company.com",
        department: "Design",
        role: "UI Designer",
        joinedDate: new Date("2023-05-07"),
        salary: 72000,
      },
      {
        name: "Matthew Harris",
        email: "matthew.harris@company.com",
        department: "Sales",
        role: "Sales Representative",
        joinedDate: new Date("2023-06-19"),
        salary: 58000,
      },
      {
        name: "Ashley Martin",
        email: "ashley.martin@company.com",
        department: "HR",
        role: "Recruiter",
        joinedDate: new Date("2022-11-28"),
        salary: 60000,
      },
      {
        name: "James Thompson",
        email: "james.thompson@company.com",
        department: "Finance",
        role: "Accountant",
        joinedDate: new Date("2021-08-16"),
        salary: 67000,
      },
      {
        name: "Melissa Garcia",
        email: "melissa.garcia@company.com",
        department: "Marketing",
        role: "Social Media Manager",
        joinedDate: new Date("2023-07-11"),
        salary: 59000,
      },
      {
        name: "Joshua Martinez",
        email: "joshua.martinez@company.com",
        department: "Engineering",
        role: "Frontend Developer",
        joinedDate: new Date("2022-05-30"),
        salary: 82000,
      },
      {
        name: "Stephanie Robinson",
        email: "stephanie.robinson@company.com",
        department: "Design",
        role: "Graphic Designer",
        joinedDate: new Date("2023-08-24"),
        salary: 64000,
      },
    ];

    await Employee.insertMany(employees);
    console.log(`✓ Created ${employees.length} demo employees`);

    console.log("\n=================================");
    console.log("✓ Database seeded successfully!");
    console.log("=================================\n");
    console.log("Demo Credentials:");
    console.log("----------------");
    console.log("Admin:    admin@example.com / password123");
    console.log("HR:       hr@example.com / password123");
    console.log("Employee: employee@example.com / password123");
    console.log("\n");

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
