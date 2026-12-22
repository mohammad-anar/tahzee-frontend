"use client";

import Link from "next/link";
import { getImageUrl } from "@/redux/api/baseApi";
import {
  useGetCategoriesQuery,
  useGetTopSellingProductsQuery,
} from "@/redux/service/ecommerceApi";
import { ApiProduct } from "@/components/shared/ProductCard";

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  subCategories?: Array<{ id: string; name: string; slug: string }>;
}

interface ShopSidebarProps {
  selectedCategory: string;
  selectedSubCategory: string;
  onSelectCategory: (slug: string) => void;
  onSelectSubCategory: (slug: string) => void;
}

export default function ShopSidebar({
  selectedCategory,
  selectedSubCategory,
  onSelectCategory,
  onSelectSubCategory,
}: ShopSidebarProps) {
  const { data: catRes } = useGetCategoriesQuery(false);
  const { data: topRes } = useGetTopSellingProductsQuery(3);

  const categories: CategoryItem[] = catRes?.data || [];
  const topSelling: ApiProduct[] = topRes?.data || [];

  return (
    <aside className="w-full lg:w-64 shrink-0 space-y-6">
      {/* Category & SubCategory Filter */}
      <div className="border border-border rounded-lg p-4 bg-background space-y-4">
        <div className="flex items-center justify-between border-b border-border pb-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-content">
            Categories
          </h3>
          {(selectedCategory || selectedSubCategory) && (
            <button
              type="button"
              onClick={() => {
                onSelectCategory("");
                onSelectSubCategory("");
              }}
              className="text-xs text-primary hover:underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        <div className="space-y-3">
          <button
            type="button"
            onClick={() => {
              onSelectCategory("");
              onSelectSubCategory("");
            }}
            className={`block w-full text-left text-sm font-medium transition-colors cursor-pointer ${
              !selectedCategory && !selectedSubCategory
                ? "text-primary font-bold"
                : "text-content hover:text-primary"
            }`}
          >
            All Products
          </button>

          {categories.map((cat) => {
            const isCatActive = selectedCategory === cat.slug;
            return (
              <div key={cat.id} className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory(isCatActive ? "" : cat.slug);
                    onSelectSubCategory("");
                  }}
                  className={`block w-full text-left text-sm font-semibold transition-colors cursor-pointer ${
                    isCatActive
                      ? "text-primary"
                      : "text-content hover:text-primary"
                  }`}
                >
                  {cat.name}
                </button>

                {cat.subCategories && cat.subCategories.length > 0 && (
                  <div className="pl-3 border-l border-border space-y-1">
                    {cat.subCategories.map((sub) => {
                      const isSubActive = selectedSubCategory === sub.slug;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => {
                            onSelectCategory(cat.slug);
                            onSelectSubCategory(isSubActive ? "" : sub.slug);
                          }}
                          className={`block w-full text-left text-xs py-0.5 transition-colors cursor-pointer ${
                            isSubActive
                              ? "text-primary font-bold"
                              : "text-content-muted hover:text-primary"
                          }`}
                        >
                          {sub.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Selling Products (3 items) */}
      <div className="border border-border rounded-lg p-4 bg-background space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-content border-b border-border pb-2">
          Top Selling
        </h3>

        {topSelling.length === 0 ? (
          <p className="text-xs text-content-muted">No top selling items yet.</p>
        ) : (
          <div className="space-y-3">
            {topSelling.slice(0, 3).map((item) => {
              const displayPrice = item.discountPrice ?? item.price;
              return (
                <Link
                  key={item.id}
                  href={`/products/${item.slug || item.id}`}
                  className="flex items-center gap-3 group"
                >
                  <img
                    src={getImageUrl(item.primaryImage1)}
                    alt={item.title}
                    className="w-14 h-16 object-cover rounded border border-border shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-content group-hover:text-primary line-clamp-2">
                      {item.title}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-xs font-bold text-primary">
                        ৳{displayPrice.toLocaleString()}
                      </span>
                      {item.discountPrice && (
                        <span className="text-[11px] text-content-muted line-through">
                          ৳{item.price.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
