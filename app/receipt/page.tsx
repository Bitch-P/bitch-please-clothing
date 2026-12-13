
import Link from "next/link";

export default function ReceiptHomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4EBD9] px-5">
      <div className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow-xl">

        <h1 className="text-3xl font-black uppercase tracking-wider text-[#14213D]">
          BITCH PLEASE CLOTHING
        </h1>

        <div className="mx-auto my-6 h-1 w-20 bg-[#D4AF37]" />

        <h2 className="text-xl font-bold text-[#14213D]">
          Customer Receipts
        </h2>

        <p className="mt-4 text-sm leading-7 text-gray-600">
          Your official order receipt will be available through
          the unique receipt link provided after your order
          has been confirmed.
        </p>

        <Link
          href="/"
          className="mt-8 inline-block rounded-lg bg-[#14213D] px-7 py-3 font-semibold text-white hover:bg-[#263b64]"
        >
          Return to Store
        </Link>

        <p className="mt-8 text-xs text-gray-400">
          Premium Quality for Less
        </p>

      </div>
    </main>
  );
}
