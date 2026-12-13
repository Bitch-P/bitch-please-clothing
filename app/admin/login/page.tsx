
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
 

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  
async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    const supabase = createClient();

    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

    if (loginError) {
      setError(loginError.message);
      return;
    }

    router.replace("/admin");
    router.refresh();

  } catch (err) {
    console.error("Login error:", err);
    setError("Unable to sign in. Please check your connection and try again.");

  } finally {
    setLoading(false);
  }
}

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4EBD9] px-5 py-12 text-[#14213D]">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg md:p-10">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.3em] text-[#A17D22]">
          BITCH PLEASE CLOTHING
        </p>

        <h1 className="mt-5 text-center text-3xl font-bold">
          Admin Login
        </h1>

        <p className="mt-3 text-center text-sm text-gray-500">
          Sign in to manage your store.
        </p>

        <form onSubmit={handleLogin} className="mt-9 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your admin email"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#14213D]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-[#14213D]"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-[#14213D] px-5 py-4 font-semibold text-white transition hover:bg-[#D4AF37] hover:text-[#14213D] disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="mt-7 text-center text-xs text-gray-400">
          Authorized store administrators only.
        </p>
      </div>
    </main>
  );
}
