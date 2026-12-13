
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type CartItem = {
  product_id: string;
  name: string;
  category: string;
  price: number;
  image_url: string | null;
  size: string;
  quantity: number;
};

export default function CartPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("bpc-cart");

      if (savedCart) {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
    } catch {
      setCart([]);
    } finally {
      setLoading(false);
    }
  }, []);

  function updateCart(updatedCart: CartItem[]) {
    setCart(updatedCart);
    localStorage.setItem("bpc-cart", JSON.stringify(updatedCart));
  }

  function changeQuantity(index: number, amount: number) {
    const updated = [...cart];

    updated[index].quantity = Math.max(
      1,
      updated[index].quantity + amount
    );

    updateCart(updated);
  }

  function removeItem(index: number) {
    const updated = cart.filter((_, i) => i !== index);
    updateCart(updated);
  }

  const subtotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency: "GHS",
    }).format(price);

  if (loading) {
    return (
      <main className="min-h-screen bg-white p-10 text-center">
        Loading your shopping bag...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white px-5 py-12 text-[#14213D] md:px-12">

      <div className="mx-auto max-w-6xl">

        <div className="mb-10">
          <p className="mb-3 text-xs uppercase tracking-[0.3em] text-gray-500">
            Bitch Please Clothing
          </p>

          <h1 className="text-3xl font-bold uppercase tracking-wider md:text-4xl">
            Your Shopping Bag
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Review your selected items before checkout.
          </p>
        </div>

        {cart.length === 0 ? (

          <div className="border border-gray-200 px-6 py-20 text-center">

            <h2 className="mb-4 text-xl font-semibold">
              Your bag is currently empty.
            </h2>

            <p className="mb-8 text-sm text-gray-500">
              Discover our latest clothing collections.
            </p>

            <Link
              href="/shop"
              className="inline-block bg-[#14213D] px-10 py-4 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-[#D4AF37] hover:text-[#14213D]"
            >
              Continue Shopping
            </Link>

          </div>

        ) : (

          <div className="grid gap-12 lg:grid-cols-[1fr_350px]">

            <section>

              <div className="mb-5 hidden grid-cols-[1fr_120px_120px] border-b border-gray-200 pb-4 text-xs font-semibold uppercase tracking-wider text-gray-500 md:grid">
                <span>Product</span>
                <span>Quantity</span>
                <span className="text-right">Total</span>
              </div>

              <div className="space-y-7">

                {cart.map((item, index) => (

                  <div
                    key={`${item.product_id}-${item.size}`}
                    className="grid gap-5 border-b border-gray-200 pb-7 md:grid-cols-[1fr_120px_120px] md:items-center"
                  >

                    <div className="flex gap-5">

                      <div className="h-32 w-28 shrink-0 bg-gray-100">
                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>

                      <div className="flex flex-col justify-center">

                        <h3 className="font-semibold">
                          {item.name}
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                          {item.category}
                        </p>

                        {item.size && (
                          <p className="mt-1 text-sm text-gray-500">
                            Size: {item.size}
                          </p>
                        )}

                        <p className="mt-2 text-sm font-medium">
                          {formatPrice(item.price)}
                        </p>

                        <button
                          onClick={() => removeItem(index)}
                          className="mt-3 w-fit text-xs text-red-600 underline"
                        >
                          Remove
                        </button>

                      </div>
                    </div>

                    <div className="flex items-center gap-4">

                      <span className="text-xs text-gray-500 md:hidden">
                        Quantity:
                      </span>

                      <div className="flex items-center border border-gray-300">

                        <button
                          onClick={() => changeQuantity(index, -1)}
                          className="px-3 py-2"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span className="min-w-10 text-center text-sm">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => changeQuantity(index, 1)}
                          className="px-3 py-2"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>

                      </div>
                    </div>

                    <div className="text-left font-semibold md:text-right">
                      {formatPrice(item.price * item.quantity)}
                    </div>

                  </div>

                ))}

              </div>

              <Link
                href="/shop"
                className="mt-8 inline-block text-sm underline underline-offset-4"
              >
                ← Continue Shopping
              </Link>

            </section>

            <aside className="h-fit border border-gray-200 p-7">

              <h2 className="mb-7 text-lg font-bold uppercase tracking-wider">
                Order Summary
              </h2>

              <div className="mb-5 flex justify-between text-sm">
                <span>Items ({cart.reduce((n, item) => n + item.quantity, 0)})</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <div className="mb-5 flex justify-between border-t border-gray-200 pt-5 font-semibold">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <p className="mb-7 text-xs text-gray-500">
                Delivery charges will be calculated during checkout.
              </p>

              <Link
                href="/checkout"
                className="block w-full bg-[#14213D] px-6 py-4 text-center text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-[#D4AF37] hover:text-[#14213D]"
              >
                Proceed to Checkout
              </Link>

            </aside>

          </div>

        )}

      </div>

    </main>
  );
}
