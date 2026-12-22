import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api/v1";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/shop`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/privacy`,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.3,
    },
  ];

  let productRoutes: MetadataRoute.Sitemap = [];
  const categoryRoutes: MetadataRoute.Sitemap = [];

  try {
    const [prodRes, catRes] = await Promise.all([
      fetch(`${API_URL}/products?limit=50&page=1`, { cache: "no-store" }),
      fetch(`${API_URL}/categories`, { cache: "no-store" }),
    ]);

    if (prodRes.ok) {
      const prodJson = await prodRes.json();
      const products: Array<{
        id: string;
        slug?: string;
        updatedAt?: string;
      }> = prodJson?.data || [];

      productRoutes = products.map((p) => ({
        url: `${SITE_URL}/products/${p.slug || p.id}`,
        lastModified: p.updatedAt ? new Date(p.updatedAt) : new Date(),
        changeFrequency: "weekly",
        priority: 0.85,
      }));
    }

    if (catRes.ok) {
      const catJson = await catRes.json();
      const categories: Array<{
        slug: string;
        subCategories?: Array<{ slug: string }>;
      }> = catJson?.data || [];

      for (const cat of categories) {
        categoryRoutes.push({
          url: `${SITE_URL}/shop?category=${cat.slug}`,
          lastModified: new Date(),
          changeFrequency: "weekly",
          priority: 0.75,
        });
        for (const sub of cat.subCategories || []) {
          categoryRoutes.push({
            url: `${SITE_URL}/shop?category=${cat.slug}&amp;subCategory=${sub.slug}`,
            lastModified: new Date(),
            changeFrequency: "weekly",
            priority: 0.7,
          });
        }
      }
    }
  } catch {
    // Fallback to static routes if API is offline during build
  }

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
