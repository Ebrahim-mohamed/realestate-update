"use client";
import { useEffect, useRef, useState } from "react";
import type { Pt, Shapes } from "./buildingData";

export type Region = {
  id: string;
  label: string; // e.g. "3rd floor" or "3-3-C"
  sublabel?: string; // e.g. "1 of 4 available" or "Available"
  status: "available" | "sold";
  shapes: Shapes;
  clickable: boolean;
};

type Props = {
  src: string;
  imgW: number;
  imgH: number;
  regions: Region[];
  // false = the image stays mounted (already decoded) but invisible and not clickable
  active: boolean;
  // stacking order: the layer that was activated last is on top, so it fades in over the old one
  z?: number;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  onHover?: (id: string) => void;
  // "hover": small pill next to the hovered / selected region, "always": a tile in every region
  labelMode?: "hover" | "always" | "none";
  // "cover" fills the whole screen (edges may be cropped), "contain" shows the whole image
  fit?: "cover" | "contain";
  // shows the "Edit shapes" button (drag vertices + copy JSON)
  editable?: boolean;
};

type Drag = { id: string; shapeIndex: number; pointIndex: number };

const GREEN = "111,154,106";
const RED = "196,85,63";
const NAVY = "#17324A";
const SERIF = "Georgia, 'Times New Roman', serif";
const SANS = "system-ui, -apple-system, 'Segoe UI', sans-serif";

const round = (n: number) => Math.round(n);

const buttonStyle = (active: boolean): React.CSSProperties => ({
  fontFamily: "sans-serif",
  fontSize: 13,
  fontWeight: 700,
  color: "#fff",
  background: active ? "rgba(0,160,70,0.9)" : "rgba(0,0,0,0.65)",
  border: active ? "2px solid #00ff66" : "2px solid rgba(255,255,255,0.35)",
  borderRadius: 8,
  padding: "6px 12px",
  cursor: "pointer",
  pointerEvents: "auto",
});

function bbox(shapes: Shapes) {
  const pts = shapes.flat();
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return {
    minX: Math.min(...xs),
    maxX: Math.max(...xs),
    minY: Math.min(...ys),
    maxY: Math.max(...ys),
  };
}

// Center of mass of the first polygon (where the tile of an apartment is placed)
function centroid(shapes: Shapes) {
  const p = shapes[0] ?? [];
  if (p.length === 0) return { x: 0, y: 0 };
  let a = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i];
    const [x1, y1] = p[(i + 1) % p.length];
    const f = x0 * y1 - x1 * y0;
    a += f;
    cx += (x0 + x1) * f;
    cy += (y0 + y1) * f;
  }
  if (a === 0) {
    const b = bbox(shapes);
    return { x: (b.minX + b.maxX) / 2, y: (b.minY + b.maxY) / 2 };
  }
  return { x: cx / (3 * a), y: cy / (3 * a) };
}

export default function TracedStage({
  src,
  imgW,
  imgH,
  regions,
  active,
  z = 1,
  selectedId = null,
  onSelect,
  onHover,
  labelMode = "none",
  fit: fitMode = "cover",
  editable = false,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<Drag | null>(null);
  const [fit, setFit] = useState({ w: 0, h: 0 });
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [edits, setEdits] = useState<Record<string, Shapes>>({});

  // Fit the stage (same aspect ratio as the image) to the screen
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;
      const scale =
        fitMode === "cover"
          ? Math.max(cw / imgW, ch / imgH)
          : Math.min(cw / imgW, ch / imgH);
      setFit({ w: Math.round(imgW * scale), h: Math.round(imgH * scale) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [imgW, imgH, fitMode]);

  // Decode the image in advance, so showing it later never lags
  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.decode?.().catch(() => {});
  }, [src]);

  const shapesOf = (r: Region): Shapes => edits[r.id] ?? r.shapes;
  const toPoints = (shape: Pt[]) => shape.map(([x, y]) => `${x},${y}`).join(" ");

  const pointerToImage = (clientX: number, clientY: number): Pt => {
    const rect = svgRef.current!.getBoundingClientRect();
    return [
      ((clientX - rect.left) / rect.width) * imgW,
      ((clientY - rect.top) / rect.height) * imgH,
    ];
  };

  const movePoint = (drag: Drag, x: number, y: number) => {
    const nx = round(Math.min(imgW, Math.max(0, x)));
    const ny = round(Math.min(imgH, Math.max(0, y)));
    setEdits((prev) => {
      const region = regions.find((r) => r.id === drag.id);
      const base = prev[drag.id] ?? region?.shapes ?? [];
      const next = base.map((shape, si) =>
        si === drag.shapeIndex
          ? shape.map((p, pi) => (pi === drag.pointIndex ? ([nx, ny] as Pt) : p))
          : shape
      );
      return { ...prev, [drag.id]: next };
    });
  };

  const copyJson = async () => {
    const out: Record<string, Shapes> = {};
    regions.forEach((r) => {
      out[r.id] = shapesOf(r).map((s) =>
        s.map(([x, y]) => [round(x), round(y)] as Pt)
      );
    });
    const text = JSON.stringify(out);
    console.log(text);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard blocked: the JSON is in the console
    }
  };

  const vertexSize = imgW * 0.005;

  // ----- labels -----
  const renderHoverPill = (r: Region) => {
    const shapes = shapesOf(r);
    const b = bbox(shapes);
    const fs = imgW * 0.0135;
    const text = r.sublabel ? `${r.label} · ${r.sublabel}` : r.label;
    const w = text.length * fs * 0.56 + fs * 3.2;
    const h = fs * 2.3;
    const x = Math.min(b.maxX - w - imgW * 0.01, imgW - w - imgW * 0.01);
    const y = (b.minY + b.maxY) / 2 - h / 2;
    const dot = r.status === "available" ? `rgb(${GREEN})` : `rgb(${RED})`;
    return (
      <g key={`pill-${r.id}`} style={{ pointerEvents: "none" }}>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          rx={h / 2}
          fill="rgba(255,255,255,0.95)"
          style={{ filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.25))" }}
        />
        <circle cx={x + fs * 1.2} cy={y + h / 2} r={fs * 0.3} fill={dot} />
        <text
          x={x + fs * 2}
          y={y + h / 2}
          dominantBaseline="central"
          fontSize={fs}
          fill={NAVY}
          style={{ fontFamily: SANS, fontWeight: 500 }}
        >
          {text}
        </text>
      </g>
    );
  };

  const renderTile = (r: Region) => {
    const c = centroid(shapesOf(r));
    const w = imgW * 0.085;
    const h = imgW * 0.046;
    const isAvailable = r.status === "available";
    return (
      <g key={`tile-${r.id}`} style={{ pointerEvents: "none" }}>
        <rect
          x={c.x - w / 2}
          y={c.y - h / 2}
          width={w}
          height={h}
          rx={imgW * 0.008}
          fill={isAvailable ? NAVY : "rgba(255,255,255,0.8)"}
          style={{ filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.3))" }}
        />
        <text
          x={c.x}
          y={c.y - h * 0.14}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={imgW * 0.0145}
          fill={isAvailable ? "#fff" : "#5b6770"}
          style={{ fontFamily: SERIF, fontWeight: 600 }}
        >
          {r.label}
        </text>
        <text
          x={c.x}
          y={c.y + h * 0.26}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={imgW * 0.0098}
          fill={isAvailable ? "rgba(255,255,255,0.85)" : `rgb(${RED})`}
          style={{ fontFamily: SANS, fontWeight: 500 }}
        >
          {r.sublabel}
        </text>
      </g>
    );
  };

  const hoverRegion =
    labelMode === "hover"
      ? regions.find((r) => r.id === (hoverId ?? selectedId))
      : undefined;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 overflow-hidden flex items-center justify-center"
      style={{
        zIndex: z,
        opacity: active ? 1 : 0,
        visibility: active ? "visible" : "hidden",
        pointerEvents: active ? "auto" : "none",
        // the new layer fades in on top; the old one stays until the fade is finished
        // (no dark flash in between) and then disappears. It stays mounted and decoded.
        transition: active
          ? "opacity 0.6s ease"
          : "opacity 0s linear 0.6s, visibility 0s linear 0.6s",
      }}
    >
      <div
        style={{
          position: "relative",
          width: fit.w,
          height: fit.h,
          flexShrink: 0,
        }}
      >
        <img
          src={src}
          alt=""
          draggable={false}
          decoding="sync"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            display: "block",
            userSelect: "none",
          }}
        />
        {active && (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${imgW} ${imgH}`}
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              display: "block",
              touchAction: editMode ? "none" : "auto",
            }}
            onPointerMove={(e) => {
              if (!dragRef.current) return;
              const [x, y] = pointerToImage(e.clientX, e.clientY);
              movePoint(dragRef.current, x, y);
            }}
            onPointerUp={(e) => {
              dragRef.current = null;
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            }}
          >
            {regions.map((r) => {
              const shapes = shapesOf(r);
              const isSold = r.status === "sold";
              const rgb = isSold ? RED : GREEN;
              const highlighted = hoverId === r.id || selectedId === r.id;
              const canClick = r.clickable && !editMode;
              return (
                <g key={r.id}>
                  {shapes.map((shape, si) => (
                    <polygon
                      key={si}
                      points={toPoints(shape)}
                      fill={`rgba(${rgb},${highlighted ? 0.55 : 0.36})`}
                      stroke={
                        highlighted
                          ? "rgba(255,255,255,0.95)"
                          : "rgba(255,255,255,0.6)"
                      }
                      strokeWidth={imgW * (highlighted ? 0.0022 : 0.0014)}
                      strokeLinejoin="round"
                      style={{
                        cursor: canClick ? "pointer" : "default",
                        transition: "fill 0.25s ease",
                      }}
                      onMouseEnter={() => {
                        setHoverId(r.id);
                        onHover?.(r.id);
                      }}
                      onMouseLeave={() => setHoverId(null)}
                      onClick={() => canClick && onSelect?.(r.id)}
                    />
                  ))}
                </g>
              );
            })}

            {/* labels are drawn on top of all regions */}
            {labelMode === "always" && regions.map((r) => renderTile(r))}
            {hoverRegion && renderHoverPill(hoverRegion)}

            {editMode &&
              regions.map((r) =>
                shapesOf(r).map((shape, si) =>
                  shape.map(([x, y], pi) => (
                    <rect
                      key={`${r.id}-${si}-${pi}`}
                      x={x - vertexSize}
                      y={y - vertexSize}
                      width={vertexSize * 2}
                      height={vertexSize * 2}
                      fill="#ffd400"
                      stroke="#000"
                      strokeWidth={imgW * 0.0008}
                      style={{ cursor: "grab" }}
                      onPointerDown={(e) => {
                        dragRef.current = {
                          id: r.id,
                          shapeIndex: si,
                          pointIndex: pi,
                        };
                        svgRef.current?.setPointerCapture(e.pointerId);
                        e.stopPropagation();
                      }}
                    />
                  ))
                )
              )}
          </svg>
        )}
      </div>

      {editable && active && (
        <div
          style={{
            position: "absolute",
            left: 12,
            top: "50%",
            transform: "translateY(-50%)",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            gap: 8,
            zIndex: 10,
            pointerEvents: "none",
          }}
        >
          {/* <button
            type="button"
            onClick={() => setEditMode((v) => !v)}
            style={buttonStyle(editMode)}
          >
            {editMode ? "Exit edit mode" : "Edit shapes"}
          </button> */}
          {editMode && (
            <>
              <button type="button" onClick={copyJson} style={buttonStyle(false)}>
                Copy JSON
              </button>
              <button
                type="button"
                onClick={() => setEdits({})}
                style={buttonStyle(false)}
              >
                Reset
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}