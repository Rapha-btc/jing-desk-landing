import { useEffect, useRef } from "react";

const GOLD = "#F97316";
const GOLD_LIGHT = "#FB923C";
const GOLD_GLOW = "#FDBA74";

interface Drop {
  x: number;
  y: number;
  startY: number;
  surfaceY: number;
  speed: number;
  radius: number;
  phase: "falling" | "splash" | "done";
  t: number;
}

interface Ripple {
  x: number;
  y: number;
  t: number;
  maxRadius: number;
  duration: number;
}

/** Ambient orange drops falling with ripples — extends brand across the page */
export default function AmbientDrops() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf: number;
    let w = 0;
    let h = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const drops: Drop[] = [];
    const ripples: Ripple[] = [];

    function spawnDrop() {
      const x = w * 0.08 + Math.random() * w * 0.84;
      const surfaceY = h * 0.25 + Math.random() * h * 0.6;
      const fallDist = 60 + Math.random() * 80; // short fall
      const startY = surfaceY - fallDist;
      drops.push({
        x,
        y: startY,
        startY,
        surfaceY,
        speed: 3 + Math.random() * 4,
        radius: 3 + Math.random() * 4,
        phase: "falling",
        t: 0,
      });
    }

    function spawnRipple(x: number, y: number) {
      const count = 2 + Math.floor(Math.random() * 2); // 2-3 ripples
      for (let i = 0; i < count; i++) {
        ripples.push({
          x,
          y,
          t: -i * 0.15, // stagger
          maxRadius: 30 + Math.random() * 50,
          duration: 1.5 + Math.random() * 1,
        });
      }
    }

    let spawnTimer = 0;
    const dt = 1 / 60;
    const ANIM_DURATION = 7000; // animate for 7 seconds then freeze
    let startTime = 0;

    function drawTeardrop(x: number, y: number, r: number, opacity: number) {
      if (!ctx) return;
      ctx.save();
      ctx.translate(x, y);

      // Teardrop: circle bottom + pointed top
      ctx.beginPath();
      ctx.moveTo(0, -r * 2.2);
      ctx.bezierCurveTo(r * 0.4, -r * 1.2, r, -r * 0.2, r, r * 0.3);
      ctx.arc(0, r * 0.3, r, 0, Math.PI, false);
      ctx.bezierCurveTo(-r, -r * 0.2, -r * 0.4, -r * 1.2, 0, -r * 2.2);
      ctx.closePath();

      ctx.fillStyle = GOLD;
      ctx.globalAlpha = opacity;
      ctx.fill();

      // Small highlight
      ctx.beginPath();
      ctx.arc(-r * 0.25, -r * 0.2, r * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = GOLD_GLOW;
      ctx.globalAlpha = opacity * 0.6;
      ctx.fill();

      ctx.restore();
    }

    function drawRippleRing(
      x: number,
      y: number,
      radius: number,
      opacity: number
    ) {
      if (!ctx) return;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(x, y, radius, radius * 0.3, 0, 0, Math.PI * 2);
      ctx.strokeStyle = GOLD_LIGHT;
      ctx.globalAlpha = opacity;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    function drawImpactGlow(x: number, y: number, progress: number) {
      if (!ctx) return;
      ctx.save();
      const r = 8 + progress * 25;
      const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
      const fade = (1 - progress) * (1 - progress);
      grad.addColorStop(0, `rgba(253,186,116,${0.25 * fade})`);
      grad.addColorStop(0.5, `rgba(251,146,60,${0.1 * fade})`);
      grad.addColorStop(1, "rgba(249,115,22,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    function draw(time?: number) {
      if (!ctx) return;
      if (time !== undefined && !startTime) startTime = time;
      ctx.clearRect(0, 0, w, h);

      // Spawn new drops
      spawnTimer += dt;
      if (spawnTimer > 1 + Math.random() * 1.5) {
        spawnTimer = 0;
        if (drops.length < 8) spawnDrop();
      }

      // Update & draw drops
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];

        if (d.phase === "falling") {
          d.y += d.speed;

          // Stretch as it falls
          const fallProgress = Math.min(1, (d.y - d.startY) / (d.surfaceY - d.startY));
          const stretch = 1 + fallProgress * 0.4;

          ctx.save();
          ctx.translate(d.x, d.y);
          ctx.scale(1, stretch);
          ctx.translate(-d.x, -d.y);
          drawTeardrop(d.x, d.y, d.radius, 0.5 + fallProgress * 0.3);
          ctx.restore();

          // Faint trail
          if (fallProgress > 0.15) {
            ctx.save();
            const trailLen = Math.min(30, (d.y - d.startY) * 0.15);
            const grad = ctx.createLinearGradient(d.x, d.y - trailLen, d.x, d.y);
            grad.addColorStop(0, "rgba(249,115,22,0)");
            grad.addColorStop(1, `rgba(249,115,22,${0.08 * fallProgress})`);
            ctx.strokeStyle = grad;
            ctx.lineWidth = d.radius * 0.5;
            ctx.lineCap = "round";
            ctx.beginPath();
            ctx.moveTo(d.x, d.y - trailLen);
            ctx.lineTo(d.x, d.y);
            ctx.stroke();
            ctx.restore();
          }

          if (d.y >= d.surfaceY) {
            d.phase = "splash";
            d.t = 0;
            spawnRipple(d.x, d.surfaceY);
          }
        } else if (d.phase === "splash") {
          d.t += dt;
          const p = d.t / 0.3;
          if (p < 1) {
            // Squash and fade
            drawImpactGlow(d.x, d.surfaceY, p);
          } else {
            d.phase = "done";
          }
        }

        if (d.phase === "done") {
          drops.splice(i, 1);
        }
      }

      // Update & draw ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.t += dt;

        if (r.t < 0) continue; // staggered, not started yet

        const progress = r.t / r.duration;
        if (progress > 1) {
          ripples.splice(i, 1);
          continue;
        }

        const eased = 1 - (1 - progress) * (1 - progress);
        const radius = 5 + eased * r.maxRadius;
        const fade = (1 - progress) * (1 - progress);
        drawRippleRing(r.x, r.y, radius, 0.3 * fade);
      }

      // Stop animation loop after 5s — last frame stays as still image
      if (!startTime || !time || time - startTime < ANIM_DURATION) {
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
      className="pointer-events-none fixed inset-0 z-0"
      style={{ width: "100vw", height: "100vh" }}
    />
  );
}
