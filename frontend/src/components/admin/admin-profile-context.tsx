"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { UserProfileResponseDto } from "@/types/profile";

interface AdminProfileContextValue {
  user: UserProfileResponseDto | null;
  checkAuth: () => Promise<UserProfileResponseDto | null>;
}

const AdminProfileContext = createContext<AdminProfileContextValue | null>(
  null
);

interface AdminProfileProviderProps {
  user: UserProfileResponseDto | null;
  checkAuth: () => Promise<UserProfileResponseDto | null>;
  children: ReactNode;
}

export function AdminProfileProvider({
  user,
  checkAuth,
  children,
}: AdminProfileProviderProps) {
  return (
    <AdminProfileContext.Provider value={{ user, checkAuth }}>
      {children}
    </AdminProfileContext.Provider>
  );
}

export function useAdminProfile(): AdminProfileContextValue {
  const context = useContext(AdminProfileContext);

  if (context === null) {
    throw new Error(
      "useAdminProfile must be used within AdminProfileProvider."
    );
  }

  return context;
}
