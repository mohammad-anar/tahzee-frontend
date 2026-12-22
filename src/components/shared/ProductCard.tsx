"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { getImageUrl } from "@/redux/api/baseApi";
import { useWishlist } from "@/context/WishlistContext";

export interface ApiProduct {
  id: string;
  title: string;
  slug: string;
  description?: string;
  price: number;
  discountPercent?: number;
  discountPrice?: number | null;
  primaryImage1: string;
  primaryImage2: string;
  galleryImages?: string[];
  soldCount?: number;
  isActive?: boolean;
  category?: { id: string; name: string; slug: string };
  subCategory?: { id: string; name: string; slug: string } | null;
  sizes?: Array<{
    id: string;
    size: string;
    stock: number;
    isSoldOut: boolean;
  }>;
}

export default function ProductCard({ product }: { product: ApiProduct }) {
  const [hovered, setHovered] = useState(false);
  const { isInWishlist, toggleWishlist } = useWishlist();
  const wishlisted = isInWishlist(product.id);

  const hasDiscount =
    Boolean(product.discountPercent && product.discountPercent > 0) &&
    product.discountPrice !== null &&
    product.discountPrice !== undefined;

  const img1 = getImageUrl(product.primaryImage1);
  const img2 = getImageUrl(product.primaryImage2 || product.primaryImage1);

  return (
    <div
      className="group relative flex flex-col bg-background border border-border rounded-lg overflow-hidden shadow-xs hover:shadow-md transition-all duration-300"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Image area: strictly first 2 images only */}
      <Link
        href={`/products/${product.slug || product.id}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-background-surface block"
      >
        <img
          src={img1}
          alt={product.title}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            hovered && img2 !== img1 ? "opacity-0" : "opacity-100"
          }`}
        />
        {img2 !== img1 && (
          <img
            src={img2}
            alt={`${product.title} alternate`}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              hovered ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {hasDiscount && (
          <span className="absolute top-2.5 left-2.5 bg-red-600 text-white text-[11px] font-bold px-2 py-0.5 rounded">
            -{product.discountPercent}%
          </span>
        )}
      </Link>

      {/* Wishlist button */}
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          toggleWishlist({
            id: product.id,
            slug: product.slug,
            title: product.title,
            price: product.price,
            discountPrice: product.discountPrice,
            discountPercent: product.discountPercent,
            primaryImage1: product.primaryImage1,
          });
        }}
        aria-label="Toggle wishlist"
        className={`absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 shadow-sm transition-colors cursor-pointer ${
          wishlisted ? "text-red-500" : "text-gray-600 hover:text-red-500"
        }`}
      >
        <Heart className={`w-4 h-4 ${wishlisted ? "fill-red-500" : ""}`} />
      </button>

      {/* Product Info */}
      <div className="p-3.5 flex flex-col gap-2 flex-1 justify-between">
        <div className="space-y-1.5">
          <Link href={`/products/${product.slug || product.id}`}>
            <h3 className="text-sm font-semibold text-content line-clamp-2 hover:text-primary transition-colors">
              {product.title}
            </h3>
          </Link>

          {product.sizes && product.sizes.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              {product.sizes.map((s) => {
                const soldOut = s.isSoldOut || s.stock <= 0;
                return (
                  <span
                    key={s.id}
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                      soldOut
                        ? "border-border text-content-muted line-through opacity-55"
                        : "border-border bg-background-surface text-content"
                    }`}
                  >
                    {s.size}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mt-1">
          {hasDiscount ? (
            <>
              <span className="text-base font-bold text-primary">
                ৳{product.discountPrice?.toLocaleString()}
              </span>
              <span className="text-xs text-content-muted line-through">
                ৳{product.price.toLocaleString()}
              </span>
            </>
          ) : (
            <span className="text-base font-bold text-primary">
              ৳{product.price.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
