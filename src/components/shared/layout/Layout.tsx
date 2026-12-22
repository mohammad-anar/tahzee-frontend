/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { ReactNode, useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { io, Socket } from "socket.io-client";
import { toast } from "sonner";
import { logout } from "@/redux/features/auth";
import { BACKEND_BASE_URL, baseApi } from "@/redux/api/baseApi";
import logo from "@/assets/logo/logo.png";
import {
  MenuOutlined,
  BellOutlined,
  LogoutOutlined,
  UserOutlined,
  GlobalOutlined,
  CloseOutlined,
} from "@ant-design/icons";
import type { MenuProps } from "antd";
import { Layout, Menu, Badge, Dropdown, Avatar, Popover, Drawer } from "antd";
import Image from "next/image";
import Link from "next/link";

const { Header, Content, Footer, Sider } = Layout;

export type MenuItem = Required<MenuProps>["items"][number];

export function getItem(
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

interface AdminLayoutProps {
  children: ReactNode;
  menu: MenuItem[];
}

interface AdminNotification {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  createdAt: string;
  read: boolean;
}

const ADMIN_NOTIF_KEY = "tahzee_admin_notifications";

const AdminLayout: React.FC<AdminLayoutProps> = ({ children, menu }) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState<boolean>(false);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();

  // Match root or nested keys
  const getSelectedKey = () => {
    if (!pathname) return "/dashboard";
    if (pathname.startsWith("/dashboard/products")) return "/dashboard/products";
    if (pathname.startsWith("/dashboard/orders")) return "/dashboard/orders";
    if (pathname.startsWith("/dashboard/categories")) return "/dashboard/categories";
    if (pathname.startsWith("/dashboard/customers")) return "/dashboard/customers";
    if (pathname.startsWith("/dashboard/banners")) return "/dashboard/banners";
    if (pathname.startsWith("/dashboard/reviews")) return "/dashboard/reviews";
    if (pathname.startsWith("/dashboard/settings")) return "/dashboard/settings";
    return "/dashboard";
  };

  const [selectedKey, setSelectedKey] = useState<string>(getSelectedKey());

  useEffect(() => {
    try {
      const saved = localStorage.getItem(ADMIN_NOTIF_KEY);
      if (saved) setNotifications(JSON.parse(saved));
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    const socket: Socket = io(BACKEND_BASE_URL, {
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      socket.emit("join_room", "admins");
    });

    socket.on(
      "new_order",
      (payload: Omit<AdminNotification, "read">) => {
        const nextItem: AdminNotification = { ...payload, read: false };
        setNotifications((prev) => {
          const updated = [
            nextItem,
            ...prev.filter((n) => n.id !== payload.id),
          ].slice(0, 30);
          try {
            localStorage.setItem(ADMIN_NOTIF_KEY, JSON.stringify(updated));
          } catch {
            // ignore
          }
          return updated;
        });

        toast.success(
          `New Order #${payload.orderNumber} from ${payload.customerName} (৳${payload.totalAmount})`,
        );

        dispatch(baseApi.util.invalidateTags(["orders", "settings"]));
      },
    );

    return () => {
      socket.emit("leave_room", "admins");
      socket.disconnect();
    };
  }, [dispatch]);

  const markAllRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      try {
        localStorage.setItem(ADMIN_NOTIF_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const clearNotifications = () => {
    setNotifications([]);
    try {
      localStorage.removeItem(ADMIN_NOTIF_KEY);
    } catch {
      // ignore
    }
  };

  const handleNotificationClick = (id: string) => {
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      try {
        localStorage.setItem(ADMIN_NOTIF_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
    router.push("/dashboard/orders");
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    setSelectedKey(getSelectedKey());
    // Auto-close drawer on route change
    setMobileDrawerOpen(false);
  }, [pathname]);

  const userMenuItems: MenuProps["items"] = [
    {
      key: "profile",
      label: (
        <div className="px-2 py-1">
          <p className="font-semibold text-gray-800 text-sm">Tahzee Admin</p>
          <p className="text-xs text-gray-500">admin@tahzee.com</p>
        </div>
      ),
    },
    {
      type: "divider",
    },
    {
      key: "settings",
      icon: <UserOutlined />,
      label: <Link href="/dashboard/settings">Account Settings</Link>,
    },
    {
      key: "store",
      icon: <GlobalOutlined />,
      label: <Link href="/" target="_blank">Visit Storefront</Link>,
    },
    {
      type: "divider",
    },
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
    <div className="w-80 max-h-80 overflow-y-auto">
      <div className="flex items-center justify-between pb-2 border-b border-gray-100 mb-2">
        <span className="font-medium text-xs uppercase tracking-wide text-gray-500">
          Notifications ({unreadCount})
        </span>
        <div className="flex items-center gap-3">
          {notifications.length > 0 && (
            <>
              <button
                type="button"
                onClick={markAllRead}
                className="text-xs text-[#7F3834] font-medium cursor-pointer hover:underline"
              >
                Mark all read
              </button>
              <button
                type="button"
                onClick={clearNotifications}
                className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
              >
                Clear
              </button>
            </>
          )}
        </div>
      </div>
      {notifications.length === 0 ? (
        <p className="text-xs text-gray-400 py-6 text-center">
          No order notifications yet.
        </p>
      ) : (
        <div className="space-y-2 text-xs">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => handleNotificationClick(n.id)}
              className={`w-full text-left p-2.5 rounded border-l-2 transition cursor-pointer ${
                n.read
                  ? "bg-gray-50 border-gray-300"
                  : "bg-amber-50 border-amber-500"
              }`}
            >
              <p className="font-semibold text-gray-800">
                New Order #{n.orderNumber}
              </p>
              <p className="text-gray-600">
                {n.customerName} ({n.customerPhone}) — ৳
                {n.totalAmount.toLocaleString()}
              </p>
              <span className="text-[10px] text-gray-400 mt-1 block">
                {new Date(n.createdAt).toLocaleString()}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );

  // Common Sidebar Navigation Content
  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#EDE8DF]">
      {/* Brand Logo Header */}
      <div className="flex items-center justify-between py-4 px-5 border-b border-[#dfd6c8] bg-[#EDE8DF]">
        <Link
          href="/dashboard"
          onClick={() => isMobile && setMobileDrawerOpen(false)}
          className="flex items-center"
        >
          <Image
            className="w-[125px] h-auto object-contain"
            src={logo}
            alt="Tahzee Logo"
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

      {/* Navigation Links */}
      <div className="flex-1 py-3 overflow-y-auto no-scrollbar">
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menu}
          style={{
            backgroundColor: "#EDE8DF",
            borderRight: 0,
          }}
          inlineIndent={16}
          className="fahzee-admin-menu"
          onClick={() => isMobile && setMobileDrawerOpen(false)}
        />
      </div>

      {/* Bottom Store Link */}
      <div className="p-4 border-t border-[#dfd6c8] bg-[#EDE8DF]">
        <Link
          href="/"
          target="_blank"
          className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xs bg-white/80 hover:bg-white text-xs font-semibold text-[#7F3834] transition border border-[#d8cdbd] shadow-sm"
        >
          <GlobalOutlined />
          <span>View Online Store</span>
        </Link>
      </div>
    </div>
  );

  return (
    <Layout className="h-screen overflow-hidden bg-[#F9F3F0]">
      {/* ── Fixed Desktop Sidebar ──────────────────────────────── */}
      <Sider
        width={250}
        className="!hidden lg:!block fixed left-0 top-0 bottom-0 h-screen z-40 border-r border-[#E2DAD0] !bg-[#EDE8DF]"
        theme="light"
        collapsed={false}
      >
        {renderSidebarContent(false)}
      </Sider>

      {/* ── Mobile Sliding Drawer ──────────────────────────────── */}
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

      {/* ── Main Viewport (Fixed Navbar + Scrollable Body) ────────── */}
      <Layout className="h-screen flex flex-col overflow-hidden bg-[#F9F3F0] lg:ml-[250px] w-full">
        {/* Fixed Navbar / Header */}
        <Header className="!bg-white !px-4 sm:!px-6 !h-16 flex items-center justify-between border-b border-gray-200 fixed top-0 right-0 left-0 lg:left-[250px] z-30 shadow-sm flex-shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              className="lg:hidden p-2 rounded-xs hover:bg-gray-100 text-gray-700 transition"
              aria-label="Open mobile navigation drawer"
            >
              <MenuOutlined className="text-xl" />
            </button>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-gray-800 tracking-tight">
                Tahzee Admin Console
              </h1>
              <p className="text-xs text-gray-500 hidden sm:block">
                Manage your catalog, orders, and store operations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-4">
            {/* View Store (Desktop) */}
            <Link
              href="/"
              target="_blank"
              className="hidden md:flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xs border border-gray-200 hover:border-[#7F3834] text-gray-600 hover:text-[#7F3834] transition bg-gray-50/50"
            >
              <GlobalOutlined />
              <span>Live Store</span>
            </Link>

            {/* Notifications */}
            <Popover
              content={notificationContent}
              title={<span className="font-semibold text-gray-800">Alerts</span>}
              trigger="click"
              placement="bottomRight"
            >
              <button
                type="button"
                className="relative p-2 rounded-xs hover:bg-gray-100 text-gray-600 transition"
              >
                <Badge count={unreadCount} size="small" offset={[-2, 2]} color="#7F3834">
                  <BellOutlined className="text-xl" />
                </Badge>
              </button>
            </Popover>

            {/* User Profile Dropdown */}
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" arrow>
              <div className="flex items-center gap-2 cursor-pointer p-1 rounded-xs hover:bg-gray-50 transition">
                <Avatar
                  style={{ backgroundColor: "#7F3834", verticalAlign: "middle" }}
                  size="default"
                  className="font-medium !rounded-xs"
                >
                  TZ
                </Avatar>
                <div className="hidden sm:block text-left text-xs">
                  <p className="font-semibold text-gray-800 leading-tight">Admin</p>
                  <p className="text-gray-400 text-[10px]">Super Admin</p>
                </div>
              </div>
            </Dropdown>
          </div>
        </Header>

        {/* Scrollable Content Body with top padding for fixed header (pt-16) */}
        <Content className="pt-20 px-4 sm:px-6 lg:px-8 pb-8 flex-1 overflow-y-auto overflow-x-hidden">
          <div className="max-w-7xl mx-auto w-full">
            {children}
          </div>
        </Content>

        {/* Footer */}
        <Footer className="!bg-white !py-3.5 !px-6 border-t border-gray-200 text-xs text-gray-500 flex flex-col sm:flex-row items-center justify-between gap-2 flex-shrink-0 z-20">
          <span>&copy; {new Date().getFullYear()} Tahzee. All rights reserved.</span>
          <span className="text-gray-400">Admin Dashboard v1.0.0</span>
        </Footer>
      </Layout>
    </Layout>
  );
};

export default AdminLayout;
