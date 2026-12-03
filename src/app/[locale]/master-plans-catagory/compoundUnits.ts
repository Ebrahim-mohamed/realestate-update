// data/compoundUnits.ts
// Hardcoded replacement for the database (units + phases + polygon shapes).
// Types are identical in shape to unitTypeAllData / PhaseTypeAllData / PointType
// from your other project, so you can swap this file for real DB calls later.

import { TRACED_SHAPES, type FlatShape } from "./tracedShapes";

export type PointType = { x: number; y: number };

export type UnitData = {
  unitNumber: string;
  unitType: string;
  unitArea: string;
  unitStatus: "available" | "sold";
  unitBlock: string;
  unitPhase: string;
  marketPrice: string;
  MOHPrice: string;
  shapes?: PointType[][];
};

export type PhaseData = {
  shapes: PointType[][];
  phaseName: string;
  phaseStatus: "open" | "closed";
  createdAt: string;
  updatedAt: string;
};

export type FrameEdits = Record<string, PointType[][]>;

// ---------------------------------------------------------------------------
// Sequence settings
// ---------------------------------------------------------------------------

export const FRAME_COUNT = 240; // full 360-degree orbit, 1.5 degrees per frame, all frames traced
export const IMAGE_WIDTH = 1920;
export const IMAGE_HEIGHT = 1080;
export const MODEL_NUMBERS = ["1", "2", "3", "4"];

// ---------------------------------------------------------------------------
// Base polygons: traced on frame 0, in image pixels (1920 x 1080).
// One polygon per residential block. These were estimated by eye, so expect to
// nudge some vertices with the built-in editor (see ImageSequence.tsx).
//
// LEGACY FALLBACK: every frame now has exact traced outlines in
// tracedShapes.ts. These rough polygons are only used for a unit/frame that has
// no traced outline (for example a frame added later and not traced yet).
// ---------------------------------------------------------------------------

const BASE_POLYGONS: Record<string, [number, number][]> = {
  "1": [[337,335],[430,298],[497,325],[525,350],[522,395],[480,415],[440,430],[400,400],[345,378]],
  "2": [[475,292],[560,260],[650,285],[652,335],[610,360],[545,375],[500,350],[477,312]],
  "3": [[605,255],[690,225],[780,245],[778,300],[740,330],[670,340],[625,300]],
  "4": [[730,215],[810,188],[895,205],[893,260],[850,290],[790,305],[745,260]],
  "5": [[845,185],[925,158],[1005,180],[1003,235],[960,262],[900,250],[860,215]],
  "6": [[522,400],[610,355],[715,385],[712,440],[660,470],[580,500],[530,470]],
  "7": [[672,355],[765,315],[855,345],[852,395],[800,420],[730,445],[690,400]],
  "8": [[805,305],[895,272],[985,300],[983,350],[940,375],[880,392],[830,350]],
  "9": [[975,275],[1050,240],[1125,268],[1123,310],[1080,330],[1040,350],[985,320]],
  "10": [[1040,330],[1125,292],[1220,325],[1215,375],[1170,400],[1100,420],[1050,380]],
  "11": [[1160,410],[1245,365],[1345,400],[1340,450],[1290,475],[1215,505],[1165,455]],
  "12": [[1275,475],[1370,430],[1465,468],[1460,530],[1410,560],[1340,590],[1290,530]],
  "13": [[597,490],[690,437],[785,475],[782,525],[735,550],[655,580],[610,540]],
  "14": [[690,550],[790,505],[890,550],[888,600],[840,625],[750,650],[705,610]],
  "15": [[792,640],[890,592],[988,640],[985,695],[940,720],[850,752],[805,700]],
  "16": [[987,615],[1095,565],[1210,600],[1215,660],[1160,690],[1080,740],[1000,700]],
  "17": [[1147,550],[1255,500],[1365,545],[1362,600],[1315,625],[1215,665],[1165,610]],
};

// ---------------------------------------------------------------------------
// Camera motion. Frame 0 -> frame 4 is modelled as one affine transform
// (fitted from matching building positions in the first and last frame), and the
// in-between frames interpolate linearly. Pixel space in, pixel space out.
// Only used by the legacy fallback above. It was fitted on the original
// 5-frame test (frames 0 to 4), so it keeps its own frame range.
// ---------------------------------------------------------------------------

const LAST_FRAME_AFFINE = {
  a: 0.982,
  b: 0.4365,
  c: -194.2,
  d: -0.0972,
  e: 1.0138,
  f: 87.3,
};

const LEGACY_AFFINE_LAST_FRAME = 4; // the affine above maps frame 0 -> frame 4

// When false, a frame with no traced outlines shows NO outlines, instead of the
// old hand-drawn polygons (which do not follow the camera and look broken).
// Set to true only to debug with the old test polygons.
const USE_LEGACY_FALLBACK = false;

// ---------------------------------------------------------------------------
// Which masterplan building each unit sits in. tracedShapes.ts is keyed by the
// building names written on the masterplan. Replace with the real unit -> building
// assignment from the sales database.
// ---------------------------------------------------------------------------

export const UNIT_BUILDING: Record<string, string> = {
  "1": "C-17", "2": "C-16", "3": "C-15", "4": "C-14", "5": "C-13",
  "6": "A-12", "7": "E-11", "8": "E-10", "9": "A-9", "10": "E-8",
  "11": "E-7", "12": "A-6", "13": "D-1", "14": "D-2", "15": "A-3",
  "16": "D-4", "17": "D-5",
};

// ---------------------------------------------------------------------------
// Manual per-frame corrections (percent coordinates, same format as the DB).
// Move vertices with the editor in ImageSequence.tsx, press "Copy all edits"
// and paste the result here. Shape: { [frameIndex]: { [unitNumber]: shapes } }
// Overrides win over the traced outlines and over the legacy fallback.
// ---------------------------------------------------------------------------

export const FRAME_OVERRIDES: Record<number, FrameEdits> = {};

// ---------------------------------------------------------------------------
// Units (replaces the units collection)
// Types cycle model-1..model-4. Unit 4, 9 and 17 are "sold" and units 5 and 12
// are in the closed phase, so you can see all three behaviours while testing.
// ---------------------------------------------------------------------------

const UNITS: Omit<UnitData, "shapes">[] = [
  { unitNumber: "1",  unitType: "model-1", unitArea: "120", unitStatus: "available", unitBlock: "Block 1",  unitPhase: "phase-1", marketPrice: "2500000", MOHPrice: "1800000" },
  { unitNumber: "2",  unitType: "model-2", unitArea: "135", unitStatus: "available", unitBlock: "Block 2",  unitPhase: "phase-1", marketPrice: "2800000", MOHPrice: "2000000" },
  { unitNumber: "3",  unitType: "model-3", unitArea: "150", unitStatus: "available", unitBlock: "Block 3",  unitPhase: "phase-1", marketPrice: "3100000", MOHPrice: "2200000" },
  { unitNumber: "4",  unitType: "model-4", unitArea: "165", unitStatus: "sold",      unitBlock: "Block 4",  unitPhase: "phase-1", marketPrice: "3400000", MOHPrice: "2400000" },
  { unitNumber: "5",  unitType: "model-1", unitArea: "120", unitStatus: "available", unitBlock: "Block 5",  unitPhase: "phase-2", marketPrice: "2500000", MOHPrice: "1800000" },
  { unitNumber: "6",  unitType: "model-2", unitArea: "135", unitStatus: "available", unitBlock: "Block 6",  unitPhase: "phase-1", marketPrice: "2800000", MOHPrice: "2000000" },
  { unitNumber: "7",  unitType: "model-3", unitArea: "150", unitStatus: "available", unitBlock: "Block 7",  unitPhase: "phase-1", marketPrice: "3100000", MOHPrice: "2200000" },
  { unitNumber: "8",  unitType: "model-4", unitArea: "165", unitStatus: "available", unitBlock: "Block 8",  unitPhase: "phase-1", marketPrice: "3400000", MOHPrice: "2400000" },
  { unitNumber: "9",  unitType: "model-1", unitArea: "120", unitStatus: "sold",      unitBlock: "Block 9",  unitPhase: "phase-1", marketPrice: "2500000", MOHPrice: "1800000" },
  { unitNumber: "10", unitType: "model-2", unitArea: "135", unitStatus: "available", unitBlock: "Block 10", unitPhase: "phase-1", marketPrice: "2800000", MOHPrice: "2000000" },
  { unitNumber: "11", unitType: "model-3", unitArea: "150", unitStatus: "available", unitBlock: "Block 11", unitPhase: "phase-1", marketPrice: "3100000", MOHPrice: "2200000" },
  { unitNumber: "12", unitType: "model-4", unitArea: "165", unitStatus: "available", unitBlock: "Block 12", unitPhase: "phase-2", marketPrice: "3400000", MOHPrice: "2400000" },
  { unitNumber: "13", unitType: "model-1", unitArea: "120", unitStatus: "available", unitBlock: "Block 13", unitPhase: "phase-1", marketPrice: "2500000", MOHPrice: "1800000" },
  { unitNumber: "14", unitType: "model-2", unitArea: "135", unitStatus: "available", unitBlock: "Block 14", unitPhase: "phase-1", marketPrice: "2800000", MOHPrice: "2000000" },
  { unitNumber: "15", unitType: "model-3", unitArea: "150", unitStatus: "available", unitBlock: "Block 15", unitPhase: "phase-1", marketPrice: "3100000", MOHPrice: "2200000" },
  { unitNumber: "16", unitType: "model-4", unitArea: "165", unitStatus: "available", unitBlock: "Block 16", unitPhase: "phase-1", marketPrice: "3400000", MOHPrice: "2400000" },
  { unitNumber: "17", unitType: "model-1", unitArea: "120", unitStatus: "sold",      unitBlock: "Block 17", unitPhase: "phase-1", marketPrice: "2500000", MOHPrice: "1800000" },
];

// ---------------------------------------------------------------------------
// Phases (replaces the phases collection). Shapes are filled in per frame from
// the units that belong to each phase.
// ---------------------------------------------------------------------------

const PHASES: Omit<PhaseData, "shapes">[] = [
  { phaseName: "phase-1", phaseStatus: "open",   createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
  { phaseName: "phase-2", phaseStatus: "closed", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" },
];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const round2 = (n: number) => Math.round(n * 100) / 100;

const clamp = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));

function transformPoint(frame: number, px: number, py: number): PointType {
  const t = clamp(frame / LEGACY_AFFINE_LAST_FRAME, 0, 1);
  const m = LAST_FRAME_AFFINE;
  const a = 1 + t * (m.a - 1);
  const b = t * m.b;
  const c = t * m.c;
  const d = t * m.d;
  const e = 1 + t * (m.e - 1);
  const f = t * m.f;
  const x = a * px + b * py + c;
  const y = d * px + e * py + f;
  return {
    x: round2(clamp((x / IMAGE_WIDTH) * 100, 0, 100)),
    y: round2(clamp((y / IMAGE_HEIGHT) * 100, 0, 100)),
  };
}

// Converts a flat [x1, y1, x2, y2, ...] list from tracedShapes.ts into points.
function toPoints(flat: FlatShape): PointType[] {
  const points: PointType[] = [];
  for (let i = 0; i + 1 < flat.length; i += 2) {
    points.push({ x: flat[i], y: flat[i + 1] });
  }
  return points;
}

function getTracedShapes(unitNumber: string, frame: number): PointType[][] | null {
  const building = UNIT_BUILDING[unitNumber] ?? unitNumber;
  const traced = TRACED_SHAPES[frame]?.[building];
  if (!traced) return null;
  return traced.map(toPoints);
}

function getBaseShapes(unitNumber: string, frame: number): PointType[][] {
  const override = FRAME_OVERRIDES[frame]?.[unitNumber];
  if (override) return override;
  const traced = getTracedShapes(unitNumber, frame);
  if (traced) return traced; // [] means the unit is fully hidden in this frame
  if (!USE_LEGACY_FALLBACK) return [];
  const polygon = BASE_POLYGONS[unitNumber];
  if (!polygon) return [];
  return [polygon.map(([px, py]) => transformPoint(frame, px, py))];
}

// Equivalent of getExistUnits(): every unit with its shapes for the given frame.
// `edits` are live (unsaved) edits coming from the editor.
export function getUnitsForFrame(
  frame: number,
  edits?: FrameEdits
): UnitData[] {
  return UNITS.map((unit) => ({
    ...unit,
    shapes: edits?.[unit.unitNumber] ?? getBaseShapes(unit.unitNumber, frame),
  }));
}

// Equivalent of getPhases(): phases with the shapes of their units for the frame.
export function getPhasesForFrame(
  frame: number,
  edits?: FrameEdits
): PhaseData[] {
  const units = getUnitsForFrame(frame, edits);
  return PHASES.map((phase) => ({
    ...phase,
    shapes: units
      .filter((unit) => unit.unitPhase === phase.phaseName)
      .flatMap((unit) => unit.shapes ?? []),
  }));
}
