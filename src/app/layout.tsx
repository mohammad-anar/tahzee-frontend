import ScrollToTopButton from "@/components/ui/ScrollToTopButton/ScrollToTopButton";
import { NextUiProvider } from "@/lib/providers/NextUIProvider";
import ReduxProvider from "@/redux/ReduxProvider";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

import { ConfigProvider } from "antd";
import "antd/dist/reset.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tahzee — The Art of Elegance | Women's Ethnic Wear",
    template: "%s | Tahzee",
  },
  description:
    "Tahzee — The Art of Elegance. Shop premium women's ethnic wear, three-piece sets, two-piece collections, and signature modest fashion in Bangladesh with Cash on Delivery.",
  keywords: [
    "Tahzee",
    "Tahzee Clothing",
    "Tahzee Bangladesh",
    "Women's Ethnic Wear",
    "Three Piece Collection",
    "Two Piece Collection",
    "One Piece",
    "Online Clothing Store Bangladesh",
    "Salwar Kameez Bangladesh",
  ],
  authors: [{ name: "Tahzee" }],
  creator: "Tahzee",
  publisher: "Tahzee",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/favicon.ico"],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Tahzee",
    title: "Tahzee — The Art of Elegance",
    description:
      "Shop premium women's ethnic wear, three-piece, and two-piece collections at Tahzee. Cash on Delivery across Bangladesh.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Tahzee — The Art of Elegance",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tahzee — The Art of Elegance",
    description:
      "Shop premium women's ethnic wear, three-piece, and two-piece collections at Tahzee.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: "Tahzee",
    description: "Tahzee — The Art of Elegance. Premium women's ethnic wear in Bangladesh.",
    url: SITE_URL,
    logo: `${SITE_URL}/logo/logo.png`,
    image: `${SITE_URL}/og-image.png`,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Dhaka",
      addressCountry: "BD",
    },
  };

  return (
    <html lang="en">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </head>
      <body
        suppressHydrationWarning={true}
        className={`${inter.variable} antialiased bg-background text-content`}
      >
        <NextUiProvider>
          <ReduxProvider>
            <ConfigProvider
              theme={{
                token: {
                  colorPrimary: "#7F3834",
                  colorInfo: "#7F3834",
                  colorSuccess: "#5CB85C",
                  colorWarning: "#F0AD4E",
                  colorError: "#D9534F",

                  colorTextBase: "#242424",
                  colorBgBase: "#F9F3F0",
                  borderRadius: 2,
                  fontSize: 15,
                  lineHeight: 1.6,
                  controlHeight: 40,
                },
                components: {
                  Button: {
                    colorPrimary: "#7F3834",
                    colorPrimaryHover: "#6B2F2B",
                    colorPrimaryActive: "#572522",

                    colorSuccess: "#5CB85C",
                    colorSuccessHover: "#4CAF50",
                    colorSuccessActive: "#388E3C",

                    colorWarning: "#F0AD4E",
                    colorWarningHover: "#E09B3D",
                    colorWarningActive: "#D48806",

                    colorError: "#D9534F",
                    colorErrorHover: "#C9423E",
                    colorErrorActive: "#B5322E",
                  },
                },
              }}
            >
              <div className="min-h-screen text-content max-w-[100vw] overflow-x-hidden">
                {children}
              </div>
              <ScrollToTopButton />
              <Toaster />
            </ConfigProvider>
          </ReduxProvider>
        </NextUiProvider>
      </body>
    </html>
  );
}
