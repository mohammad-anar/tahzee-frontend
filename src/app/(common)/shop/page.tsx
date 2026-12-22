import { Suspense } from "react";
import ShopContent from "@/components/pages/shop/ShopContent";

export const metadata = {
  title: "Shop All Collections",
  description:
    "Browse Tahzee's luxury three-piece, two-piece, one-piece, and festive women's clothing collections.",
  alternates: {
    canonical: "/shop",
  },
};

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="container py-10">Loading shop...</div>}>
      <ShopContent initialCategory="" pageTitle="Shop" />
    </Suspense>
  );
}
