"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, ShoppingBag, Heart, User } from "lucide-react";
import { useSelector } from "react-redux";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import NavMenu from "./NavMenu";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";
import { RootState } from "@/redux/store";

const ForMobile = () => {
  const [open, setOpen] = useState(false);
  const { openCart, totalCount } = useCart();
  const { wishlistCount } = useWishlist();
  const user = useSelector((state: RootState) => state.auth?.user);
  const accessToken = useSelector((state: RootState) => state.auth?.accessToken);

  const accountHref = accessToken
    ? user?.role === "ADMIN"
      ? "/dashboard"
      : "/profile"
    : "/login";

  return (
    <div className="w-full bg-background border-b border-border lg:hidden px-4 h-14 flex items-center justify-between">
      {/* Left Menu Trigger */}
      <div className="flex items-center gap-2">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-content hover:text-primary cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[300px] sm:w-[350px] p-6 bg-background">
            <SheetHeader className="mb-6 text-left">
              <SheetTitle className="p-0">
                <Image
                  src="/logo/logo.png"
                  alt="Tahzee Logo"
                  width={130}
                  height={38}
                  className="h-8 w-auto object-contain"
                />
              </SheetTitle>
            </SheetHeader>

            <div className="flex flex-col gap-6">
              <NavMenu
                className="flex-col items-start gap-4"
                onItemClick={() => setOpen(false)}
              />

              <Separator />

              <div className="flex flex-col gap-3">
                <Link
                  href={accountHref}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 text-sm font-semibold text-content hover:text-primary py-1"
                >
                  <User className="w-4 h-4" />
                  {accessToken ? "My Account" : "Sign In / Register"}
                </Link>
                <Link
                  href="/wishlist"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between text-sm font-semibold text-content hover:text-primary py-1"
                >
                  <div className="flex items-center gap-3">
                    <Heart className="w-4 h-4" />
                    Wishlist
                  </div>
                  <span className="text-xs font-bold text-primary">({wishlistCount})</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    openCart();
                  }}
                  className="flex items-center justify-between text-sm font-semibold text-content hover:text-primary py-1 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <ShoppingBag className="w-4 h-4" />
                    Cart
                  </div>
                  <span className="text-xs font-bold text-primary">({totalCount})</span>
                </button>
              </div>
            </div>
          </SheetContent>
        </Sheet>

        <Link href="/" className="flex items-center py-1">
          <Image
            src="/logo/logo.png"
            alt="Tahzee Logo"
            width={115}
            height={34}
            priority
            className="h-7 w-auto object-contain"
          />
        </Link>
      </div>

      {/* Right Icons (No Search Bar) */}
      <div className="flex items-center gap-1">
        <Link href={accountHref}>
          <Button
            variant="ghost"
            size="icon"
            className="text-content hover:text-primary cursor-pointer"
            aria-label="Account"
          >
            <User className="w-5 h-5" />
          </Button>
        </Link>
        <Link href="/wishlist">
          <Button
            variant="ghost"
            size="icon"
            className="relative text-content hover:text-primary cursor-pointer"
            aria-label="Wishlist"
          >
            <Heart className="w-5 h-5" />
            <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-primary text-primary-fg text-[9px] font-bold flex items-center justify-center">
              {wishlistCount}
            </span>
          </Button>
        </Link>
        <Button
          onClick={openCart}
          variant="ghost"
          size="icon"
          className="relative text-content hover:text-primary cursor-pointer"
          aria-label="Cart"
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-primary text-primary-fg text-[9px] font-bold flex items-center justify-center">
            {totalCount}
          </span>
        </Button>
      </div>
    </div>
  );
};

export default ForMobile;
