import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Product = {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  image_url: string | null;
  images: string[];
  sizes: string[];
  stock: number;
};

type Props = {
  searchParams: Promise<{
    q?: string;
    category?: string;
  }>;
};

async function ShopContent({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
  }>;
}) {
    await connection();
  const params = await searchParams;
  const search = (params.q || "").trim().toLowerCase();
  const selectedCategory = params.category || "";

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("products")
    .select(
      "id, name, description, category, price, image_url, images, sizes, stock"
    )
    .eq("active", true)
    .order("created_at", { ascending: false });

  const products = (data || []) as Product[];

  const categories = Array.from(
    new Set(products.map((p) => p.category).filter(Boolean))
  ).sort();

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      !search ||
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    const matchesCategory =
      !selectedCategory || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="min-h-screen bg-[#F4EBD9] text-[#14213D]">

      <header className="flex items-center justify-between border-b border-[#14213D]/10 px-6 py-5 md:px-12">
        <Link href="/" className="text-xl font-bold tracking-widest">
          BITCH PLEASE
          <span className="block text-xs font-normal tracking-[0.35em]">
            CLOTHING
          </span>
        </Link>

        <nav className="flex gap-6 text-sm font-medium">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/cart">Bag</Link>
        </nav>
      </header>

      <section className="px-6 py-16 text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-[#A17D22]">
          Discover your style
        </p>

        <h1 className="mt-4 text-4xl font-bold md:text-6xl">
          OUR COLLECTION
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#14213D]/70">
          Explore our latest collection of premium clothing,
          designed for comfort, quality and individuality.
        </p>
      </section>

      <section className="bg-white px-6 py-12 md:px-12">
        <div className="mx-auto max-w-7xl">

          <form
            action="/shop"
            method="GET"
            className="mb-10 flex flex-col gap-4 sm:flex-row"
          >
            <input
              type="search"
              name="q"
              defaultValue={params.q || ""}
              placeholder="Search clothing..."
              className="min-w-0 flex-1 rounded-md border border-gray-300 px-5 py-3 text-sm outline-none focus:border-[#D4AF37]"
            />

            <select
              name="category"
              defaultValue={selectedCategory}
              className="rounded-md border border-gray-300 bg-white px-5 py-3 text-sm"
            >
              <option value="">All categories</option>

              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <button
              type="submit"
              className="bg-[#14213D] px-8 py-3 text-sm font-semibold text-white hover:bg-[#D4AF37] hover:text-[#14213D]"
            >
              Search
            </button>

            <Link
              href="/shop"
              className="border border-gray-300 px-6 py-3 text-center text-sm"
            >
              Clear
            </Link>
          </form>

          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-xl font-bold">
              All Products
            </h2>

            <p className="text-sm text-gray-500">
              {filteredProducts.length} items
            </p>
          </div>

          {error ? (
            <p className="py-16 text-center text-red-600">
              Unable to load products. Please refresh the page.
            </p>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-gray-300 py-20 text-center">
              <h3 className="text-xl font-semibold">
                No products found
              </h3>
              <p className="mt-3 text-sm text-gray-500">
                Try another search or category.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {filteredProducts.map((product) => (
                <Link
                  href={`/product/${product.id}`}
                  key={product.id}
                  className="group"
                >
                  <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-gray-100">

                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-gray-400">
                        Product image coming soon
                      </div>
                    )}

                    {product.stock <= 0 && (
                      <span className="absolute left-3 top-3 bg-black px-3 py-2 text-xs text-white">
                        SOLD OUT
                      </span>
                    )}

                  </div>

                  <p className="mt-4 text-xs uppercase tracking-widest text-gray-500">
                    {product.category}
                  </p>

                  <h3 className="mt-2 font-semibold">
                    {product.name}
                  </h3>

                  <p className="mt-2 font-semibold">
                    GH₵ {Number(product.price).toFixed(2)}
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    {product.stock > 0
                      ? "Available"
                      : "Currently unavailable"}
                  </p>
                </Link>
              ))}
            </div>
          )}

        </div>
      </section>

      <footer className="bg-[#14213D] px-6 py-10 text-center text-white">
        <h2 className="font-bold tracking-widest">
          BITCH PLEASE CLOTHING
        </h2>

        <p className="mt-3 text-xs text-white/60">
          Fashion · Quality · Culture
        </p>

        <p className="mt-6 text-xs text-white/60">
          © 2026 Bitch Please Clothing. All rights reserved.
        </p>
      </footer>

    </main>
  );
}
export default function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    category?: string;
  }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <p>Loading our collection...</p>
        </div>
      }
    >
      <ShopContent searchParams={searchParams} />
    </Suspense>
  );
}