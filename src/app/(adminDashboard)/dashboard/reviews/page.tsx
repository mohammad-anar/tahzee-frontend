"use client";

import { toast } from "sonner";
import { Star, Trash2 } from "lucide-react";
import {
  useDeleteReviewMutation,
  useGetAdminReviewsQuery,
  useToggleReviewHomeVisibilityMutation,
} from "@/redux/service/ecommerceApi";

interface AdminReview {
  id: string;
  rating: number;
  comment: string;
  showOnHome: boolean;
  createdAt: string;
  user?: { firstName?: string | null; lastName?: string | null; phone?: string | null };
  product?: { title: string };
}

export default function AdminReviewsPage() {
  const { data: reviewsRes, isLoading } = useGetAdminReviewsQuery();
  const [toggleHome] = useToggleReviewHomeVisibilityMutation();
  const [deleteReview] = useDeleteReviewMutation();

  const reviews: AdminReview[] = reviewsRes?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Product Reviews</h1>
        <p className="text-sm text-gray-500">
          Choose which customer reviews appear on the Home Page Reviews section
        </p>
      </div>

      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-gray-400">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No reviews yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Comment</th>
                  <th className="px-4 py-3">Show on Home</th>
                  <th className="px-4 py-3 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {reviews.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-semibold">
                      {r.product?.title || "Product"}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {[r.user?.firstName, r.user?.lastName]
                        .filter(Boolean)
                        .join(" ") || r.user?.phone}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-amber-500" />
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3 max-w-md">{r.comment}</td>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={r.showOnHome}
                        onChange={() =>
                          toggleHome({ id: r.id, showOnHome: !r.showOnHome })
                            .unwrap()
                            .then(() =>
                              toast.success("Home visibility updated"),
                            )
                        }
                        className="cursor-pointer w-4 h-4"
                      />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          deleteReview(r.id)
                            .unwrap()
                            .then(() => toast.success("Review deleted"))
                        }
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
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
