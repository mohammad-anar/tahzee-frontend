"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useCancelMyOrderMutation,
  useCreateReviewMutation,
  useGetMyOrdersQuery,
} from "@/redux/service/ecommerceApi";

interface OrderItem {
  id: string;
  productId: string;
  title: string;
  size: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface OrderRecord {
  id: string;
  orderNumber: string;
  status: string;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  shippingAddress: string;
  createdAt: string;
  items: OrderItem[];
}

export default function UserOrdersPage() {
  const { data: ordersRes, isLoading } = useGetMyOrdersQuery();
  const [cancelOrder, { isLoading: canceling }] = useCancelMyOrderMutation();
  const [createReview, { isLoading: reviewing }] = useCreateReviewMutation();

  const orders: OrderRecord[] = ordersRes?.data || [];

  const [reviewTarget, setReviewTarget] = useState<{
    orderId: string;
    productId: string;
    title: string;
  } | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const handleCancel = async (orderId: string) => {
    try {
      await cancelOrder(orderId).unwrap();
      toast.success("Order canceled");
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Could not cancel order",
      );
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewTarget || !comment.trim()) return;
    try {
      await createReview({
        productId: reviewTarget.productId,
        orderId: reviewTarget.orderId,
        rating,
        comment: comment.trim(),
      }).unwrap();
      toast.success("Review submitted successfully!");
      setReviewTarget(null);
      setComment("");
      setRating(5);
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Failed to submit review",
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Order History</h1>
        <p className="text-sm text-gray-500">
          Manage your orders, cancel pending orders, or leave product reviews
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-white border border-gray-200 rounded-xl p-10 text-center text-gray-500">
          No orders placed yet.
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const canReview =
              order.status !== "CANCELED" && order.status !== "RETURNED";
            return (
              <div
                key={order.id}
                className="bg-white border border-gray-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                  <div>
                    <span className="font-bold text-gray-900">
                      #{order.orderNumber}
                    </span>
                    <span className="text-xs text-gray-500 ml-3">
                      {new Date(order.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-800">
                      {order.status}
                    </span>
                    <span className="font-bold text-primary">
                      ৳{order.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-2 text-sm py-1"
                    >
                      <div>
                        <span className="font-medium text-gray-800">
                          {item.title}
                        </span>
                        <span className="text-xs text-gray-500 ml-2">
                          (Size: {item.size} × {item.quantity})
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-medium">
                          ৳{item.totalPrice.toLocaleString()}
                        </span>
                        {canReview && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setReviewTarget({
                                orderId: order.id,
                                productId: item.productId,
                                title: item.title,
                              })
                            }
                          >
                            Write Review
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-3 text-xs text-gray-500">
                  <span>
                    Delivery: ৳{order.deliveryCharge} | Ship to:{" "}
                    {order.shippingAddress}
                  </span>
                  {order.status === "PENDING" && (
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={canceling}
                      onClick={() => handleCancel(order.id)}
                    >
                      Cancel Order
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">
              Review: {reviewTarget.title}
            </h3>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    className="cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        s <= rating
                          ? "fill-amber-500 text-amber-500"
                          : "text-gray-300"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Write your review..."
                className="w-full rounded-md border border-gray-300 p-3 text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setReviewTarget(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={reviewing}>
                  {reviewing ? "Submitting..." : "Submit"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
