import { useEffect, useRef } from "react";

/** Animated gradient with wavelet distortions — green→teal→amber→orange path avoids brown */
export default function GradientWaves() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf: number;
    let w = 0;
    let h = 0;

    // Render to a tiny offscreen buffer and let CSS scale it up — cheap + smooth
    const LOW_W = 160;
    const LOW_H = 90;
    const buffer = document.createElement("canvas");
    buffer.width = LOW_W;
    buffer.height = LOW_H;
    const bctx = buffer.getContext("2d");
    if (!bctx) return;
    const img = bctx.createImageData(LOW_W, LOW_H);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
    };
    resize();
    window.addEventListener("resize", resize);

    // Color stops — dark navy to amber for JingSwap
    const stops = [
      { r: 15, g: 23, b: 42 },     // slate-900
      { r: 30, g: 41, b: 59 },     // slate-800
      { r: 60, g: 50, b: 30 },     // dark amber
      { r: 120, g: 80, b: 20 },    // warm amber
    ];

    function lerpColor(t: number) {
      const scaled = t * (stops.length - 1);
      const idx = Math.min(Math.floor(scaled), stops.length - 2);
      const frac = scaled - idx;
      const a = stops[idx];
      const b = stops[idx + 1];
      return {
        r: Math.round(a.r + (b.r - a.r) * frac),
        g: Math.round(a.g + (b.g - a.g) * frac),
        b: Math.round(a.b + (b.b - a.b) * frac),
      };
    }

    const FRAME_MS = 1000 / 30; // cap at ~30fps
    const ANIM_DURATION = 7000; // animate for 7 seconds then freeze
    let last = 0;
    let startTime = 0;

    function draw(time: number) {
      if (!ctx || !bctx) return;

      if (!startTime) startTime = time;
      if (document.hidden) {
        raf = requestAnimationFrame(draw);
        return;
      }
      if (time - last < FRAME_MS) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = time;

      const t = time * 0.0005;
      const data = img.data;

      for (let y = 0; y < LOW_H; y++) {
        const baseT = y / LOW_H;
        for (let x = 0; x < LOW_W; x++) {
          const nx = x / LOW_W;

          const wavelet =
            Math.sin(nx * 6 + t * 1.2 + y * 0.05) * 0.07 +
            Math.sin(nx * 3 + t * 0.7 - y * 0.03) * 0.05 +
            Math.sin(y * 0.08 + t * 0.5 + nx * 4) * 0.04 +
            Math.sin((nx + baseT) * 5 + t * 0.9) * 0.03;

          const colorT = Math.max(0, Math.min(1, baseT + wavelet));
          const { r, g, b } = lerpColor(colorT);

          const whiteWave =
            Math.sin(nx * 4 + t * 0.8 + y * 0.04) *
              Math.sin(y * 0.06 - t * 0.6 + nx * 3) *
              0.35 +
            0.05;
          const wt = Math.max(0, Math.min(0.25, whiteWave));

          const idx = (y * LOW_W + x) * 4;
          data[idx] = Math.round(r + (255 - r) * wt);
          data[idx + 1] = Math.round(g + (255 - g) * wt);
          data[idx + 2] = Math.round(b + (255 - b) * wt);
          data[idx + 3] = 255;
        }
      }

      bctx.putImageData(img, 0, 0);
      ctx.drawImage(buffer, 0, 0, w, h);

      // Stop animation loop after 5s — last frame stays as still image
      if (time - startTime < ANIM_DURATION) {
        raf = requestAnimationFrame(draw);
      }
    }

    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 -z-10 pointer-events-none"
      style={{ width: "100vw", height: "100vh" }}
    />
  );
}
