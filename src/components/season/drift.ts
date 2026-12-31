import type { Theme } from "@/data/seasons";

/**
 * What drifts behind the home page: snow, petals, leaves, fireflies or
 * fireworks. Pieces have a depth, so they pass at different speeds as the page
 * scrolls, and the pointer stirs the ones near it.
 */
export type Drift = { play: () => void; pause: () => void; stop: () => void };

type Piece = {
  x: number; y: number; vx: number; vy: number;
  /** 0.35 (far, small, slow) to 1 (near). */
  depth: number;
  turn: number; spin: number; sway: number; size: number; tone: number;
};
type Spark = { x: number; y: number; vx: number; vy: number; life: number; tone: number };

const between = (a: number, b: number) => a + Math.random() * (b - a);

// [light theme, dark theme]. Each has to show up on the page without competing with the text over it.
const TONES: Record<Theme["drift"], [string[], string[]]> = {
  snow: [["#8FA6D6", "#A9BCE3", "#7C95CC"], ["#FFFFFF", "#C9D6FF", "#9FB2EE"]],
  "gold-snow": [["#8FA6D6", "#A9BCE3", "#E5A11A"], ["#FFFFFF", "#C9D6FF", "#FFC24A"]],
  petals: [["#F0A3B8", "#F5BECB", "#E88BA6"], ["#F7B9C9", "#E694AC", "#FFD9E2"]],
  leaves: [["#D9822B", "#C2512F", "#E0A83A"], ["#E89A45", "#D66A45", "#F0BE57"]],
  fireflies: [["#F0B32E", "#F5C657", "#E09A12"], ["#FFD56B", "#FFE9A8", "#FFC23D"]],
  fireworks: [["#D13B3B", "#1B3BDB", "#8A97C9"], ["#FF7272", "#8C99FF", "#FFFFFF"]],
};

export function startDrift(canvas: HTMLCanvasElement, kind: Theme["drift"], still: boolean): Drift {
  const ctx = canvas.getContext("2d")!;
  const isSnow = kind === "snow" || kind === "gold-snow";
  let width = 0;
  let height = 0;
  const pieces: Piece[] = [];
  let sparks: Spark[] = [];
  let frame = 0;
  let last = 0;
  let time = 0;
  let nextBurst = 0.4;
  let wanted = true;
  let scroll = window.scrollY;
  const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0 };

  const make = (anywhere: boolean): Piece => {
    const depth = between(0.35, 1);
    const size = { snow: 3.4, "gold-snow": 3.4, petals: 9, leaves: 13, fireflies: 3, fireworks: 0 }[kind] * depth;
    return {
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : kind === "fireflies" ? height + 20 : -20,
      vx: 0, vy: 0, depth, size,
      turn: Math.random() * 6.3, spin: between(-0.02, 0.02), sway: Math.random() * 6.3,
      tone: Math.random() < 0.18 ? 2 : Math.random() < 0.5 ? 0 : 1,
    };
  };

  const fit = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const room = { snow: 11000, "gold-snow": 11000, petals: 34000, leaves: 40000, fireflies: 30000, fireworks: Infinity }[kind];
    const count = Math.min(130, Math.round((width * height) / room));
    while (pieces.length < count) pieces.push(make(true));
    pieces.length = count;
  };

  const drawPiece = (p: Piece, color: string, dark: boolean) => {
    ctx.fillStyle = ctx.strokeStyle = color;
    ctx.globalAlpha = isSnow && !dark ? 0.1 + 0.42 * p.depth : 0.25 + 0.55 * p.depth;
    if (isSnow && p.depth > 0.86) {
      // The nearest flakes are close enough to see their arms.
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.turn);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.moveTo(0, 0);
        ctx.lineTo(0, p.size * 2);
        ctx.moveTo(0, p.size * 1.25);
        ctx.lineTo(p.size * 0.55, p.size * 1.75);
        ctx.moveTo(0, p.size * 1.25);
        ctx.lineTo(-p.size * 0.55, p.size * 1.75);
      }
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (isSnow) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.8, 0, 6.3);
      ctx.fill();
      return;
    }
    if (kind === "fireflies") {
      const glow = still ? 0.6 : Math.max(0, Math.sin(time * 1.4 + p.sway * 3));
      ctx.globalAlpha = glow * 0.16;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 5, 0, 6.3);
      ctx.fill();
      ctx.globalAlpha = glow * 0.9;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 0.75, 0, 6.3);
      ctx.fill();
      return;
    }
    // Petals and leaves: one pointed oval, seen turning in the air.
    const s = p.size;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.turn);
    ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(time * 0.9 + p.sway)));
    ctx.beginPath();
    ctx.moveTo(-s, 0);
    if (kind === "petals") {
      ctx.bezierCurveTo(-s * 0.5, -s * 0.9, s * 0.7, -s * 0.8, s, 0);
      ctx.bezierCurveTo(s * 0.7, s * 0.8, -s * 0.5, s * 0.9, -s, 0);
      ctx.fill();
    } else {
      ctx.quadraticCurveTo(-s * 0.1, -s * 0.85, s, 0);
      ctx.quadraticCurveTo(-s * 0.1, s * 0.85, -s, 0);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-s * 1.4, 0);
      ctx.lineTo(s * 0.7, 0);
      ctx.stroke();
    }
    ctx.restore();
  };

  const burst = () => {
    const x = between(width * 0.05, width * 0.95);
    const y = between(height * 0.08, height * 0.5);
    const tone = Math.floor(Math.random() * 3);
    const power = between(2.2, 4);
    for (let i = 0; i < 60; i++) {
      const speed = power * Math.sqrt(Math.random());
      sparks.push({ x, y, vx: Math.cos(i) * speed, vy: Math.sin(i) * speed, life: 1, tone });
    }
  };

  const draw = (dt: number) => {
    const dark = document.documentElement.classList.contains("dark");
    const tones = TONES[kind][dark ? 1 : 0];
    ctx.clearRect(0, 0, width, height);

    const scrolled = window.scrollY - scroll;
    scroll = window.scrollY;
    const rising = kind === "fireflies";
    for (const p of pieces) {
      if (dt) {
        const fall = (isSnow ? 0.75 : kind === "leaves" ? 0.95 : rising ? -0.28 : 0.65) * p.depth;
        p.sway += 0.012 * dt;
        const dx = p.x - pointer.x;
        const dy = p.y - pointer.y;
        const near = 1 - Math.hypot(dx, dy) / 130;
        if (near > 0) {
          p.vx += pointer.vx * near * 0.02 * dt;
          p.vy += pointer.vy * near * 0.02 * dt;
        }
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.x += (Math.sin(p.sway) * (isSnow ? 0.35 : 0.9) * p.depth + p.vx) * dt;
        p.y += (fall + p.vy) * dt - scrolled * p.depth * 0.35;
        p.turn += p.spin * dt;
        if (p.x < -30) p.x = width + 25;
        if (p.x > width + 30) p.x = -25;
        // Wrap by a full screen, not to the edge: a long jump down the page would line them all up there.
        const screen = height + 60;
        if (p.y > height + 30 || p.y < -30) p.y = ((((p.y + 30) % screen) + screen) % screen) - 30;
      }
      drawPiece(p, tones[p.tone], dark);
    }

    if (kind === "fireworks") {
      if (still && !sparks.length) {
        burst();
        burst();
        for (const s of sparks) Object.assign(s, { x: s.x + s.vx * 22, y: s.y + s.vy * 22, life: 0.6 });
      }
      if (dt && time > nextBurst) {
        burst();
        nextBurst = time + between(1, 2.2);
      }
      for (const s of sparks) {
        if (dt) {
          s.vx *= 0.97;
          s.vy = s.vy * 0.97 + 0.03;
          s.x += s.vx * dt;
          s.y += s.vy * dt;
          s.life -= 0.013 * dt;
        }
        ctx.fillStyle = tones[s.tone];
        ctx.globalAlpha = Math.max(0, s.life) * 0.75;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.7, 0, 6.3);
        ctx.fill();
      }
      sparks = sparks.filter((s) => s.life > 0);
    }
    pointer.vx *= 0.85;
    pointer.vy *= 0.85;
    ctx.globalAlpha = 1;
  };

  const loop = (now: number) => {
    const dt = last ? Math.min(3, (now - last) / 16.7) : 1;
    last = now;
    time += dt / 60;
    draw(dt);
    frame = requestAnimationFrame(loop);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    last = 0;
    scroll = window.scrollY;
    if (!still && wanted && !document.hidden) frame = requestAnimationFrame(loop);
  };
  const onMove = (e: PointerEvent) => {
    if (pointer.x > -1e3) {
      pointer.vx = e.clientX - pointer.x;
      pointer.vy = e.clientY - pointer.y;
    }
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  };
  const onResize = () => {
    fit();
    if (!frame) draw(0);
  };

  fit();
  draw(0);
  run();
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("resize", onResize);
  document.addEventListener("visibilitychange", run);
  // Without the loop, a theme change has to ask for a repaint.
  const themeWatch = new MutationObserver(() => !frame && draw(0));
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

  return {
    play: () => {
      wanted = true;
      run();
    },
    pause: () => {
      wanted = false;
      run();
    },
    stop: () => {
      wanted = false;
      cancelAnimationFrame(frame);
      themeWatch.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", run);
    },
  };
}
