import type { ReactNode } from "react";
import type { Scene } from "./Tile";

/**
 * The animated pictures, one per project or case study, named like the still
 * in public/thumbs/. Each is drawn on a 1200 x 675 board as a function of `t`,
 * from 0 (start) to 1 (finished), so it can play by itself or follow the
 * pointer in either direction. Keep them cheap: they redraw every frame.
 *
 * Screens that belong to an employer are drawings, never screenshots.
 */

const INK = "#11151F";
const COBALT = "#1B3BDB";
const AMBER = "#FFB000";
const PALE = "#E8ECFF";
const LINE = "#E4DFD5";
const GREY = "#5F6675";
const PAPER = "#F1EEE7";

const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** Progress of one beat of the story: 0 before `a`, 1 after `b`, easing out in between. */
const beat = (t: number, a: number, b: number) => 1 - Math.pow(1 - clamp((t - a) / (b - a)), 3);
/** The same without easing, for typing, scanning and travelling. */
const steady = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
/** A beat that overshoots a little before it settles. */
const pop = (t: number, a: number, b: number) => {
  const p = clamp((t - a) / (b - a));
  return p === 0 ? 0 : 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
};
const typed = (text: string, p: number) => text.slice(0, Math.round(text.length * p));

/** Moves, scales (around x, y) and fades a group. */
const At = ({ x = 0, y = 0, s = 1, o = 1, r = 0, children }: { x?: number; y?: number; s?: number; o?: number; r?: number; children: ReactNode }) =>
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} opacity={o}>
      {children}
    </g>
  );

const Board = ({ fill, grid = "rgba(120,125,150,.13)" }: { fill: string; grid?: string }) => (
  <>
    <rect width="1200" height="675" fill={fill} />
    <path d={Array.from({ length: 30 }, (_, i) => `M${i * 40} 0V675`).join("") + Array.from({ length: 17 }, (_, i) => `M0 ${i * 40}H1200`).join("")} stroke={grid} />
  </>
);

const Text = ({ x, y, size, children, fill = INK, weight = 600, display, mono, anchor }: {
  x: number; y: number; size: number; children: ReactNode; fill?: string; weight?: number; display?: boolean; mono?: boolean; anchor?: "middle" | "end";
}) => (
  <text
    x={x}
    y={y}
    fill={fill}
    textAnchor={anchor}
    xmlSpace="preserve"
    style={{
      fontSize: size,
      fontWeight: mono ? 500 : display ? 700 : weight,
      letterSpacing: display ? "-0.025em" : undefined,
      fontFamily: mono ? "ui-monospace, Menlo, Consolas, monospace" : display ? '"Bricolage Grotesque Variable", sans-serif' : '"Instrument Sans Variable", sans-serif',
    }}
  >
    {children}
  </text>
);

/** A card with a soft shadow. The shadow is two flat shapes, far cheaper to move than a blur. */
const Sheet = ({ w, h, r = 22, fill = "#fff" }: { w: number; h: number; r?: number; fill?: string }) => (
  <>
    <rect x={14} y={26} width={w - 28} height={h} rx={r + 8} fill="#0A0E1E" opacity={0.1} />
    <rect x={5} y={11} width={w - 10} height={h} rx={r + 3} fill="#0A0E1E" opacity={0.12} />
    <rect width={w} height={h} rx={r} fill={fill} stroke="#11151F" strokeOpacity={0.1} />
  </>
);

const Window = ({ w, h, dark, children }: { w: number; h: number; dark?: boolean; children?: ReactNode }) => (
  <>
    <Sheet w={w} h={h} fill={dark ? "#171D31" : "#fff"} />
    <path d={`M0 46V22Q0 0 22 0H${w - 22}Q${w} 0 ${w} 22V46Z`} fill={dark ? "#1F2740" : "#F5F3EE"} />
    <circle cx="27" cy="23" r="7" fill={dark ? "#4A5475" : "#CFC9BD"} />
    <circle cx="51" cy="23" r="7" fill={dark ? "#4A5475" : "#CFC9BD"} />
    <circle cx="75" cy="23" r="7" fill={AMBER} />
    {children}
  </>
);

const Pointer = ({ x, y, press = 0 }: { x: number; y: number; press?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${1 - press * 0.14})`}>
    <path d="M0 0L0 46L11 36L19 54L29 50L21 32L36 32Z" fill={INK} stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
  </g>
);

const Tick = ({ p, fill = COBALT }: { p: number; fill?: string }) => (
  <>
    <circle r="22" fill="none" stroke="#D5CFC2" strokeWidth="3.5" />
    <circle r={22 * p} fill={fill} />
    <path d="M-9 1L-3 7.5L10 -7" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - clamp(p * 1.6 - 0.6)} />
  </>
);

/** A point along a cubic curve, for things that travel on a line. */
const along = (p: number, [x0, y0, x1, y1, x2, y2, x3, y3]: number[]) => {
  const q = 1 - p;
  const f = (a: number, b: number, c: number, d: number) => q * q * q * a + 3 * q * q * p * b + 3 * q * p * p * c + p * p * p * d;
  return { x: f(x0, x1, x2, x3), y: f(y0, y1, y2, y3) };
};

/* One click on a web page sets up the computer, then the editor is ready. */
const Atlas: Scene = ({ t }) => {
  const click = steady(t, 0.2, 0.25) - steady(t, 0.25, 0.3);
  const terminal = beat(t, 0.26, 0.42);
  const editor = beat(t, 0.68, 0.84);
  const lines: [string, number][] = [[COBALT, 210], ["#D9D3C6", 270], [AMBER, 135], ["#D9D3C6", 240], [COBALT, 180]];
  return (
    <>
      <Board fill={COBALT} />
      <At x={70} y={90}>
        <Window w={520} h={330}>
          <Text x={38} y={112} size={44} display>New here?</Text>
          <At x={36 + 152} y={172} s={1 - click * 0.05}>
            <rect x={-152} y={-34} width={304} height={68} rx={14} fill={click > 0.3 ? "#142DA8" : COBALT} />
            <Text x={0} y={10} size={29} fill="#fff" anchor="middle">Set up my computer</Text>
          </At>
          <rect x={36} y={244} width={448} height={16} rx={8} fill={LINE} />
          <rect x={36} y={244} width={448 * steady(t, 0.28, 0.7)} height={16} rx={8} fill={AMBER} />
          <rect x={36} y={280} width={250} height={16} rx={8} fill={LINE} />
        </Window>
      </At>
      <At x={390} y={mix(420, 340, terminal)} o={terminal}>
        <Window w={490} h={270} dark>
          <Text x={34} y={104} size={30} mono fill={AMBER}>$ <tspan fill="#F3F4FB">{typed("setup", steady(t, 0.38, 0.46))}</tspan></Text>
          <At x={0} y={0} o={beat(t, 0.5, 0.55)}><Text x={34} y={160} size={30} mono fill="#8FA0FF">✓ <tspan fill="#F3F4FB">tools installed</tspan></Text></At>
          <At x={0} y={0} o={beat(t, 0.6, 0.65)}><Text x={34} y={216} size={30} mono fill="#8FA0FF">✓ <tspan fill="#F3F4FB">ready to build</tspan></Text></At>
        </Window>
      </At>
      <At x={mix(860, 780, editor)} y={120} o={editor}>
        <Window w={370} h={320}>
          <Text x={34} y={94} size={26} fill={GREY}>Code editor</Text>
          {lines.map(([fill, w], i) => (
            <rect key={i} x={34} y={124 + i * 36} width={w * beat(t, 0.76 + i * 0.035, 0.86 + i * 0.035)} height={18} rx={9} fill={fill} />
          ))}
        </Window>
      </At>
      <At o={1 - steady(t, 0.34, 0.42)}><Pointer x={mix(560, 300, beat(t, 0, 0.2))} y={mix(560, 272, beat(t, 0, 0.2))} press={click} /></At>
    </>
  );
};

/* Day one, ticked off without waiting for anyone. */
const Onboarding: Scene = ({ t }) => {
  const steps = ["Laptop arrives", "Guided setup in the browser", "Short narrated videos", "Access and projects set up", "First build"];
  const at = (i: number) => 0.06 + i * 0.165;
  const party = steady(t, 0.8, 1);
  return (
    <>
      <Board fill="#FFE3A3" />
      <At x={190} y={64}>
        <Window w={820} h={680}>
          <Text x={48} y={122} size={54} display>Day one</Text>
          <rect x={300} y={96} width={470} height={16} rx={8} fill={LINE} />
          <rect x={300} y={96} width={470 * steady(t, 0.06, 0.84)} height={16} rx={8} fill={COBALT} />
          {steps.map((step, i) => {
            const p = pop(t, at(i), at(i) + 0.12);
            const active = t >= at(i) - 0.05;
            return (
              <g key={step} transform={`translate(${mix(-14, 0, beat(t, at(i) - 0.05, at(i) + 0.08))} 0)`}>
                <g transform={`translate(70 ${192 + i * 78})`}><Tick p={p} fill={i === 4 ? AMBER : COBALT} /></g>
                <Text x={112} y={204 + i * 78} size={36} fill={active ? INK : "#A7A294"}>{step}</Text>
              </g>
            );
          })}
        </Window>
      </At>
      {party > 0 && party < 1 && Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI * 2;
        const far = 90 + (i % 5) * 50;
        return (
          <rect
            key={i} width={14} height={9} rx={2} fill={[COBALT, AMBER, "#E98A7B", "#6BB088"][i % 4]} opacity={1 - party * party}
            transform={`translate(${470 + Math.cos(a) * far * beat(party, 0, 1) * 1.7} ${568 + Math.sin(a) * far * beat(party, 0, 1) + party * party * 60}) rotate(${i * 40 + party * 300})`}
          />
        );
      })}
    </>
  );
};

/* Loose clips drop onto the timeline, then the playhead runs over the cut. */
const CLIPS: { w: number; color: string; x: number; y: number; r: number; sky: [string, string] }[] = [
  { w: 200, color: "#6E7BFF", x: 60, y: 120, r: -14, sky: ["#6E7BFF", "#0F1E7A"] },
  { w: 130, color: "#FFB800", x: 880, y: 90, r: 11, sky: ["#FFB800", "#B14A1E"] },
  { w: 270, color: "#4FB8AE", x: 120, y: 330, r: 9, sky: ["#4FB8AE", "#12405E"] },
  { w: 110, color: "#FF7A6B", x: 960, y: 300, r: -12, sky: ["#FF7A6B", "#5C1B58"] },
  { w: 200, color: "#6E7BFF", x: 820, y: 420, r: 7, sky: ["#8C99FF", "#1B3BDB"] },
  { w: 90, color: "#FFB800", x: 260, y: 220, r: -6, sky: ["#FFD15C", "#C2512F"] },
];
/** Where each clip starts on the timeline. */
const cuts = CLIPS.map((_, i) => CLIPS.slice(0, i).reduce((x, clip) => x + clip.w + 8, 80));
const Edits: Scene = ({ t }) => {
  const play = steady(t, 0.42, 1);
  const total = 1040;
  const head = 80 + total * play;
  const now = Math.max(0, cuts.findIndex((c, i) => head >= c && head < c + CLIPS[i].w + 8));
  const [top, bottom] = CLIPS[play >= 1 ? 5 : now].sky;
  const minutes = 7 * 60 + 5 + Math.round(90 * play);
  return (
    <>
      <Board fill="#0F1424" />
      <defs>
        <linearGradient id="edit-sky" x1="0" y1="0" x2="0.5" y2="1"><stop stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
      </defs>
      <At x={430} y={36}>
        <rect width={340} height={480} rx={42} fill="url(#edit-sky)" stroke="#262C45" strokeWidth={10} />
        <circle cx={170 + Math.sin(play * 9) * 34} cy={mix(230, 130, play)} r={52} fill="#fff" opacity={0.9} />
        <path d={`M5 ${400 - Math.sin(play * 6) * 20}Q120 ${330 + Math.cos(play * 8) * 26} 200 380T335 350V438Q335 475 298 475H42Q5 475 5 438Z`} fill="#0A0E1E" opacity={0.34} />
        <Text x={170} y={428} size={46} display fill="#fff" anchor="middle">{`${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")} PM`}</Text>
      </At>
      {CLIPS.map((clip, i) => {
        const p = beat(t, 0.04 + i * 0.045, 0.2 + i * 0.045);
        return (
          <At key={i} x={mix(clip.x, cuts[i], p)} y={mix(clip.y, 555, p)} r={clip.r * (1 - p)}>
            <rect width={clip.w} height={80} rx={12} fill={clip.color} opacity={head > cuts[i] || t < 0.42 ? 1 : 0.42} />
            <path d={Array.from({ length: Math.floor(clip.w / 22) }, (_, n) => `M${14 + n * 22} ${40 - 6 - ((n * 7 + i * 5) % 17)}V${40 + 6 + ((n * 7 + i * 5) % 17)}`).join("")} stroke="#0A0E1E" strokeOpacity={0.35} strokeWidth={5} strokeLinecap="round" />
          </At>
        );
      })}
      <At x={head} y={535} o={beat(t, 0.36, 0.42)}>
        <rect x={-3} width={6} height={120} rx={3} fill="#fff" />
        <circle r={11} fill="#fff" />
      </At>
    </>
  );
};

/* One post, written once, lands on four networks and the views follow. */
const SocialPlanner: Scene = ({ t }) => {
  const networks = ["Instagram", "Threads", "LinkedIn", "TikTok"];
  const bars = [34, 52, 44, 70, 58, 86, 74, 104, 92, 128, 118, 150];
  return (
    <>
      <Board fill="#DDE3FF" />
      <At x={60} y={110}>
        <Sheet w={390} h={430} />
        <Text x={34} y={62} size={28} fill={GREY}>New post</Text>
        <rect x={34} y={86} width={322} height={176} rx={16} fill={COBALT} />
        <circle cx={270} cy={138} r={24} fill={AMBER} />
        <path d="M34 246L130 160L200 222L250 180L356 262H50Q34 262 34 246Z" fill="#8C99FF" />
        <Text x={34} y={312} size={30}>{typed("Sunset over Hartford", steady(t, 0.02, 0.24))}</Text>
        <At x={34 + 161} y={372} s={1 - 0.06 * (steady(t, 0.27, 0.3) - steady(t, 0.3, 0.34))}>
          <rect x={-161} y={-32} width={322} height={64} rx={14} fill={t > 0.24 ? COBALT : "#A9B4EE"} />
          <Text x={0} y={10} size={28} fill="#fff" anchor="middle">Schedule once</Text>
        </At>
      </At>
      {networks.map((name, i) => {
        const y = 118 + i * 72;
        const curve = [450, 480, 560, 480, 560, y + 28, 660, y + 28];
        const go = steady(t, 0.3 + i * 0.035, 0.5 + i * 0.035);
        const dot = along(go, curve);
        return (
          <g key={name}>
            <path d={`M${curve[0]} ${curve[1]}C${curve.slice(2).join(" ")}`} fill="none" stroke={COBALT} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - go} opacity={0.45} />
            {go > 0 && go < 1 && <circle cx={dot.x} cy={dot.y} r={13} fill={AMBER} />}
            <At x={660} y={y}>
              <Sheet w={480} h={56} r={16} />
              <Text x={24} y={38} size={27}>{name}</Text>
              <g transform="translate(446 28) scale(.76)"><Tick p={pop(t, 0.49 + i * 0.035, 0.58 + i * 0.035)} /></g>
            </At>
          </g>
        );
      })}
      <At x={660} y={422}>
        <Sheet w={480} h={210} />
        <Text x={24} y={40} size={22} fill={GREY}>Views each day</Text>
        {bars.map((h, i) => {
          const tall = h * beat(t, 0.62 + i * 0.018, 0.78 + i * 0.018);
          return <rect key={i} x={24 + i * 36.5} y={194 - tall} width={28} height={tall} rx={5} fill={i === 11 ? AMBER : COBALT} />;
        })}
      </At>
    </>
  );
};

/* The day passes, and the greeting changes with it. */
const GREETINGS = [
  { when: "This morning, say", say: "Ụtụtụ ọma", means: "Good morning" },
  { when: "This afternoon, say", say: "Ehihie ọma", means: "Good afternoon" },
  { when: "This evening, say", say: "Mgbede ọma", means: "Good evening" },
];
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const blend = (stops: string[], p: number) => {
  const at = clamp(p) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(at));
  const a = rgb(stops[i]);
  const b = rgb(stops[i + 1]);
  return `rgb(${a.map((v, n) => Math.round(mix(v, b[n], at - i))).join(" ")})`;
};
const Igbo: Scene = ({ t }) => {
  const part = Math.min(2, Math.floor(t * 3));
  const local = t * 3 - part;
  const arrive = part === 0 ? 1 : beat(local, 0, 0.3);
  const sun = Math.PI * (1 - t);
  const { when, say, means } = GREETINGS[part];
  return (
    <>
      <Board fill={blend(["#FFE3A3", "#BFE3F5", "#8FC7EE", "#F3A98B", "#2B2F6B"], t)} />
      <circle cx={600 + Math.cos(sun) * 520} cy={560 - Math.sin(sun) * 450} r={66} fill={blend(["#FFB000", "#FFC845", "#FF7A4D"], t)} />
      <path d="M0 590Q280 500 600 570T1200 540V675H0Z" fill={blend(["#C99A3E", "#6BB088", "#3E3A6E"], t)} />
      <At x={330} y={54}>
        <Sheet w={540} h={780} r={56} />
        <rect x={6} y={6} width={528} height={768} rx={50} fill="#fff" stroke={INK} strokeWidth={12} />
        <At y={mix(22, 0, arrive)} o={arrive}>
          <Text x={52} y={104} size={30} fill={GREY}>{when}</Text>
          <Text x={48} y={200} size={72} display fill={COBALT}>{say}</Text>
          <Text x={52} y={266} size={40}>{means}</Text>
        </At>
        <path
          d={Array.from({ length: 26 }, (_, i) => {
            const loud = Math.abs(Math.sin(i * 1.3 + part) * Math.sin(i * 0.5)) * 34 + 5;
            return `M${54 + i * 17} ${338 - loud}V${338 + loud}`;
          }).join("")}
          stroke={PALE} strokeWidth={8} strokeLinecap="round"
        />
        <path
          d={Array.from({ length: Math.floor(26 * steady(local, 0.25, 0.85)) }, (_, i) => {
            const loud = Math.abs(Math.sin(i * 1.3 + part) * Math.sin(i * 0.5)) * 34 + 5;
            return `M${54 + i * 17} ${338 - loud}V${338 + loud}`;
          }).join("")}
          stroke={AMBER} strokeWidth={8} strokeLinecap="round"
        />
        <rect x={48} y={412} width={206} height={72} rx={16} fill={COBALT} />
        <Text x={151} y={458} size={30} fill="#fff" anchor="middle">I know it</Text>
        <rect x={272} y={412} width={150} height={72} rx={16} fill={PALE} />
        <Text x={347} y={458} size={30} fill={COBALT} anchor="middle">Again</Text>
        {["ị", "ọ", "ụ", "gb"].map((letter, i) => (
          <g key={letter} transform={`translate(${48 + i * 100} 520)`}>
            <rect width={84} height={84} rx={18} fill={Math.floor(t * 11.9) % 4 === i ? "#FFE3A3" : PAPER} />
            <Text x={42} y={56} size={44} display anchor="middle">{letter}</Text>
          </g>
        ))}
      </At>
    </>
  );
};

/* The doctor walks through town; each house adds a part of the handoff. */
const Rosewood: Scene = ({ t }) => {
  const houses: [number, number, string][] = [[80, 300, "#E98A7B"], [350, 278, "#F1EEE7"], [630, 280, "#B9C6F5"], [905, 268, "#FFE3A3"]];
  const x = mix(-40, 1090, t);
  const step = Math.sin(t * 64);
  const moving = t > 0 && t < 1;
  const trace = "M0 60H60L78 60L96 14L118 104L138 60H190L206 40L222 60H290L308 60L326 14L348 104L368 60H440";
  return (
    <>
      <Board fill={blend(["#DDE3FF", "#CFE6FA", "#FFE0C2"], t)} />
      <circle cx={mix(180, 1040, t)} cy={mix(150, 118, Math.sin(t * Math.PI))} r={56} fill={AMBER} />
      <path d="M0 420Q300 330 620 410T1200 380V675H0Z" fill="#8CC7A1" />
      {houses.map(([hx, hy, fill], i) => {
        const here = pop(t, 0.12 + i * 0.235, 0.24 + i * 0.235);
        return (
          <g key={hx}>
            <path d={`M${hx - 18} ${hy + 6}L${hx + 95} ${hy - 84}L${hx + 208} ${hy + 6}Z`} fill="#7A3E48" />
            <rect x={hx} y={hy} width={190} height={170} fill={fill} />
            <rect x={hx + 74} y={hy + 84} width={48} height={86} fill="#5B2F38" />
            <rect x={hx + 18} y={hy + 32} width={40} height={40} fill={here > 0 ? "#FFD466" : "#fff"} />
            <rect x={hx + 134} y={hy + 32} width={40} height={40} fill={here > 0 ? "#FFD466" : "#fff"} />
            {here > 0 && (
              <At x={hx + 95} y={hy - 112} s={here}>
                <circle r={30} fill="#fff" />
                <path d="M0 13C-22 -2 -13 -17 0 -7C13 -17 22 -2 0 13Z" fill="#E5484D" transform="translate(0 2)" />
              </At>
            )}
          </g>
        );
      })}
      <path d="M0 520Q400 450 700 512T1200 496V675H0Z" fill="#6BB088" />
      <At x={x} y={498 - Math.abs(moving ? step : 0) * 7}>
        <path d={`M-9 30L${-9 - (moving ? step : 0) * 15} 62M9 30L${9 + (moving ? step : 0) * 15} 62`} stroke={INK} strokeWidth={13} strokeLinecap="round" />
        <path d="M-26 -36Q0 -54 26 -36L32 40H-32Z" fill="#fff" />
        <path d="M-7 -44L0 -22L7 -44" fill="#8FA0FF" />
        <path d="M-14 -40Q-20 -6 -2 -4M14 -40Q18 -20 12 -10" stroke={COBALT} strokeWidth={4} fill="none" />
        <circle cy={-70} r={30} fill="#8A5A3C" />
        <path d="M-31 -72Q-28 -106 0 -104Q30 -104 31 -72Q16 -88 -31 -72Z" fill="#241812" />
        <circle cx={10} cy={-68} r={3.6} fill={INK} />
        <circle cx={23} cy={-68} r={3.6} fill={INK} />
      </At>
      <At x={40} y={26} s={0.76}>
        <Sheet w={480} h={124} fill="#171D31" />
        <path d={trace} transform="translate(20 2)" fill="none" stroke="#4ADE80" strokeWidth={6} strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - ((t * 3) % 1 || (t === 1 ? 1 : 0))} />
      </At>
      {["Situation", "Background", "Assessment", "Recommend"].map((word, i) => {
        const on = beat(t, 0.16 + i * 0.235, 0.26 + i * 0.235);
        return (
          <g key={word} transform={`translate(${66 + i * 272} ${596 - on * 6})`}>
            <rect width={252} height={62} rx={16} fill={on > 0.5 ? "#fff" : "rgba(255,255,255,.45)"} />
            <Text x={126} y={41} size={28} anchor="middle" fill={on > 0.5 ? INK : "#3F6B54"}>{word}</Text>
          </g>
        );
      })}
    </>
  );
};

/** A browser window to look through. `id` keeps its clip shape unique on the page. */
const Browser = ({ id, children }: { id: string; children: ReactNode }) => (
  <At x={80} y={50}>
    <defs><clipPath id={id}><rect y={46} width={1040} height={650} /></clipPath></defs>
    <Window w={1040} h={760} />
    <g clipPath={`url(#${id})`}>{children}</g>
  </At>
);

/* The real site, scrolled from top to services. */
const Vns: Scene = ({ t }) => {
  const p = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  return (
    <>
      <Board fill={PAPER} />
      <Browser id="vns-clip">
        <image href="/thumbs/live/vns-scroll.webp" y={46 - 1140 * p} width={1040} height={1869} />
      </Browser>
      <rect x={1092} y={mix(116, 480, p)} width={12} height={130} rx={6} fill={INK} opacity={0.35} />
    </>
  );
};

/* The old home page wiped away by the new one. */
const Metro: Scene = ({ t }) => {
  const edge = 1040 * steady(t, 0.08, 0.95);
  return (
    <>
      <Board fill="#DDE3FF" />
      <defs><clipPath id="metro-new"><rect y={46} width={edge} height={650} /></clipPath></defs>
      <Browser id="metro-clip">
        <image href="/thumbs/live/metro-before.webp" y={46} width={1040} height={650} />
        <g clipPath="url(#metro-new)"><image href="/thumbs/live/metro-after.webp" y={46} width={1040} height={650} /></g>
        <At o={steady(t, 0, 0.06) - steady(t, 0.93, 1)} x={edge}>
          <rect x={-3} y={46} width={6} height={650} fill="#fff" />
          <circle cy={340} r={34} fill={COBALT} stroke="#fff" strokeWidth={5} />
          <path d="M-8 328L-20 340L-8 352M8 328L20 340L8 352" stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </At>
        <At x={24} y={566} o={1 - steady(t, 0.1, 0.3)}><rect width={128} height={50} rx={25} fill={INK} /><Text x={64} y={34} size={25} fill="#fff" anchor="middle">Before</Text></At>
        <At x={900} y={566} o={beat(t, 0.8, 0.95)}><rect width={112} height={50} rx={25} fill={COBALT} /><Text x={56} y={34} size={25} fill="#fff" anchor="middle">After</Text></At>
      </Browser>
    </>
  );
};

/* Day turns to night, spreading from the theme button. */
const ThisWebsite: Scene = ({ t }) => {
  const press = steady(t, 0.2, 0.25) - steady(t, 0.25, 0.3);
  const night = steady(t, 0.25, 0.95);
  const button = { x: 817, y: 46 + 26 };
  return (
    <>
      <Board fill={COBALT} />
      <defs><clipPath id="site-night"><circle cx={button.x} cy={button.y} r={1080 * night * night * (3 - 2 * night)} /></clipPath></defs>
      <Browser id="site-clip">
        <image href="/thumbs/live/site-light.webp" y={46} width={1040} height={617.5} />
        <g clipPath="url(#site-night)"><image href="/thumbs/live/site-dark.webp" y={46} width={1040} height={617.5} /></g>
        <At o={1 - steady(t, 0.42, 0.52)}><Pointer x={mix(620, button.x, beat(t, 0, 0.2))} y={mix(460, button.y, beat(t, 0, 0.2))} press={press} /></At>
      </Browser>
    </>
  );
};

/* A question comes in, the right page is found, and the answer says where it's from. */
const Chatbot: Scene = ({ t }) => {
  const found = beat(t, 0.36, 0.52);
  const answer = steady(t, 0.54, 0.8);
  const pages = [0, 1, 2, 3];
  const flick = steady(t, 0.2, 0.36) * 4;
  return (
    <>
      <Board fill="#DDE3FF" />
      {pages.map((i) => {
        const up = Math.max(0, 1 - Math.abs(flick - i - 0.5) * 1.6) * (flick > 0 && flick < 4 ? 1 : 0);
        const chosen = i === 3 ? found : 0;
        return (
          <At key={i} x={70 + i * 34 + chosen * 40} y={92 + i * 30 - up * 46 - chosen * 34} r={-7 + i * 3 + chosen * 5}>
            <Sheet w={310} h={420} r={18} />
            {[180, 236, 206, 240, 150, 224, 190].map((w, n) => (
              <rect key={n} x={34} y={44 + n * 48} width={w} height={17} rx={8} fill={chosen > 0.4 && n > 1 && n < 5 ? AMBER : LINE} />
            ))}
          </At>
        );
      })}
      <At x={500} y={90}>
        <Window w={630} h={680}>
          <At x={0} y={mix(14, 0, beat(t, 0.02, 0.1))} o={beat(t, 0.01, 0.08)}>
            <rect x={126} y={84} width={472} height={84} rx={24} fill={COBALT} />
            <Text x={158} y={138} size={34} fill="#fff">{typed("How do I request access?", steady(t, 0.04, 0.2))}</Text>
          </At>
          {t > 0.22 && t < 0.56 && [0, 1, 2].map((i) => <circle key={i} cx={62 + i * 30} cy={222 - Math.max(0, Math.sin(t * 70 - i)) * 10} r={9} fill="#A9B0C2" />)}
          <At o={beat(t, 0.54, 0.6)}>
            <rect x={36} y={200} width={530} height={240} rx={24} fill={PAPER} />
            <Text x={66} y={258} size={34} weight={500}>{typed("Here are the three steps,", clamp(answer * 2))}</Text>
            <Text x={66} y={306} size={34} weight={500}>{typed("from the access guide.", clamp(answer * 2 - 1))}</Text>
            <At x={62} y={340} o={beat(t, 0.82, 0.9)} s={mix(0.94, 1, pop(t, 0.82, 0.92))}>
              <rect width={300} height={62} rx={14} fill={PALE} />
              <path d="M24 18H46V44H24ZM29 26H41M29 33H41" stroke={COBALT} strokeWidth={3.4} fill="none" />
              <Text x={62} y={41} size={28} fill={COBALT}>Source: the guide</Text>
            </At>
          </At>
        </Window>
      </At>
    </>
  );
};

/* A scan updates the shelf. */
const BARS = [3, 1, 2, 4, 1, 3, 1, 2, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1]
  .map((w, i, all) => ({ w: w * 5, x: all.slice(0, i).reduce((x, bar) => x + bar * 5 + 9, 40) }))
  .filter(({ w, x }) => x + w <= 440);
const Lab: Scene = ({ t }) => {
  const scan = steady(t, 0.05, 0.45);
  const beam = 36 + 398 * scan;
  return (
    <>
      <Board fill={PAPER} />
      <At x={80} y={160} r={-3}>
        <Sheet w={470} h={330} />
        {BARS.map(({ x, w }) => (
          <rect key={x} x={x} y={44} width={w} height={170} fill={x < beam && scan > 0 ? COBALT : INK} />
        ))}
        <Text x={40} y={274} size={32} mono>{typed("SAMPLE  SCANNED", mix(0.4, 1, steady(t, 0.42, 0.52)))}</Text>
        {scan > 0 && scan < 1 && (
          <>
            <rect x={beam - 46} y={24} width={46} height={210} fill="#E5484D" opacity={0.14} />
            <rect x={beam - 3} y={14} width={6} height={230} rx={3} fill="#E5484D" />
          </>
        )}
      </At>
      <At x={610} y={90}>
        <Window w={520} h={490}>
          <Text x={36} y={110} size={44} display>Live inventory</Text>
          {([[COBALT, 0.86, 0.3], [AMBER, 0.34, 0.9], [COBALT, 0.62, 0.62], [COBALT, 0.74, 0.5]] as const).map(([fill, from, to], i) => {
            // Used stock goes down, a delivery fills the low one, and its colour says so.
            const level = mix(from, to, beat(t, 0.5 + i * 0.09, 0.68 + i * 0.09));
            const color = level < 0.4 ? AMBER : level === from ? fill : COBALT;
            return (
              <g key={i} transform={`translate(38 ${148 + i * 80})`}>
                <defs><clipPath id={`tube-${i}`}><path d="M0 0H30V42Q30 57 15 57T0 42Z" /></clipPath></defs>
                <rect y={57 * (1 - level)} width={30} height={57} fill={color} clipPath={`url(#tube-${i})`} />
                <path d="M0 0H30V42Q30 57 15 57T0 42Z" fill="none" stroke={INK} strokeWidth={3.5} />
                <rect x={56} y={18} width={388} height={24} rx={12} fill={LINE} />
                <rect x={56} y={18} width={388 * level} height={24} rx={12} fill={color} />
              </g>
            );
          })}
        </Window>
      </At>
    </>
  );
};

const Node = ({ x, y, w, label, fill = "#fff", ink = INK, glow = 0 }: { x: number; y: number; w: number; label: string; fill?: string; ink?: string; glow?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + glow * 0.06})`}>
    {glow > 0 && <rect x={-w / 2 - 9} y={-47} width={w + 18} height={94} rx={25} fill={AMBER} opacity={glow * 0.45} />}
    <rect x={-w / 2} y={-38} width={w} height={76} rx={18} fill={fill} />
    <Text x={0} y={11} size={31} fill={ink} anchor="middle">{label}</Text>
  </g>
);

/* A request is routed, three agents work at once, and one answer comes back. */
const AgentFlow: Scene = ({ t }) => {
  const agents: [string, number][] = [["Currency agent", 130], ["Weather agent", 338], ["Research agent", 546]];
  const bump = (a: number, b: number) => Math.sin(steady(t, a, b) * Math.PI);
  const first = steady(t, 0.05, 0.2);
  return (
    <>
      <Board fill="#0F1424" />
      <path d="M200 338H400" stroke="#6E7BFF" strokeWidth={5} opacity={0.6} />
      {first > 0 && first < 1 && <circle cx={mix(210, 400, first)} cy={338} r={13} fill={AMBER} />}
      {agents.map(([label, y], i) => {
        const out = [470, 338, 620, 338, 600, y, 700, y];
        const back = [880, y, 1000, y, 960, 338, 1040, 338];
        const go = steady(t, 0.26, 0.42);
        const home = steady(t, 0.6 + i * 0.05, 0.76 + i * 0.05);
        const a = along(go, out);
        const b = along(home, back);
        return (
          <g key={label}>
            <path d={`M${out[0]} ${out[1]}C${out.slice(2).join(" ")}`} fill="none" stroke="#6E7BFF" strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - go} />
            <path d={`M${back[0]} ${back[1]}C${back.slice(2).join(" ")}`} fill="none" stroke={AMBER} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - home} />
            {go > 0 && go < 1 && <circle cx={a.x} cy={a.y} r={13} fill="#fff" />}
            {home > 0 && home < 1 && <circle cx={b.x} cy={b.y} r={13} fill="#fff" />}
            <Node x={790} y={y} w={262} label={label} glow={bump(0.4, 0.64 + i * 0.05)} />
          </g>
        );
      })}
      <Node x={130} y={338} w={170} label="Request" glow={bump(0, 0.1)} />
      <Node x={450} y={338} w={150} label="Router" fill={COBALT} ink="#fff" glow={bump(0.18, 0.32)} />
      <Node x={1100} y={338} w={154} label="Answer" fill={mix(0, 1, steady(t, 0.86, 0.9)) > 0.5 ? AMBER : "#5C5B66"} glow={bump(0.86, 1)} />
    </>
  );
};

/* Posts are scored, and the ones worth answering rise. */
const Leads: Scene = ({ t }) => {
  const posts: [string, number, number, number][] = [
    ["Best soup recipes?", 8, 0, 2],
    ["Looking for help caring for my mom", 92, 1, 0],
    ["How do I find a home aide?", 87, 2, 1],
  ];
  const sort = beat(t, 0.55, 0.8);
  return (
    <>
      <Board fill={PAPER} />
      {posts.map(([title, score, from, to], i) => {
        const p = steady(t, 0.06 + i * 0.13, 0.28 + i * 0.13);
        const good = score > 50;
        return (
          <At key={title} x={110 + (good ? 0 : sort * 20)} y={70 + mix(from, to, sort) * 190} o={good ? 1 : 1 - sort * 0.55}>
            <Sheet w={980} h={155} />
            <circle cx={76} cy={78} r={34} fill={["#FFE3A3", "#DDE3FF", "#CDE9D6"][i]} />
            <circle cx={76} cy={68} r={12} fill={INK} opacity={0.55} />
            <path d="M54 100Q76 76 98 100" fill={INK} opacity={0.55} />
            <Text x={134} y={90} size={36}>{title}</Text>
            <circle cx={896} cy={78} r={50} fill="none" stroke={LINE} strokeWidth={9} />
            <circle cx={896} cy={78} r={50} fill="none" stroke={good ? COBALT : "#A7A294"} strokeWidth={9} strokeLinecap="round" pathLength={100} strokeDasharray={`${score * p} 100`} transform="rotate(-90 896 78)" opacity={p > 0 ? 1 : 0} />
            <Text x={896} y={91} size={38} display anchor="middle" fill={good ? COBALT : GREY}>{Math.round(score * p)}</Text>
          </At>
        );
      })}
    </>
  );
};

/* A question about stocks draws its own chart. */
const PRICES: [number, number][] = [[60, 420], [200, 372], [320, 392], [460, 300], [600, 326], [740, 220], [860, 262], [960, 206]];
const Kate: Scene = ({ t }) => {
  const p = steady(t, 0.26, 0.95);
  const reach = mix(60, 960, p);
  const i = Math.min(PRICES.length - 2, PRICES.findIndex(([x], n) => n === PRICES.length - 1 || PRICES[n + 1][0] >= reach && x <= reach));
  const [[x0, y0], [x1, y1]] = [PRICES[Math.max(0, i)], PRICES[Math.max(0, i) + 1]];
  const y = mix(y0, y1, clamp((reach - x0) / (x1 - x0)));
  const line = PRICES.map(([px, py], n) => `${n ? "L" : "M"}${px} ${py}`).join("");
  return (
    <>
      <Board fill="#0F1424" />
      <defs><clipPath id="kate-reach"><rect width={reach} height={700} /></clipPath></defs>
      <At x={90} y={70}>
        <Window w={1020} h={680}>
          <At x={496} y={70} o={beat(t, 0.01, 0.07)}>
            <rect width={474} height={80} rx={24} fill={COBALT} />
            <Text x={32} y={52} size={34} fill="#fff">{typed("How are my stocks doing?", steady(t, 0.03, 0.22))}</Text>
          </At>
          <path d="M60 480H960M60 380H960M60 280H960M60 180H960" stroke={LINE} strokeWidth={2} />
          <g clipPath="url(#kate-reach)">
            <path d={`${line}V620H60Z`} fill={PALE} />
            <path d={line} fill="none" stroke={COBALT} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {p > 0 && (
            <>
              <path d={`M${reach} ${y}V600`} stroke={AMBER} strokeWidth={4} strokeDasharray="3 11" strokeLinecap="round" />
              <circle cx={reach} cy={y} r={30} fill={AMBER} opacity={0.25} />
              <circle cx={reach} cy={y} r={17} fill={AMBER} stroke="#fff" strokeWidth={5} />
            </>
          )}
        </Window>
      </At>
    </>
  );
};

/* Each skill is loaded in turn. */
const AiTools: Scene = ({ t }) => {
  const skills = ["repo-context", "ship-it", "docs-agent", "test-agent", "release-agent"];
  return (
    <>
      <Board fill={COBALT} />
      <At x={190} y={76}>
        <Window w={820} h={680} dark>
          <Text x={44} y={114} size={38} mono fill="#8FA0FF">{typed("skills/", steady(t, 0, 0.1))}</Text>
          {skills.map((skill, i) => {
            const a = 0.1 + i * 0.16;
            const active = t >= a && t < a + 0.16;
            return t < a ? null : (
              <g key={skill}>
                <rect x={30} y={140 + i * 78} width={760 * beat(t, a, a + 0.08)} height={66} rx={14} fill="#8FA0FF" opacity={active ? 0.2 : 0} />
                <Text x={58} y={185 + i * 78} size={38} mono fill={AMBER}>› <tspan fill="#F3F4FB">{typed(skill, steady(t, a, a + 0.09))}</tspan></Text>
                <g transform={`translate(742 ${173 + i * 78}) scale(.86)`} opacity={t > a + 0.09 ? 1 : 0}><Tick p={pop(t, a + 0.09, a + 0.17)} fill="#6E7BFF" /></g>
              </g>
            );
          })}
        </Window>
      </At>
    </>
  );
};

/* The four headline figures. Drawn on a 240 x 64 strip in the page's own colours, so they work in both themes. */
const BLUE = "hsl(var(--primary))";
const GOLD = "hsl(var(--signal))";
const FAINT = "hsl(var(--border-strong))";

/* Changes branch off and merge back in. */
const StatMerged: Scene = ({ t }) => (
  <g fill="none" strokeWidth={4} strokeLinecap="round">
    <path d="M4 50H236" stroke={FAINT} />
    <path d={`M4 50H${4 + 232 * steady(t, 0, 1)}`} stroke={BLUE} />
    {[0, 1, 2, 3].map((i) => {
      const x = 14 + i * 54;
      const p = steady(t, i * 0.2, 0.32 + i * 0.2);
      return (
        <g key={i}>
          <path d={`M${x} 50C${x + 12} 50 ${x + 8} 18 ${x + 22} 18S${x + 34} 50 ${x + 46} 50`} stroke={GOLD} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />
          <circle cx={x + 46} cy={50} r={7 * pop(t, 0.3 + i * 0.2, 0.42 + i * 0.2)} fill={BLUE} stroke="none" />
        </g>
      );
    })}
  </g>
);

/* One person gets help, then the crowd does. */
const StatPeople: Scene = ({ t }) => (
  <>
    {Array.from({ length: 36 }, (_, i) => {
      const x = 8 + (i % 12) * 20;
      const y = 12 + Math.floor(i / 12) * 20;
      const far = Math.hypot(x - 8, y - 32) / 230;
      const p = pop(t, far * 0.75, far * 0.75 + 0.2);
      return (
        <g key={i} transform={`translate(${x} ${y})`}>
          <circle r={5.5} fill={FAINT} opacity={0.55} />
          <circle r={6.5 * p} fill={i === 12 ? GOLD : BLUE} />
        </g>
      );
    })}
  </>
);

/* Two hours of searching shrink to nothing. */
const StatTime: Scene = ({ t }) => {
  const left = 1 - beat(t, 0.1, 0.95);
  const turn = left * 720;
  return (
    <>
      <circle cx={32} cy={32} r={26} fill="none" stroke={FAINT} strokeWidth={4} />
      <path d={`M32 32V13`} stroke={BLUE} strokeWidth={5} strokeLinecap="round" transform={`rotate(${turn} 32 32)`} />
      <path d={`M32 32V20`} stroke={GOLD} strokeWidth={5} strokeLinecap="round" transform={`rotate(${turn / 12} 32 32)`} />
      <rect x={76} y={26} width={160} height={12} rx={6} fill={FAINT} opacity={0.5} />
      <rect x={76} y={26} width={Math.max(12, 160 * left)} height={12} rx={6} fill={left < 0.12 ? GOLD : BLUE} />
    </>
  );
};

/* Shelves fill up. */
const StatStock: Scene = ({ t }) => (
  <>
    {Array.from({ length: 33 }, (_, i) => {
      const column = i % 11;
      const row = Math.floor(i / 11);
      const p = beat(t, column * 0.055 + (2 - row) * 0.1, column * 0.055 + (2 - row) * 0.1 + 0.22);
      return <rect key={i} x={2 + column * 21.6} y={2 + row * 21 - (1 - p) * 16} width={17} height={16} rx={3} fill={i % 9 === 4 ? GOLD : BLUE} opacity={p} />;
    })}
  </>
);

export const stats: Record<string, Scene> = { merged: StatMerged, people: StatPeople, time: StatTime, stock: StatStock };

export const scenes: Record<string, Scene> = {
  "atlas-developer-platform": Atlas,
  "self-service-onboarding": Onboarding,
  "video-editing-workflow": Edits,
  "social-planner": SocialPlanner,
  "muta-igbo": Igbo,
  "rosewood-rounds": Rosewood,
  "vns-caregivers-website": Vns,
  "metro-testing-website": Metro,
  "this-website": ThisWebsite,
  "documentation-chatbot": Chatbot,
  "lab-inventory-system": Lab,
  agentflow: AgentFlow,
  "lead-generation": Leads,
  "kate-ai": Kate,
  "ai-tools": AiTools,
};
