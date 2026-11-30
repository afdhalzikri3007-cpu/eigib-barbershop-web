export default function AppLoading() {
  return (
    <div
      role="status"
      aria-label="Memuat halaman"
      className="flex min-h-[70dvh] w-full flex-col items-center justify-center bg-[#09080a] px-4 py-16"
    >
      <div className="relative flex flex-col items-center border border-[#ffffe3]/15 bg-[#121214] px-10 py-8">
        {/* 4 Corner L-Brackets */}
        <span className="pointer-events-none absolute -top-px -left-px h-3 w-3 border-t-2 border-l-2 border-[#ff6200]" />
        <span className="pointer-events-none absolute -top-px -right-px h-3 w-3 border-t-2 border-r-2 border-[#ff6200]" />
        <span className="pointer-events-none absolute -bottom-px -left-px h-3 w-3 border-b-2 border-l-2 border-[#ff6200]" />
        <span className="pointer-events-none absolute -bottom-px -right-px h-3 w-3 border-b-2 border-r-2 border-[#ff6200]" />

        {/* Dual Rotating Tactical Reticle + Stencil E */}
        <div className="relative flex h-16 w-16 items-center justify-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-dashed border-[#ff6200]/70 [animation-duration:2.8s]" />
          <div className="flex h-9 w-9 items-center justify-center bg-[#ff6200] font-fc-condensed text-2xl font-bold text-[#121214]">
            E
          </div>
        </div>

        <p className="mt-5 font-construct-mono text-xs tracking-[0.2em] text-[#ff7235] uppercase animate-pulse">
          MEMUAT MODUL STUDIO...
        </p>
      </div>
    </div>
  );
}
