
import { connection } from "next/server";
import { Suspense } from "react";
import LogoutButton from "./logoutButton";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function AdminLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4EBD9]">
      <p className="text-[#14213D]">Loading admin dashboard...</p>
    </main>
  );
}

export default function AdminDashboard() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
  data: { user },
  error: authError,
} = await supabase.auth.getUser();

console.log("[ADMIN AUTH CHECK]", {
  hasUser: !!user,
  error: authError?.message,
});

  if (!user) {
    redirect("/admin/login");
  }

  const { data: admin, error } = await supabase
    .from("admin_users")
    .select("user_id, role")
    .eq("user_id", user.id)
    .maybeSingle();
console.log("[ADMIN ROLE CHECK]", {
  foundAdmin: !!admin,
  error: error?.message,
});
  if (error || !admin) {
    await supabase.auth.signOut();
    redirect("/admin/login");
  }

  return (
    <main className="min-h-screen bg-[#F4EBD9]">
      <header className="bg-[#14213D] px-6 py-7 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#D4AF37]">
              BITCH PLEASE CLOTHING
            </p>
            <h1 className="mt-2 text-2xl font-bold">
              Admin Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-200">
              {user.email}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <div>
          <h2 className="text-2xl font-bold text-[#14213D]">
            Welcome to your store
          </h2>
          <p className="mt-2 text-gray-600">
            Manage your products, orders and store operations here.
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Products",
              description: "Add, edit and manage your clothing collections.",
            },
            {
              title: "Orders",
              description: "View and manage customer orders.",
            },
            {
              title: "Store Settings",
              description: "Manage your store information and contact details.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl bg-white p-7 shadow-sm"
            >
              <h3 className="text-lg font-bold text-[#14213D]">
                {item.title}
              </h3>
              <p className="mt-3 text-sm leading-6 text-gray-500">
                {item.description}
              </p>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-[#A17D22]">
                Coming soon
              </p>
            </div>
          ))}
        </div>

        <div className="mt-8 rounded-xl bg-white p-6 shadow-sm">
          <p className="text-sm text-gray-500">
            Signed in as an authorized administrator.
          </p>
          <p className="mt-2 text-sm font-semibold text-[#14213D]">
            Account role: {admin.role}
          </p>
        </div>
      </section>
    </main>
  );
}
