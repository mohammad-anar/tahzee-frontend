import type { Metadata } from "next";
import ProductDetailsClient from "./ProductDetailsClient";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api/v1";
const BACKEND_URL =
  process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5001";
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

interface ProductSeoData {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  discountPercent?: number;
  discountPrice?: number | null;
  primaryImage1: string;
  primaryImage2?: string;
  galleryImages?: string[];
  category?: { name: string };
  subCategory?: { name: string } | null;
  sizes?: Array<{ stock: number; isSoldOut: boolean }>;
  reviews?: Array<{ rating: number }>;
}

function resolveImgUrl(path?: string | null): string {
  if (!path) return `${SITE_URL}/og-image.png`;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (path.startsWith("/uploads/")) return `${BACKEND_URL}${path}`;
  if (path.startsWith("/")) return `${SITE_URL}${path}`;
  return `${BACKEND_URL}/uploads/${path}`;
}

async function fetchProduct(idOrSlug: string): Promise<ProductSeoData | null> {
  try {
    const res = await fetch(`${API_URL}/products/${idOrSlug}`, {
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.data || null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const product = await fetchProduct(id);

  if (!product) {
    return {
      title: "Product Details",
      description: "Explore women's ethnic wear at Tahzee.",
    };
  }

  const effectivePrice = product.discountPrice ?? product.price;
  const shortDesc =
    product.description?.replace(/\s+/g, " ").trim().slice(0, 155) ||
    `Buy ${product.title} at ৳${effectivePrice} from Tahzee.`;

  const images = [
    product.primaryImage1,
    product.primaryImage2,
    ...(product.galleryImages || []),
  ]
    .filter(Boolean)
    .map((img) => resolveImgUrl(img));

  const canonicalUrl = `${SITE_URL}/products/${product.slug || product.id}`;

  return {
    title: product.title,
    description: `${shortDesc} — Price: ৳${effectivePrice} | Cash on Delivery at Tahzee.`,
    keywords: [
      product.title,
      product.category?.name || "Women's Wear",
      product.subCategory?.name || "Ethnic Wear",
      "Tahzee",
      "Bangladesh",
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: "Tahzee",
      title: `${product.title} | Tahzee`,
      description: `${shortDesc} — ৳${effectivePrice}`,
      images: images.map((url) => ({
        url,
        width: 800,
        height: 800,
        alt: product.title,
      })),
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.title} | Tahzee`,
      description: `${shortDesc} — ৳${effectivePrice}`,
      images: images.slice(0, 1),
    },
  };
}

export default async function ProductDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await fetchProduct(id);

  let productJsonLd: Record<string, unknown> | null = null;

  if (product) {
    const effectivePrice = product.discountPrice ?? product.price;
    const hasStock =
      !product.sizes ||
      product.sizes.length === 0 ||
      product.sizes.some((s) => !s.isSoldOut && s.stock > 0);
    const reviews = product.reviews || [];
    const avgRating =
      reviews.length > 0
        ? (
            reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
          ).toFixed(1)
        : null;

    productJsonLd = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.title,
      description: product.description,
      image: [
        resolveImgUrl(product.primaryImage1),
        ...(product.primaryImage2 ? [resolveImgUrl(product.primaryImage2)] : []),
      ],
      brand: {
        "@type": "Brand",
        name: "Tahzee",
      },
      category: product.category?.name,
      offers: {
        "@type": "Offer",
        url: `${SITE_URL}/products/${product.slug || product.id}`,
        priceCurrency: "BDT",
        price: effectivePrice,
        availability: hasStock
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      },
      ...(avgRating && {
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: avgRating,
          reviewCount: reviews.length,
        },
      }),
    };
  }

  return (
    <>
      {productJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
      )}
      <ProductDetailsClient id={id} />
    </>
  );
}
