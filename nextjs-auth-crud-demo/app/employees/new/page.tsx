"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PageWrapper from "@/components/layout/PageWrapper";
import EmployeeForm from "@/components/employees/EmployeeForm";
import { AuthUser } from "@/types";
import { canCreate } from "@/utils/permissions";

export default function NewEmployeePage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        if (!canCreate(data.user.role)) {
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

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <PageWrapper user={user} showSidebar={true}>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
            Add New Employee
          </h1>
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <EmployeeForm />
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
