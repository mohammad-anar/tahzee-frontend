"use client";

import { Star } from "lucide-react";
import { useGetHomeReviewsQuery } from "@/redux/service/ecommerceApi";

interface HomeReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user?: { firstName?: string | null; lastName?: string | null };
  product?: { title?: string; slug?: string };
}

export default function Testimonials() {
  const { data: reviewsRes } = useGetHomeReviewsQuery();
  const reviews: HomeReview[] = reviewsRes?.data || [];

  if (reviews.length === 0) {
    return null;
  }

  return (
    <section className="py-14 bg-background-surface">
      <div className="container">
        <div className="text-center max-w-xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold text-content uppercase">
            Customer Reviews
          </h2>
          <p className="text-sm text-content-muted">
            What our verified shoppers say about our quality and service.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review) => {
            const name =
              [review.user?.firstName, review.user?.lastName]
                .filter(Boolean)
                .join(" ") || "Verified Customer";
            return (
              <div
                key={review.id}
                className="bg-background border border-border rounded-xl p-6 shadow-xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-4 h-4 ${
                          idx < review.rating
                            ? "fill-amber-500 text-amber-500"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-content leading-relaxed">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <div className="border-t border-border pt-3 flex items-center justify-between text-xs text-content-muted">
                  <span className="font-semibold text-content">{name}</span>
                  {review.product?.title && (
                    <span className="truncate max-w-[160px]">
                      {review.product.title}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
