"use client";

import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import { useGetBannersQuery } from "@/redux/service/ecommerceApi";
import { getImageUrl } from "@/redux/api/baseApi";

interface BannerItem {
  id: string;
  image: string;
  link?: string | null;
}

const FALLBACK_BANNER: BannerItem = {
  id: "default-banner",
  image: "/hero/hero-1.jpg",
  link: "/shop",
};

export default function HeroCarousel() {
  const { data: bannersRes } = useGetBannersQuery(false);
  const banners: BannerItem[] =
    Array.isArray(bannersRes?.data) && bannersRes.data.length > 0
      ? bannersRes.data
      : [FALLBACK_BANNER];

  const renderBannerSlide = (banner: BannerItem) => {
    const imgElement = (
      <div className="relative w-full aspect-video lg:aspect-auto lg:h-full overflow-hidden bg-background-surface">
        <img
          src={getImageUrl(banner.image)}
          alt="Banner"
          className="w-full h-full object-cover"
        />
      </div>
    );

    if (banner.link) {
      return (
        <Link
          href={banner.link}
          className="block w-full lg:h-full cursor-pointer"
        >
          {imgElement}
        </Link>
      );
    }

    return imgElement;
  };

  return (
    <section className="container pt-3 pb-1 lg:flex-1 lg:min-h-0 flex flex-col">
      <div className="w-full lg:flex-1 lg:min-h-0 rounded-lg overflow-hidden">
        {banners.length === 1 ? (
          renderBannerSlide(banners[0])
        ) : (
          <Swiper
            modules={[Autoplay, Pagination, Navigation]}
            autoplay={{ delay: 4500, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            navigation
            loop
            className="hero-swiper w-full lg:h-full"
          >
            {banners.map((banner) => (
              <SwiperSlide key={banner.id} className="lg:h-full">
                {renderBannerSlide(banner)}
              </SwiperSlide>
            ))}
          </Swiper>
        )}
      </div>
    </section>
  );
}
