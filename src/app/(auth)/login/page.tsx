"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useLoginUserMutation } from "@/redux/service/auth/authApi";
import { setUser } from "@/redux/features/auth";

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [loginUser, { isLoading }] = useLoginUserMutation();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await loginUser({ identifier, password }).unwrap();
      const { accessToken, refreshToken, user } = res.data;

      dispatch(setUser({ user, accessToken, refreshToken }));
      document.cookie = `roll=${user.role}; Path=/;`;
      toast.success("Logged in successfully!");

      if (user.role === "ADMIN") {
        router.push("/dashboard");
      } else {
        router.push("/profile");
      }
    } catch (err: unknown) {
      const msg =
        (err as { data?: { message?: string } })?.data?.message ||
        "Invalid credentials";
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-surface px-4 py-12">
      <div className="w-full max-w-md bg-background border border-border rounded-xl p-8 shadow-sm space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-content">Welcome Back</h1>
          <p className="text-sm text-content-muted">
            Sign in with your email or phone number
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-content-muted">
              Email or Phone
            </label>
            <Input
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="email@example.com or 01XXXXXXXXX"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase text-content-muted">
              Password
            </label>
            <Input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="text-center text-sm text-content-muted space-y-2">
          <p>
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="text-primary font-semibold hover:underline">
              Create Account
            </Link>
          </p>
          <p>
            <Link href="/" className="text-xs hover:underline">
              Back to Home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
