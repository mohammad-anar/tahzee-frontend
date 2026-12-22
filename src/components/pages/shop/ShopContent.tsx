"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ShopSidebar from "./ShopSidebar";
import ProductCard, { ApiProduct } from "@/components/shared/ProductCard";
import { useGetProductsQuery } from "@/redux/service/ecommerceApi";
import { Button } from "@/components/ui/button";

export default function ShopContent({
  initialCategory: propCategory = "",
  pageTitle = "Shop",
}: {
  initialCategory?: string;
  pageTitle?: string;
} = {}) {
  const normalizeCat = (val: string | null) =>
    !val || val === "all" ? "" : val;

  const searchParams = useSearchParams();
  const initialCategory =
    normalizeCat(searchParams.get("category")) || normalizeCat(propCategory);
  const initialSubCategory = searchParams.get("subCategory") || "";

  const [category, setCategory] = useState(initialCategory);
  const [subCategory, setSubCategory] = useState(initialSubCategory);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setCategory(
      normalizeCat(searchParams.get("category")) || normalizeCat(propCategory),
    );
    setSubCategory(searchParams.get("subCategory") || "");
    setPage(1);
  }, [searchParams, propCategory]);

  const { data: productsRes, isLoading } = useGetProductsQuery({
    category: category || undefined,
    subCategory: subCategory || undefined,
    sort,
    page,
    limit: 10,
  });

  const products: ApiProduct[] = productsRes?.data || [];
  const total: number = productsRes?.pagination?.total || 0;
  const totalPage: number = productsRes?.pagination?.totalPage || 1;

  return (
    <div className="container py-10">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Sidebar: Category, SubCategory, Top 3 Selling */}
        <ShopSidebar
          selectedCategory={category}
          selectedSubCategory={subCategory}
          onSelectCategory={(slug) => {
            setCategory(slug);
            setPage(1);
          }}
          onSelectSubCategory={(slug) => {
            setSubCategory(slug);
            setPage(1);
          }}
        />

        {/* Right Product Area */}
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-3 border-b border-border">
            <div>
              <h1 className="text-xl font-bold text-content uppercase">{pageTitle}</h1>
              <p className="text-xs text-content-muted">
                Showing {products.length} of {total} products
              </p>
            </div>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="text-sm border border-border rounded-md px-3 py-1.5 bg-background text-content"
            >
              <option value="newest">Newest First</option>
              <option value="top_selling">Top Selling</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-[3/4] rounded-lg bg-background-surface animate-pulse"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-16 border border-border rounded-lg bg-background-surface">
              <p className="text-content-muted">
                No products found matching your filter.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Hide pagination bar when total products <= 10 */}
          {total > 10 && totalPage > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              {Array.from({ length: totalPage }).map((_, idx) => {
                const p = idx + 1;
                return (
                  <Button
                    key={p}
                    size="sm"
                    variant={page === p ? "default" : "outline"}
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </Button>
                );
              })}
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPage}
                onClick={() => setPage((p) => Math.min(totalPage, p + 1))}
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
