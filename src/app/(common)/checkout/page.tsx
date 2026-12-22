"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/context/CartContext";
import {
  useCreateOrderMutation,
  useGetMyAddressesQuery,
} from "@/redux/service/ecommerceApi";
import { setUser } from "@/redux/features/auth";
import { RootState } from "@/redux/store";

interface SavedAddress {
  id: string;
  label?: string;
  fullName: string;
  phone: string;
  address: string;
  deliveryZone: "INSIDE_DHAKA" | "OUTSIDE_DHAKA";
}

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.auth?.user) as Record<
    string,
    string
  > | null;
  const accessToken = useSelector((state: RootState) => state.auth?.accessToken);

  const {
    items,
    subtotal,
    shippingCost,
    insideDhakaCharge,
    outsideDhakaCharge,
    shippingMethod,
    setShippingMethod,
    total,
    clearCart,
  } = useCart();

  const { data: addressesRes } = useGetMyAddressesQuery(undefined, {
    skip: !accessToken,
  });
  const savedAddresses: SavedAddress[] = addressesRes?.data || [];

  const [createOrder, { isLoading }] = useCreateOrderMutation();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (user) {
      const fullName = [user.firstName, user.lastName]
        .filter(Boolean)
        .join(" ");
      if (fullName && !customerName) setCustomerName(fullName);
      if (user.phone && !customerPhone) setCustomerPhone(user.phone);
      if (user.email && !customerEmail) setCustomerEmail(user.email);
    }
  }, [user, customerName, customerPhone, customerEmail]);

  const handleSelectAddress = (addr: SavedAddress) => {
    setCustomerName(addr.fullName);
    setCustomerPhone(addr.phone);
    setShippingAddress(addr.address);
    setShippingMethod(
      addr.deliveryZone === "OUTSIDE_DHAKA" ? "outside" : "inside",
    );
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !shippingAddress.trim()) {
      toast.error("Please fill in your name, phone number, and shipping address");
      return;
    }

    try {
      const res = await createOrder({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || undefined,
        shippingAddress: shippingAddress.trim(),
        deliveryZone:
          shippingMethod === "inside" ? "INSIDE_DHAKA" : "OUTSIDE_DHAKA",
        paymentMethod: "COD",
        note: note.trim() || undefined,
        items: items.map((item) => ({
          productId: item.id,
          size: item.size || "Free",
          quantity: item.quantity,
        })),
      }).unwrap();

      // If guest order created a demo account, store auth tokens & redirect to /profile
      if (res?.data?.auth) {
        const { accessToken: token, refreshToken, user: newUser } = res.data.auth;
        dispatch(
          setUser({
            user: newUser,
            accessToken: token,
            refreshToken,
          }),
        );
        document.cookie = `roll=${newUser.role}; Path=/;`;
      }

      clearCart();
      toast.success("Order placed successfully!");
      router.push("/profile");
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Failed to place order";
      toast.error(msg);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container py-20 text-center space-y-4">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <Button onClick={() => router.push("/shop")}>Continue Shopping</Button>
      </div>
    );
  }

  return (
    <div className="container py-10">
      <h1 className="text-2xl sm:text-3xl font-bold text-content mb-8 uppercase">
        Checkout
      </h1>

      <form
        onSubmit={handlePlaceOrder}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8"
      >
        {/* Left: Shipping Details */}
        <div className="lg:col-span-7 space-y-6">
          {savedAddresses.length > 0 && (
            <div className="border border-border rounded-lg p-4 bg-background-surface space-y-3">
              <p className="text-sm font-semibold text-content">
                Saved Shipping Addresses
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {savedAddresses.map((addr) => (
                  <button
                    key={addr.id}
                    type="button"
                    onClick={() => handleSelectAddress(addr)}
                    className="text-left p-3 rounded-md border border-border bg-background hover:border-primary transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-bold text-primary">
                      {addr.label || "Saved Address"}
                    </p>
                    <p className="text-sm font-medium text-content">
                      {addr.fullName}
                    </p>
                    <p className="text-xs text-content-muted">{addr.phone}</p>
                    <p className="text-xs text-content-muted line-clamp-1">
                      {addr.address}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="border border-border rounded-lg p-6 bg-background space-y-4">
            <h2 className="text-lg font-bold text-content">
              Billing & Shipping Information
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-content-muted">
                  Full Name *
                </label>
                <Input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase text-content-muted">
                  Phone Number *
                </label>
                <Input
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-content-muted">
                Email (Optional)
              </label>
              <Input
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-content-muted">
                Full Shipping Address *
              </label>
              <textarea
                required
                rows={3}
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House, Road, Area, City..."
                className="w-full rounded-md border border-border bg-background p-3 text-sm"
              />
            </div>

            {/* Delivery Zone */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-semibold uppercase text-content-muted">
                Delivery Area *
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`flex items-center justify-between p-3.5 rounded-md border cursor-pointer ${
                    shippingMethod === "inside"
                      ? "border-primary bg-primary/5"
                      : "border-border"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="deliveryZone"
                      checked={shippingMethod === "inside"}
                      onChange={() => setShippingMethod("inside")}
                    />
                    <span className="text-sm font-medium">Inside Dhaka</span>
                  </div>
                  <span className="text-sm font-bold text-primary">
                    ৳{insideDhakaCharge}
                  </span>
                </label>

                <label
                  className={`flex items-center justify-between p-3.5 rounded-md border cursor-pointer ${
                    shippingMethod === "outside"
                      ? "border-primary bg-primary/5"
                      : "border-border"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="deliveryZone"
                      checked={shippingMethod === "outside"}
                      onChange={() => setShippingMethod("outside")}
                    />
                    <span className="text-sm font-medium">Outside Dhaka</span>
                  </div>
                  <span className="text-sm font-bold text-primary">
                    ৳{outsideDhakaCharge}
                  </span>
                </label>
              </div>
            </div>

            {/* Payment Method (COD always active; bKash & Nagad disabled) */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-semibold uppercase text-content-muted">
                Payment Method
              </label>
              <div className="space-y-2">
                <label className="flex items-center justify-between p-3.5 rounded-md border border-primary bg-primary/5 cursor-pointer">
                  <div className="flex items-center gap-2">
                    <input type="radio" name="paymentMethod" checked readOnly />
                    <span className="text-sm font-semibold">
                      Cash on Delivery (COD)
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-emerald-600">
                    Active
                  </span>
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-md border border-border bg-gray-100 opacity-60 cursor-not-allowed">
                  <div className="flex items-center gap-2">
                    <input type="radio" name="paymentMethod" disabled />
                    <span className="text-sm font-medium text-gray-500">
                      bKash
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">Disabled</span>
                </label>

                <label className="flex items-center justify-between p-3.5 rounded-md border border-border bg-gray-100 opacity-60 cursor-not-allowed">
                  <div className="flex items-center gap-2">
                    <input type="radio" name="paymentMethod" disabled />
                    <span className="text-sm font-medium text-gray-500">
                      Nagad
                    </span>
                  </div>
                  <span className="text-xs text-gray-500">Disabled</span>
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold uppercase text-content-muted">
                Order Note (Optional)
              </label>
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Any special delivery instructions..."
              />
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="border border-border rounded-lg p-6 bg-background-surface space-y-5 sticky top-24">
            <h2 className="text-lg font-bold text-content border-b border-border pb-3">
              Order Summary
            </h2>

            <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-14 object-cover rounded border border-border shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-medium text-content truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-content-muted">
                        Size: {item.size} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold shrink-0">
                    ৳{(item.price * item.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-border pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-content-muted">Subtotal</span>
                <span className="font-semibold">
                  ৳{subtotal.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-content-muted">Delivery Charge</span>
                <span className="font-semibold">
                  ৳{shippingCost.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold border-t border-border pt-3">
                <span>Total</span>
                <span className="text-primary">৳{total.toLocaleString()}</span>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isLoading}
              className="w-full bg-primary text-primary-fg hover:bg-primary/90"
            >
              {isLoading ? "Placing Order..." : "Confirm Order (COD)"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
