#!/usr/bin/env tsx

/**
 * Setup Verification Script
 * Checks if all required files and configurations are in place
 */

import * as fs from "fs";
import * as path from "path";

const REQUIRED_FILES = [
  ".env.local",
  "package.json",
  "tsconfig.json",
  "tailwind.config.ts",
  "next.config.ts",
  "middleware.ts",
  "app/layout.tsx",
  "app/page.tsx",
  "app/globals.css",
  "lib/mongodb.ts",
  "models/User.ts",
  "models/Employee.ts",
  "types/index.ts",
  "utils/jwt.ts",
  "utils/auth.ts",
  "utils/permissions.ts",
];

const REQUIRED_API_ROUTES = [
  "app/api/auth/register/route.ts",
  "app/api/auth/login/route.ts",
  "app/api/auth/logout/route.ts",
  "app/api/auth/me/route.ts",
  "app/api/employees/route.ts",
  "app/api/employees/[id]/route.ts",
];

const REQUIRED_PAGES = [
  "app/login/page.tsx",
  "app/register/page.tsx",
  "app/dashboard/page.tsx",
  "app/employees/page.tsx",
  "app/employees/new/page.tsx",
  "app/employees/[id]/edit/page.tsx",
];

const REQUIRED_COMPONENTS = [
  "components/layout/Navbar.tsx",
  "components/layout/Sidebar.tsx",
  "components/layout/ThemeProvider.tsx",
  "components/ui/Button.tsx",
  "components/ui/Input.tsx",
  "components/ui/SearchBar.tsx",
  "components/ui/Pagination.tsx",
  "components/ui/Modal.tsx",
  "components/employees/EmployeeForm.tsx",
];

function checkFile(filePath: string): boolean {
  const fullPath = path.join(process.cwd(), filePath);
  return fs.existsSync(fullPath);
}

function checkEnvVariables(): { ok: boolean; missing: string[] } {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) {
    return { ok: false, missing: [".env.local file not found"] };
  }

  const envContent = fs.readFileSync(envPath, "utf-8");
  const requiredVars = ["MONGODB_URI", "JWT_SECRET", "NEXT_PUBLIC_APP_URL"];
  const missing: string[] = [];

  for (const varName of requiredVars) {
    if (!envContent.includes(varName)) {
      missing.push(varName);
    }
  }

  return { ok: missing.length === 0, missing };
}

function main() {
  console.log("🔍 Verifying Next.js Auth CRUD Demo Setup...\n");

  let allGood = true;

  // Check required files
  console.log("📄 Checking core files...");
  const missingFiles: string[] = [];
  for (const file of REQUIRED_FILES) {
    if (!checkFile(file)) {
      missingFiles.push(file);
      allGood = false;
    }
  }

  if (missingFiles.length > 0) {
    console.log("❌ Missing core files:");
    missingFiles.forEach((f) => console.log(`   - ${f}`));
  } else {
    console.log("✅ All core files present");
  }

  // Check API routes
  console.log("\n🔌 Checking API routes...");
  const missingRoutes: string[] = [];
  for (const route of REQUIRED_API_ROUTES) {
    if (!checkFile(route)) {
      missingRoutes.push(route);
      allGood = false;
    }
  }

  if (missingRoutes.length > 0) {
    console.log("❌ Missing API routes:");
    missingRoutes.forEach((r) => console.log(`   - ${r}`));
  } else {
    console.log("✅ All API routes present");
  }

  // Check pages
  console.log("\n📱 Checking pages...");
  const missingPages: string[] = [];
  for (const page of REQUIRED_PAGES) {
    if (!checkFile(page)) {
      missingPages.push(page);
      allGood = false;
    }
  }

  if (missingPages.length > 0) {
    console.log("❌ Missing pages:");
    missingPages.forEach((p) => console.log(`   - ${p}`));
  } else {
    console.log("✅ All pages present");
  }

  // Check components
  console.log("\n🧩 Checking components...");
  const missingComponents: string[] = [];
  for (const component of REQUIRED_COMPONENTS) {
    if (!checkFile(component)) {
      missingComponents.push(component);
      allGood = false;
    }
  }

  if (missingComponents.length > 0) {
    console.log("❌ Missing components:");
    missingComponents.forEach((c) => console.log(`   - ${c}`));
  } else {
    console.log("✅ All components present");
  }

  // Check environment variables
  console.log("\n🔐 Checking environment variables...");
  const envCheck = checkEnvVariables();
  if (!envCheck.ok) {
    console.log("❌ Missing environment variables:");
    envCheck.missing.forEach((v) => console.log(`   - ${v}`));
    allGood = false;
  } else {
    console.log("✅ All environment variables configured");
  }

  // Check node_modules
  console.log("\n📦 Checking dependencies...");
  if (!checkFile("node_modules")) {
    console.log("❌ node_modules not found. Run: npm install");
    allGood = false;
  } else {
    console.log("✅ Dependencies installed");
  }

  // Summary
  console.log("\n" + "=".repeat(50));
  if (allGood) {
    console.log("✅ SETUP VERIFICATION PASSED!");
    console.log("\nYour project is ready to run:");
    console.log("  1. Start MongoDB: mongod");
    console.log("  2. Seed database: npm run seed");
    console.log("  3. Start dev server: npm run dev");
    console.log("  4. Open: http://localhost:3000");
  } else {
    console.log("❌ SETUP VERIFICATION FAILED");
    console.log("\nPlease fix the issues above and try again.");
  }
  console.log("=".repeat(50) + "\n");

  process.exit(allGood ? 0 : 1);
}

main();
