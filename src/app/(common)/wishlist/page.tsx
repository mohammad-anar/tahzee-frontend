"use client";

import Link from "next/link";
import { Trash2 } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { getImageUrl } from "@/redux/api/baseApi";
import { Button } from "@/components/ui/button";

export default function WishlistPage() {
  const { wishlist, removeFromWishlist } = useWishlist();

  return (
    <div className="container py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-content mb-8 uppercase">
        My Wishlist ({wishlist.length})
      </h1>

      {wishlist.length === 0 ? (
        <div className="text-center py-16 border border-border rounded-lg bg-background-surface space-y-4">
          <p className="text-content-muted">Your wishlist is currently empty.</p>
          <Link href="/shop">
            <Button>Explore Shop</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
          {wishlist.map((item) => {
            const title = item.title || item.name || "Product";
            const img = getImageUrl(item.primaryImage1 || item.image);
            const displayPrice = item.discountPrice ?? item.price;

            return (
              <div
                key={item.id}
                className="border border-border rounded-lg overflow-hidden bg-background flex flex-col justify-between"
              >
                <Link
                  href={`/products/${item.slug || item.id}`}
                  className="aspect-[3/4] block overflow-hidden bg-background-surface"
                >
                  <img
                    src={img}
                    alt={title}
                    className="w-full h-full object-cover"
                  />
                </Link>
                <div className="p-4 space-y-3">
                  <Link href={`/products/${item.slug || item.id}`}>
                    <h3 className="text-sm font-semibold text-content line-clamp-2 hover:text-primary">
                      {title}
                    </h3>
                  </Link>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary">
                      ৳{displayPrice.toLocaleString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item.id)}
                      className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                      aria-label="Remove from wishlist"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
