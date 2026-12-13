
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type CartItem = {
  product_id: string;
  name: string;
  price: number;
  size: string;
  quantity: number;
};

export default function CheckoutPage() {
  const router = useRouter();
  const supabase = createClient();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState("delivery");
  const [town, setTown] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("bpc-cart");

      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
    } catch {
      setError("Unable to read your shopping bag.");
    } finally {
      setLoading(false);
    }
  }, []);

  const subtotal = cart.reduce(
    (total, item) => total + Number(item.price) * item.quantity,
    0
  );

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-GH", {
      style: "currency",
      currency: "GHS",
    }).format(price);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (cart.length === 0) {
      setError("Your shopping bag is empty.");
      return;
    }

    setSubmitting(true);

    try {
      const items = cart.map((item) => ({
        product_id: item.product_id,
        size: item.size || "",
        quantity: item.quantity,
      }));

      const { data, error: orderError } = await supabase.rpc(
        "place_order",
        {
          p_customer_name: customerName.trim(),
          p_phone: phone.trim(),
          p_email: email.trim() || null,
          p_delivery_method: deliveryMethod,
          p_delivery_town:
            deliveryMethod === "delivery" ? town.trim() : null,
          p_delivery_address:
            deliveryMethod === "delivery" ? address.trim() : null,
          p_notes: notes.trim() || null,
          p_items: items,
        }
      );

      if (orderError) {
        throw orderError;
      }

      if (!data?.access_token) {
        throw new Error("Order was created but no tracking link was returned.");
      }

      localStorage.removeItem("bpc-cart");

      router.push(`/order/${data.access_token}`);

    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";

      setError(message);
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="min-h-screen p-10 text-center">
        Loading checkout...
      </main>
    );
  }

  if (cart.length === 0) {
    return (
      <main className="min-h-screen bg-white px-5 py-20 text-center text-[#14213D]">

        <h1 className="mb-4 text-3xl font-bold">
          Your Bag Is Empty
        </h1>

        <p className="mb-8 text-gray-500">
          Add some products before proceeding to checkout.
        </p>

        <Link
          href="/shop"
          className="inline-block bg-[#14213D] px-10 py-4 text-white"
        >
          Explore Collection
        </Link>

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

          <h1 className="text-3xl font-bold uppercase tracking-wider">
            Checkout
          </h1>

          <p className="mt-3 text-sm text-gray-500">
            Complete your details to place your order.
          </p>

        </div>

        <form onSubmit={handleSubmit}>

          <div className="grid gap-12 lg:grid-cols-[1fr_350px]">

            <section className="space-y-9">

              <div>

                <h2 className="mb-6 text-xl font-semibold">
                  Customer Information
                </h2>

                <div className="space-y-5">

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Full Name *
                    </label>

                    <input
                      required
                      minLength={2}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full border border-gray-300 px-4 py-4 outline-none focus:border-[#14213D]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Phone Number *
                    </label>

                    <input
                      required
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 0241234567"
                      className="w-full border border-gray-300 px-4 py-4 outline-none focus:border-[#14213D]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Email Address (Optional)
                    </label>

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="example@email.com"
                      className="w-full border border-gray-300 px-4 py-4 outline-none focus:border-[#14213D]"
                    />
                  </div>

                </div>

              </div>

              <div>

                <h2 className="mb-6 text-xl font-semibold">
                  Delivery Method
                </h2>

                <div className="grid gap-4 sm:grid-cols-2">

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("delivery")}
                    className={`border p-5 text-left ${
                      deliveryMethod === "delivery"
                        ? "border-[#14213D] bg-gray-50"
                        : "border-gray-300"
                    }`}
                  >
                    <span className="block font-semibold">
                      Delivery
                    </span>

                    <span className="mt-2 block text-xs text-gray-500">
                      Have your order delivered to your location.
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDeliveryMethod("pickup")}
                    className={`border p-5 text-left ${
                      deliveryMethod === "pickup"
                        ? "border-[#14213D] bg-gray-50"
                        : "border-gray-300"
                    }`}
                  >
                    <span className="block font-semibold">
                      Pickup
                    </span>

                    <span className="mt-2 block text-xs text-gray-500">
                      Arrange to collect your order.
                    </span>
                  </button>

                </div>

              </div>

              {deliveryMethod === "delivery" && (

                <div className="space-y-5">

                  <h2 className="text-xl font-semibold">
                    Delivery Address
                  </h2>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Town / City *
                    </label>

                    <input
                      required
                      value={town}
                      onChange={(e) => setTown(e.target.value)}
                      placeholder="Enter your town or city"
                      className="w-full border border-gray-300 px-4 py-4 outline-none focus:border-[#14213D]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium">
                      Full Delivery Address *
                    </label>

                    <textarea
                      required
                      rows={4}
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Enter your house address, landmark or location details"
                      className="w-full border border-gray-300 px-4 py-4 outline-none focus:border-[#14213D]"
                    />

                  </div>

                </div>

              )}

              <div>

                <h2 className="mb-4 text-xl font-semibold">
                  Additional Notes
                </h2>

                <textarea
                  rows={4}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Any special instructions? (Optional)"
                  className="w-full border border-gray-300 px-4 py-4 outline-none focus:border-[#14213D]"
                />

              </div>

            </section>

            <aside className="h-fit border border-gray-200 p-7">

              <h2 className="mb-7 text-lg font-bold uppercase tracking-wider">
                Your Order
              </h2>

              <div className="space-y-5">

                {cart.map((item) => (

                  <div
                    key={`${item.product_id}-${item.size}`}
                    className="flex justify-between gap-4 text-sm"
                  >

                    <div>
                      <p className="font-medium">
                        {item.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {item.size && `Size: ${item.size} · `}
                        Qty: {item.quantity}
                      </p>
                    </div>

                    <span className="font-medium">
                      {formatPrice(item.price * item.quantity)}
                    </span>

                  </div>

                ))}

              </div>

              <div className="mt-7 flex justify-between border-t border-gray-200 pt-5 font-semibold">
                <span>Subtotal</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              <p className="mt-4 text-xs text-gray-500">
                Delivery charges will be agreed with you after your order is reviewed.
              </p>

              {error && (
                <p role="alert" className="mt-5 text-sm text-red-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="mt-7 w-full bg-[#14213D] px-6 py-4 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-[#D4AF37] hover:text-[#14213D] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? "Placing Order..." : "Place Order"}
              </button>

              <p className="mt-4 text-center text-xs text-gray-500">
                No online payment is required at this stage.
              </p>

              <Link
                href="/cart"
                className="mt-6 block text-center text-sm underline"
              >
                Return to Shopping Bag
              </Link>

            </aside>

          </div>

        </form>

      </div>

    </main>
  );
}
