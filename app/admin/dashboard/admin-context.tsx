"use client";

import { createContext, useContext } from "react";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: string;
};

export const AdminContext =
  createContext<AdminUser | null>(null);

export function useAdmin() {
  const user = useContext(AdminContext);

  if (!user) {
    throw new Error(
      "useAdmin must be used within AdminDashboardLayout"
    );
  }

  return user;
}