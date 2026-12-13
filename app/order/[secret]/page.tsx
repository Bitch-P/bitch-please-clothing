import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Props = {
  params: Promise<{ secret: string }>;
};

type OrderItem = {
  product_name: string;
  size: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
};

type Order = {
  order_number: number;
  customer_name: string;
  delivery_method: string;
  delivery_town: string | null;
  status: string;
  payment_status: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  rejection_reason: string | null;
  receipt_token: string | null;
  created_at: string;
  items: OrderItem[];
};

async function OrderTrackingContent({ params }: Props) {
  const { secret } = await params;

  // Order access tokens must be UUIDs.
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(secret)) {
    notFound();
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_order_status", {
    p_token: secret,
  });

  if (error || !data) {
    notFound();
  }

  const order = data as Order;

  const money = (amount: number) =>
    `GH₵ ${Number(amount).toFixed(2)}`;

  const statusLabel: Record<string, string> = {
    pending: "Awaiting confirmation",
    confirmed: "Confirmed",
    rejected: "Rejected",
    completed: "Completed",
  };

  const whatsappMessage = `Hello BITCH PLEASE CLOTHING, I would like to enquire about my order.

Customer: ${order.customer_name}
Order Number: #${order.order_number}
Order Total: GH₵ ${Number(order.total).toFixed(2)}

Thank you.`;

  const whatsappUrl = `https://wa.me/233247408573?text=${encodeURIComponent(
    whatsappMessage
  )}`;

  return (
    <main className="min-h-screen bg-[#F4EBD9] px-5 py-12 text-[#14213D]">
      <div className="mx-auto max-w-2xl">

        <Link href="/" className="font-bold tracking-widest">
          BITCH PLEASE CLOTHING
        </Link>

        <div className="mt-8 rounded-xl bg-white p-6 shadow md:p-9">

          <p className="text-xs uppercase tracking-[0.3em] text-[#A17D22]">
            Customer order information
          </p>

          <h1 className="mt-3 text-3xl font-bold">
            Track Your Order
          </h1>

          <p className="mt-3 text-gray-600">
            Hello {order.customer_name}, here is the latest
            information about your order.
          </p>

          <div className="mt-7 rounded-lg bg-[#F4EBD9] p-5">
            <p className="text-sm text-gray-600">Order Number</p>
            <p className="mt-1 text-2xl font-bold">
              #{order.order_number}
            </p>

            <p className="mt-5 text-sm text-gray-600">
              Order Status
            </p>
            <p className="mt-1 font-bold capitalize">
              {statusLabel[order.status] || order.status}
            </p>

            <p className="mt-4 text-sm text-gray-600">
              Payment Status
            </p>
            <p className="mt-1 font-semibold capitalize">
              {order.payment_status}
            </p>
          </div>

          {order.status === "rejected" && order.rejection_reason && (
            <div className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-700">
              <strong>Reason:</strong> {order.rejection_reason}
            </div>
          )}

          <h2 className="mt-8 text-xl font-bold">Your Items</h2>

          <div className="mt-4 space-y-4">
            {order.items.map((item, index) => (
              <div
                key={index}
                className="flex justify-between gap-4 border-b pb-4"
              >
                <div>
                  <p className="font-semibold">{item.product_name}</p>
                  {item.size && (
                    <p className="text-sm text-gray-500">
                      Size: {item.size}
                    </p>
                  )}
                  <p className="text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>
                </div>

                <p className="font-semibold">
                  {money(item.line_total)}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-7 space-y-3 border-t pt-5">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{money(order.subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span>Delivery Fee</span>
              <span>{money(order.delivery_fee)}</span>
            </div>

            <div className="flex justify-between border-t pt-4 text-lg font-bold">
              <span>Total</span>
              <span>{money(order.total)}</span>
            </div>
          </div>

          <div className="mt-7 rounded-lg bg-gray-50 p-4 text-sm text-gray-600">
            <p>
              Delivery method:{" "}
              <strong className="capitalize">
                {order.delivery_method}
              </strong>
            </p>

            {order.delivery_town && (
              <p className="mt-2">
                Town: {order.delivery_town}
              </p>
            )}
          </div>

          {order.receipt_token && (
            <Link
              href={`/receipt/${order.receipt_token}`}
              className="mt-7 block rounded-lg bg-[#14213D] px-5 py-4 text-center font-semibold text-white hover:bg-[#D4AF37] hover:text-[#14213D]"
            >
              View Official Receipt
            </Link>
          )}

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 block rounded-lg bg-[#25D366] px-5 py-4 text-center font-semibold text-white hover:bg-[#1DA851]"
          >
            Contact Us on WhatsApp
          </a>

          <p className="mt-8 text-center text-xs text-gray-500">
            Thank you for shopping with BITCH PLEASE CLOTHING.
          </p>

        </div>
      </div>
    </main>
  );
}

export default function OrderTrackingPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F4EBD9] px-5 py-12 text-[#14213D]">
          <p className="mx-auto max-w-2xl text-center">
            Loading your order...
          </p>
        </main>
      }
    >
      <OrderTrackingContent params={params} />
    </Suspense>
  );
}