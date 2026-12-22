"use client";

import { cn } from "@/lib/utils";
import { useGetNavCategoriesQuery } from "@/redux/service/ecommerceApi";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavMenuProps {
  className?: string;
  onItemClick?: () => void;
}

interface NavCategory {
  id: string;
  name: string;
  slug: string;
  subCategories?: Array<{ id: string; name: string; slug: string }>;
}

interface NavSubCategory {
  id: string;
  name: string;
  slug: string;
  category?: { id: string; name: string; slug: string };
}

const NavMenu = ({ className, onItemClick }: NavMenuProps) => {
  const pathname = usePathname();
  const { data: navRes } = useGetNavCategoriesQuery();

  const categories: NavCategory[] = navRes?.data?.categories || [];
  const navSubCategories: NavSubCategory[] = navRes?.data?.navSubCategories || [];

  const staticItems = [
    { title: "Home", href: "/" },
    { title: "Shop", href: "/shop" },
  ];

  // Subcategories that are enabled for nav whose parent isn't already in nav
  const categoryIdsInNav = new Set(categories.map((c) => c.id));
  const standaloneSubs = navSubCategories.filter(
    (sub) => !sub.category || !categoryIdsInNav.has(sub.category.id),
  );

  return (
    <nav className={cn("flex items-center gap-6 flex-wrap", className)}>
      {staticItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.title}
            href={item.href}
            onClick={onItemClick}
            className={cn(
              "text-xs xl:text-sm font-semibold uppercase tracking-wider transition-colors duration-200",
              "text-content hover:text-primary",
              isActive
                ? "text-primary border-b-2 border-primary pb-0.5"
                : "text-content",
            )}
          >
            {item.title}
          </Link>
        );
      })}

      {categories.map((cat) => (
        <div key={cat.id} className="relative group">
          <Link
            href={`/shop?category=${cat.slug}`}
            onClick={onItemClick}
            className="text-xs xl:text-sm font-semibold uppercase tracking-wider transition-colors duration-200 text-content hover:text-primary"
          >
            {cat.name}
          </Link>
          {cat.subCategories && cat.subCategories.length > 0 && (
            <div className="hidden lg:group-hover:block absolute left-0 top-full pt-2 z-50 min-w-[180px]">
              <div className="bg-background border border-border rounded-md shadow-lg py-2 flex flex-col">
                {cat.subCategories.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/shop?category=${cat.slug}&subCategory=${sub.slug}`}
                    onClick={onItemClick}
                    className="px-4 py-2 text-xs font-medium text-content hover:bg-background-surface hover:text-primary transition-colors"
                  >
                    {sub.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}

      {standaloneSubs.map((sub) => (
        <Link
          key={sub.id}
          href={`/shop?subCategory=${sub.slug}`}
          onClick={onItemClick}
          className="text-xs xl:text-sm font-semibold uppercase tracking-wider transition-colors duration-200 text-content hover:text-primary"
        >
          {sub.name}
        </Link>
      ))}
    </nav>
  );
};

export default NavMenu;
