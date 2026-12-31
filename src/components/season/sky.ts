/**
 * The fireworks behind the New Year opening. One rocket goes up for each digit
 * of the year; where it bursts, its sparks fly out and then settle into the
 * shape of that digit. More fireworks go off around them, and the pointer
 * pushes the sparks aside.
 */
export type Sky = {
  /** Midnight: a burst of extra fireworks. */
  finale: () => void;
  /** Lets the digits go, as the opening lifts. */
  scatter: () => void;
  stop: () => void;
};

type Spark = { x: number; y: number; vx: number; vy: number; life: number; fade: number; color: string; size: number; drag: number };
type Rocket = { x: number; y: number; vy: number; top: number; color: string; digit?: number };
type Mote = { x: number; y: number; vx: number; vy: number; tx: number; ty: number; seed: number; size: number; color: string; digit: number };

const AMBER = "#FFB52E";
const COLORS = [AMBER, "#7C8BFF", "#FFFFFF", "#FF7A6B", "#5AD1C8"];
const FONT = '"Bricolage Grotesque Variable", system-ui, sans-serif';
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const between = (a: number, b: number) => a + Math.random() * (b - a);

export function startSky(canvas: HTMLCanvasElement, year: string, celebrating: boolean): Sky {
  const ctx = canvas.getContext("2d")!;
  let width = 0;
  let height = 0;
  let small = false;
  let motes: Mote[] = [];
  let centers: { x: number; y: number }[] = [];
  let sparks: Spark[] = [];
  let rockets: Rocket[] = [];
  let flashes: { x: number; y: number; r: number; life: number; color: string }[] = [];
  /** A soft glow behind the digits: drawn once on its own canvas, then only faded in and out. */
  const halo = document.createElement("canvas");
  halo.className = "ny-halo";
  canvas.before(halo);
  let shown: boolean[] = [];
  let held = true;
  let frame = 0;
  let clock = 0;
  let nextRocket = 0.9;
  let hurryUntil = celebrating ? 5 : 0;
  let slow = 0;
  const pointer = { x: -1e4, y: -1e4 };

  /** Finds where the digits' ink is, and gives each sample point a mote to hold it. */
  const layOut = () => {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    small = width < 700;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 2 : 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const size = Math.min(width * 0.4, height * 0.46);
    const ink = document.createElement("canvas");
    ink.width = Math.ceil(width);
    ink.height = Math.ceil(height);
    const pen = ink.getContext("2d", { willReadFrequently: true })!;
    pen.font = `800 ${size}px ${FONT}`;
    pen.textBaseline = "middle";
    const digits = [...year];
    const widths = digits.map((d) => pen.measureText(d).width);
    const total = widths.reduce((a, b) => a + b, 0);
    const y = height * 0.33;
    let x = (width - total) / 2;
    const gap = Math.max(2.9, Math.sqrt((total * size * 0.36) / (small ? 3600 : 8000)));

    const old = motes;
    motes = [];
    centers = [];
    halo.width = Math.ceil(width / 2);
    halo.height = Math.ceil(height / 2);
    const soft = halo.getContext("2d")!;
    digits.forEach((digit, i) => {
      pen.clearRect(0, 0, width, height);
      pen.fillText(digit, x, y);
      const x0 = Math.max(0, Math.floor(x));
      const w = Math.min(ink.width - x0, Math.ceil(widths[i]) + 1);
      const pixels = pen.getImageData(x0, 0, w, ink.height).data;
      for (let py = 0; py < ink.height; py += gap) {
        for (let px = 0; px < w; px += gap) {
          if (pixels[(Math.floor(py) * w + Math.floor(px)) * 4 + 3] < 128) continue;
          const tx = x0 + px + between(-0.42, 0.42) * gap;
          const ty = py + between(-0.42, 0.42) * gap;
          // White-hot at the top, through amber, to cobalt at the foot.
          const depth = (py - (y - size * 0.36)) / (size * 0.72) + between(-0.22, 0.22);
          const color = depth < 0.18 ? "#FFF4DC" : depth < 0.7 ? AMBER : "#8C99FF";
          motes.push({ x: tx, y: ty, vx: 0, vy: 0, tx, ty, seed: Math.random() * 7, size: between(0.7, 1.35), color, digit: i });
        }
      }
      // Drawn off the canvas, so only its shadow lands on it. Shadows ignore scaling.
      soft.font = `800 ${size / 2}px ${FONT}`;
      soft.textBaseline = "middle";
      soft.shadowColor = AMBER;
      soft.shadowBlur = size * 0.16;
      soft.shadowOffsetX = width;
      soft.fillText(digit, x / 2 - width, y / 2);
      centers.push({ x: x + widths[i] / 2, y });
      x += widths[i];
    });
    // On a resize, motes start from where the old ones were.
    if (old.length) motes.forEach((m, i) => Object.assign(m, { x: old[i % old.length].x, y: old[i % old.length].y }));
    motes.sort((a, b) => (a.color < b.color ? -1 : 1)); // fewer colour changes while drawing
  };

  const burst = (x: number, y: number, color: string) => {
    const count = small ? 64 : 130;
    const shape = Math.random();
    const power = between(4, 8.5) * (small ? 0.62 : 1);
    const second = pick(COLORS);
    flashes.push({ x, y, r: power * 34, life: 1, color });
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + between(-0.05, 0.05);
      // A ring, a willow that hangs in the air, or a full ball.
      const speed = shape < 0.25 ? power : power * Math.sqrt(Math.random());
      const willow = shape > 0.75;
      sparks.push({
        x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 1,
        fade: willow ? between(0.006, 0.011) : between(0.011, 0.02),
        color: willow ? AMBER : i % 3 ? color : second,
        size: between(1.4, 2.6), drag: willow ? 0.962 : 0.972,
      });
    }
  };

  const launch = (digit?: number) => {
    const c = digit === undefined ? undefined : centers[digit];
    rockets.push({
      x: c ? c.x : between(width * 0.06, width * 0.94),
      y: height + 10,
      top: c ? c.y : between(height * 0.08, height * 0.6),
      vy: 0,
      color: c ? AMBER : pick(COLORS),
      digit,
    });
  };

  const step = () => {
    clock += 1 / 60;
    if (clock > nextRocket && held) {
      launch();
      nextRocket = clock + (clock < hurryUntil ? between(0.12, 0.3) : between(0.28, 0.6)) * (small ? 1.4 : 1);
    }

    rockets = rockets.filter((r) => {
      r.vy = Math.max(5, (r.y - r.top) * 0.055);
      r.y -= r.vy;
      if (Math.random() < 0.8)
        sparks.push({ x: r.x + between(-1, 1), y: r.y + 6, vx: between(-0.25, 0.25), vy: between(0.4, 1.4), life: 0.7, fade: 0.035, color: r.color, size: 1.5, drag: 0.98 });
      if (r.y - r.top > 6) return true;
      burst(r.x, r.top, r.color);
      if (r.digit !== undefined) {
        const { x, y } = centers[r.digit];
        shown[r.digit] = true;
        if (shown.every(Boolean)) halo.dataset.lit = "";
        for (const m of motes) {
          if (m.digit !== r.digit) continue;
          const angle = Math.random() * Math.PI * 2;
          const speed = between(2, 15) * (small ? 0.6 : 1);
          Object.assign(m, { x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed });
        }
      }
      return false;
    });

    sparks = sparks.filter((s) => {
      s.vx *= s.drag;
      s.vy = s.vy * s.drag + 0.028;
      s.x += s.vx;
      s.y += s.vy;
      s.life -= s.fade;
      return s.life > 0;
    });

    const reach = small ? 60 : 100;
    for (const m of motes) {
      if (!shown[m.digit]) continue;
      if (held) {
        m.vx += (m.tx - m.x) * 0.012;
        m.vy += (m.ty - m.y) * 0.012;
        const dx = m.x - pointer.x;
        const dy = m.y - pointer.y;
        const d = Math.hypot(dx, dy);
        if (d < reach && d > 0.1) {
          const push = ((reach - d) / reach) * 1.5;
          m.vx += (dx / d) * push;
          m.vy += (dy / d) * push;
        }
        m.vx *= 0.885;
        m.vy *= 0.885;
      } else {
        m.vy += 0.05;
        m.vx *= 0.985;
      }
      m.x += m.vx;
      m.y += m.vy;
    }
  };

  const draw = () => {
    // Rub out most of the last frame rather than all of it: that leaves the trails.
    ctx.globalCompositeOperation = "destination-out";
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";

    flashes = flashes.filter((f) => (f.life -= 0.05) > 0);
    for (const f of flashes) {
      const light = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
      light.addColorStop(0, f.color);
      light.addColorStop(1, "transparent");
      ctx.globalAlpha = f.life * f.life * 0.22;
      ctx.fillStyle = light;
      ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
    }

    for (const s of sparks) {
      ctx.globalAlpha = Math.min(1, s.life * 1.3);
      ctx.fillStyle = s.color;
      ctx.fillRect(s.x - s.size / 2, s.y - s.size / 2, s.size, s.size);
    }
    ctx.fillStyle = "#fff";
    ctx.globalAlpha = 1;
    for (const r of rockets) ctx.fillRect(r.x - 1.5, r.y - 1.5, 3, 5);

    // Not "lighter": added up over a few frames, amber would turn white.
    ctx.globalCompositeOperation = "source-over";
    let color = "";
    const size = small ? 1.7 : 2.2;
    for (const m of motes) {
      if (!shown[m.digit]) continue;
      if (m.color !== color) ctx.fillStyle = color = m.color;
      ctx.globalAlpha = 0.62 + 0.38 * Math.sin(clock * 3 + m.seed * 3);
      const s = size * m.size;
      ctx.fillRect(m.x - s / 2, m.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  };

  let last = 0;
  let owed = 0;
  const loop = (now: number) => {
    const passed = last ? Math.min(60, now - last) : 16.7;
    last = now;
    owed += passed;
    while (owed >= 16.6) {
      step();
      owed -= 16.7;
    }
    draw();
    // A device that can't keep up gets half the sparks.
    slow = passed > 30 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 40 && motes.length > 700) {
      motes = motes.filter((_, i) => i % 2);
      slow = 0;
    }
    frame = requestAnimationFrame(loop);
  };

  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  };
  const onResize = () => layOut();
  let stopped = false;
  const timers: number[] = [];

  // The digits are measured in the site's display font, so wait for it (it's
  // normally here already; after half a second, go with what there is).
  Promise.race([document.fonts.load(`800 100px ${FONT}`, year), new Promise((r) => setTimeout(r, 500))])
    .catch(() => undefined)
    .then(() => {
      if (stopped) return;
      layOut();
      shown = [...year].map(() => false);
      [...year].forEach((_, i) => timers.push(window.setTimeout(() => launch(i), 120 + i * 210)));
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("resize", onResize);
      frame = requestAnimationFrame(loop);
    });

  return {
    finale: () => {
      hurryUntil = clock + 6;
      nextRocket = clock;
    },
    scatter: () => {
      held = false;
      delete halo.dataset.lit;
      const middle = { x: width / 2, y: height * 0.33 };
      for (const m of motes) {
        const angle = Math.atan2(m.y - middle.y, m.x - middle.x) + between(-0.4, 0.4);
        const speed = between(4, 16);
        m.vx = Math.cos(angle) * speed;
        m.vy = Math.sin(angle) * speed;
      }
    },
    stop: () => {
      stopped = true;
      halo.remove();
      cancelAnimationFrame(frame);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
    },
  };
}
