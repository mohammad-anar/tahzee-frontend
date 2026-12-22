"use client";

import Link from "next/link";
import { ReactNode } from "react";
import {
  LuLayoutDashboard,
  LuShoppingBag,
  LuShoppingCart,
  LuFolderTree,
  LuUsers,
  LuImage,
  LuMessageSquare,
  LuSettings,
} from "react-icons/lu";
import AdminLayout, { getItem, MenuItem } from "../Layout";

const navItems: MenuItem[] = [
  getItem(
    <Link href="/dashboard" className="text-sm font-medium">Dashboard</Link>,
    "/dashboard",
    <LuLayoutDashboard className="text-lg" />
  ),
  getItem(
    <Link href="/dashboard/products" className="text-sm font-medium">Products</Link>,
    "/dashboard/products",
    <LuShoppingBag className="text-lg" />
  ),
  getItem(
    <Link href="/dashboard/orders" className="text-sm font-medium">Orders</Link>,
    "/dashboard/orders",
    <LuShoppingCart className="text-lg" />
  ),
  getItem(
    <Link href="/dashboard/categories" className="text-sm font-medium">Categories</Link>,
    "/dashboard/categories",
    <LuFolderTree className="text-lg" />
  ),
  getItem(
    <Link href="/dashboard/customers" className="text-sm font-medium">Customers</Link>,
    "/dashboard/customers",
    <LuUsers className="text-lg" />
  ),
  getItem(
    <Link href="/dashboard/banners" className="text-sm font-medium">Banners & Promo</Link>,
    "/dashboard/banners",
    <LuImage className="text-lg" />
  ),
  getItem(
    <Link href="/dashboard/reviews" className="text-sm font-medium">Reviews</Link>,
    "/dashboard/reviews",
    <LuMessageSquare className="text-lg" />
  ),
  getItem(
    <Link href="/dashboard/settings" className="text-sm font-medium">Settings</Link>,
    "/dashboard/settings",
    <LuSettings className="text-lg" />
  ),
];

const SuperAdminLayout = ({ children }: { children: ReactNode }) => {
  return <AdminLayout menu={navItems}>{children}</AdminLayout>;
};

export default SuperAdminLayout;
