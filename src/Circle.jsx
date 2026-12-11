import { Fragment, useEffect, useRef, useState } from "react";
import { PIECES, PIECE, UNITS, computePlacement, shade } from "./pieces.js";

const VB = 360;
const C = VB / 2;
const R = 160;
const FONT = "Inter, system-ui, sans-serif";

const polar = (u, r, cx = C, cy = C) => {
  const a = (u / UNITS) * 2 * Math.PI;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
};

function shapePath(den, start, r, cx = C, cy = C) {
  const size = UNITS / den;
  if (size >= UNITS) return `M${cx - r},${cy} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
  const [x1, y1] = polar(start, r, cx, cy);
  const [x2, y2] = polar(start + size, r, cx, cy);
  const large = size > UNITS / 2 ? 1 : 0;
  return `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z`;
}

const units = (list) => list.reduce((s, p) => s + UNITS / p.den, 0);
const fracUnits = (f) => (UNITS * f.n) / f.d;

/* ---------- fælles SVG-definitioner (glans, skygger, skravering) ---------- */
export function GlobalDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <defs>
        <linearGradient id="g-gloss" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.42" />
          <stop offset="0.38" stopColor="#fff" stopOpacity="0.10" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.14" />
        </linearGradient>
        <linearGradient id="g-bevel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.2" />
          <stop offset="1" stopColor="#000" stopOpacity="0.28" />
        </linearGradient>
        <radialGradient id="g-plate" cx="50%" cy="42%" r="65%">
          <stop offset="0" stopColor="#f7f5f1" />
          <stop offset="1" stopColor="#e9e5dd" />
        </radialGradient>
        <linearGradient id="g-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#d9d3c8" />
        </linearGradient>
        <pattern id="p-hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="9" height="9" fill="#efebe4" />
          <line x1="0" y1="0" x2="0" y2="9" stroke="#8d8579" strokeOpacity="0.35" strokeWidth="2.4" />
        </pattern>
        <filter id="f-rest" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="2.5" stdDeviation="2" floodColor="#2a2118" floodOpacity="0.3" />
        </filter>
        <filter id="f-top" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="1.5" floodColor="#2a2118" floodOpacity="0.16" />
        </filter>
        <filter id="f-lift" x="-40%" y="-40%" width="180%" height="200%">
          <feDropShadow dx="0" dy="14" stdDeviation="9" floodColor="#2a2118" floodOpacity="0.32" />
        </filter>
        <filter id="f-inset" x="-10%" y="-10%" width="120%" height="120%">
          <feFlood floodColor="#3a2f22" floodOpacity="0.22" />
          <feComposite in2="SourceAlpha" operator="out" />
          <feOffset dy="3" />
          <feGaussianBlur stdDeviation="4" result="sh" />
          <feComposite in="sh" in2="SourceAlpha" operator="in" result="inner" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="inner" />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}

/* ---------- en akrylbrik ---------- */
let uidCounter = 0;
function Acrylic({ den, start = 0, r = R, cx = C, cy = C, variant = "rest", className }) {
  const [uid] = useState(() => `a${uidCounter++}`);
  const info = PIECE[den];
  const d = shapePath(den, start, r, cx, cy);
  const top = variant === "top";
  const dark = shade(info.color, -0.4);
  const filter = variant === "lifted" ? "url(#f-lift)" : top ? "url(#f-top)" : "url(#f-rest)";
  const thick = Math.max(1.5, r * 0.022);
  return (
    <g filter={filter} className={className}>
      <clipPath id={uid}>
        <path d={d} />
      </clipPath>
      <path d={d} transform={`translate(0 ${thick})`} fill={dark} fillOpacity={top ? 0.3 : 1} />
      <path d={d} fill={info.color} fillOpacity={top ? 0.45 : 1} />
      <path d={d} fill="url(#g-gloss)" />
      <path d={d} fill="none" stroke="url(#g-bevel)" strokeWidth={Math.max(2, r * 0.035)} clipPath={`url(#${uid})`} />
      {top && <path d={d} fill="none" stroke="#fff" strokeOpacity="0.85" strokeWidth="3.2" clipPath={`url(#${uid})`} />}
      <path d={d} fill="none" stroke={dark} strokeOpacity={top ? 0.7 : 0.5} strokeWidth="0.9" />
    </g>
  );
}

function Label({ piece, kind }) {
  const size = UNITS / piece.den;
  const full = size >= UNITS;
  const lr = kind === "top" ? R * 0.8 : R * 0.55;
  const [x, y] = full ? (kind === "top" ? [C, C - R * 0.62] : [C, C]) : polar(piece.start + size / 2, lr);
  const fs = piece.den >= 10 ? 13 : piece.den >= 6 ? 15 : 18;
  const info = PIECE[piece.den];
  const fill = kind === "minus" ? "#7d756a" : kind === "top" ? "#fff" : info.text;
  const halo =
    kind === "top"
      ? { stroke: "rgba(30,25,20,.55)", strokeWidth: 3, paintOrder: "stroke" }
      : kind === "base"
      ? { stroke: "rgba(0,0,0,.18)", strokeWidth: 1, paintOrder: "stroke" }
      : {};
  const common = { textAnchor: "middle", fontSize: fs, fontWeight: 700, fontFamily: FONT, fill, ...halo };
  if (piece.den === 1)
    return (
      <text x={x} y={y + fs * 0.55} {...common} fontSize={fs * 1.7} style={{ pointerEvents: "none" }}>
        1
      </text>
    );
  const w = fs * (piece.den >= 10 ? 0.72 : 0.48);
  return (
    <g style={{ pointerEvents: "none" }}>
      {kind === "minus" && (
        <text x={x - w - fs * 0.45} y={y + fs * 0.32} {...common}>
          −
        </text>
      )}
      <text x={x} y={y - fs * 0.2} {...common}>1</text>
      <line x1={x - w} x2={x + w} y1={y} y2={y} stroke={fill} strokeWidth={1.6} strokeLinecap="round" />
      <text x={x} y={y + fs * 0.88} {...common}>{piece.den}</text>
    </g>
  );
}

function MinusPiece({ piece }) {
  const d = shapePath(piece.den, piece.start, R);
  return (
    <g className="settle">
      <path d={d} fill="url(#p-hatch)" />
      <path d={d} fill="none" stroke="#857d71" strokeWidth="1.5" strokeDasharray="5 4" />
    </g>
  );
}

/* ---------- små brikker i bakken ---------- */
export function TrayPiece({ den, r = 28, box = 72, stack = 3 }) {
  const size = UNITS / den;
  const full = size >= UNITS;
  const cx = box / 2;
  const cy = full ? box / 2 : box / 2 + r / 2;
  return (
    <svg width={box} height={box} viewBox={`0 0 ${box} ${box}`} className="tray-svg">
      {Array.from({ length: stack }, (_, k) => {
        const off = (stack - 1 - k) * 2.2;
        return <Acrylic key={k} den={den} start={-size / 2} r={r} cx={cx + off - 2} cy={cy + off - 2} />;
      })}
    </svg>
  );
}

const InlineFrac = ({ n, d }) => (
  <span className="ifrac">
    <span>{n}</span>
    <span className="ifrac-bar" />
    <span>{d}</span>
  </span>
);
const renderParts = (parts) =>
  parts.map((p, i) => (typeof p === "object" ? <InlineFrac key={i} n={p.n} d={p.d} /> : <Fragment key={i}>{p}</Fragment>));

let idCounter = 1;

/* ---------- selve cirklen ---------- */
export default function Circle({ steps = null }) {
  const [pieces, setPieces] = useState([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [note, setNote] = useState(null);
  const svgRef = useRef(null);
  const dragRef = useRef(null);
  const [drag, setDrag] = useState(null);

  const step = steps ? steps[stepIdx] : null;
  const mode = step ? step.kind : "auto";

  // Brikker, der er "taget af" i et senere trin, skjules
  const hidden = (p) => steps && p.layer === "top" && steps.some((s, i) => i > p.step && i <= stepIdx && s.clearPrev);
  const visible = pieces.filter((p) => !hidden(p));
  const visibleRef = useRef(visible);
  visibleRef.current = visible;
  const ctxRef = useRef({ mode, stepIdx });
  ctxRef.current = { mode, stepIdx };

  const geom = () => {
    const rect = svgRef.current.getBoundingClientRect();
    const scale = rect.width / VB;
    return { scale, cx: rect.left + C * scale, cy: rect.top + C * scale };
  };

  const placementAt = (den, x, y, list = visibleRef.current) => {
    if (!svgRef.current) return null;
    const { scale, cx, cy } = geom();
    const dx = (x - cx) / scale;
    const dy = (y - cy) / scale;
    if (Math.hypot(dx, dy) > R * 1.15) return null;
    const ang = Math.atan2(dx, -dy);
    const u = ((((ang / (2 * Math.PI)) * UNITS) % UNITS) + UNITS) % UNITS;
    return computePlacement(list, den, u, ctxRef.current.mode);
  };

  // På touch løftes brikken lidt over fingeren, så den kan ses
  const makeDrag = (cur, e, list) => {
    const oy = cur.touch ? -44 : 0;
    const x = e.clientX;
    const y = e.clientY + oy;
    return { ...cur, x, y, placement: placementAt(cur.den, x, y, list) };
  };

  const begin = (den, e, list) => {
    e.preventDefault();
    setNote(null);
    const d = makeDrag({ den, touch: e.pointerType === "touch" }, e, list);
    dragRef.current = d;
    setDrag(d);
  };

  const fromCircle = (piece) => (e) => {
    e.stopPropagation();
    const rest = pieces.filter((p) => p.id !== piece.id);
    setPieces(rest);
    begin(piece.den, e, rest.filter((p) => !hidden(p)));
  };

  const active = !!drag;
  useEffect(() => {
    if (!active) return;
    const move = (e) => {
      const cur = dragRef.current;
      if (!cur) return;
      const d = makeDrag(cur, e);
      dragRef.current = d;
      setDrag(d);
    };
    const up = (e) => {
      const cur = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!cur) return;
      const pl = makeDrag(cur, e).placement;
      if (pl)
        setPieces((p) => [
          ...p,
          { id: idCounter++, den: cur.den, start: pl.start, layer: pl.layer, step: ctxRef.current.stepIdx },
        ]);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  const movable = (p) => !steps || p.step === stepIdx;

  // ---------- trin ----------
  const nextStep = () => {
    const mine = visible.filter((p) => p.step === stepIdx);
    if (step.target) {
      if (units(mine) !== fracUnits(step.target)) {
        setNote({ bad: true, parts: ["Det, der ligger, er ikke ", step.target, " endnu."] });
        return;
      }
    } else if (step.kind === "top") {
      const rest = units(visible.filter((p) => p.layer === "base")) - units(visible.filter((p) => p.layer === "minus"));
      if (units(mine) !== rest) {
        setNote({ bad: true, parts: ["Læg brikker, så de dækker det hele."] });
        return;
      }
    }
    setNote(null);
    setStepIdx(stepIdx + 1);
  };
  const prevStep = () => {
    setPieces((p) => p.filter((x) => x.step !== stepIdx));
    setStepIdx(Math.max(0, stepIdx - 1));
    setNote(null);
  };
  const reset = () => {
    setPieces([]);
    setStepIdx(0);
    setNote(null);
  };

  const base = visible.filter((p) => p.layer === "base");
  const minus = visible.filter((p) => p.layer === "minus");
  const top = visible.filter((p) => p.layer === "top");
  const underMinus = (p) => {
    const mid = (p.start + UNITS / p.den / 2) % UNITS;
    return minus.some((m) => (mid - m.start + UNITS) % UNITS < UNITS / m.den);
  };

  // brikken følger pointeren, når den ikke er over et gyldigt sted
  let ghost = null;
  if (drag && !drag.placement && svgRef.current) {
    const { scale, cx, cy } = geom();
    const size = UNITS / drag.den;
    const full = size >= UNITS;
    const theta = (Math.atan2(drag.x - cx, -(drag.y - cy)) * 180) / Math.PI;
    const tf = full
      ? `translate(${drag.x} ${drag.y}) scale(${scale})`
      : `translate(${drag.x} ${drag.y}) scale(${scale}) rotate(${theta}) translate(0 ${R * 0.55})`;
    ghost = (
      <svg className="drag-layer" aria-hidden>
        <g transform={tf}>
          <Acrylic den={drag.den} start={-size / 2} cx={0} cy={0} variant="lifted" />
        </g>
      </svg>
    );
  }

  const isLast = steps && stepIdx === steps.length - 1;
  const grab = (p) => ({
    onPointerDown: movable(p) ? fromCircle(p) : undefined,
    className: movable(p) ? "grab" : "locked",
  });

  return (
    <div className="workspace">
      {steps && (
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={i} className={i < stepIdx ? "done" : i === stepIdx ? "cur" : ""}>
              <span className="step-n">{i < stepIdx ? "✓" : i + 1}</span>
              <span className="step-t">{renderParts(s.parts)}</span>
            </li>
          ))}
        </ol>
      )}

      <div className="circle-wrap">
        <svg ref={svgRef} viewBox={`0 0 ${VB} ${VB}`} className="circle-svg">
          <circle cx={C} cy={C + 3} r={R + 12} fill="rgba(40,30,20,.10)" />
          <circle cx={C} cy={C} r={R + 11} fill="url(#g-rim)" stroke="rgba(0,0,0,.08)" />
          <circle cx={C} cy={C} r={R + 1} fill="url(#g-plate)" filter="url(#f-inset)" />
          <circle cx={C} cy={C} r={2.5} fill="#c8c0b3" />

          {base.map((p) => (
            <g key={p.id} {...grab(p)}>
              <Acrylic den={p.den} start={p.start} className="settle" />
            </g>
          ))}
          {minus.map((p) => (
            <g key={p.id} {...grab(p)}>
              <MinusPiece piece={p} />
            </g>
          ))}
          {top.map((p) => (
            <g key={p.id} {...grab(p)}>
              <Acrylic den={p.den} start={p.start} variant="top" className="settle" />
            </g>
          ))}

          {base
            .filter((p) => !underMinus(p) && !top.some((t) => t.den === p.den && t.start === p.start))
            .map((p) => (
              <Label key={"l" + p.id} piece={p} kind="base" />
            ))}
          {minus.map((p) => (
            <Label key={"l" + p.id} piece={p} kind="minus" />
          ))}
          {top.map((p) => (
            <Label key={"l" + p.id} piece={p} kind="top" />
          ))}

          {drag?.placement && (
            <g style={{ pointerEvents: "none" }}>
              <path
                d={shapePath(drag.den, drag.placement.start, R)}
                fill="none"
                stroke={shade(PIECE[drag.den].color, -0.2)}
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <g transform="translate(0 -7)">
                {drag.placement.layer === "minus" ? (
                  <g opacity="0.85">
                    <MinusPiece piece={{ den: drag.den, start: drag.placement.start }} />
                  </g>
                ) : (
                  <Acrylic
                    den={drag.den}
                    start={drag.placement.start}
                    variant={drag.placement.layer === "top" ? "top" : "lifted"}
                  />
                )}
              </g>
            </g>
          )}
        </svg>
        {visible.length === 0 && !drag && <div className="circle-hint">Træk brikker herind</div>}
      </div>

      <div className="tray">
        {PIECES.map((p) => (
          <button
            key={p.den}
            className="tray-item"
            onPointerDown={(e) => begin(p.den, e)}
            aria-label={p.den === 1 ? "1 hel" : `1/${p.den}`}
          >
            <TrayPiece den={p.den} />
            <span className="tray-label">{p.den === 1 ? "1" : `1/${p.den}`}</span>
          </button>
        ))}
      </div>

      <div className="workspace-foot">
        {steps ? (
          <>
            <button className="btn ghost sm" onClick={prevStep} disabled={stepIdx === 0}>
              ← Forrige trin
            </button>
            <button className="btn ghost sm" onClick={reset} disabled={!pieces.length && stepIdx === 0}>
              Start forfra
            </button>
            <span className="spacer" />
            {!isLast ? (
              <button className="btn dark sm" onClick={nextStep}>
                Næste trin →
              </button>
            ) : (
              <span className="small-hint">Aflæs svaret, og skriv det i opgaven.</span>
            )}
          </>
        ) : (
          <>
            <span className="small-hint">Træk en brik væk fra cirklen for at fjerne den.</span>
            <span className="spacer" />
            <button className="btn ghost sm" onClick={reset} disabled={!pieces.length}>
              Ryd cirklen
            </button>
          </>
        )}
      </div>
      {note && <div className={`step-note ${note.bad ? "bad" : ""}`}>{renderParts(note.parts)}</div>}
      {ghost}
    </div>
  );
}

export function HeroCircle({ size = 120 }) {
  const parts = [{ den: 3, start: 0 }, { den: 4, start: 40 }];
  for (let k = 0; k < 5; k++) parts.push({ den: 12, start: 70 + k * 10 });
  return (
    <svg width={size} height={size} viewBox={`-6 -6 ${VB + 12} ${VB + 20}`} className="hero-circle">
      {parts.map((p, i) => (
        <Acrylic key={i} den={p.den} start={p.start} />
      ))}
    </svg>
  );
}
