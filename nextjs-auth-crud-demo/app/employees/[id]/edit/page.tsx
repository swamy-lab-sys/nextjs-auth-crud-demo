"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import PageWrapper from "@/components/layout/PageWrapper";
import EmployeeForm from "@/components/employees/EmployeeForm";
import { AuthUser, IEmployee } from "@/types";
import { canEdit } from "@/utils/permissions";
import toast from "react-hot-toast";

export default function EditEmployeePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [employee, setEmployee] = useState<IEmployee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchEmployee();
    }
  }, [user]);

  const fetchUser = async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        if (!canEdit(data.user.role)) {
          router.push("/employees");
          return;
        }
        setUser(data.user);
      } else {
        router.push("/login");
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      router.push("/login");
    }
  };

  const fetchEmployee = async () => {
    try {
      const response = await fetch(`/api/employees/${resolvedParams.id}`);
      if (response.ok) {
        const data = await response.json();
        setEmployee(data.employee);
      } else {
        toast.error("Employee not found");
        router.push("/employees");
      }
    } catch (error) {
      toast.error("Failed to fetch employee");
      router.push("/employees");
    } finally {
      setLoading(false);
    }
  };

  if (!user || loading) {
    return <div>Loading...</div>;
  }

  if (!employee) {
    return null;
  }

  return (
    <PageWrapper user={user} showSidebar={true}>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
            Edit Employee
          </h1>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <EmployeeForm
              employeeId={employee._id}
              initialData={{
                name: employee.name,
                email: employee.email,
                department: employee.department,
                role: employee.role,
                joinedDate: new Date(employee.joinedDate)
                  .toISOString()
                  .split("T")[0],
                salary: employee.salary.toString(),
              }}
            />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
