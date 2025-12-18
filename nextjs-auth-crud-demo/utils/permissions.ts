import { Role } from "@/types";

export const canCreate = (role: Role): boolean => {
  return role === "Admin";
};

export const canEdit = (role: Role): boolean => {
  return role === "Admin" || role === "HR";
};

export const canDelete = (role: Role): boolean => {
  return role === "Admin";
};

export const canView = (role: Role): boolean => {
  return true; // All authenticated users can view
};
