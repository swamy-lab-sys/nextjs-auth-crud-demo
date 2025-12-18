"use client";

import { ReactNode } from "react";
import { ThemeProvider } from "./ThemeProvider";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { AuthUser } from "@/types";

interface PageWrapperProps {
  children: ReactNode;
  user: AuthUser | null;
  showSidebar?: boolean;
}

export default function PageWrapper({
  children,
  user,
  showSidebar = false,
}: PageWrapperProps) {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <Navbar user={user} />
        {showSidebar ? (
          <div className="flex">
            <Sidebar />
            <main className="flex-1">{children}</main>
          </div>
        ) : (
          <main>{children}</main>
        )}
      </div>
    </ThemeProvider>
  );
}
