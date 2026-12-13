
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function SupabaseTest() {
  const supabase = await createClient();

  const [productsResult, settingsResult] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, price, category")
      .eq("active", true)
      .limit(5),

    supabase
      .from("business_settings")
      .select("business_name")
      .limit(1)
      .maybeSingle(),
  ]);

  return (
    <main className="min-h-screen bg-gray-100 p-8 text-gray-900">
      <div className="mx-auto max-w-2xl rounded-xl bg-white p-8 shadow">
        <h1 className="mb-6 text-2xl font-bold">
          Supabase Connection Test
        </h1>

        <section className="mb-6">
          <h2 className="font-semibold">Products table</h2>

          {productsResult.error ? (
            <p className="text-red-600">
              Error: {productsResult.error.message}
            </p>
          ) : (
            <>
              <p className="text-green-700">
                Successfully connected to products!
              </p>
              <p>
                Products retrieved: {productsResult.data.length}
              </p>

              <ul className="mt-3 list-disc pl-6">
                {productsResult.data.map((product) => (
                  <li key={product.id}>
                    {product.name} — GH₵{product.price}
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <hr className="my-6" />

        <section>
          <h2 className="font-semibold">Business settings table</h2>

          {settingsResult.error ? (
            <p className="text-red-600">
              Error: {settingsResult.error.message}
            </p>
          ) : settingsResult.data ? (
            <p className="text-green-700">
              Successfully connected to:{" "}
              {settingsResult.data.business_name}
            </p>
          ) : (
            <p>No business settings record found.</p>
          )}
        </section>
      </div>
    </main>
  );
}

export default function SupabaseTestPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen p-8">
          Connecting to Supabase...
        </main>
      }
    >
      <SupabaseTest />
    </Suspense>
  );
}
