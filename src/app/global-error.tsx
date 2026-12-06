"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-dvh overflow-x-hidden bg-[#09080a] text-[#ffffe3] antialiased selection:bg-[#ffffe3] selection:text-[#ea301f]">
        <main className="relative flex min-h-dvh w-full flex-col items-center justify-center px-4 py-12">
          <div
            aria-hidden="true"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.04) 1px, transparent 0)",
              backgroundSize: "10px 10px",
            }}
            className="pointer-events-none fixed inset-0"
          />
          <div className="relative z-10 w-full max-w-xl border border-dashed border-[#767676]/75 bg-[#111111]/95 p-7 sm:p-10 shadow-[0_32px_80px_-20px_rgba(234,48,31,0.3)]">
            <span className="inline-flex items-center gap-2 border border-[#ea301f]/50 bg-[#ea301f]/12 px-2.5 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#ea301f]">
              CRITICAL_FAULT // 500
            </span>

            <h1 className="mt-4 text-4xl sm:text-6xl font-bold uppercase tracking-[-0.03em] text-[#ffffe3]">
              SISTEM TERHENTI{" "}
              <span className="italic text-[#ea301f]">sesaat</span>
            </h1>

            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#a3a3a3]">
              Terjadi gangguan kritis pada tata letak utama aplikasi. Klik tombol di bawah untuk memulihkan studio atau kembali ke halaman utama.
            </p>

            {error.digest && (
              <p className="mt-3 font-mono text-xs uppercase text-[#767676]">
                DIGEST: {error.digest}
              </p>
            )}

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={reset}
                className="min-h-[48px] flex-1 cursor-pointer border border-[#ea301f] bg-[#ea301f] px-5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#ffffe3] transition-transform duration-150 hover:-translate-y-0.5 active:scale-95"
              >
                PULIHKAN SISTEM ↻
              </button>
              <Link
                href="/"
                className="flex min-h-[48px] flex-1 items-center justify-center border border-[#ffffe3]/35 bg-[#09080a] px-5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#ffffe3] transition-colors hover:border-[#ff6200] hover:text-[#ff6200]"
              >
                KE BERANDA →
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
