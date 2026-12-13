
import Link from "next/link";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  image_url: string | null;
};

async function FeaturedProducts() {
  const supabase = await createClient();

  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, category, price, image_url")
    .eq("active", true)
    .eq("featured", true)
    .order("created_at", { ascending: false })
    .limit(4);

  if (error) {
    return (
      <p className="py-10 text-center text-red-600">
        Unable to load products. Please try again later.
      </p>
    );
  }

  if (!products || products.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-12 text-center">
        <p className="text-lg font-semibold">New arrivals coming soon.</p>
        <p className="mt-2 text-sm text-gray-500">
          Our latest collection will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
      {products.map((product: Product) => (
        <Link
          href={`/product/${product.id}`}
          key={product.id}
          className="group"
        >
          <div className="aspect-[4/5] overflow-hidden rounded-lg bg-gray-200">
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-gray-500">
                No product image
              </div>
            )}
          </div>

          <p className="mt-4 text-xs uppercase tracking-widest text-gray-500">
            {product.category}
          </p>

          <h3 className="mt-1 font-semibold">{product.name}</h3>

          <p className="mt-2 font-medium">
            GH₵ {Number(product.price).toFixed(2)}
          </p>
        </Link>
      ))}
    </div>
  );
}

function LoadingProducts() {
  return (
    <div className="py-12 text-center text-gray-500">
      Loading collection...
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F4EBD9] text-[#14213D]">
      <header className="flex items-center justify-between border-b border-[#14213D]/10 px-6 py-5 md:px-12">
        <Link href="/" className="text-xl font-bold tracking-widest">
          BITCH PLEASE
          <span className="block text-xs font-normal tracking-[0.35em]">
            CLOTHING
          </span>
        </Link>

        <nav className="flex items-center gap-6 text-sm font-medium">
          <Link href="/">Home</Link>
          <Link href="/shop">Shop</Link>
          <Link href="/cart">Bag</Link>
        </nav>
      </header>

      <section className="px-6 py-24 text-center md:px-12 md:py-36">
        <p className="mb-5 text-xs font-semibold uppercase tracking-[0.4em] text-[#A17D22]">
          Fashion · Quality · Culture
        </p>

        <h1 className="mx-auto max-w-4xl text-5xl font-bold leading-tight md:text-7xl">
          WEAR YOUR
          <br />
          IDENTITY.
        </h1>

        <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-[#14213D]/70 md:text-base">
          Premium streetwear. Exceptional quality.
          Everyday style without compromise.
        </p>

        <Link
          href="/shop"
          className="mt-9 inline-block bg-[#14213D] px-10 py-4 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-[#D4AF37] hover:text-[#14213D]"
        >
          Explore Collection
        </Link>
      </section>

      <section className="bg-white px-6 py-20 md:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex items-end justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-[#A17D22]">
                Carefully selected
              </p>
              <h2 className="mt-3 text-3xl font-bold md:text-4xl">
                Featured Collection
              </h2>
            </div>

            <Link
              href="/shop"
              className="text-sm font-semibold underline underline-offset-4"
            >
              View all
            </Link>
          </div>

          <Suspense fallback={<LoadingProducts />}>
            <FeaturedProducts />
          </Suspense>
        </div>
      </section>

      <section className="px-6 py-20 text-center md:px-12">
        <h2 className="text-3xl font-bold">
          QUALITY IS THE STANDARD.
        </h2>
        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#14213D]/70">
          Discover clothing designed for confidence,
          comfort and individual expression.
        </p>
      </section>

      <footer className="bg-[#14213D] px-6 py-10 text-center text-white">
        <h2 className="font-bold tracking-widest">
          BITCH PLEASE CLOTHING
        </h2>
        <p className="mt-3 text-xs text-white/60">
          Fashion · Quality · Culture
        </p>
        <p className="mt-6 text-xs text-white/60">
         © 2026 Bitch Please Clothing.
          All rights reserved.
        </p>
      </footer>
    </main>
  );
}
