import HeroCarousel from "@/components/pages/home/HeroSection/HeroCarousel";
import ProductTabs from "@/components/pages/home/ProductTabs/ProductTabs";
import PromoBanners from "@/components/pages/home/PromoBanners/PromoBanners";
import Testimonials from "@/components/pages/home/Testimonials/Testimonials";
import FeatureStrip from "@/components/pages/home/FeatureStrip/FeatureStrip";

export default function HomePage() {
  return (
    <div className="w-full overflow-hidden">
      {/* Desktop/Laptop: Navbar (64px) + Hero + FeatureStrip = 100vh; Mobile/Tablet: aspect-video hero */}
      <div className="w-full lg:h-[calc(100vh-64px)] lg:flex lg:flex-col">
        <HeroCarousel />
        <FeatureStrip />
      </div>
      <ProductTabs />
      <PromoBanners />
      <Testimonials />
    </div>
  );
}
