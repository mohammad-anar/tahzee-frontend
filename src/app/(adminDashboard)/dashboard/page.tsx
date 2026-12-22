"use client";

import Link from "next/link";
import { DollarSign, ShoppingCart, Users, Package } from "lucide-react";
import {
  useGetAdminAnalyticsQuery,
  useUpdateOrderStatusMutation,
} from "@/redux/service/ecommerceApi";
import { toast } from "sonner";

interface ChartPoint {
  date: string;
  revenue: number;
  orders: number;
}

interface PendingOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  totalAmount: number;
  status: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const { data: analyticsRes, isLoading } = useGetAdminAnalyticsQuery();
  const [updateStatus] = useUpdateOrderStatusMutation();

  const stats = analyticsRes?.data?.stats;
  const chartData: ChartPoint[] = analyticsRes?.data?.chartData || [];
  const statusBreakdown: Array<{ status: string; count: number }> =
    analyticsRes?.data?.statusBreakdown || [];
  const pendingOrders: PendingOrder[] =
    analyticsRes?.data?.pendingOrders || [];

  const maxRevenue = Math.max(1, ...chartData.map((d) => d.revenue));

  const handleQuickConfirm = async (id: string, status: string) => {
    try {
      await updateStatus({ id, status }).unwrap();
      toast.success(`Order marked as ${status}`);
    } catch {
      toast.error("Failed to update order status");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-gray-100 animate-pulse" />
          ))}
        </div>
        <div className="h-72 rounded-xl bg-gray-100 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
        <p className="text-sm text-gray-500">
          Store performance, analytics, and pending orders
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Total Revenue
            </p>
            <p className="text-2xl font-bold text-gray-900">
              ৳{(stats?.totalRevenue ?? 0).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Total Orders
            </p>
            <p className="text-2xl font-bold text-gray-900">
              {stats?.totalOrders ?? 0}
            </p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-purple-50 text-purple-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Customers
            </p>
            <p className="text-2xl font-bold text-gray-900">
              {stats?.totalCustomers ?? 0}
            </p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-amber-50 text-amber-600">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Products
            </p>
            <p className="text-2xl font-bold text-gray-900">
              {stats?.totalProducts ?? 0}
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Chart + Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-gray-900">
            Revenue Analytics (Last 30 Days)
          </h2>
          {chartData.length === 0 ? (
            <div className="h-52 flex items-center justify-center text-sm text-gray-400">
              No revenue data in the last 30 days yet.
            </div>
          ) : (
            <div className="h-52 flex items-end gap-2 pt-4 border-b border-gray-200 overflow-x-auto">
              {chartData.map((point) => {
                const heightPct = Math.max(
                  8,
                  Math.round((point.revenue / maxRevenue) * 100),
                );
                return (
                  <div
                    key={point.date}
                    className="flex-1 min-w-[28px] flex flex-col items-center gap-1 group"
                  >
                    <span className="text-[10px] text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity">
                      ৳{point.revenue}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[32px] bg-[#7F3834] rounded-t transition-all hover:opacity-80"
                      title={`${point.date}: ৳${point.revenue} (${point.orders} orders)`}
                    />
                    <span className="text-[10px] text-gray-400">
                      {point.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
          <h2 className="text-base font-bold text-gray-900">
            Orders by Status
          </h2>
          {statusBreakdown.length === 0 ? (
            <p className="text-sm text-gray-400">No orders yet.</p>
          ) : (
            <div className="space-y-3">
              {statusBreakdown.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between text-sm border-b border-gray-100 pb-2"
                >
                  <span className="font-medium text-gray-700">
                    {item.status}
                  </span>
                  <span className="font-bold text-gray-900">{item.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bottom: Pending Orders */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">
            Pending Orders ({pendingOrders.length})
          </h2>
          <Link
            href="/dashboard/orders"
            className="text-sm font-medium text-[#7F3834] hover:underline"
          >
            Manage All Orders →
          </Link>
        </div>

        {pendingOrders.length === 0 ? (
          <p className="text-sm text-gray-500 py-6 text-center">
            No pending orders right now.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3 text-right">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pendingOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-semibold">{o.orderNumber}</td>
                    <td className="px-4 py-3">{o.customerName}</td>
                    <td className="px-4 py-3">{o.customerPhone}</td>
                    <td className="px-4 py-3 font-bold">
                      ৳{o.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(o.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleQuickConfirm(o.id, "CONFIRMED")}
                        className="px-2.5 py-1 text-xs rounded bg-emerald-600 text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickConfirm(o.id, "CANCELED")}
                        className="px-2.5 py-1 text-xs rounded bg-red-600 text-white hover:bg-red-700 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
