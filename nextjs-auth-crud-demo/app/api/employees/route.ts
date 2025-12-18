import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";
import { requireAuth } from "@/utils/auth";
import { canCreate } from "@/utils/permissions";

// GET /api/employees - List employees with pagination, search, filter, sort
export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth();
    await connectDB();

    const { searchParams } = new URL(request.url);

    // Pagination
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    // Search
    const search = searchParams.get("search") || "";

    // Filter
    const roleFilter = searchParams.get("role") || "";

    // Sort
    const sortBy = searchParams.get("sortBy") || "joinedDate";
    const sortOrder = searchParams.get("sortOrder") === "asc" ? 1 : -1;

    // Build query
    const query: any = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { department: { $regex: search, $options: "i" } },
      ];
    }

    if (roleFilter) {
      query.role = roleFilter;
    }

    // Get total count for pagination
    const total = await Employee.countDocuments(query);

    // Get employees
    const employees = await Employee.find(query)
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(limit)
      .lean();

    return NextResponse.json({
      employees,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error fetching employees:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}

// POST /api/employees - Create new employee
export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();

    if (!canCreate(user.role)) {
      return NextResponse.json(
        { error: "Forbidden: You don't have permission to create employees" },
        { status: 403 }
      );
    }

    await connectDB();

    const body = await request.json();
    const { name, email, department, role, joinedDate, salary } = body;

    // Validation
    if (!name || !email || !department || !role || !joinedDate || !salary) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Check if employee with email already exists
    const existingEmployee = await Employee.findOne({ email });

    if (existingEmployee) {
      return NextResponse.json(
        { error: "Employee with this email already exists" },
        { status: 400 }
      );
    }

    // Create employee
    const employee = await Employee.create({
      name,
      email,
      department,
      role,
      joinedDate,
      salary,
    });

    return NextResponse.json(
      { message: "Employee created successfully", employee },
      { status: 201 }
    );
  } catch (error: any) {
    if (error.message === "Unauthorized") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error creating employee:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
