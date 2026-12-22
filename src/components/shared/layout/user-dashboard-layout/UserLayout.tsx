/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { ReactNode, useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "@/redux/features/auth";
import { RootState } from "@/redux/store";
import logo from "@/assets/logo/logo.png";
import {
  MenuOutlined,
  BellOutlined,
  LogoutOutlined,
  UserOutlined,
  ShoppingOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import {
  LuLayoutDashboard,
  LuShoppingBag,
  LuUserCheck,
  LuMapPin,
  LuShieldCheck,
  LuHeart,
  LuStore,
} from "react-icons/lu";
import type { MenuProps } from "antd";
import { Layout, Menu, Badge, Dropdown, Avatar, Popover, Drawer } from "antd";
import Image from "next/image";
import Link from "next/link";

const { Header, Content, Footer, Sider } = Layout;

type MenuItem = Required<MenuProps>["items"][number];

function getItem(
  label: React.ReactNode,
  key: React.Key,
  icon?: React.ReactNode,
  children?: MenuItem[]
): MenuItem {
  return {
    key,
    icon,
    children,
    label,
  } as MenuItem;
}

const navItems: MenuItem[] = [
  getItem(
    <Link href="/profile" className="text-sm font-medium">Dashboard Overview</Link>,
    "/profile",
    <LuLayoutDashboard className="text-lg" />
  ),
  getItem(
    <Link href="/profile/orders" className="text-sm font-medium">My Orders</Link>,
    "/profile/orders",
    <LuShoppingBag className="text-lg" />
  ),
  getItem(
    <Link href="/profile/edit" className="text-sm font-medium">Manage Profile</Link>,
    "/profile/edit",
    <LuUserCheck className="text-lg" />
  ),
  getItem(
    <Link href="/profile/addresses" className="text-sm font-medium">Saved Addresses</Link>,
    "/profile/addresses",
    <LuMapPin className="text-lg" />
  ),
  getItem(
    <Link href="/profile/security" className="text-sm font-medium">Account Security</Link>,
    "/profile/security",
    <LuShieldCheck className="text-lg" />
  ),
  getItem(
    <Link href="/wishlist" className="text-sm font-medium">My Wishlist</Link>,
    "/wishlist",
    <LuHeart className="text-lg" />
  ),
  getItem(
    <Link href="/" className="text-sm font-medium">Home</Link>,
    "/",
    <LuStore className="text-lg" />
  ),
  getItem(
    <Link href="/shop" className="text-sm font-medium">Shop</Link>,
    "/shop",
    <LuShoppingBag className="text-lg" />
  ),
];

interface UserLayoutProps {
  children: ReactNode;
}

export default function UserLayout({ children }: UserLayoutProps) {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const pathname = usePathname();
  const dispatch = useDispatch();
  const authUser = useSelector((state: RootState) => state.auth?.user) as Record<string, string> | null;

  const getSelectedKey = () => {
    if (!pathname) return "/profile";
    if (pathname.startsWith("/profile/orders")) return "/profile/orders";
    if (pathname.startsWith("/profile/edit")) return "/profile/edit";
    if (pathname.startsWith("/profile/addresses")) return "/profile/addresses";
    if (pathname.startsWith("/profile/security")) return "/profile/security";
    if (pathname.startsWith("/wishlist")) return "/wishlist";
    return "/profile";
  };

  const [selectedKey, setSelectedKey] = useState<string>(getSelectedKey());
  const userName =
    [authUser?.firstName, authUser?.lastName].filter(Boolean).join(" ") ||
    "Customer";
  const userContact = authUser?.phone || authUser?.email || "Account";

  useEffect(() => {
    setSelectedKey(getSelectedKey());
    setMobileDrawerOpen(false);
  }, [pathname]);

  const userMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      label: (
        <div className="px-2 py-1">
          <p className="font-semibold text-gray-800 text-sm">{userName}</p>
          <p className="text-xs text-gray-500">{userContact}</p>
        </div>
      ),
    },
    { type: "divider" },
    {
      key: "edit",
      icon: <UserOutlined />,
      label: <Link href="/profile/edit">Manage Profile</Link>,
    },
    {
      key: "orders",
      icon: <ShoppingOutlined />,
      label: <Link href="/profile/orders">My Orders</Link>,
    },
    { type: "divider" },
    {
      key: "home",
      icon: <ShoppingOutlined />,
      label: <Link href="/">Back to Home</Link>,
    },
    {
      key: "shop",
      icon: <ShoppingOutlined />,
      label: <Link href="/shop">Go to Shop</Link>,
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined className="text-red-500" />,
      danger: true,
      label: (
        <button
          type="button"
          onClick={() => dispatch(logout())}
          className="w-full text-left cursor-pointer"
        >
          Log Out
        </button>
      ),
    },
  ];

  const notificationContent = (
    <div className="w-72 max-h-80 overflow-y-auto text-xs">
      <div className="flex items-center justify-between pb-2 border-b border-gray-100 mb-2">
        <span className="font-medium uppercase tracking-wide text-gray-500">Updates</span>
        <span className="text-[#7F3834] font-medium cursor-pointer">Clear</span>
      </div>
      <div className="space-y-2">
        <div className="p-2 bg-emerald-50 rounded border-l-2 border-emerald-600">
          <p className="font-semibold text-gray-800">Order Dispatched</p>
          <p className="text-gray-500">Your order #FAH-8941 is on its way to Dhanmondi.</p>
          <span className="text-[10px] text-gray-400 mt-1 block">2 hours ago</span>
        </div>
      </div>
    </div>
  );

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#EDE8DF]">
      {/* Brand Logo Header */}
      <div className="flex items-center justify-between py-4 px-5 border-b border-[#dfd6c8] bg-[#EDE8DF]">
        <Link
          href="/"
          onClick={() => isMobile && setMobileDrawerOpen(false)}
          className="flex items-center"
        >
          <Image
            className="w-[125px] h-auto object-contain"
            src={logo}
            alt="Fahzee Logo"
            priority
          />
        </Link>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(false)}
            className="p-1.5 rounded-xs hover:bg-black/5 text-gray-600 transition"
          >
            <CloseOutlined className="text-base" />
          </button>
        )}
      </div>

      {/* Customer Quick Profile Card */}
      <div className="p-4 mx-3 my-2 rounded-xs bg-white/70 border border-[#dfd6c8] flex items-center gap-3">
        <Avatar
          style={{ backgroundColor: "#7F3834" }}
          size={42}
          className="font-bold flex-shrink-0 !rounded-xs"
        >
          {userName.slice(0, 2).toUpperCase()}
        </Avatar>
        <div className="min-w-0">
          <p className="font-bold text-gray-800 text-xs truncate">
            {userName}
          </p>
          <span className="inline-block text-[10px] font-semibold text-[#7F3834] bg-[#F5EDEC] px-1.5 py-0.5 rounded-xs">
            {initialUserProfile.membershipTier} Member
          </span>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 py-2 overflow-y-auto no-scrollbar">
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={navItems}
          style={{
            backgroundColor: "#EDE8DF",
            borderRight: 0,
          }}
          inlineIndent={16}
          className="fahzee-admin-menu"
          onClick={() => isMobile && setMobileDrawerOpen(false)}
        />
      </div>

      {/* Back to Shop Link */}
      <div className="p-4 border-t border-[#dfd6c8] bg-[#EDE8DF] space-y-2">
        <Link
          href="/"
          className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xs bg-white/80 hover:bg-white text-xs font-semibold text-[#7F3834] transition border border-[#d8cdbd] shadow-sm"
        >
          <LuStore className="text-sm" />
          <span>Continue Shopping</span>
        </Link>
      </div>
    </div>
  );

  return (
    <Layout className="h-screen overflow-hidden bg-[#F9F3F0]">
      {/* Fixed Desktop Sidebar */}
      <Sider
        width={250}
        className="!hidden lg:!block fixed left-0 top-0 bottom-0 h-screen z-40 border-r border-[#E2DAD0] !bg-[#EDE8DF]"
        theme="light"
        collapsed={false}
      >
        {renderSidebarContent(false)}
      </Sider>

      {/* Mobile Drawer */}
      <Drawer
        placement="left"
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        closable={false}
        width={260}
        styles={{
          body: { padding: 0, backgroundColor: "#EDE8DF", height: "100%" },
          header: { display: "none" },
        }}
        className="lg:hidden"
      >
        {renderSidebarContent(true)}
      </Drawer>

      {/* Main Viewport */}
      <Layout className="h-screen flex flex-col overflow-hidden bg-[#F9F3F0] lg:ml-[250px] w-full">
        {/* Fixed Header */}
        <Header className="!bg-white !px-4 sm:!px-6 !h-16 flex items-center justify-between border-b border-gray-200 fixed top-0 right-0 left-0 lg:left-[250px] z-30 shadow-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xs hover:bg-gray-100 text-gray-700 transition"
              aria-label="Toggle user navigation"
            >
              <MenuOutlined className="text-xl" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-800 tracking-tight">
                My Account
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">
                Manage your orders, profile details and shipping addresses
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/shop"
              className="hidden md:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xs border border-gray-200 hover:border-[#7F3834] text-gray-600 hover:text-[#7F3834] transition bg-gray-50/50"
            >
              <LuStore />
              <span>Explore Boutique</span>
            </Link>

            <Popover
              content={notificationContent}
              title={<span className="font-semibold text-gray-800 text-xs">Account Alerts</span>}
              trigger="click"
              placement="bottomRight"
            >
              <button
                type="button"
                className="relative p-2 rounded-xs hover:bg-gray-100 text-gray-600 transition"
              >
                <Badge count={1} size="small" offset={[-2, 2]} color="#7F3834">
                  <BellOutlined className="text-xl" />
                </Badge>
              </button>
            </Popover>

            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
              <div className="flex items-center gap-2 cursor-pointer p-1 rounded-xs hover:bg-gray-50 transition">
                <Avatar
                  style={{ backgroundColor: "#7F3834", verticalAlign: "middle" }}
                  size="default"
                  className="font-medium !rounded-xs"
                >
                  {userName.slice(0, 2).toUpperCase()}
                </Avatar>
                <div className="hidden sm:block text-left text-xs">
                  <p className="font-semibold text-gray-800 leading-tight">
                    {userName}
                  </p>
                  <p className="text-gray-400 text-[10px]">
                    Tahzee Member
                  </p>
                </div>
              </div>
            </Dropdown>
          </div>
        </Header>

        {/* Scrollable Content Body */}
        <Content className="pt-20 px-4 sm:px-6 lg:px-8 pb-8 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="max-w-6xl mx-auto w-full">
            {children}
          </div>
        </Content>

        {/* Footer */}
        <Footer className="!bg-white !py-3.5 !px-6 border-t border-gray-200 text-xs text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-2 flex-shrink-0 z-20">
          <span>&copy; {new Date().getFullYear()} Tahzee. All rights reserved.</span>
          <span className="text-gray-400">Customer Support: +880 1700 000000</span>
        </Footer>
      </Layout>
    </Layout>
  );
}
