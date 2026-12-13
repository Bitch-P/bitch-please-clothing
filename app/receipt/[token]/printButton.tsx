
"use client";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="rounded-lg bg-[#14213D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#263b64]"
    >
      Print / Save as PDF
    </button>
  );
}
