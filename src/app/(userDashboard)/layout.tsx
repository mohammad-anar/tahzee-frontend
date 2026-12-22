import React, { ReactNode } from "react";
import UserLayout from "@/components/shared/layout/user-dashboard-layout/UserLayout";

interface LayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({ children }: LayoutProps) {
  return <UserLayout>{children}</UserLayout>;
}
