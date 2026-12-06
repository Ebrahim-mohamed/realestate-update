"use client";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FRAME_COUNT,
  IMAGE_HEIGHT,
  IMAGE_WIDTH,
  getPhasesForFrame,
  getUnitsForFrame,
  type FrameEdits,
  type PointType,
  type UnitData,
} from "./compoundUnits";

type Props = {
  selectedModel: string; // "" or "model-1" ... "model-4"
  link: string;
  fullScreen?: boolean; // true = fills its parent and covers it (no black bars)
};

const TOTAL_FRAMES = FRAME_COUNT; // 240 traced frames (see data/tracedShapes.ts)
const START_NUMBER = 210000;
const PREFIX = "CineCameraActor";
const EXT = "webp";
const WHEEL_PX_PER_FRAME = 150; // wheel distance per frame: higher = slower, lower = faster
const TOUCH_MULTIPLIER = 2; // touch drag distance is multiplied by this
const INVERT = false; // true = flip direction (scroll down = go backward)
const ENABLE_EDITOR = true; // shows the "Edit shapes" button (vertex dragging + copy JSON)
const HIDE_WHILE_SCROLLING = false; // true = highlights only appear once scrolling has stopped
const framePath = (i: number) => `/frames/${PREFIX}${START_NUMBER + i}.${EXT}`;

type Edits = Record<number, FrameEdits>;

type DragTarget = {
  frame: number;
  unitNumber: string;
  shapeIndex: number;
  pointIndex: number;
};

const isPointInPolygon = (point: PointType, polygon: PointType[]) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x,
      yi = polygon[i].y;
    const xj = polygon[j].x,
      yj = polygon[j].y;
    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
};

const tracePath = (
  ctx: CanvasRenderingContext2D,
  shape: PointType[],
  w: number,
  h: number
) => {
  ctx.beginPath();
  shape.forEach((point, idx) => {
    const x = (point.x / 100) * w;
    const y = (point.y / 100) * h;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.closePath();
};

const round2 = (n: number) => Math.round(n * 100) / 100;

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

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
});

const ClickableImageSequence = ({
  selectedModel,
  link,
  fullScreen = false,
}: Props) => {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const positionRef = useRef(0); // float frame position driven by wheel / touch
  const frameRef = useRef(0);
  const dragRef = useRef<DragTarget | null>(null);
  const touchYRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [loaded, setLoaded] = useState(0);
  const [frame, setFrame] = useState(0);
  const [editMode, setEditMode] = useState(false);
  const [edits, setEdits] = useState<Edits>({});
  const [fit, setFit] = useState({ w: 0, h: 0 });
  const [scrolling, setScrolling] = useState(false);
  const ready = loaded >= TOTAL_FRAMES;

  // ---------------------------------------------------------------------
  // Data for the current frame (replaces getExistUnits + getPhases)
  // ---------------------------------------------------------------------
  const frameUnits = useMemo(
    () => getUnitsForFrame(frame, edits[frame]),
    [frame, edits]
  );
  const closedPhases = useMemo(
    () =>
      getPhasesForFrame(frame, edits[frame]).filter(
        (phase) => phase.phaseStatus === "closed"
      ),
    [frame, edits]
  );
  // Same filtering logic as before: units of the selected model, phase not closed
  const filteredUnits = useMemo(() => {
    if (!selectedModel) return [];
    const closedNames = closedPhases.map((phase) => phase.phaseName);
    return frameUnits.filter(
      (unit) =>
        unit.unitType === selectedModel && !closedNames.includes(unit.unitPhase)
    );
  }, [frameUnits, closedPhases, selectedModel]);

  // ---------------------------------------------------------------------
  // Preload frames
  // ---------------------------------------------------------------------
  useEffect(() => {
    let count = 0;
    const imgs: HTMLImageElement[] = [];
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const img = new Image();
      img.onload = () => {
        count++;
        setLoaded(count);
      };
      img.onerror = () => {
        count++;
        setLoaded(count);
        console.error("Failed to load", framePath(i));
      };
      img.src = framePath(i);
      imgs.push(img);
    }
    imagesRef.current = imgs;
  }, []);

  // ---------------------------------------------------------------------
  // Draw the current frame image
  // ---------------------------------------------------------------------
  const draw = useCallback((index: number) => {
    const canvas = canvasRef.current;
    const img = imagesRef.current[index];
    if (!canvas || !img || !img.complete || img.naturalWidth === 0) return;
    if (canvas.width !== img.naturalWidth || canvas.height !== img.naturalHeight) {
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
    }
    canvas.getContext("2d")?.drawImage(img, 0, 0);
  }, []);
  useEffect(() => {
    if (ready) draw(frame);
  }, [ready, frame, draw]);

  // ---------------------------------------------------------------------
  // Wheel / touch scrolling over the image moves the frames.
  // At the first / last frame the page scrolls normally again.
  // ---------------------------------------------------------------------
  const moveBy = useCallback((pixels: number): boolean => {
    const last = TOTAL_FRAMES - 1;
    const current = positionRef.current;
    const direction = INVERT ? -1 : 1;
    const next = clamp(current + (pixels * direction) / WHEEL_PX_PER_FRAME, 0, last);
    if (next === current) return false;
    positionRef.current = next;
    const index = Math.round(next);
    if (index !== frameRef.current) {
      frameRef.current = index;
      setFrame(index);
    }
    if (HIDE_WHILE_SCROLLING) {
      setScrolling(true);
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      scrollTimerRef.current = setTimeout(() => setScrolling(false), 150);
    }
    return true;
  }, []);
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const pixels = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      if (moveBy(pixels)) e.preventDefault();
    };
    const onTouchStart = (e: TouchEvent) => {
      touchYRef.current = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (dragRef.current) return; // dragging a vertex in edit mode
      const y = e.touches[0].clientY;
      const lastY = touchYRef.current;
      touchYRef.current = y;
      if (lastY === null) return;
      if (moveBy((lastY - y) * TOUCH_MULTIPLIER)) e.preventDefault();
    };
    const onTouchEnd = () => {
      touchYRef.current = null;
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    return () => {
      if (scrollTimerRef.current) clearTimeout(scrollTimerRef.current);
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [moveBy]);

  // ---------------------------------------------------------------------
  // Fit the 16:9 stage inside the container (so percent coordinates line up)
  // ---------------------------------------------------------------------
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      if (!cw || !ch) return;
      // fullScreen: "cover" (fills everything), otherwise "contain" (whole image visible)
      const scale = fullScreen
        ? Math.max(cw / IMAGE_WIDTH, ch / IMAGE_HEIGHT)
        : Math.min(cw / IMAGE_WIDTH, ch / IMAGE_HEIGHT);
      setFit({
        w: Math.round(IMAGE_WIDTH * scale),
        h: Math.round(IMAGE_HEIGHT * scale),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fullScreen]);

  // ---------------------------------------------------------------------
  // Overlay drawing (closed phases gray, selected type green, sold red)
  // ---------------------------------------------------------------------
  useEffect(() => {
    const canvas = overlayRef.current;
    if (!canvas || fit.w === 0 || fit.h === 0) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(fit.w * dpr);
    canvas.height = Math.round(fit.h * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, fit.w, fit.h);
    if (!ready) return;
    if (HIDE_WHILE_SCROLLING && scrolling && !editMode) return;
    // Closed phases (gray)
    closedPhases.forEach((phase) => {
      phase.shapes.forEach((shape) => {
        tracePath(ctx, shape, fit.w, fit.h);
        ctx.strokeStyle = "gray";
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = "rgba(18, 0, 32, 0.5)";
        ctx.fill();
      });
    });
    // Units of the selected type
    filteredUnits.forEach((unit) => {
      unit.shapes?.forEach((shape) => {
        tracePath(ctx, shape, fit.w, fit.h);
        const isSold = unit.unitStatus === "sold";
        ctx.lineWidth = 2;
        ctx.strokeStyle = isSold ? "#ff3b3b" : "#00ff66";
        ctx.stroke();
        ctx.fillStyle = isSold
          ? "rgba(255, 0, 0, 0.3)" // red for sold
          : "rgba(0, 255, 0, 0.25)"; // green for available
        ctx.fill();
      });
    });
    // Editor: outline every unit with draggable vertices
    if (editMode) {
      frameUnits.forEach((unit) => {
        unit.shapes?.forEach((shape) => {
          tracePath(ctx, shape, fit.w, fit.h);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = "#ffd400";
          ctx.stroke();
          shape.forEach((point) => {
            const x = (point.x / 100) * fit.w;
            const y = (point.y / 100) * fit.h;
            ctx.fillStyle = "#ffd400";
            ctx.fillRect(x - 4, y - 4, 8, 8);
          });
          const cx = shape.reduce((s, p) => s + p.x, 0) / shape.length;
          const cy = shape.reduce((s, p) => s + p.y, 0) / shape.length;
          ctx.font = "bold 16px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#000";
          ctx.strokeText(unit.unitNumber, (cx / 100) * fit.w, (cy / 100) * fit.h);
          ctx.fillStyle = "#fff";
          ctx.fillText(unit.unitNumber, (cx / 100) * fit.w, (cy / 100) * fit.h);
        });
      });
    }
  }, [fit, ready, closedPhases, filteredUnits, frameUnits, editMode, scrolling]);

  // ---------------------------------------------------------------------
  // Pointer helpers
  // ---------------------------------------------------------------------
  const getCanvasCoordinates = (clientX: number, clientY: number): PointType => {
    const canvas = overlayRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 100,
      y: ((clientY - rect.top) / rect.height) * 100,
    };
  };
  const findUnitAt = (point: PointType): UnitData | null => {
    for (const unit of filteredUnits) {
      if (!unit.shapes || unit.unitStatus === "sold") continue; // Ignore sold units
      for (const shape of unit.shapes) {
        if (isPointInPolygon(point, shape)) return unit;
      }
    }
    return null;
  };
  const findVertexAt = (clientX: number, clientY: number): DragTarget | null => {
    const canvas = overlayRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const px = clientX - rect.left;
    const py = clientY - rect.top;
    let best: DragTarget | null = null;
    let bestDist = 12; // pixel radius
    frameUnits.forEach((unit) => {
      unit.shapes?.forEach((shape, shapeIndex) => {
        shape.forEach((point, pointIndex) => {
          const dx = (point.x / 100) * rect.width - px;
          const dy = (point.y / 100) * rect.height - py;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < bestDist) {
            bestDist = dist;
            best = { frame, unitNumber: unit.unitNumber, shapeIndex, pointIndex };
          }
        });
      });
    });
    return best;
  };
  const updatePoint = (drag: DragTarget, x: number, y: number) => {
    const nx = round2(clamp(x, 0, 100));
    const ny = round2(clamp(y, 0, 100));
    setEdits((prev) => {
      const frameEdits = prev[drag.frame] ?? {};
      const baseShapes =
        frameEdits[drag.unitNumber] ??
        getUnitsForFrame(drag.frame).find((u) => u.unitNumber === drag.unitNumber)
          ?.shapes ??
        [];
      const shapes = baseShapes.map((shape, si) =>
        si === drag.shapeIndex
          ? shape.map((p, pi) => (pi === drag.pointIndex ? { x: nx, y: ny } : p))
          : shape
      );
      return {
        ...prev,
        [drag.frame]: { ...frameEdits, [drag.unitNumber]: shapes },
      };
    });
  };
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (editMode) return;
    const point = getCanvasCoordinates(e.clientX, e.clientY);
    const unit = findUnitAt(point);
    if (unit) {
      router.push(`${link}?model=${unit.unitType}&unit-number=${unit.unitNumber}`);
    }
  };
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!editMode) return;
    const target = findVertexAt(e.clientX, e.clientY);
    if (!target) return;
    dragRef.current = target;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    const point = getCanvasCoordinates(e.clientX, e.clientY);
    if (dragRef.current) {
      updatePoint(dragRef.current, point.x, point.y);
      return;
    }
    if (editMode) {
      canvas.style.cursor = findVertexAt(e.clientX, e.clientY) ? "grab" : "crosshair";
    } else {
      canvas.style.cursor = findUnitAt(point) ? "pointer" : "default";
    }
  };
  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current) {
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  // ---------------------------------------------------------------------
  // Editor export
  // ---------------------------------------------------------------------
  const copyText = async (text: string) => {
    console.log(text);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // clipboard blocked: the JSON is in the console
    }
  };
  const copyFrameJson = () => {
    const out: FrameEdits = {};
    frameUnits.forEach((unit) => {
      out[unit.unitNumber] = unit.shapes ?? [];
    });
    copyText(JSON.stringify({ [frame]: out }, null, 2));
  };
  const copyAllEdits = () => {
    copyText(JSON.stringify(edits, null, 2));
  };
  const resetFrame = () => {
    setEdits((prev) => {
      const next = { ...prev };
      delete next[frame];
      return next;
    });
  };
  return (
    <div
      ref={containerRef}
      className={
        fullScreen
          ? "relative w-full h-full overflow-hidden"
          : "relative aspect-[16/9] h-full rounded-[1rem] overflow-hidden max-[700px]:w-[100%]"
      }
      style={{
        background: "#000",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {/* Stage: same aspect ratio as the frames, so percent coordinates line up exactly */}
      <div
        style={{
          position: "relative",
          width: fit.w,
          height: fit.h,
          flexShrink: 0,
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            display: "block",
          }}
        />
        <canvas
          ref={overlayRef}
          onClick={handleCanvasClick}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            display: "block",
            touchAction: editMode ? "none" : "auto",
          }}
        />
      </div>
      {!ready && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontFamily: "sans-serif",
            background: "rgba(0,0,0,0.85)",
            zIndex: 20,
          }}
        >
          Loading frames… {loaded} / {TOTAL_FRAMES}
        </div>
      )}
      {ready && (
        <>
          {/* Frame counter (hidden in full screen, the dock is there) */}
          {!fullScreen && (
            <div
              style={{
                position: "absolute",
                bottom: 12,
                right: 12,
                color: "#fff",
                fontFamily: "sans-serif",
                fontSize: 13,
                background: "rgba(0,0,0,0.5)",
                padding: "4px 10px",
                borderRadius: 6,
                zIndex: 10,
                pointerEvents: "none",
              }}
            >
              {frame + 1} / {TOTAL_FRAMES}
            </div>
          )}
          {/* Hint */}
          <div
            className={fullScreen ? "max-[1100px]:hidden" : undefined}
            style={{
              position: "absolute",
              bottom: fullScreen ? "34rem" : 12,
              left: fullScreen ? "50%" : 12,
              transform: fullScreen ? "translateX(-50%)" : undefined,
              color: "#fff",
              fontFamily: "sans-serif",
              fontSize: fullScreen ? "2.4rem" : 13,
              background: "rgba(0,0,0,0.5)",
              padding: fullScreen ? "1rem 3rem" : "4px 10px",
              borderRadius: fullScreen ? 9999 : 6,
              whiteSpace: "nowrap",
              zIndex: 10,
              pointerEvents: "none",
            }}
          >
            {fullScreen
              ? "Scroll to rotate · Swipe on touch screens · 360°"
              : "Scroll on the image to move"}
          </div>
          {/* Editor controls */}
          {ENABLE_EDITOR && (
            <div
              style={{
                position: "absolute",
                top: fullScreen ? "28rem" : 12,
                left: 12,
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                maxWidth: "80%",
                zIndex: 10,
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
                  <button type="button" onClick={copyFrameJson} style={buttonStyle(false)}>
                    Copy frame {frame + 1} JSON
                  </button>
                  <button type="button" onClick={copyAllEdits} style={buttonStyle(false)}>
                    Copy all edits
                  </button>
                  <button type="button" onClick={resetFrame} style={buttonStyle(false)}>
                    Reset frame
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ClickableImageSequence;