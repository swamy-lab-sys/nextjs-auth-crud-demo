import { redirect } from "next/navigation";
import connectDB from "@/lib/mongodb";
import Employee from "@/models/Employee";
import { getAuthUser } from "@/utils/auth";
import PageWrapper from "@/components/layout/PageWrapper";
import Link from "next/link";

export default async function DashboardPage() {
  const user = await getAuthUser();

  if (!user) {
    redirect("/login");
  }

  await connectDB();

  // Get statistics
  const totalEmployees = await Employee.countDocuments();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const recentHires = await Employee.countDocuments({
    joinedDate: { $gte: thirtyDaysAgo },
  });

  // Get average salary
  const avgSalaryResult = await Employee.aggregate([
    {
      $group: {
        _id: null,
        avgSalary: { $avg: "$salary" },
      },
    },
  ]);
  const avgSalary = avgSalaryResult[0]?.avgSalary || 0;

  // Get department distribution
  const departmentStats = await Employee.aggregate([
    {
      $group: {
        _id: "$department",
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    { $limit: 5 },
  ]);

  // Get recent employees
  const recentEmployees = await Employee.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .lean();

  return (
    <PageWrapper user={user} showSidebar={true}>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
              Dashboard
            </h1>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                      <svg
                        className="w-6 h-6 text-blue-600 dark:text-blue-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Total Employees
                    </p>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {totalEmployees}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                      <svg
                        className="w-6 h-6 text-green-600 dark:text-green-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Recent Hires (30 days)
                    </p>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {recentHires}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                      <svg
                        className="w-6 h-6 text-yellow-600 dark:text-yellow-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Average Salary
                    </p>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                      ${avgSalary.toFixed(0)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                      <svg
                        className="w-6 h-6 text-purple-600 dark:text-purple-300"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                        />
                      </svg>
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Departments
                    </p>
                    <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                      {departmentStats.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Employees & Department Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Employees */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Recent Employees
                  </h2>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {recentEmployees.map((employee: any) => (
                      <div
                        key={employee._id.toString()}
                        className="flex items-center justify-between"
                      >
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {employee.name}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {employee.department} - {employee.role}
                          </p>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          {new Date(employee.joinedDate).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                  <Link
                    href="/employees"
                    className="block mt-4 text-center text-primary-600 hover:text-primary-700 dark:text-primary-400 font-medium"
                  >
                    View all employees →
                  </Link>
                </div>
              </div>

              {/* Department Distribution */}
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Top Departments
                  </h2>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {departmentStats.map((dept: any) => (
                      <div key={dept._id}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-gray-900 dark:text-white">
                            {dept._id}
                          </span>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {dept.count} employees
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className="bg-primary-600 h-2 rounded-full"
                            style={{
                              width: `${(dept.count / totalEmployees) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
    </PageWrapper>
  );
}
