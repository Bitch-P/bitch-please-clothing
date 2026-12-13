import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProductBuyBox from "./product-buy-box";

type Props = {
  params: Promise<{ id: string }>;
};

async function ProductContent({ params }: Props) {
  const { id } = await params;

  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .select(
      "id, name, description, category, price, image_url, images, sizes, stock"
    )
    .eq("id", id)
    .eq("active", true)
    .maybeSingle();

  if (error || !product) {
    notFound();
  }

  const photos = Array.from(
    new Set(
      [product.image_url, ...(product.images || [])].filter(
        (photo): photo is string => Boolean(photo)
      )
    )
  );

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

      <div className="mx-auto max-w-7xl px-6 py-8 md:px-12">

        <div className="mb-8 text-sm text-gray-500">
          <Link href="/" className="hover:underline">Home</Link>
          {" / "}
          <Link href="/shop" className="hover:underline">Shop</Link>
          {" / "}
          <span className="text-[#14213D]">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 gap-12 md:grid-cols-2">

          <div>
            <div className="aspect-[4/5] overflow-hidden rounded-lg bg-gray-200">
              {photos[0] ? (
                <img
                  src={photos[0]}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-gray-500">
                  No product image available
                </div>
              )}
            </div>

            {photos.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {photos.slice(1).map((photo, index) => (
                  <div
                    key={photo}
                    className="aspect-square overflow-hidden rounded-md bg-gray-200"
                  >
                    <img
                      src={photo}
                      alt={`${product.name} view ${index + 2}`}
                      className="h-full w-full object-cover"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="py-4 md:py-10">

            <p className="text-xs uppercase tracking-[0.3em] text-[#A17D22]">
              {product.category}
            </p>

            <h1 className="mt-4 text-3xl font-bold md:text-5xl">
              {product.name}
            </h1>

            <p className="mt-5 text-2xl font-semibold">
              GH₵ {Number(product.price).toFixed(2)}
            </p>

            <div className="my-8 border-t border-[#14213D]/15" />

            <h2 className="text-sm font-semibold uppercase tracking-widest">
              Product Description
            </h2>

            <p className="mt-4 whitespace-pre-line text-sm leading-8 text-gray-600">
              {product.description || "More details coming soon."}
            </p>

            <ProductBuyBox
              product={{
                id: product.id,
                name: product.name,
                category: product.category,
                price: Number(product.price),
                image_url: product.image_url,
                sizes: product.sizes || [],
                stock: product.stock,
              }}
            />

          </div>
        </div>

      </div>

      <footer className="mt-16 bg-[#14213D] px-6 py-10 text-center text-white">
        <h2 className="font-bold tracking-widest">
          BITCH PLEASE CLOTHING
        </h2>
        <p className="mt-4 text-xs text-white/60">
          Fashion · Quality · Culture
        </p>
        <p className="mt-6 text-xs text-white/60">
          © 2026 Bitch Please Clothing. All rights reserved.
        </p>
      </footer>

    </main>
  );
}

export default function ProductPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F4EBD9] px-5 py-12 text-[#14213D]">
          <p className="mx-auto max-w-2xl text-center">Loading product...</p>
        </main>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}