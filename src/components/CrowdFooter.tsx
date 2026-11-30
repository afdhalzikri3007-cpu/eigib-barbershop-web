"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

interface Walker {
  x: number;
  y: number;
  dir: 1 | -1;
  speed: number;
  scale: number;
  phase: number;
  hairStyle: number;
  hasBeard: boolean;
}

/**
 * Footer 2-lapisan terinspirasi adxy.dev:
 * 1) Kanvas animasi karakter berjalan monokrom (full-bleed, overflow-hidden).
 * 2) Floating glassmorphic bar Eigib Barbershop di bagian bawah-tengah.
 */
export function CrowdFooter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let animationId = 0;
    let width = canvas.clientWidth;
    let height = canvas.clientHeight;

    const setupSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    setupSize();

    const count = width < 640 ? 18 : 34;
    const walkers: Walker[] = Array.from({ length: count }, (_, i) => {
      const dir: 1 | -1 = i % 2 === 0 ? 1 : -1;
      const scaleBase = width < 640 ? 0.68 : 0.9;
      const depth = 0.78 + (i % 5) * 0.08;
      return {
        x: Math.random() * (width + 120) - 60,
        y: height * (0.48 + (i % 5) * 0.09),
        dir,
        speed: (0.35 + Math.random() * 0.55) * depth,
        scale: scaleBase * depth,
        phase: Math.random() * Math.PI * 2,
        hairStyle: i % 4,
        hasBeard: i % 3 === 0,
      };
    }).sort((a, b) => a.y - b.y);

    const drawCharacter = (w: Walker, time: number) => {
      const bob = prefersReducedMotion
        ? 0
        : Math.abs(Math.sin(time * 0.005 * w.speed + w.phase)) * 4;
      const stride = prefersReducedMotion
        ? 0
        : Math.sin(time * 0.005 * w.speed + w.phase) * 9;

      ctx.save();
      ctx.translate(w.x, w.y - bob);
      ctx.scale(w.scale * w.dir, w.scale);

      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffe3";
      ctx.fillStyle = "#111111";

      // Legs
      ctx.beginPath();
      ctx.moveTo(-4, 18);
      ctx.lineTo(-4 - stride, 42);
      ctx.moveTo(4, 18);
      ctx.lineTo(4 + stride, 42);
      ctx.stroke();

      // Torso (minimalist jacket)
      ctx.beginPath();
      ctx.roundRect(-12, -14, 24, 34, 4);
      ctx.fill();
      ctx.stroke();

      // Collar detail
      ctx.beginPath();
      ctx.moveTo(-5, -14);
      ctx.lineTo(0, -4);
      ctx.lineTo(5, -14);
      ctx.stroke();

      // Head
      ctx.beginPath();
      ctx.arc(0, -28, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Hair style variation (barbershop theme)
      ctx.fillStyle = "#ffffe3";
      ctx.beginPath();
      if (w.hairStyle === 0) {
        // Pompadour / Quiff
        ctx.ellipse(2, -39, 11, 5, -0.15, 0, Math.PI * 2);
      } else if (w.hairStyle === 1) {
        // Buzz / Fade
        ctx.arc(0, -30, 11, Math.PI * 1.05, Math.PI * 1.95);
      } else if (w.hairStyle === 2) {
        // Side part
        ctx.roundRect(-11, -41, 21, 7, 3);
      } else {
        // Textured crop
        ctx.moveTo(-10, -32);
        ctx.lineTo(-6, -42);
        ctx.lineTo(0, -38);
        ctx.lineTo(6, -42);
        ctx.lineTo(11, -33);
        ctx.closePath();
      }
      ctx.fill();

      // Optional beard
      if (w.hasBeard) {
        ctx.beginPath();
        ctx.arc(2, -25, 9.5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.strokeStyle = "#ffffe3";
        ctx.lineWidth = 2.2;
        ctx.stroke();
      }

      ctx.restore();
    };

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      for (const w of walkers) {
        if (!prefersReducedMotion) {
          w.x += w.speed * w.dir;
          if (w.dir === 1 && w.x > width + 50) w.x = -50;
          if (w.dir === -1 && w.x < -50) w.x = width + 50;
        }
        drawCharacter(w, time);
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(render);
      }
    };

    animationId = requestAnimationFrame(render);
    window.addEventListener("resize", setupSize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", setupSize);
    };
  }, []);

  return (
    <footer className="relative mt-20 w-full overflow-hidden border-t border-[#ffffe3]/15 bg-[#09080a] pb-24 md:pb-8">
      {/* Lapisan 1: Full-bleed Walking Crowd Canvas (adxy.dev) */}
      <div className="relative h-44 sm:h-52 w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          className="h-full w-full block"
          aria-hidden="true"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#09080a] to-transparent"
        />
      </div>

      {/* Lapisan 2: Floating Glassmorphic Pill Bar (adxy.dev) */}
      <div className="relative z-10 mx-auto -mt-12 w-[calc(100%-2rem)] max-w-2xl border-t border-x border-b border-[#ffffe3]/20 bg-[#111111]/80 px-5 py-3.5 backdrop-blur-md">
        <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
          <div className="font-mono-tech text-xs text-[#a3a3a3]">
            <span className="text-[#ffffe3] font-semibold">EIGIB BARBERSHOP</span>
            {" · "}
            Jl. Mangga 1 No. 206 Belimbing, Padang
          </div>

          <div className="flex items-center gap-4 font-mono-tech text-xs text-[#ffffe3]">
            <a
              href="https://wa.me/6282175066596"
              target="_blank"
              rel="noreferrer"
              className="border-b border-[#ffffe3]/30 pb-0.5 transition-colors hover:border-[#ea301f] hover:text-[#ea301f]"
            >
              WA 0821-7506-6596 ↗
            </a>
            <Link
              href="/booking"
              className="border-b border-[#ea301f] pb-0.5 text-[#ea301f] transition-colors hover:text-[#ffffe3]"
            >
              Booking
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
