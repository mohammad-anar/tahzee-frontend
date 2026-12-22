"use client";

import { useState } from "react";
import { toast } from "sonner";
import { KeyRound, ShieldBan, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  useBlockIpMutation,
  useChangeCustomerPasswordMutation,
  useDeleteCustomerMutation,
  useGetAdminCustomersQuery,
  useGetBlockedIpsQuery,
  useUnblockIpMutation,
  useUpdateCustomerStatusMutation,
} from "@/redux/service/ecommerceApi";

interface CustomerRow {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phone?: string | null;
  status: string;
  isDemoAccount: boolean;
  _count?: { orders: number };
}

interface BlockedIpRow {
  id: string;
  ipAddress: string;
  deviceInfo?: string | null;
  reason?: string | null;
}

export default function AdminCustomersPage() {
  const [search, setSearch] = useState("");
  const { data: custRes, isLoading } = useGetAdminCustomersQuery(search);
  const { data: blockedRes } = useGetBlockedIpsQuery();

  const [updateStatus] = useUpdateCustomerStatusMutation();
  const [deleteCustomer] = useDeleteCustomerMutation();
  const [changePassword] = useChangeCustomerPasswordMutation();
  const [blockIp] = useBlockIpMutation();
  const [unblockIp] = useUnblockIpMutation();

  const customers: CustomerRow[] = custRes?.data || [];
  const blockedIps: BlockedIpRow[] = blockedRes?.data || [];

  const [pwTarget, setPwTarget] = useState<CustomerRow | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const [ipInput, setIpInput] = useState("");
  const [deviceInput, setDeviceInput] = useState("");
  const [reasonInput, setReasonInput] = useState("");

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwTarget || newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    try {
      await changePassword({ id: pwTarget.id, newPassword }).unwrap();
      toast.success("Customer password updated");
      setPwTarget(null);
      setNewPassword("");
    } catch {
      toast.error("Failed to update password");
    }
  };

  const handleBlockIp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ipInput.trim()) return;
    try {
      await blockIp({
        ipAddress: ipInput.trim(),
        deviceInfo: deviceInput.trim() || undefined,
        reason: reasonInput.trim() || undefined,
      }).unwrap();
      toast.success("IP / Device blocked");
      setIpInput("");
      setDeviceInput("");
      setReasonInput("");
    } catch {
      toast.error("Failed to block IP");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Customers &amp; Security
        </h1>
        <p className="text-sm text-gray-500">
          Manage customer accounts, reset passwords, block/inactive users, and block suspicious IPs/devices
        </p>
      </div>

      {/* Customers Section */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-bold">Customers</h2>
          <Input
            placeholder="Search name, phone, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-xs"
          />
        </div>

        {isLoading ? (
          <div className="p-6 text-center text-gray-400">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Phone</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Orders</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {customers.map((c) => {
                  const name =
                    [c.firstName, c.lastName].filter(Boolean).join(" ") ||
                    "Customer";
                  return (
                    <tr key={c.id}>
                      <td className="px-4 py-3 font-medium">
                        {name}{" "}
                        {c.isDemoAccount && (
                          <span className="text-[10px] bg-blue-50 text-blue-600 px-1.5 py-0.5 rounded ml-1">
                            Guest/Demo
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">{c.phone || "-"}</td>
                      <td className="px-4 py-3">{c.email || "-"}</td>
                      <td className="px-4 py-3">{c._count?.orders ?? 0}</td>
                      <td className="px-4 py-3">
                        <select
                          value={c.status}
                          onChange={(e) =>
                            updateStatus({ id: c.id, status: e.target.value })
                              .unwrap()
                              .then(() => toast.success("Status updated"))
                          }
                          className="rounded border border-gray-300 px-2 py-1 text-xs font-semibold"
                        >
                          <option value="ACTIVE">ACTIVE</option>
                          <option value="INACTIVE">INACTIVE</option>
                          <option value="BLOCKED">BLOCKED</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-right space-x-2">
                        <button
                          type="button"
                          title="Change Password"
                          onClick={() => setPwTarget(c)}
                          className="p-1.5 text-amber-600 hover:bg-amber-50 rounded cursor-pointer"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="Delete Customer"
                          onClick={() => {
                            if (confirm("Delete this customer?")) {
                              deleteCustomer(c.id)
                                .unwrap()
                                .then(() => toast.success("Customer deleted"));
                            }
                          }}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* IP / Device Block Section */}
      <div className="bg-white border border-gray-200 rounded-xl p-5 space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <ShieldBan className="w-5 h-5 text-red-600" />
          IP &amp; Device Blocking
        </h2>

        <form onSubmit={handleBlockIp} className="flex flex-wrap gap-3">
          <Input
            required
            placeholder="IP Address (e.g. 103.45.12.1)"
            value={ipInput}
            onChange={(e) => setIpInput(e.target.value)}
            className="max-w-xs"
          />
          <Input
            placeholder="Device ID (optional)"
            value={deviceInput}
            onChange={(e) => setDeviceInput(e.target.value)}
            className="max-w-xs"
          />
          <Input
            placeholder="Reason (optional)"
            value={reasonInput}
            onChange={(e) => setReasonInput(e.target.value)}
            className="max-w-xs"
          />
          <Button type="submit" variant="destructive">
            Block IP / Device
          </Button>
        </form>

        <div className="space-y-2">
          {blockedIps.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-2.5 text-sm"
            >
              <div>
                <span className="font-semibold text-red-600">{b.ipAddress}</span>
                {b.deviceInfo && (
                  <span className="text-xs text-gray-500 ml-2">
                    Device: {b.deviceInfo}
                  </span>
                )}
                {b.reason && (
                  <span className="text-xs text-gray-400 ml-2">
                    ({b.reason})
                  </span>
                )}
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  unblockIp(b.id)
                    .unwrap()
                    .then(() => toast.success("Unblocked"))
                }
              >
                Unblock
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Password Reset Modal */}
      {pwTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-bold">
              Set Password for {pwTarget.phone || pwTarget.email}
            </h3>
            <form onSubmit={handlePasswordReset} className="space-y-4">
              <Input
                required
                minLength={6}
                type="text"
                placeholder="New password (min 6 characters)"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPwTarget(null)}
                >
                  Cancel
                </Button>
                <Button type="submit">Update Password</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
