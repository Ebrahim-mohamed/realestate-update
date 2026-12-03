// app/components/building/buildingData.ts
// All the data of the building flow: files, traced shapes and DUMMY apartment data.
// Replace the dummy data with real sales data later (see STATUS_OVERRIDES / TYPE_INFO).

export type Pt = [number, number]; // [x, y] in IMAGE PIXELS of the image the shape is traced on
export type Shapes = Pt[][];
export type FloorKey = "ground" | "first" | "second" | "third";
export type AptId = "A" | "B" | "C" | "D";
export type Status = "available" | "sold";

// Top floor first (the order of the floors in the bottom bar)
export const FLOOR_KEYS: FloorKey[] = ["third", "second", "first", "ground"];
export const APT_IDS: AptId[] = ["A", "B", "C", "D"];

// ---------------------------------------------------------------------------
// Files (all inside /public)
// ---------------------------------------------------------------------------

export const FACADE = {
  video: "/videos/building.mp4", // plays first
  image: "/assets/buildingFront.jpeg", // shown after the video
  w: 1600,
  h: 900,
};

export const FLOORS: Record<
  FloorKey,
  {
    index: number;
    video: string;
    image: string;
    w: number;
    h: number;
    short: { en: string; ar: string };
    long: { en: string; ar: string };
  }
> = {
  ground: {
    index: 0,
    video: "/videos/groundFloor.mp4",
    image: "/assets/ground_floor.jpeg",
    w: 1600,
    h: 900,
    short: { en: "Ground", ar: "الأرضي" },
    long: { en: "Ground floor", ar: "الدور الأرضي" },
  },
  first: {
    index: 1,
    video: "/videos/firstFloor.mp4",
    image: "/assets/first_floor.jpeg",
    w: 1600,
    h: 900,
    short: { en: "1st floor", ar: "الأول" },
    long: { en: "1st floor", ar: "الدور الأول" },
  },
  second: {
    index: 2,
    video: "/videos/secFloor.mp4",
    image: "/assets/second_floor.jpeg",
    w: 1600,
    h: 900,
    short: { en: "2nd floor", ar: "الثاني" },
    long: { en: "2nd floor", ar: "الدور الثاني" },
  },
  third: {
    index: 3,
    video: "/videos/thirdFloor.mp4",
    image: "/assets/third_floor.jpeg",
    w: 1600,
    h: 900,
    short: { en: "3rd floor", ar: "الثالث" },
    long: { en: "3rd floor", ar: "الدور الثالث" },
  },
};

export function floorName(key: FloorKey, isAr: boolean, long = false) {
  const n = long ? FLOORS[key].long : FLOORS[key].short;
  return isAr ? n.ar : n.en;
}

// Everything that must be loaded in advance
export const ALL_VIDEOS: string[] = [
  FACADE.video,
  ...FLOOR_KEYS.map((k) => FLOORS[k].video),
];

// ---------------------------------------------------------------------------
// 1) The 4 floors traced on the building image (1600 x 900 px)
// The front part and the right wing are different planes of the building,
// so the lines step at x = 1090.
// ---------------------------------------------------------------------------

const FACADE_DEFAULT: Record<FloorKey, Shapes> = {
  third: [
    [
      [75, 193], [240, 126], [290, 105], [735, 105], [1090, 125], [1090, 152],
      [1312, 222], [1312, 348], [1090, 348], [1090, 352], [150, 352], [150, 178],
    ],
  ],
  second: [
    [
      [150, 352], [1090, 352], [1090, 348], [1312, 348], [1312, 466],
      [1090, 466], [1090, 512], [150, 512],
    ],
  ],
  first: [
    [
      [150, 512], [1090, 512], [1090, 466], [1312, 466], [1312, 580],
      [1090, 580], [1090, 678], [150, 678],
    ],
  ],
  ground: [
    [
      [150, 678], [1090, 678], [1090, 580], [1312, 580], [1312, 775],
      [1090, 805], [935, 850], [580, 850], [580, 795], [150, 790],
    ],
  ],
};

// Paste corrected shapes from the editor here. Shape: { third: [[[x,y], ...]], ... }
export const FACADE_OVERRIDES: Partial<Record<FloorKey, Shapes>> = {};

export function getFacadeShapes(floor: FloorKey): Shapes {
  return FACADE_OVERRIDES[floor] ?? FACADE_DEFAULT[floor];
}

// ---------------------------------------------------------------------------
// 2) The 4 apartments traced on each floor plan image (1600 x 900 px)
// The plan is symmetric, so only the top-left apartment is written by hand
// and the other three are mirrored around the axes of the plan:
//   B = top left, C = top right, A = bottom left, D = bottom right
// ---------------------------------------------------------------------------

const PLAN_TEMPLATES: Record<FloorKey, { ax: number; ay: number; tl: Pt[] }> = {
  ground: {
    ax: 800,
    ay: 475,
    tl: [
      [785, 178], [645, 178], [640, 205], [550, 205], [550, 235], [458, 235],
      [458, 332], [405, 335], [405, 462], [785, 462],
    ],
  },
  first: {
    ax: 800,
    ay: 465,
    tl: [
      [790, 108], [718, 108], [718, 150], [636, 150], [636, 183], [536, 183],
      [536, 190], [438, 190], [438, 320], [380, 322], [380, 452], [790, 452],
    ],
  },
  second: {
    ax: 800,
    ay: 467,
    tl: [
      [790, 82], [710, 82], [710, 105], [622, 105], [622, 162], [516, 162],
      [516, 175], [413, 175], [413, 305], [355, 308], [355, 455], [790, 455],
    ],
  },
  third: {
    ax: 801,
    ay: 462,
    tl: [
      [791, 52], [705, 52], [705, 98], [610, 98], [610, 138], [502, 138],
      [502, 173], [388, 173], [388, 292], [320, 295], [320, 456], [791, 456],
    ],
  },
};

function mirror(tl: Pt[], ax: number, ay: number, mx: boolean, my: boolean): Pt[] {
  return tl.map(([x, y]) => [mx ? 2 * ax - x : x, my ? 2 * ay - y : y] as Pt);
}

function buildPlan(floor: FloorKey): Record<AptId, Shapes> {
  const { ax, ay, tl } = PLAN_TEMPLATES[floor];
  return {
    B: [tl],
    C: [mirror(tl, ax, ay, true, false)],
    A: [mirror(tl, ax, ay, false, true)],
    D: [mirror(tl, ax, ay, true, true)],
  };
}

const PLAN_DEFAULT: Record<FloorKey, Record<AptId, Shapes>> = {
  ground: buildPlan("ground"),
  first: buildPlan("first"),
  second: buildPlan("second"),
  third: buildPlan("third"),
};

// Paste corrected shapes from the editor here. Shape: { third: { "A": [[[x,y], ...]] } }
export const PLAN_OVERRIDES: Partial<
  Record<FloorKey, Partial<Record<AptId, Shapes>>>
> = {};

export function getPlanShapes(floor: FloorKey, apt: AptId): Shapes {
  return PLAN_OVERRIDES[floor]?.[apt] ?? PLAN_DEFAULT[floor][apt];
}

// ---------------------------------------------------------------------------
// 3) DUMMY apartment data (always the same for the same building)
// ---------------------------------------------------------------------------

// The info of each type (model-1 = Type A ...). Every apartment of a type is the same.
export const TYPE_INFO: Record<
  string,
  { letter: string; area: number; bedrooms: number; baths: number; pricePerM2: number }
> = {
  "model-1": { letter: "A", area: 182, bedrooms: 3, baths: 3, pricePerM2: 29925 },
  "model-2": { letter: "B", area: 165, bedrooms: 3, baths: 2, pricePerM2: 31200 },
  "model-3": { letter: "C", area: 150, bedrooms: 2, baths: 2, pricePerM2: 30500 },
  "model-4": { letter: "D", area: 135, bedrooms: 2, baths: 2, pricePerM2: 28800 },
};

export function getTypeInfo(model: string) {
  return TYPE_INFO[model] ?? TYPE_INFO["model-1"];
}

// The apartment 3D plan shown on the apartment page (change it when you have the real files)
export function getApartmentPlanImage(model: string) {
  const l = getTypeInfo(model).letter.toLowerCase();
  return `/assets/floor_plans/type-${l}-model-${l}-hoz.webp`;
}

// The "360" hotspots on the apartment plan (position in percent of the image)
export const HOTSPOTS = [
  { label: { en: "Bedroom 1", ar: "غرفة نوم 1" }, x: 35, y: 28 },
  { label: { en: "Reception", ar: "الريسبشن" }, x: 69, y: 30 },
  { label: { en: "Master bedroom", ar: "غرفة الماستر" }, x: 15, y: 50 },
  { label: { en: "Kitchen", ar: "المطبخ" }, x: 26, y: 78 },
];

export type Apartment = {
  id: AptId;
  number: string; // e.g. "3-3-C" = building 3, floor 3, apartment C
  status: Status;
  letter: string; // type letter, e.g. "A"
  area: number;
  bedrooms: number;
  baths: number;
  price: number;
  pricePerM2: number;
};

// Real data: put the status of an apartment here, key = `${building}-${floor}-${aptId}`
// Example: "5-ground-B": "sold"
export const STATUS_OVERRIDES: Record<string, Status> = {};

function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getApartments(
  building: string,
  floor: FloorKey,
  model: string
): Apartment[] {
  const info = getTypeInfo(model);
  const rand = rng(hash(`${building}-${floor}`));
  // about 1 floor in 4 is completely sold, so you can see red floors
  const allSold =
    floor !== "third" && hash(`${building}-${floor}-all`) % 4 === 0;
  const list: Apartment[] = APT_IDS.map((id) => {
    const sold = rand() < 0.5 || allSold;
    return {
      id,
      number: `${building}-${FLOORS[floor].index}-${id}`,
      status: sold ? "sold" : "available",
      letter: info.letter,
      area: info.area,
      bedrooms: info.bedrooms,
      baths: info.baths,
      pricePerM2: info.pricePerM2,
      price: info.area * info.pricePerM2,
    };
  });
  // the top floor always keeps one available apartment, so every building can be explored
  if (floor === "third" && list.every((a) => a.status === "sold")) {
    list[2].status = "available";
  }
  return list.map((a) => ({
    ...a,
    status: STATUS_OVERRIDES[`${building}-${floor}-${a.id}`] ?? a.status,
  }));
}

export function availableCount(apartments: Apartment[]): number {
  return apartments.filter((a) => a.status === "available").length;
}