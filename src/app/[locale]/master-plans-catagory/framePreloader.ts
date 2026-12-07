import { FRAME_COUNT } from "./compoundUnits";

// Preloads the 240 frames of the master plan ONE TIME for the whole website.
// It starts as soon as the website is open (see Header.tsx), so when the visitor opens
// the master plan page every frame is already in the browser cache: no loading time.

const TOTAL_FRAMES = FRAME_COUNT;
const START_NUMBER = 210000;
const PREFIX = "CineCameraActor";
const EXT = "webp";
const PARALLEL = 6; // how many frames are downloaded at the same time

export const framePath = (i: number) =>
  `/frames/${PREFIX}${START_NUMBER + i}.${EXT}`;

const images: HTMLImageElement[] = [];
const listeners = new Set<() => void>();
let loaded = 0;
let started = false;
let nextIndex = 0;

const notify = () => listeners.forEach((l) => l());

export const getFrameImages = () => images;
export const getLoadedFrames = () => loaded;
export const subscribeFrames = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

function loadNext() {
  if (nextIndex >= TOTAL_FRAMES) return;
  const i = nextIndex++;
  const img = new Image();
  const done = () => {
    loaded++;
    notify();
    loadNext();
  };
  img.onload = done;
  img.onerror = () => {
    console.error("Failed to load", framePath(i));
    done();
  };
  img.src = framePath(i);
  images[i] = img;
}

// Start downloading the frames now (only once, even if it is called many times)
export function preloadFrames() {
  if (typeof window === "undefined" || started) return;
  started = true;
  for (let k = 0; k < PARALLEL; k++) loadNext();
}

// Start when the page itself has finished loading (so the first page is not slowed down)
export function preloadFramesAfterLoad() {
  if (typeof window === "undefined" || started) return;
  if (document.readyState === "complete") {
    preloadFrames();
  } else {
    window.addEventListener("load", preloadFrames, { once: true });
  }
}