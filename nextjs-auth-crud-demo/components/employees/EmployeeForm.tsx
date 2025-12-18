"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import toast from "react-hot-toast";

interface EmployeeFormData {
  name: string;
  email: string;
  department: string;
  role: string;
  joinedDate: string;
  salary: string;
}

interface EmployeeFormProps {
  initialData?: EmployeeFormData;
  employeeId?: string;
}

export default function EmployeeForm({
  initialData,
  employeeId,
}: EmployeeFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<EmployeeFormData>(
    initialData || {
      name: "",
      email: "",
      department: "",
      role: "",
      joinedDate: new Date().toISOString().split("T")[0],
      salary: "",
    }
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const url = employeeId
        ? `/api/employees/${employeeId}`
        : "/api/employees";
      const method = employeeId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          salary: parseFloat(formData.salary),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(
          employeeId
            ? "Employee updated successfully"
            : "Employee created successfully"
        );
        router.push("/employees");
        router.refresh();
      } else {
        toast.error(data.error || "Operation failed");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Input
          label="Full Name"
          type="text"
          required
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Enter employee name"
        />
        <Input
          label="Email"
          type="email"
          required
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          placeholder="Enter email address"
        />
        <Input
          label="Department"
          type="text"
          required
          value={formData.department}
          onChange={(e) =>
            setFormData({ ...formData, department: e.target.value })
          }
          placeholder="e.g., Engineering, Sales"
        />
        <Input
          label="Role"
          type="text"
          required
          value={formData.role}
          onChange={(e) => setFormData({ ...formData, role: e.target.value })}
          placeholder="e.g., Manager, Developer"
        />
        <Input
          label="Joined Date"
          type="date"
          required
          value={formData.joinedDate}
          onChange={(e) =>
            setFormData({ ...formData, joinedDate: e.target.value })
          }
        />
        <Input
          label="Salary"
          type="number"
          required
          min="0"
          step="0.01"
          value={formData.salary}
          onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
          placeholder="Enter salary"
        />
      </div>

      <div className="flex space-x-4">
        <Button type="submit" variant="primary" disabled={isLoading}>
          {isLoading
            ? employeeId
              ? "Updating..."
              : "Creating..."
            : employeeId
            ? "Update Employee"
            : "Create Employee"}
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
