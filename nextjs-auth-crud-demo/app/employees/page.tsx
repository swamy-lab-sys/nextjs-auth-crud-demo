"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import PageWrapper from "@/components/layout/PageWrapper";
import SearchBar from "@/components/ui/SearchBar";
import Pagination from "@/components/ui/Pagination";
import Button from "@/components/ui/Button";
import Modal from "@/components/ui/Modal";
import { AuthUser, IEmployee } from "@/types";
import { canCreate, canEdit, canDelete } from "@/utils/permissions";
import toast from "react-hot-toast";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function EmployeesPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [employees, setEmployees] = useState<IEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [sortBy, setSortBy] = useState("joinedDate");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteModal, setDeleteModal] = useState<{
    isOpen: boolean;
    employeeId: string | null;
    employeeName: string;
  }>({
    isOpen: false,
    employeeId: null,
    employeeName: "",
  });

  useEffect(() => {
    fetchUser();
  }, []);

  useEffect(() => {
    if (user) {
      fetchEmployees();
    }
  }, [user, search, roleFilter, sortBy, sortOrder, page]);

  const fetchUser = async () => {
    try {
      const response = await fetch("/api/auth/me");
      if (response.ok) {
        const data = await response.json();
        setUser(data.user);
      } else {
        router.push("/login");
      }
    } catch (error) {
      console.error("Error fetching user:", error);
      router.push("/login");
    }
  };

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
        search,
        sortBy,
        sortOrder,
      });

      if (roleFilter) {
        params.append("role", roleFilter);
      }

      const response = await fetch(`/api/employees?${params}`);
      const data = await response.json();

      if (response.ok) {
        setEmployees(data.employees);
        setTotalPages(data.pagination.totalPages);
        setTotal(data.pagination.total);
      } else {
        toast.error(data.error || "Failed to fetch employees");
      }
    } catch (error) {
      toast.error("Failed to fetch employees");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal.employeeId) return;

    try {
      const response = await fetch(`/api/employees/${deleteModal.employeeId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        toast.success("Employee deleted successfully");
        fetchEmployees();
        setDeleteModal({ isOpen: false, employeeId: null, employeeName: "" });
      } else {
        const data = await response.json();
        toast.error(data.error || "Failed to delete employee");
      }
    } catch (error) {
      toast.error("Failed to delete employee");
    }
  };

  const exportToCSV = () => {
    const csvData = employees.map((emp) => ({
      Name: emp.name,
      Email: emp.email,
      Department: emp.department,
      Role: emp.role,
      "Joined Date": new Date(emp.joinedDate).toLocaleDateString(),
      Salary: emp.salary,
    }));

    const ws = XLSX.utils.json_to_sheet(csvData);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "employees.csv");
    toast.success("Exported to CSV");
  };

  const exportToExcel = () => {
    const excelData = employees.map((emp) => ({
      Name: emp.name,
      Email: emp.email,
      Department: emp.department,
      Role: emp.role,
      "Joined Date": new Date(emp.joinedDate).toLocaleDateString(),
      Salary: emp.salary,
    }));

    const ws = XLSX.utils.json_to_sheet(excelData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Employees");
    XLSX.writeFile(wb, "employees.xlsx");
    toast.success("Exported to Excel");
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <PageWrapper user={user} showSidebar={true}>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Employees
              </h1>
              <div className="flex space-x-2">
                <Button variant="secondary" size="sm" onClick={exportToCSV}>
                  Export CSV
                </Button>
                <Button variant="secondary" size="sm" onClick={exportToExcel}>
                  Export Excel
                </Button>
                {canCreate(user.role) && (
                  <Link href="/employees/new">
                    <Button variant="primary" size="sm">
                      Add Employee
                    </Button>
                  </Link>
                )}
              </div>
            </div>

            {/* Filters */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SearchBar
                  value={search}
                  onChange={setSearch}
                  placeholder="Search by name, email, or department..."
                />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500"
                >
                  <option value="">All Roles</option>
                  <option value="Manager">Manager</option>
                  <option value="Developer">Developer</option>
                  <option value="Designer">Designer</option>
                  <option value="Analyst">Analyst</option>
                </select>
                <select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split("-");
                    setSortBy(field);
                    setSortOrder(order as "asc" | "desc");
                  }}
                  className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary-500"
                >
                  <option value="joinedDate-desc">Newest First</option>
                  <option value="joinedDate-asc">Oldest First</option>
                  <option value="name-asc">Name (A-Z)</option>
                  <option value="name-desc">Name (Z-A)</option>
                  <option value="salary-desc">Salary (High-Low)</option>
                  <option value="salary-asc">Salary (Low-High)</option>
                </select>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Name
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Email
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Department
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Role
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Joined Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Salary
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-6 py-4 text-center text-gray-500 dark:text-gray-400"
                        >
                          Loading...
                        </td>
                      </tr>
                    ) : employees.length === 0 ? (
                      <tr>
                        <td
                          colSpan={7}
                          className="px-6 py-4 text-center text-gray-500 dark:text-gray-400"
                        >
                          No employees found
                        </td>
                      </tr>
                    ) : (
                      employees.map((employee) => (
                        <tr key={employee._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                            {employee.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {employee.email}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {employee.department}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {employee.role}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            {new Date(employee.joinedDate).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                            ${employee.salary.toLocaleString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                            {canEdit(user.role) && (
                              <Link
                                href={`/employees/${employee._id}/edit`}
                                className="text-primary-600 hover:text-primary-900 dark:text-primary-400"
                              >
                                Edit
                              </Link>
                            )}
                            {canDelete(user.role) && (
                              <button
                                onClick={() =>
                                  setDeleteModal({
                                    isOpen: true,
                                    employeeId: employee._id,
                                    employeeName: employee.name,
                                  })
                                }
                                className="text-red-600 hover:text-red-900 dark:text-red-400"
                              >
                                Delete
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Showing {(page - 1) * 10 + 1} to{" "}
                      {Math.min(page * 10, total)} of {total} results
                    </p>
                    <Pagination
                      currentPage={page}
                      totalPages={totalPages}
                      onPageChange={setPage}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.isOpen}
        onClose={() =>
          setDeleteModal({ isOpen: false, employeeId: null, employeeName: "" })
        }
        title="Confirm Delete"
      >
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          Are you sure you want to delete{" "}
          <strong>{deleteModal.employeeName}</strong>? This action cannot be
          undone.
        </p>
        <div className="flex space-x-2 justify-end">
          <Button
            variant="secondary"
            onClick={() =>
              setDeleteModal({
                isOpen: false,
                employeeId: null,
                employeeName: "",
              })
            }
          >
            Cancel
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            Delete
          </Button>
        </div>
      </Modal>
    </PageWrapper>
  );
}
