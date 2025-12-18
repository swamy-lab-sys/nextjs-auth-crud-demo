"use client";

import { ReactNode } from "react";
import Navbar from "./Navbar";
import { AuthUser } from "@/types";

interface ClientLayoutProps {
  children: ReactNode;
  user: AuthUser | null;
  showNavbar?: boolean;
}

export default function ClientLayout({
  children,
  user,
  showNavbar = true,
}: ClientLayoutProps) {
  return (
    <>
      {showNavbar && <Navbar user={user} />}
      {children}
    </>
  );
}
