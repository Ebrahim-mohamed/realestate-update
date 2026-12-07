"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";

// All the videos are mounted at the same time and downloaded completely in the background,
// so when the visitor swipes, the next video starts immediately (no loading).
const VIDEO_URLS = [
  "https://videos.celltekstudios.com/Etala1.mp4",
  "https://videos.celltekstudios.com/Walkthrough.mp4",
  "https://videos.celltekstudios.com/Story%203.mp4",
  "https://videos.celltekstudios.com/Story%204%265.mp4",
];

// a swipe that starts in the bottom part of the video is ignored (it is the video controls bar)
const CONTROLS_ZONE_PX = 80;
const SWIPE_MIN_PX = 60;

export default function VideoSlider() {
  const locale = useLocale();
  const isRTL = locale === "ar";
  const count = VIDEO_URLS.length;

  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const [active, setActive] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  // false until the first video can play: then the other videos start downloading
  const [started, setStarted] = useState(false);
  const [blobs, setBlobs] = useState<Record<number, string>>({});

  const drag = useRef({ id: -1, startX: 0, startY: 0, moved: false, horizontal: false });

  const goTo = useCallback(
    (index: number) => setActive(((index % count) + count) % count),
    [count]
  );

  // back to the first video when the language changes
  useEffect(() => {
    setActive(0);
  }, [locale]);

  // never wait more than 4 seconds for the first video before starting the other downloads
  useEffect(() => {
    const id = setTimeout(() => setStarted(true), 4000);
    return () => clearTimeout(id);
  }, []);

  // Download every video completely (one after the other) and keep it in memory.
  // If the server does not allow it, the normal video url is used (and still preloaded by the browser).
  useEffect(() => {
    if (!started) return;
    let cancelled = false;
    const created: string[] = [];
    (async () => {
      for (const i of [1, 2, 3, 0]) {
        if (i >= count) continue;
        try {
          const res = await fetch(VIDEO_URLS[i]);
          if (!res.ok) continue;
          const blob = await res.blob();
          if (cancelled) return;
          const objectUrl = URL.createObjectURL(blob);
          created.push(objectUrl);
          setBlobs((prev) => ({ ...prev, [i]: objectUrl }));
        } catch {
          // keep the normal url
        }
      }
    })();
    return () => {
      cancelled = true;
      created.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [started, count]);

  // play the active video from the start, pause all the others
  useEffect(() => {
    videoRefs.current.forEach((v, i) => {
      if (!v) return;
      if (i === active) {
        try {
          v.currentTime = 0;
        } catch {
          // not ready yet, it starts from the beginning anyway
        }
        const p = v.play();
        if (p) p.catch(() => {});
      } else {
        v.pause();
      }
    });
  }, [active]);

  // ---------------- swipe (touch + mouse) ----------------
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (rect && rect.bottom - e.clientY < CONTROLS_ZONE_PX) return; // the controls bar
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      horizontal: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.horizontal) {
      if (Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy)) {
        d.horizontal = true;
        d.moved = true;
        setDragging(true);
        try {
          wrapRef.current?.setPointerCapture(e.pointerId);
        } catch {
          // ignore
        }
      } else if (Math.abs(dy) > 12) {
        d.id = -1; // a vertical scroll, not a swipe
        return;
      } else {
        return;
      }
    }
    setDragX(dx);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const wasHorizontal = d.horizontal;
    drag.current.id = -1;
    setDragging(false);
    setDragX(0);
    if (wasHorizontal && Math.abs(dx) > SWIPE_MIN_PX) {
      // LTR: swipe left = next video. RTL: swipe right = next video.
      const next = isRTL ? dx > 0 : dx < 0;
      goTo(active + (next ? 1 : -1));
    }
  };

  return (
    <div
      ref={wrapRef}
      dir="ltr"
      className="w-full h-full rounded-[2.5rem] overflow-hidden absolute inset-0 bg-black select-none"
      style={{ touchAction: "pan-y" }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onClickCapture={(e) => {
        // a swipe must not pause / play the video
        if (drag.current.moved) {
          e.preventDefault();
          e.stopPropagation();
          drag.current.moved = false;
        }
      }}
    >
      <div
        className="flex w-full h-full"
        style={{
          transform: `translateX(calc(${-active * 100}% + ${dragX}px))`,
          transition: dragging ? "none" : "transform 0.5s ease",
        }}
      >
        {VIDEO_URLS.map((url, i) => (
          <div key={url} className="w-full h-full shrink-0 relative bg-black">
            <video
              ref={(el) => {
                videoRefs.current[i] = el;
              }}
              // the downloaded copy is used for the videos that are not playing
              src={blobs[i] && i !== active ? blobs[i] : url}
              muted
              playsInline
              controls
              preload={i === 0 || started ? "auto" : "metadata"}
              onCanPlay={i === 0 ? () => setStarted(true) : undefined}
              onEnded={() => i === active && goTo(active + 1)}
              className="w-full h-full object-contain bg-black"
            />
          </div>
        ))}
      </div>
    </div>
  );
}