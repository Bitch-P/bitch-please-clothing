import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import PrintButton from "./printButton";

type ReceiptItem = {
  product_name: string;
  size: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
};

type Receipt = {
  receipt_number: string;
  order_number: number;
  customer_name: string;
  phone: string;
  delivery_method: string;
  delivery_town: string | null;
  delivery_address: string | null;
  status: string;
  payment_status: string;
  payment_method: string | null;
  subtotal: number;
  delivery_fee: number;
  total: number;
  created_at: string;
  confirmed_at: string | null;
  paid_at: string | null;
  items: ReceiptItem[];
};

type Props = {
  params: Promise<{ token: string }>;
};

async function ReceiptContent({ params }: Props) {
  const { token } = await params;

  // Validate the receipt token before querying Supabase.
  const uuidPattern =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(token)) {
    notFound();
  }

  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_receipt", {
    p_token: token,
  });

  if (error || !data) {
    notFound();
  }

  const receipt = data as Receipt;

  const { data: settings } = await supabase
    .from("business_settings")
    .select(
      "business_name, tagline, phone, receipt_footer, currency_symbol"
    )
    .eq("id", 1)
    .maybeSingle();

  const businessName =
    settings?.business_name || "BITCH PLEASE CLOTHING";

  const currency = settings?.currency_symbol || "GH₵";

  const money = (amount: number) =>
    `${currency} ${Number(amount).toLocaleString("en-GH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const date = (value: string | null) =>
    value
      ? new Date(value).toLocaleString("en-GB", {
          dateStyle: "long",
          timeStyle: "short",
          timeZone: "Africa/Accra",
        })
      : "Not available";

  const isPaid = receipt.payment_status === "paid";

  return (
    <main className="min-h-screen bg-[#F4EBD9] px-4 py-10 text-[#14213D] sm:px-6">
      <div className="mx-auto max-w-3xl">

        {/* Receipt header */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 print:hidden">
          <a href="/" className="text-sm font-semibold hover:underline">
            ← Back to Store
          </a>
          <PrintButton />
        </div>

        {/* Receipt document */}
        <article className="overflow-hidden rounded-xl bg-white shadow-xl print:rounded-none print:shadow-none">

          <header className="bg-[#14213D] px-6 py-10 text-center text-white sm:px-10">
            <p className="mb-3 text-xs font-medium uppercase tracking-[0.35em] text-[#D4AF37]">
              Official Customer Receipt
            </p>

            <h1 className="text-3xl font-black uppercase tracking-wider sm:text-4xl">
              {businessName}
            </h1>

            <p className="mt-3 text-sm text-gray-300">
              Premium Quality for Less
            </p>

            <div className="mx-auto mt-6 h-1 w-20 bg-[#D4AF37]" />
          </header>

          <div className="p-6 sm:p-10">

            {/* Receipt number */}
            <div className="mb-8 flex flex-wrap justify-between gap-4 border-b border-gray-200 pb-6">
              <div>
                <p className="text-xs uppercase tracking-widest text-gray-500">
                  Receipt Number
                </p>
                <p className="mt-2 text-lg font-bold">
                  {receipt.receipt_number}
                </p>
              </div>

              <div className="text-right">
                <p className="text-xs uppercase tracking-widest text-gray-500">
                  Order Number
                </p>
                <p className="mt-2 text-lg font-bold">
                  #{receipt.order_number}
                </p>
              </div>
            </div>

            {/* Customer information */}
            <section className="mb-8">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-widest">
                Customer Information
              </h2>

              <div className="grid gap-5 rounded-lg bg-[#F8F6F1] p-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">Customer Name</p>
                  <p className="mt-1 font-semibold">
                    {receipt.customer_name}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Phone Number</p>
                  <p className="mt-1 font-semibold">{receipt.phone}</p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Order Date</p>
                  <p className="mt-1 font-semibold">
                    {date(receipt.created_at)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">Order Status</p>
                  <p className="mt-1 font-semibold capitalize">
                    {receipt.status}
                  </p>
                </div>
              </div>
            </section>

            {/* Purchased products */}
            <section className="mb-8">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-widest">
                Purchased Items
              </h2>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b-2 border-[#D4AF37] text-xs uppercase text-gray-500">
                      <th className="py-3 pr-2">Product</th>
                      <th className="px-2 py-3">Size</th>
                      <th className="px-2 py-3 text-center">Qty</th>
                      <th className="px-2 py-3 text-right">Price</th>
                      <th className="py-3 pl-2 text-right">Total</th>
                    </tr>
                  </thead>

                  <tbody>
                    {receipt.items?.map((item, index) => (
                      <tr
                        key={index}
                        className="border-b border-gray-100"
                      >
                        <td className="py-4 pr-2 font-semibold">
                          {item.product_name}
                        </td>
                        <td className="px-2 py-4">
                          {item.size || "N/A"}
                        </td>
                        <td className="px-2 py-4 text-center">
                          {item.quantity}
                        </td>
                        <td className="px-2 py-4 text-right whitespace-nowrap">
                          {money(item.unit_price)}
                        </td>
                        <td className="py-4 pl-2 text-right font-semibold whitespace-nowrap">
                          {money(item.line_total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Delivery information */}
            <section className="mb-8 rounded-lg bg-[#F8F6F1] p-5">
              <h2 className="mb-3 text-sm font-bold uppercase tracking-widest">
                Delivery Information
              </h2>

              <p className="text-sm">
                <span className="font-semibold">Method:</span>{" "}
                <span className="capitalize">
                  {receipt.delivery_method}
                </span>
              </p>

              {receipt.delivery_town && (
                <p className="mt-2 text-sm">
                  <span className="font-semibold">Town:</span>{" "}
                  {receipt.delivery_town}
                </p>
              )}

              {receipt.delivery_address && (
                <p className="mt-2 text-sm">
                  <span className="font-semibold">Address:</span>{" "}
                  {receipt.delivery_address}
                </p>
              )}
            </section>

            {/* Payment summary */}
            <section className="mb-8">
              <h2 className="mb-4 text-sm font-bold uppercase tracking-widest">
                Payment Summary
              </h2>

              <div className="ml-auto max-w-sm space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold">
                    {money(receipt.subtotal)}
                  </span>
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery Fee</span>
                  <span className="font-semibold">
                    {money(receipt.delivery_fee)}
                  </span>
                </div>

                <div className="flex justify-between border-t-2 border-[#D4AF37] pt-4 text-lg font-black">
                  <span>Total</span>
                  <span>{money(receipt.total)}</span>
                </div>

                <div className="flex items-center justify-between pt-3">
                  <span className="text-sm font-semibold">
                    Payment Status
                  </span>

                  <span
                    className={`rounded-full px-4 py-2 text-xs font-bold uppercase ${
                      isPaid
                        ? "bg-green-100 text-green-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {receipt.payment_status}
                  </span>
                </div>

                {receipt.payment_method && (
                  <p className="text-right text-xs text-gray-500">
                    Payment Method: {receipt.payment_method}
                  </p>
                )}
              </div>
            </section>

            {/* Important dates */}
            <section className="mb-8 border-t border-gray-200 pt-5 text-sm text-gray-600">
              <p>
                <span className="font-semibold">Confirmed:</span>{" "}
                {date(receipt.confirmed_at)}
              </p>

              {receipt.paid_at && (
                <p className="mt-2">
                  <span className="font-semibold">Paid On:</span>{" "}
                  {date(receipt.paid_at)}
                </p>
              )}
            </section>

            {/* Footer */}
            <footer className="border-t border-gray-200 pt-8 text-center">
              <h3 className="text-lg font-black uppercase tracking-widest">
                Thank You!
              </h3>

              <p className="mt-3 text-sm text-gray-500">
                {settings?.receipt_footer ||
                  "Aww Bitch Please Thanks You"}
              </p>

              <p className="mt-5 text-xs text-gray-400">
                This is an official electronic receipt from {businessName}.
              </p>
            </footer>

          </div>
        </article>

        <div className="mt-6 text-center print:hidden">
          <PrintButton />
        </div>
      </div>

      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 12mm;
          }

          body {
            background: white !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          main {
            min-height: auto !important;
            padding: 0 !important;
            background: white !important;
          }

          article {
            box-shadow: none !important;
          }
        }
      `}</style>
    </main>
  );
}

export default function ReceiptPage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#F4EBD9] px-5 py-12 text-[#14213D]">
          <p className="mx-auto max-w-2xl text-center">Loading receipt...</p>
        </main>
      }
    >
      <ReceiptContent params={params} />
    </Suspense>
  );
}