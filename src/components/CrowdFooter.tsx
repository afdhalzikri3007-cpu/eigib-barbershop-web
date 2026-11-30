"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

interface CrowdAgent {
  x: number;
  anchorY: number;
  dir: 1 | -1;
  speed: number;
  spriteIdx: number;
  phase: number;
  bobAmp: number;
  tiltAmp: number;
}

const SPRITE_W = 92;
const SPRITE_H = 166;
const VARIANT_COUNT = 12;

/**
 * Menghasilkan 12 variasi karakter ilustrasi monokrom bergaya Open Peeps (tinta hitam + isian putih solid)
 * di offscreen canvas agar rendering 60fps tanpa dependensi eksternal / hotlinking.
 */
function buildPeepSprites(): HTMLCanvasElement[] {
  const hairTypes = [
    "pompadour",
    "quiff",
    "beanie",
    "cap",
    "afro",
    "slick",
    "long",
    "buzz",
  ] as const;

  const sprites: HTMLCanvasElement[] = [];

  for (let i = 0; i < VARIANT_COUNT; i++) {
    const off = document.createElement("canvas");
    off.width = SPRITE_W;
    off.height = SPRITE_H;
    const c = off.getContext("2d");
    if (!c) continue;

    const hair = hairTypes[i % hairTypes.length];
    const hasGlasses = i % 3 === 1;
    const hasBeard = i % 2 === 0;
    const isHoodie = i % 3 === 0;
    const isCoat = i % 4 === 2;
    const cx = SPRITE_W / 2;

    c.lineCap = "round";
    c.lineJoin = "round";
    c.strokeStyle = "#000000";
    c.lineWidth = 2.6;

    // Back leg
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.moveTo(cx - 5, 108);
    c.lineTo(cx - 15, 152);
    c.lineTo(cx - 21, 156);
    c.lineTo(cx - 9, 158);
    c.lineTo(cx - 4, 154);
    c.lineTo(cx + 3, 108);
    c.closePath();
    c.fill();
    c.stroke();

    // Front leg
    c.beginPath();
    c.moveTo(cx + 2, 108);
    c.lineTo(cx + 15, 152);
    c.lineTo(cx + 23, 156);
    c.lineTo(cx + 10, 159);
    c.lineTo(cx + 4, 153);
    c.lineTo(cx - 4, 108);
    c.closePath();
    c.fill();
    c.stroke();

    // Back arm
    c.beginPath();
    c.moveTo(cx - 12, 60);
    c.quadraticCurveTo(cx - 24, 82, cx - 18, 102);
    c.lineTo(cx - 11, 102);
    c.quadraticCurveTo(cx - 16, 84, cx - 7, 66);
    c.closePath();
    c.fill();
    c.stroke();

    // Torso (Jacket / Hoodie / Coat)
    c.fillStyle = "#ffffff";
    c.beginPath();
    if (isCoat) {
      c.moveTo(cx - 14, 52);
      c.quadraticCurveTo(cx - 20, 84, cx - 18, 122);
      c.lineTo(cx + 18, 122);
      c.quadraticCurveTo(cx + 20, 84, cx + 14, 52);
    } else {
      c.moveTo(cx - 15, 52);
      c.quadraticCurveTo(cx - 19, 82, cx - 15, 110);
      c.lineTo(cx + 15, 110);
      c.quadraticCurveTo(cx + 19, 82, cx + 15, 52);
    }
    c.closePath();
    c.fill();
    c.stroke();

    // Collar / Hoodie / Lapel ink detail
    c.beginPath();
    if (isHoodie) {
      c.arc(cx, 54, 11, 0, Math.PI);
      c.moveTo(cx - 4, 64);
      c.lineTo(cx - 5, 80);
      c.moveTo(cx + 4, 64);
      c.lineTo(cx + 5, 80);
    } else {
      c.moveTo(cx - 8, 52);
      c.lineTo(cx, 72);
      c.lineTo(cx + 8, 52);
    }
    c.stroke();

    // Front arm (relaxed swing)
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.moveTo(cx + 11, 58);
    c.quadraticCurveTo(cx + 24, 80, cx + 20, 100);
    c.lineTo(cx + 13, 101);
    c.quadraticCurveTo(cx + 16, 82, cx + 8, 66);
    c.closePath();
    c.fill();
    c.stroke();

    // Neck
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.rect(cx - 4.5, 44, 9, 10);
    c.fill();
    c.stroke();

    // Head (organic hand-drawn ellipse)
    c.fillStyle = "#ffffff";
    c.beginPath();
    c.ellipse(cx + 1, 31, 13.5, 16, -0.05, 0, Math.PI * 2);
    c.fill();
    c.stroke();

    // Ear
    c.beginPath();
    c.arc(cx - 12, 32, 3.2, 0.4 * Math.PI, 1.6 * Math.PI);
    c.fill();
    c.stroke();

    // Face features (facing right in sprite; flipped horizontally when dir === -1)
    c.fillStyle = "#000000";
    c.beginPath();
    c.arc(cx + 4, 29, 1.6, 0, Math.PI * 2);
    c.arc(cx + 11, 29, 1.6, 0, Math.PI * 2);
    c.fill();

    // Nose
    c.beginPath();
    c.moveTo(cx + 8, 28);
    c.lineTo(cx + 11, 34);
    c.lineTo(cx + 7, 35);
    c.stroke();

    // Smile
    c.beginPath();
    c.arc(cx + 7, 38, 4.2, 0.1 * Math.PI, 0.85 * Math.PI);
    c.stroke();

    // Glasses
    if (hasGlasses) {
      c.lineWidth = 1.9;
      c.beginPath();
      c.rect(cx + 1, 25, 6.5, 5.5);
      c.rect(cx + 9.5, 25, 6, 5.5);
      c.moveTo(cx + 7.5, 27.5);
      c.lineTo(cx + 9.5, 27.5);
      c.moveTo(cx - 11, 28);
      c.lineTo(cx + 1, 27.5);
      c.stroke();
      c.lineWidth = 2.6;
    }

    // Beard / Stubble
    if (hasBeard) {
      c.fillStyle = "#000000";
      c.beginPath();
      c.moveTo(cx - 6, 35);
      c.quadraticCurveTo(cx + 3, 52, cx + 14, 37);
      c.quadraticCurveTo(cx + 9, 44, cx + 2, 43);
      c.quadraticCurveTo(cx - 3, 42, cx - 6, 35);
      c.fill();
    }

    // Hair / Hat variations (Open Peeps silhouette style)
    c.fillStyle = "#000000";
    if (hair === "pompadour") {
      c.beginPath();
      c.moveTo(cx - 13, 27);
      c.bezierCurveTo(cx - 18, 6, cx + 18, 3, cx + 17, 21);
      c.quadraticCurveTo(cx + 3, 18, cx - 10, 25);
      c.closePath();
      c.fill();
    } else if (hair === "quiff") {
      c.beginPath();
      c.moveTo(cx - 12, 26);
      c.quadraticCurveTo(cx - 14, 10, cx + 2, 11);
      c.quadraticCurveTo(cx + 18, 8, cx + 15, 21);
      c.quadraticCurveTo(cx, 17, cx - 12, 26);
      c.fill();
    } else if (hair === "beanie") {
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(cx, 20, 14.5, Math.PI, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.beginPath();
      c.roundRect(cx - 15, 16, 30, 6.5, 3);
      c.fill();
      c.stroke();
    } else if (hair === "cap") {
      c.fillStyle = "#000000";
      c.beginPath();
      c.arc(cx, 21, 14, Math.PI, 0);
      c.lineTo(cx + 22, 22);
      c.lineTo(cx - 14, 22);
      c.closePath();
      c.fill();
    } else if (hair === "afro") {
      c.beginPath();
      c.arc(cx - 2, 19, 17, Math.PI * 0.85, Math.PI * 2.05);
      c.fill();
    } else if (hair === "long") {
      c.beginPath();
      c.moveTo(cx - 13, 25);
      c.quadraticCurveTo(cx - 20, 14, cx - 2, 13);
      c.quadraticCurveTo(cx + 15, 13, cx + 13, 22);
      c.lineTo(cx - 6, 20);
      c.quadraticCurveTo(cx - 12, 34, cx - 14, 48);
      c.quadraticCurveTo(cx - 20, 38, cx - 13, 25);
      c.fill();
    } else if (hair === "slick") {
      c.beginPath();
      c.moveTo(cx - 13, 27);
      c.quadraticCurveTo(cx - 12, 12, cx + 12, 17);
      c.quadraticCurveTo(cx + 4, 21, cx - 11, 25);
      c.fill();
    } else {
      // buzz
      c.beginPath();
      c.arc(cx, 22, 13.5, Math.PI * 1.02, Math.PI * 1.98);
      c.fill();
    }

    sprites.push(off);
  }

  return sprites;
}

/**
 * Footer 2-lapisan terinspirasi langsung dari https://adxy.dev/:
 * - Diagonal-hatched divider di atas kerumunan karakter
 * - Kanvas kerumunan Open Peeps monokrom berjalan kiri-kanan (taller figures rising over the divider)
 * - Floating glassmorphic pill (`fit-content`, `h-[40px]`, `border-top` saja, `backdrop-blur-[8px]`, `margin-top: -48px`)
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

    const sprites = buildPeepSprites();
    if (sprites.length === 0) return;

    let animationId = 0;
    let width = canvas.clientWidth;
    let height = canvas.clientHeight;
    let scale = 1;

    const updateDimensions = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (width < 480) scale = 0.56;
      else if (width < 960) scale = 0.72;
      else scale = 1;
    };

    updateDimensions();

    const agentCount = width < 640 ? 42 : 84;
    const rows = 5;
    const agents: CrowdAgent[] = Array.from({ length: agentCount }, (_, i) => {
      const row = i % rows;
      const anchorY = height * (0.56 + (row / (rows - 1)) * 0.42);
      const dir: 1 | -1 = Math.random() > 0.5 ? 1 : -1;
      return {
        x: Math.random() * (width + 160) - 80,
        anchorY,
        dir,
        speed: (0.42 + Math.random() * 0.72) * (0.85 + row * 0.06),
        spriteIdx: i % sprites.length,
        phase: Math.random() * Math.PI * 2,
        bobAmp: 2.2 + Math.random() * 2.5,
        tiltAmp: 0.02 + Math.random() * 0.02,
      };
    }).sort((a, b) => a.anchorY - b.anchorY);

    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.667, 2.5);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const agent of agents) {
        if (!prefersReducedMotion) {
          agent.x += agent.speed * agent.dir * dt;
          const margin = SPRITE_W * scale;
          if (agent.dir === 1 && agent.x > width + margin) {
            agent.x = -margin;
          } else if (agent.dir === -1 && agent.x < -margin) {
            agent.x = width + margin;
          }
        }

        const sprite = sprites[agent.spriteIdx];
        const drawW = SPRITE_W * scale;
        const drawH = SPRITE_H * scale;
        const bob = prefersReducedMotion
          ? 0
          : Math.abs(Math.sin(now * 0.0055 * agent.speed + agent.phase)) * agent.bobAmp;
        const tilt = prefersReducedMotion
          ? 0
          : Math.sin(now * 0.0055 * agent.speed + agent.phase) * agent.tiltAmp;

        ctx.save();
        ctx.translate(agent.x, agent.anchorY - bob);
        ctx.rotate(tilt);
        ctx.scale(agent.dir, 1);
        ctx.drawImage(sprite, -drawW / 2, -drawH, drawW, drawH);
        ctx.restore();
      }

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(render);
      }
    };

    animationId = requestAnimationFrame(render);
    window.addEventListener("resize", updateDimensions);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", updateDimensions);
    };
  }, []);

  return (
    <div className="relative mt-14 sm:mt-20 w-full overflow-x-clip bg-[#09080a] pb-20 md:pb-3">
      {/* Diagonal-hatched divider inspired by adxy.dev (.section-divider) */}
      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-8">
        <div
          aria-hidden="true"
          className="h-3.5 w-full border-y border-[#474748]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(-45deg, transparent, transparent 5px, rgba(71, 71, 72, 0.55) 5px, rgba(71, 71, 72, 0.55) 6px)",
          }}
        />
      </div>

      {/* Layer 1: Full-bleed Open-Peeps style crowd canvas rising over the divider */}
      <div className="relative -mt-14 h-[230px] sm:h-[290px] w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          className="block h-full w-full"
          aria-hidden="true"
        />
      </div>

      {/* Layer 2: Exact adxy.dev Floating Frosted Glass Credit Pill */}
      <footer
        className="relative z-10 mx-auto -mt-12 mb-2.5 flex h-[41px] w-fit max-w-[calc(100%-1.5rem)] items-center justify-center rounded-[0.3rem] border-t border-[#474748]/50 bg-[#111111]/80 px-5 backdrop-blur-[8px]"
      >
        <p className="truncate font-sans text-xs sm:text-base font-normal tracking-[0.04rem] text-[#888888]">
          eigib barbershop · belimbing, padang{" "}
          <span className="mx-1 text-[#474748]">|</span>{" "}
          <Link
            href="/booking"
            data-cursor="cta"
            data-cursor-label="BOOK ↗"
            className="border-b border-[#474748] text-[#ededed] transition-[border-color] duration-300 ease-out hover:border-[#ededed]"
          >
            booking
          </Link>
          <span className="mx-1.5 text-[#474748]">·</span>
          <a
            href="https://wa.me/6282175066596"
            target="_blank"
            rel="noreferrer"
            data-cursor="cta"
            data-cursor-label="WA ↗"
            className="border-b border-[#474748] text-[#ededed] transition-[border-color] duration-300 ease-out hover:border-[#ededed]"
          >
            whatsapp
          </a>
        </p>
      </footer>
    </div>
  );
}
