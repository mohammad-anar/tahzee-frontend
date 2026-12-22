"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useChangePasswordMutation } from "@/redux/service/auth/authApi";

export default function SecurityPage() {
  const [changePassword, { isLoading }] = useChangePasswordMutation();
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await changePassword({ oldPassword, newPassword }).unwrap();
      toast.success("Password updated successfully!");
      setOldPassword("");
      setNewPassword("");
    } catch (err: unknown) {
      toast.error(
        (err as { data?: { message?: string } })?.data?.message ||
          "Could not change password",
      );
    }
  };

  return (
    <div className="max-w-md bg-white border border-gray-200 rounded-xl p-6 space-y-5">
      <h1 className="text-xl font-bold text-gray-900">Account Security</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          required
          type="password"
          placeholder="Current Password"
          value={oldPassword}
          onChange={(e) => setOldPassword(e.target.value)}
        />
        <Input
          required
          minLength={6}
          type="password"
          placeholder="New Password (min 6 chars)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
        <Button type="submit" disabled={isLoading}>
          {isLoading ? "Updating..." : "Update Password"}
        </Button>
      </form>
    </div>
  );
}
