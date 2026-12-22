"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useGetSiteSettingsQuery,
  useUpdateSiteSettingsMutation,
} from "@/redux/service/ecommerceApi";

export default function AdminSettingsPage() {
  const { data: settingsRes, isLoading } = useGetSiteSettingsQuery();
  const [updateSettings, { isLoading: saving }] =
    useUpdateSiteSettingsMutation();

  const [insideDhaka, setInsideDhaka] = useState("70");
  const [outsideDhaka, setOutsideDhaka] = useState("130");

  useEffect(() => {
    if (settingsRes?.data) {
      setInsideDhaka(String(settingsRes.data.insideDhakaCharge ?? 70));
      setOutsideDhaka(String(settingsRes.data.outsideDhakaCharge ?? 130));
    }
  }, [settingsRes]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings({
        insideDhakaCharge: Number(insideDhaka),
        outsideDhakaCharge: Number(outsideDhaka),
      }).unwrap();
      toast.success("Delivery charges updated successfully!");
    } catch {
      toast.error("Failed to update settings");
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Store Settings</h1>
        <p className="text-sm text-gray-500">
          Control delivery charges and view payment gateway status
        </p>
      </div>

      {isLoading ? (
        <div className="h-48 bg-gray-100 rounded-xl animate-pulse" />
      ) : (
        <form
          onSubmit={handleSave}
          className="bg-white border border-gray-200 rounded-xl p-6 space-y-5"
        >
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-gray-500">
              Inside Dhaka Delivery Charge (৳)
            </label>
            <Input
              required
              type="number"
              min={0}
              value={insideDhaka}
              onChange={(e) => setInsideDhaka(e.target.value)}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-gray-500">
              Outside Dhaka Delivery Charge (৳)
            </label>
            <Input
              required
              type="number"
              min={0}
              value={outsideDhaka}
              onChange={(e) => setOutsideDhaka(e.target.value)}
            />
          </div>

          <div className="border-t pt-4 space-y-2 text-sm">
            <p className="font-semibold text-gray-700">Payment Gateways</p>
            <p className="text-emerald-600">• Cash on Delivery (COD): Enabled</p>
            <p className="text-gray-400">• bKash: Disabled</p>
            <p className="text-gray-400">• Nagad: Disabled</p>
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </form>
      )}
    </div>
  );
}
