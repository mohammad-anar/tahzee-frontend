"use client";

import Link from "next/link";
import { toast } from "sonner";
import { ShoppingBag, Clock, Wallet, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useCancelMyOrderMutation,
  useGetUserDashboardStatsQuery,
} from "@/redux/service/ecommerceApi";

interface OrderItem {
  id: string;
  title: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

interface OrderRecord {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  shippingAddress: string;
  items: OrderItem[];
}

export default function UserDashboardPage() {
  const { data: statsRes, isLoading } = useGetUserDashboardStatsQuery();
  const [cancelOrder, { isLoading: canceling }] = useCancelMyOrderMutation();

  const stats = statsRes?.data;
  const runningOrders: OrderRecord[] = stats?.runningOrders || [];

  const handleCancel = async (orderId: string) => {
    try {
      await cancelOrder(orderId).unwrap();
      toast.success("Order canceled successfully");
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Could not cancel order";
      toast.error(msg);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 rounded-xl bg-gray-100 animate-pulse" />
          ))}
        </div>
        <div className="h-64 rounded-xl bg-gray-100 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-sm text-gray-500">
            Track your running orders, expenses, and account activity
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/">
            <Button variant="outline" size="sm">
              Home
            </Button>
          </Link>
          <Link href="/shop">
            <Button size="sm">Continue Shopping</Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-amber-50 text-amber-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Running Orders
            </p>
            <p className="text-2xl font-bold text-gray-900">
              {stats?.runningOrdersCount ?? 0}
            </p>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-xl p-5 flex items-center gap-4">
          <div className="p-3 rounded-lg bg-blue-50 text-blue-600">
            <ShoppingBag className="w-6 h-6" />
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
          <div className="p-3 rounded-lg bg-emerald-50 text-emerald-600">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Total Expense
            </p>
            <p className="text-2xl font-bold text-gray-900">
              ৳{(stats?.totalExpense ?? 0).toLocaleString()}
            </p>
          </div>
        </div>
      </div>

      {/* Running Orders */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Running Orders</h2>
          <Link
            href="/profile/orders"
            className="text-sm font-medium text-primary hover:underline flex items-center gap-1"
          >
            View All History <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {runningOrders.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-sm">
            You have no running orders right now.
          </div>
        ) : (
          <div className="space-y-4">
            {runningOrders.map((order) => (
              <div
                key={order.id}
                className="border border-gray-200 rounded-lg p-4 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-2">
                  <div>
                    <span className="font-bold text-sm text-gray-900">
                      #{order.orderNumber}
                    </span>
                    <span className="text-xs text-gray-500 ml-3">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                      {order.status}
                    </span>
                    <span className="font-bold text-sm text-primary">
                      ৳{order.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-1 text-xs text-gray-600">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between">
                      <span>
                        {item.title} (Size: {item.size}) × {item.quantity}
                      </span>
                      <span>
                        ৳{(item.unitPrice * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <p className="text-xs text-gray-500 truncate max-w-md">
                    Ship to: {order.shippingAddress}
                  </p>
                  {order.status === "PENDING" && (
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={canceling}
                      onClick={() => handleCancel(order.id)}
                    >
                      Cancel Order
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
