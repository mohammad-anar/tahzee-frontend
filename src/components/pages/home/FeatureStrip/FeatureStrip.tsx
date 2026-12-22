"use client";

import { CheckCircle2, Gift, Truck, CreditCard } from "lucide-react";

const features = [
  {
    icon: CheckCircle2,
    title: "Premium Quality",
  },
  {
    icon: Gift,
    title: "Easy Return",
  },
  {
    icon: Truck,
    title: "National Delivery",
  },
  {
    icon: CreditCard,
    title: "Safe Payment",
  },
];

export default function FeatureStrip() {
  return (
    <section className="container py-3 shrink-0">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {features.map((feature, i) => {
          const Icon = feature.icon;
          return (
            <div
              key={i}
              className="flex items-center justify-center gap-2.5 bg-background border border-border rounded-md px-4 py-3 shadow-2xs"
            >
              <Icon className="w-4 h-4 text-content shrink-0" />
              <span className="text-xs sm:text-sm font-semibold text-content whitespace-nowrap">
                {feature.title}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
