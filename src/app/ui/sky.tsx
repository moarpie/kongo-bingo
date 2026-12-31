"use client";

import { useEffect, useRef } from "react";

export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    function paint() {
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      const scale = Math.min(devicePixelRatio, 2);
      canvas.width = w * scale;
      canvas.height = h * scale;
      ctx.scale(scale, scale);
      let seed = 2026;
      const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const tau = Math.PI * 2;
      function glow(x: number, y: number, r: number, color: string) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, "transparent");
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      function burst(x: number, y: number, r: number, color: string) {
        ctx.save();
        ctx.translate(x, y);
        glow(0, 0, r, color + "2a");
        glow(0, 0, r * 0.3, color + "60");
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < 165; i++) {
          const a = (tau * (i + rand())) / 165;
          const len = r * (0.28 + rand() * 0.78);
          const drop = rand() * 0.25;
          const flare = rand();
          let px = 0,
            py = 0;
          for (let j = 1; j <= 48; j++) {
            const t = j / 48;
            const dx = Math.cos(a) * len * t,
              dy = Math.sin(a) * len * t + drop * len * t * t;
            ctx.globalAlpha = (0.1 + flare * 0.9) * (0.1 + t * 0.9) * rand();
            ctx.strokeStyle = color;
            ctx.lineWidth = 0.25 + flare * 1.35;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(dx, dy);
            ctx.stroke();
            if (rand() < t * 0.23) {
              ctx.fillStyle = rand() < 0.6 ? color : "#fff8df";
              ctx.fillRect(dx, dy, 1.7, 1.7);
            }
            px = dx;
            py = dy;
          }
          if (flare > 0.45) glow(px, py, 4, color);
        }
        ctx.restore();
      }
      const radius = Math.min(220, w * 0.16);
      burst(0.14 * w, 191, radius, "#ffbf63");
      burst(0.87 * w, 178, radius * 0.92, "#ffce77");
      burst(0.024 * w, 370, radius * 0.64, "#b58aff");
      burst(0.97 * w, 376, radius * 0.72, "#f872b8");
      burst(0.73 * w, 95, radius * 0.36, "#9c8bff");
      burst(0.23 * w, 310, radius * 0.39, "#ff80ac");
      for (let i = 0; i < w * 0.65; i++) {
        const x = rand() * w,
          y = rand() * h;
        if (Math.abs(x - w / 2) < Math.min(320, w * 0.33) && y < 300) continue;
        ctx.save();
        ctx.translate(x, y);
        ctx.globalAlpha = 0.35 + rand() * 0.65;
        ctx.fillStyle = ["#ffcf77", "#ffebbc", "#e991b7", "#a492ff"][i % 4];
        if (i % 8 === 0) {
          ctx.rotate(rand() * tau);
          ctx.fillRect(0, 0, 2 + rand() * 3, 5 + rand() * 9);
        } else if (i % 15 === 0) {
          glow(0, 0, 12, "#ffb13477");
          ctx.fillStyle = "#ffe7ae";
          for (let j = 0; j < 4; j++) {
            ctx.rotate(tau / 4);
            ctx.beginPath();
            ctx.moveTo(-1.6, 0);
            ctx.lineTo(0, 8);
            ctx.lineTo(1.6, 0);
            ctx.fill();
          }
        } else ctx.fillRect(0, 0, 1.6, 1.6);
        ctx.restore();
      }
    }
    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, []);
  return <canvas aria-hidden="true" className="sky no-print" ref={ref} />;
}
