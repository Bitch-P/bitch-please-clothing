
"use client";

import { useState } from "react";
import Link from "next/link";

type Props = {
  product: {
    id: string;
    name: string;
    category: string;
    price: number;
    image_url: string | null;
    sizes: string[];
    stock: number;
  };
};

type CartItem = {
  product_id: string;
  name: string;
  category: string;
  price: number;
  image_url: string | null;
  size: string;
  quantity: number;
};

export default function ProductBuyBox({ product }: Props) {
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");

  const hasSizes = product.sizes && product.sizes.length > 0;
  const soldOut = product.stock <= 0;

  function addToBag() {
    setMessage("");

    if (hasSizes && !selectedSize) {
      setMessage("Please select a size first.");
      return;
    }

    if (quantity > product.stock) {
      setMessage("Not enough stock available.");
      return;
    }

    try {
      const existing = localStorage.getItem("bpc-cart");
      const cart: CartItem[] = existing ? JSON.parse(existing) : [];

      const size = selectedSize || "";

      const existingItem = cart.find(
        (item) =>
          item.product_id === product.id &&
          item.size === size
      );

      if (existingItem) {
        if (existingItem.quantity + quantity > product.stock) {
          setMessage("Your bag quantity exceeds available stock.");
          return;
        }

        existingItem.quantity += quantity;
      } else {
        cart.push({
          product_id: product.id,
          name: product.name,
          category: product.category,
          price: Number(product.price),
          image_url: product.image_url,
          size,
          quantity,
        });
      }

      localStorage.setItem("bpc-cart", JSON.stringify(cart));
      setMessage("Added to your bag successfully!");
    } catch {
      setMessage("Unable to update your bag. Please try again.");
    }
  }

  return (
    <div className="mt-8 space-y-7">

      {hasSizes && (
        <div>
          <div className="mb-3 flex justify-between">
            <h3 className="text-sm font-semibold">Select Size</h3>
            <span className="text-xs text-gray-500">
              {selectedSize || "Choose your size"}
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            {product.sizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setSelectedSize(size)}
                className={`min-w-12 border px-4 py-3 text-sm font-medium transition ${
                  selectedSize === size
                    ? "border-[#14213D] bg-[#14213D] text-white"
                    : "border-gray-300 hover:border-[#14213D]"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-3 text-sm font-semibold">Quantity</h3>

        <div className="flex w-fit items-center border border-gray-300">
          <button
            type="button"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="px-5 py-3 disabled:opacity-30"
          >
            −
          </button>

          <span className="min-w-10 text-center">{quantity}</span>

          <button
            type="button"
            disabled={quantity >= product.stock}
            onClick={() =>
              setQuantity((q) => Math.min(product.stock, q + 1))
            }
            className="px-5 py-3 disabled:opacity-30"
          >
            +
          </button>
        </div>
      </div>

      <p className="text-sm text-gray-500">
        {soldOut
          ? "Currently sold out"
          : `${product.stock} available in stock`}
      </p>

      <button
        type="button"
        onClick={addToBag}
        disabled={soldOut}
        className="w-full bg-[#14213D] px-8 py-4 text-sm font-semibold uppercase tracking-widest text-white transition hover:bg-[#D4AF37] hover:text-[#14213D] disabled:cursor-not-allowed disabled:bg-gray-400"
      >
        {soldOut ? "Sold Out" : "Add to Bag"}
      </button>

      {message && (
        <p
          role="status"
          className="text-sm font-medium text-[#14213D]"
        >
          {message}
        </p>
      )}

      <Link
        href="/cart"
        className="block text-center text-sm underline underline-offset-4"
      >
        View Shopping Bag
      </Link>

    </div>
  );
}
