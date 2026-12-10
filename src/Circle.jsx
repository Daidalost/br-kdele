import { useEffect, useRef, useState } from "react";
import { PIECES, PIECE, UNITS, computePlacement } from "./pieces.js";

const VB = 360;
const C = VB / 2;
const R = 160;

const polar = (u, r, cx = C, cy = C) => {
  const a = (u / UNITS) * 2 * Math.PI;
  return [cx + r * Math.sin(a), cy - r * Math.cos(a)];
};

function wedgePath(start, size, r, cx = C, cy = C) {
  const [x1, y1] = polar(start, r, cx, cy);
  const [x2, y2] = polar(start + size, r, cx, cy);
  const large = size > UNITS / 2 ? 1 : 0;
  return `M${cx},${cy} L${x1},${y1} A${r},${r} 0 ${large} 1 ${x2},${y2} Z`;
}

function SvgFrac({ x, y, d, fs, fill, halo }) {
  const common = {
    textAnchor: "middle",
    fontSize: fs,
    fontWeight: 800,
    fill,
    style: { pointerEvents: "none" },
    ...(halo ? { stroke: "rgba(0,0,0,.55)", strokeWidth: 3, paintOrder: "stroke" } : {}),
  };
  if (d === 1)
    return (
      <text x={x} y={y + fs * 0.35} {...common} fontSize={fs * 1.6}>
        1
      </text>
    );
  const w = fs * (d >= 10 ? 0.75 : 0.5);
  return (
    <g>
      <text x={x} y={y - fs * 0.18} {...common}>1</text>
      <line
        x1={x - w} x2={x + w} y1={y} y2={y}
        stroke={fill} strokeWidth={2} strokeLinecap="round"
        style={{ pointerEvents: "none" }}
      />
      <text x={x} y={y + fs * 0.88} {...common}>{d}</text>
    </g>
  );
}

function Wedge({ piece, preview, onPointerDown, part = "both" }) {
  const info = PIECE[piece.den];
  const size = UNITS / piece.den;
  const top = piece.layer === "top";
  const full = size >= UNITS;
  const shapeProps = {
    fill: info.color,
    fillOpacity: preview ? 0.35 : top ? 0.45 : 1,
    stroke: preview ? info.color : "#fff",
    strokeWidth: preview ? 3 : top ? 2.5 : 2,
    strokeDasharray: preview ? "6 5" : undefined,
    strokeLinejoin: "round",
    onPointerDown,
    style: { cursor: preview ? "default" : "grab", pointerEvents: preview ? "none" : "auto" },
  };
  const mid = piece.start + size / 2;
  const lr = full ? (top ? R * 0.62 : 0) : top ? R * 0.8 : R * 0.55;
  const [lx, ly] = full ? [C, C - lr] : polar(mid, lr);
  const fs = piece.den >= 10 ? 13 : piece.den >= 6 ? 15 : 18;
  if (part === "label")
    return <SvgFrac x={lx} y={ly} d={piece.den} fs={fs} fill={top ? "#fff" : info.text} halo={top} />;
  return (
    <g className={preview ? "" : "wedge"}>
      {full ? <circle cx={C} cy={C} r={R} {...shapeProps} /> : <path d={wedgePath(piece.start, size, R)} {...shapeProps} />}
    </g>
  );
}

export function PieceIcon({ den, size = 56 }) {
  const info = PIECE[den];
  const r = size / 2 - 3;
  const c = size / 2;
  const s = UNITS / den;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: "block" }}>
      <circle cx={c} cy={c} r={r} fill="#fff" stroke="#d9d2c5" strokeWidth="1.5" strokeDasharray="3 3" />
      {s >= UNITS ? (
        <circle cx={c} cy={c} r={r} fill={info.color} />
      ) : (
        <path d={wedgePath(-s / 2, s, r, c, c)} fill={info.color} stroke="#fff" strokeWidth="1.5" />
      )}
    </svg>
  );
}

export function HeroCircle({ size = 150 }) {
  // 1/3 + 1/4 + 5 × 1/12 = 1
  const parts = [{ den: 3, start: 0 }, { den: 4, start: 40 }];
  for (let k = 0; k < 5; k++) parts.push({ den: 12, start: 70 + k * 10 });
  return (
    <svg width={size} height={size} viewBox={`0 0 ${VB} ${VB}`} className="hero-circle">
      <circle cx={C} cy={C + 6} r={R + 6} fill="rgba(60,40,20,.10)" />
      {parts.map((p, i) => (
        <path key={i} d={wedgePath(p.start, UNITS / p.den, R)} fill={PIECE[p.den].color} stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

let idCounter = 1;

export default function Circle({ pieces, setPieces, compact = false }) {
  const svgRef = useRef(null);
  const piecesRef = useRef(pieces);
  piecesRef.current = pieces;
  const dragRef = useRef(null);
  const [drag, setDrag] = useState(null);

  const placementAt = (den, x, y, list = piecesRef.current) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    const scale = rect.width / VB;
    const dx = (x - (rect.left + C * scale)) / scale;
    const dy = (y - (rect.top + C * scale)) / scale;
    if (Math.hypot(dx, dy) > R * 1.18) return null;
    const ang = Math.atan2(dx, -dy);
    const u = (((ang / (2 * Math.PI)) * UNITS) % UNITS + UNITS) % UNITS;
    return computePlacement(list, den, u);
  };

  const begin = (den, e, list) => {
    e.preventDefault();
    const d = { den, x: e.clientX, y: e.clientY, placement: placementAt(den, e.clientX, e.clientY, list) };
    dragRef.current = d;
    setDrag(d);
  };

  const fromTray = (den) => (e) => begin(den, e);

  const fromCircle = (piece) => (e) => {
    e.stopPropagation();
    const rest = piecesRef.current.filter((p) => p.id !== piece.id);
    setPieces(rest);
    begin(piece.den, e, rest);
  };

  const active = !!drag;
  useEffect(() => {
    if (!active) return;
    const move = (e) => {
      const cur = dragRef.current;
      if (!cur) return;
      const d = { ...cur, x: e.clientX, y: e.clientY, placement: placementAt(cur.den, e.clientX, e.clientY) };
      dragRef.current = d;
      setDrag(d);
    };
    const up = (e) => {
      const cur = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!cur) return;
      const pl = placementAt(cur.den, e.clientX, e.clientY);
      if (pl) setPieces((p) => [...p, { id: idCounter++, den: cur.den, start: pl.start, layer: pl.layer }]);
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

  const base = pieces.filter((p) => p.layer === "base");
  const top = pieces.filter((p) => p.layer === "top");

  return (
    <div className={`workspace ${compact ? "compact" : ""}`}>
      <div className="circle-wrap">
        <svg ref={svgRef} viewBox={`0 0 ${VB} ${VB}`} className="circle-svg">
          <defs>
            <radialGradient id="plate" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#f1ebe0" />
            </radialGradient>
          </defs>
          <circle cx={C} cy={C + 4} r={R + 6} fill="rgba(60,40,20,.08)" />
          <circle cx={C} cy={C} r={R + 4} fill="url(#plate)" stroke="#d8cfbf" strokeWidth="2" />
          {Array.from({ length: 12 }, (_, k) => {
            const [x1, y1] = polar(k * 10, R + 4);
            const [x2, y2] = polar(k * 10, R - 6);
            return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#d8cfbf" strokeWidth="1.5" />;
          })}
          <circle cx={C} cy={C} r={R} fill="none" stroke="#c9bea9" strokeWidth="1.5" strokeDasharray="4 6" />
          {base.map((p) => (
            <Wedge key={p.id} piece={p} onPointerDown={fromCircle(p)} />
          ))}
          {top.map((p) => (
            <Wedge key={p.id} piece={p} onPointerDown={fromCircle(p)} />
          ))}
          {base.map((p) => (
            <Wedge key={"l" + p.id} piece={p} part="label" />
          ))}
          {top.map((p) => (
            <Wedge key={"l" + p.id} piece={p} part="label" />
          ))}
          {drag?.placement && (
            <Wedge piece={{ den: drag.den, start: drag.placement.start, layer: drag.placement.layer }} preview />
          )}
        </svg>
        {pieces.length === 0 && !drag && <div className="circle-hint">Træk brikker herind</div>}
      </div>

      <div className="tray">
        {PIECES.map((p) => (
          <button
            key={p.den}
            className="tray-item"
            onPointerDown={fromTray(p.den)}
            aria-label={p.den === 1 ? "1 hel" : `1/${p.den}`}
          >
            <PieceIcon den={p.den} />
            <span className="tray-label">{p.den === 1 ? "1" : <>1/{p.den}</>}</span>
          </button>
        ))}
      </div>

      <div className="workspace-foot">
        <span className="small-hint">Træk en brik væk fra cirklen for at fjerne den.</span>
        <button className="btn ghost" onClick={() => setPieces([])} disabled={!pieces.length}>
          Ryd cirklen
        </button>
      </div>

      {drag && !drag.placement && (
        <div className="drag-ghost" style={{ left: drag.x, top: drag.y }}>
          <PieceIcon den={drag.den} size={72} />
        </div>
      )}
    </div>
  );
}
