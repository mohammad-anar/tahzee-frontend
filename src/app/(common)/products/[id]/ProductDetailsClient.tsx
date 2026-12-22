"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Thumbs } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/thumbs";
import { Minus, Plus, ShoppingBag, Zap, Star, Heart } from "lucide-react";
import { FaWhatsapp, FaFacebook, FaInstagram, FaTiktok } from "react-icons/fa6";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getImageUrl } from "@/redux/api/baseApi";
import {
  useCreateReviewMutation,
  useGetProductDetailQuery,
} from "@/redux/service/ecommerceApi";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { RootState } from "@/redux/store";
import ZoomableProductImage from "@/components/shared/ZoomableProductImage";

export default function ProductDetailsClient({ id }: { id: string }) {
  const router = useRouter();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const accessToken = useSelector((state: RootState) => state.auth?.accessToken);

  const { data: productRes, isLoading } = useGetProductDetailQuery(id);
  const [createReview, { isLoading: submittingReview }] =
    useCreateReviewMutation();

  const product = productRes?.data;

  const [thumbsSwiper, setThumbsSwiper] = useState<SwiperType | null>(null);
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  if (isLoading) {
    return (
      <div className="container py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="aspect-video bg-background-surface rounded-xl animate-pulse" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 bg-background-surface rounded animate-pulse" />
            <div className="h-6 w-1/3 bg-background-surface rounded animate-pulse" />
            <div className="h-32 w-full bg-background-surface rounded animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold">Product not found</h2>
        <Link href="/shop">
          <Button>Back to Shop</Button>
        </Link>
      </div>
    );
  }

  const allImages: string[] = [
    product.primaryImage1,
    product.primaryImage2,
    ...(Array.isArray(product.galleryImages) ? product.galleryImages : []),
  ]
    .filter(Boolean)
    .map((img) => getImageUrl(img));

  const sizes: Array<{
    id: string;
    size: string;
    stock: number;
    isSoldOut: boolean;
  }> = product.sizes || [];

  const activeSizeObj = sizes.find((s) => s.size === selectedSize);
  const maxStock = activeSizeObj ? activeSizeObj.stock : 99;

  const hasDiscount =
    Boolean(product.discountPercent && product.discountPercent > 0) &&
    product.discountPrice !== null &&
    product.discountPrice !== undefined;
  const effectivePrice = hasDiscount ? product.discountPrice : product.price;

  const validateSelection = () => {
    if (sizes.length > 0 && !selectedSize) {
      toast.error("Please select a size first");
      return false;
    }
    if (activeSizeObj && (activeSizeObj.isSoldOut || activeSizeObj.stock <= 0)) {
      toast.error("This size is sold out");
      return false;
    }
    return true;
  };

  const handleAddToCart = () => {
    if (!validateSelection()) return;
    addToCart(
      {
        id: product.id,
        slug: product.slug,
        name: product.title,
        size: selectedSize || "Free",
        price: effectivePrice,
        image: getImageUrl(product.primaryImage1),
        quantity,
        maxStock,
      },
      true,
    );
    toast.success("Added to cart");
  };

  const handleBuyNow = () => {
    if (!validateSelection()) return;
    addToCart(
      {
        id: product.id,
        slug: product.slug,
        name: product.title,
        size: selectedSize || "Free",
        price: effectivePrice,
        image: getImageUrl(product.primaryImage1),
        quantity,
        maxStock,
      },
      false,
    );
    router.push("/checkout");
  };

  const whatsappUrl = `https://wa.me/8801700000000?text=${encodeURIComponent(
    `Hello Tahzee, I want to order "${product.title}" (Size: ${
      selectedSize || "N/A"
    }, Qty: ${quantity}, Price: ৳${effectivePrice}).`,
  )}`;

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accessToken) {
      toast.error("Please login to submit a review");
      router.push("/login");
      return;
    }
    if (!comment.trim()) {
      toast.error("Please write a review comment");
      return;
    }
    try {
      await createReview({
        productId: product.id,
        rating,
        comment: comment.trim(),
      }).unwrap();
      toast.success("Review submitted! Thank you.");
      setComment("");
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Could not submit review";
      toast.error(msg);
    }
  };

  const reviews: Array<{
    id: string;
    rating: number;
    comment: string;
    createdAt: string;
    user?: { firstName?: string | null; lastName?: string | null };
  }> = product.reviews || [];

  return (
    <div className="container py-10">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left: Swiper Slider (All images) */}
        <div className="space-y-3">
          <Swiper
            modules={[Navigation, Pagination, Thumbs]}
            navigation
            pagination={{ clickable: true }}
            thumbs={{
              swiper:
                thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null,
            }}
            className="rounded-xl overflow-hidden border border-border aspect-video w-full bg-background-surface"
          >
            {allImages.map((src, idx) => (
              <SwiperSlide key={idx} className="!h-full">
                <ZoomableProductImage
                  src={src}
                  alt={`${product.title} - ${idx + 1}`}
                />
              </SwiperSlide>
            ))}
          </Swiper>

          {allImages.length > 1 && (
            <Swiper
              onSwiper={setThumbsSwiper}
              spaceBetween={10}
              slidesPerView={5}
              watchSlidesProgress
              modules={[Thumbs]}
              className="thumbs-swiper"
            >
              {allImages.map((src, idx) => (
                <SwiperSlide key={idx} className="cursor-pointer">
                  <img
                    src={src}
                    alt={`Thumb ${idx + 1}`}
                    className="w-full aspect-square object-cover rounded-md border border-border"
                  />
                </SwiperSlide>
              ))}
            </Swiper>
          )}
        </div>

        {/* Right: Product Info */}
        <div className="space-y-6">
          <div>
            {product.category && (
              <p className="text-xs uppercase tracking-wider text-content-muted mb-1">
                {product.category.name}
                {product.subCategory ? ` / ${product.subCategory.name}` : ""}
              </p>
            )}
            <div className="flex items-start justify-between gap-4">
              <h1 className="text-2xl sm:text-3xl font-bold text-content">
                {product.title}
              </h1>
              <button
                type="button"
                onClick={() =>
                  toggleWishlist({
                    id: product.id,
                    slug: product.slug,
                    title: product.title,
                    price: product.price,
                    discountPrice: product.discountPrice,
                    discountPercent: product.discountPercent,
                    primaryImage1: product.primaryImage1,
                  })
                }
                className="p-2.5 rounded-full border border-border hover:bg-background-surface cursor-pointer"
                aria-label="Wishlist"
              >
                <Heart
                  className={`w-5 h-5 ${
                    isInWishlist(product.id)
                      ? "fill-red-500 text-red-500"
                      : "text-content"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3">
            <span className="text-2xl sm:text-3xl font-bold text-primary">
              ৳{effectivePrice.toLocaleString()}
            </span>
            {hasDiscount && (
              <>
                <span className="text-lg text-content-muted line-through">
                  ৳{product.price.toLocaleString()}
                </span>
                <span className="bg-red-600 text-white text-xs font-bold px-2.5 py-1 rounded">
                  {product.discountPercent}% OFF
                </span>
              </>
            )}
          </div>

          {/* Sizes (Sold-out sizes unselectable) */}
          {sizes.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-content">
                Select Size{" "}
                {selectedSize && (
                  <span className="text-primary">({selectedSize})</span>
                )}
              </p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => {
                  const soldOut = s.isSoldOut || s.stock <= 0;
                  const isSelected = selectedSize === s.size;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={soldOut}
                      onClick={() => {
                        setSelectedSize(s.size);
                        setQuantity(1);
                      }}
                      className={`px-4 py-2 text-sm font-medium rounded-md border transition-all ${
                        soldOut
                          ? "bg-gray-100 text-gray-400 border-gray-200 line-through cursor-not-allowed opacity-60"
                          : isSelected
                          ? "bg-primary text-primary-fg border-primary cursor-pointer"
                          : "bg-background text-content border-border hover:border-primary cursor-pointer"
                      }`}
                    >
                      {s.size} {soldOut ? "(Sold Out)" : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity Up/Down */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-content">Quantity</p>
            <div className="inline-flex items-center border border-border rounded-md">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2.5 hover:bg-background-surface cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-5 text-sm font-semibold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                className="p-2.5 hover:bg-background-surface cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Action Buttons: Add to Cart, Buy Now, WhatsApp */}
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button
              size="lg"
              variant="outline"
              onClick={handleAddToCart}
              className="flex-1 gap-2 border-primary text-primary hover:bg-primary/10"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </Button>
            <Button
              size="lg"
              onClick={handleBuyNow}
              className="flex-1 gap-2 bg-primary text-primary-fg hover:bg-primary/90"
            >
              <Zap className="w-4 h-4" />
              Buy Now
            </Button>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full py-3 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm transition-colors"
          >
            <FaWhatsapp className="w-5 h-5" />
            Order via WhatsApp
          </a>

          {/* Follow Buttons: Facebook, Instagram, TikTok */}
          <div className="border-t border-border pt-4 flex items-center gap-4 flex-wrap">
            <span className="text-xs font-semibold uppercase tracking-wider text-content-muted">
              Follow Us:
            </span>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-border hover:border-primary hover:text-primary transition-colors"
            >
              <FaFacebook className="w-3.5 h-3.5 text-blue-600" />
              Facebook
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-border hover:border-primary hover:text-primary transition-colors"
            >
              <FaInstagram className="w-3.5 h-3.5 text-pink-600" />
              Instagram
            </a>
            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full border border-border hover:border-primary hover:text-primary transition-colors"
            >
              <FaTiktok className="w-3.5 h-3.5" />
              TikTok
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Tabs: Description, Reviews, Shipping & Delivery Note */}
      <div className="mt-14 border-t border-border pt-8">
        <Tabs defaultValue="description" className="w-full">
          <TabsList className="grid w-full max-w-lg grid-cols-3">
            <TabsTrigger value="description">Description</TabsTrigger>
            <TabsTrigger value="reviews">
              Reviews ({reviews.length})
            </TabsTrigger>
            <TabsTrigger value="shipping">Shipping & Delivery</TabsTrigger>
          </TabsList>

          <TabsContent value="description" className="mt-6">
            <div className="prose max-w-none text-sm text-content leading-relaxed whitespace-pre-line">
              {product.description}
            </div>
          </TabsContent>

          <TabsContent value="reviews" className="mt-6 space-y-8">
            <div className="border border-border rounded-lg p-5 bg-background-surface max-w-xl">
              <h3 className="text-base font-bold text-content mb-3">
                Write a Review
              </h3>
              {!accessToken ? (
                <p className="text-sm text-content-muted">
                  Please{" "}
                  <Link href="/login" className="text-primary underline">
                    login
                  </Link>{" "}
                  to leave a review (available after ordering this product).
                </p>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-3">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            star <= rating
                              ? "fill-amber-500 text-amber-500"
                              : "text-gray-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={3}
                    placeholder="Share your experience with this product..."
                    className="w-full rounded-md border border-border bg-background p-3 text-sm"
                  />
                  <Button type="submit" disabled={submittingReview}>
                    {submittingReview ? "Submitting..." : "Submit Review"}
                  </Button>
                </form>
              )}
            </div>

            {reviews.length === 0 ? (
              <p className="text-sm text-content-muted">
                No reviews yet for this product.
              </p>
            ) : (
              <div className="space-y-4">
                {reviews.map((rev) => {
                  const reviewer =
                    [rev.user?.firstName, rev.user?.lastName]
                      .filter(Boolean)
                      .join(" ") || "Customer";
                  return (
                    <div
                      key={rev.id}
                      className="border border-border rounded-lg p-4 bg-background space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-content">
                          {reviewer}
                        </span>
                        <span className="text-xs text-content-muted">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < rev.rating
                                ? "fill-amber-500 text-amber-500"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-sm text-content">{rev.comment}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </TabsContent>

          <TabsContent value="shipping" className="mt-6">
            <div className="text-sm text-content leading-relaxed space-y-2 whitespace-pre-line">
              {product.shippingNote ||
                "• Inside Dhaka: Delivery within 2-3 business days (৳70).\n• Outside Dhaka: Delivery within 3-5 business days (৳130).\n• Cash on Delivery available nationwide."}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
