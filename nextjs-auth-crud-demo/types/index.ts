export type Role = "Admin" | "HR" | "Employee";

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
}

export interface IEmployee {
  _id: string;
  name: string;
  email: string;
  department: string;
  role: string;
  joinedDate: Date;
  salary: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  name: string;
  role: Role;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}
