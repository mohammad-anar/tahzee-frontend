"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useCreateAddressMutation,
  useDeleteAddressMutation,
  useGetMyAddressesQuery,
} from "@/redux/service/ecommerceApi";

interface AddressItem {
  id: string;
  label?: string;
  fullName: string;
  phone: string;
  address: string;
  deliveryZone: "INSIDE_DHAKA" | "OUTSIDE_DHAKA";
}

export default function UserAddressesPage() {
  const { data: addressesRes, isLoading } = useGetMyAddressesQuery();
  const [createAddress, { isLoading: saving }] = useCreateAddressMutation();
  const [deleteAddress] = useDeleteAddressMutation();

  const addresses: AddressItem[] = addressesRes?.data || [];

  const [label, setLabel] = useState("Home");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<
    "INSIDE_DHAKA" | "OUTSIDE_DHAKA"
  >("INSIDE_DHAKA");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createAddress({
        label,
        fullName,
        phone,
        address,
        deliveryZone,
        isDefault: addresses.length === 0,
      }).unwrap();
      toast.success("Shipping address saved!");
      setFullName("");
      setPhone("");
      setAddress("");
    } catch {
      toast.error("Failed to save address");
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAddress(id).unwrap();
      toast.success("Address deleted");
    } catch {
      toast.error("Failed to delete address");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Saved Shipping Addresses
        </h1>
        <p className="text-sm text-gray-500">
          Save your shipping addresses for faster checkout
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="bg-white border border-gray-200 rounded-xl p-6 space-y-4 max-w-2xl"
      >
        <h2 className="text-base font-bold">Add New Address</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            placeholder="Label (e.g. Home, Office)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <select
            value={deliveryZone}
            onChange={(e) =>
              setDeliveryZone(
                e.target.value as "INSIDE_DHAKA" | "OUTSIDE_DHAKA",
              )
            }
            className="rounded-md border border-gray-300 px-3 py-2 text-sm bg-white"
          >
            <option value="INSIDE_DHAKA">Inside Dhaka</option>
            <option value="OUTSIDE_DHAKA">Outside Dhaka</option>
          </select>
          <Input
            required
            placeholder="Full Name *"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input
            required
            placeholder="Phone Number *"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
        </div>
        <textarea
          required
          rows={2}
          placeholder="Full Address *"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full rounded-md border border-gray-300 p-3 text-sm"
        />
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : "Save Address"}
        </Button>
      </form>

      {isLoading ? (
        <div className="h-32 bg-gray-100 rounded-xl animate-pulse" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="bg-white border border-gray-200 rounded-xl p-4 flex justify-between items-start"
            >
              <div className="space-y-1 text-sm">
                <span className="text-xs font-bold uppercase text-primary">
                  {addr.label || "Address"} (
                  {addr.deliveryZone === "INSIDE_DHAKA"
                    ? "Inside Dhaka"
                    : "Outside Dhaka"}
                  )
                </span>
                <p className="font-semibold text-gray-900">{addr.fullName}</p>
                <p className="text-gray-600">{addr.phone}</p>
                <p className="text-gray-500 text-xs">{addr.address}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(addr.id)}
                className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
