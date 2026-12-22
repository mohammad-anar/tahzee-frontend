"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductCard, { ApiProduct } from "@/components/shared/ProductCard";
import { useGetProductsQuery } from "@/redux/service/ecommerceApi";

export default function ProductTabs() {
  const { data: productsRes, isLoading } = useGetProductsQuery({
    page: 1,
    limit: 10,
  });

  const products: ApiProduct[] = productsRes?.data || [];

  return (
    <section className="py-14 bg-background">
      <div className="container">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-2">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-content uppercase">
            Shop
          </h2>
          <p className="text-sm sm:text-base text-content-muted">
            Explore our curated collection of signature three-piece, two-piece,
            and contemporary women&apos;s wear crafted for everyday elegance.
          </p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="aspect-[3/4] rounded-lg bg-background-surface animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 text-content-muted">
            No products available yet.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            {products.slice(0, 10).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-10 flex justify-center">
          <Link href="/shop">
            <Button
              size="lg"
              variant="outline"
              className="gap-2 px-8 border-primary text-primary hover:bg-primary hover:text-primary-fg"
            >
              View All Products
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
