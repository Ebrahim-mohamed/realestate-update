"use client";

import {
  GoogleMap,
  useJsApiLoader,
  Libraries,
  OverlayView,
} from "@react-google-maps/api";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import { center, locations, type Eta } from "./locationsData";
import { CategoryIcon } from "./CategoryIcon";

const LIBRARIES: Libraries = ["places", "geometry", "marker"];
const GOOGLE_MAPS_API_KEY = "AIzaSyDUofPccWK7lY1FR6Em5q1vjmqNypG_W9o";

const PIN_COLOR = "#b5442c"; // normal pin
const PIN_ACTIVE_COLOR = "#17324A"; // selected pin

// Soft beige map (like the design)
const MAP_STYLES: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#eae3d6" }] },
  { elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#6b7a8a" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#eae3d6" }] },
  { featureType: "poi", stylers: [{ visibility: "off" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
  {
    featureType: "poi.park",
    elementType: "geometry",
    stylers: [{ visibility: "on" }, { color: "#dce3d4" }],
  },
  {
    featureType: "road",
    elementType: "geometry",
    stylers: [{ color: "#ffffff" }],
  },
  {
    featureType: "road",
    elementType: "geometry.stroke",
    stylers: [{ color: "#f1ece1" }],
  },
  {
    featureType: "road.highway",
    elementType: "geometry",
    stylers: [{ color: "#ffffff" }],
  },
  {
    featureType: "administrative",
    elementType: "geometry.stroke",
    stylers: [{ color: "#d6cfc0" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#c9d9dc" }],
  },
];

export function AllLocationsGoogleMapComponent({
  selected,
  activeId,
  setActiveId,
  setEtas,
}: {
  selected: string;
  activeId: number | null;
  setActiveId: (id: number | null) => void;
  setEtas: Dispatch<SetStateAction<Record<number, Eta>>>;
}) {
  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: GOOGLE_MAPS_API_KEY,
    libraries: LIBRARIES,
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200
  );

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const defaultZoom = windowWidth > 2500 ? 12 : 11;

  const options = useMemo<google.maps.MapOptions>(
    () => ({
      minZoom: 1,
      maxZoom: 23,
      disableDoubleClickZoom: false,
      scrollwheel: true,
      gestureHandling: "greedy",
      fullscreenControl: false,
      zoomControl: false,
      mapTypeControl: false,
      streetViewControl: false,
      rotateControl: false,
      scaleControl: false,
      clickableIcons: false,
      styles: MAP_STYLES,
    }),
    []
  );

  // Real driving times for all locations in one request (estimates are used until it answers)
  useEffect(() => {
    if (!isLoaded) return;
    try {
      const service = new google.maps.DistanceMatrixService();
      service.getDistanceMatrix(
        {
          origins: [center],
          destinations: locations.map((l) => ({ lat: l.lat, lng: l.lng })),
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (response, status) => {
          if (status !== google.maps.DistanceMatrixStatus.OK || !response)
            return;
          const elements = response.rows[0]?.elements;
          if (!elements) return;
          setEtas((prev) => {
            const next = { ...prev };
            locations.forEach((l, i) => {
              const el = elements[i];
              if (
                el &&
                el.status === google.maps.DistanceMatrixElementStatus.OK
              ) {
                next[l.id] = {
                  seconds: el.duration.value,
                  meters: el.distance.value,
                  approx: false,
                };
              }
            });
            return next;
          });
        }
      );
    } catch {
      // keep the fallback estimates
    }
  }, [isLoaded, setEtas]);

  // Zoom: to the clicked place (with Etala), or to the chosen category, or back to the default view
  useEffect(() => {
    if (!map) return;

    const div = map.getDiv();
    const pad = Math.round(Math.min(div.clientWidth, div.clientHeight) * 0.16);
    const padding = { top: pad, bottom: pad, left: pad, right: pad };

    const bounds = new google.maps.LatLngBounds();
    bounds.extend(center);

    if (activeId !== null) {
      const loc = locations.find((l) => l.id === activeId);
      if (loc) bounds.extend({ lat: loc.lat, lng: loc.lng });
    } else if (selected) {
      locations
        .filter((l) => l.category === selected)
        .forEach((l) => bounds.extend({ lat: l.lat, lng: l.lng }));
    } else {
      map.panTo(center);
      map.setZoom(defaultZoom);
      return;
    }

    map.fitBounds(bounds, padding);
    const listener = google.maps.event.addListenerOnce(map, "idle", () => {
      const z = map.getZoom();
      if (z && z > 15) map.setZoom(15);
    });
    return () => listener.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, activeId, map]);

  const onLoad = useCallback((m: google.maps.Map) => setMap(m), []);
  const onUnmount = useCallback(() => setMap(null), []);

  const zoomBy = (delta: number) => {
    if (!map) return;
    map.setZoom((map.getZoom() ?? defaultZoom) + delta);
  };

  if (!isLoaded) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#eae3d6] text-[#003349] text-[3rem]">
        Loading map...
      </div>
    );
  }

  const zoomBtn =
    "w-[7rem] h-[7rem] max-[1100px]:w-[11rem] max-[1100px]:h-[11rem] flex items-center justify-center rounded-[2rem] " +
    "bg-white/90 text-[#003349] text-[4.4rem] max-[1100px]:text-[7rem] leading-none cursor-pointer " +
    "shadow-[0_4px_16px_rgba(0,0,0,0.15)] hover:bg-white hover:scale-105 duration-200 select-none";

  return (
    <div className="relative w-full h-full overflow-hidden rounded-[2.5rem]">
      <GoogleMap
        mapContainerStyle={{ width: "100%", height: "100%" }}
        center={center}
        zoom={defaultZoom}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onClick={() => setActiveId(null)}
        options={options}
      >
        {/* Etala: navy label, a thin stem and a dot on the real position */}
        <OverlayView
          position={center}
          mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
        >
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              transform: "translate(-50%, calc(-100% + 0.8rem))",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              pointerEvents: "none",
            }}
          >
            <div
              className="font-serif text-white bg-[#17324A] tracking-[0.2rem] shadow-[0_8px_24px_rgba(0,0,0,0.3)]"
              style={{
                padding: "1.4rem 3.2rem",
                borderRadius: "1.6rem",
                fontSize: "3.6rem",
                lineHeight: 1,
                whiteSpace: "nowrap",
              }}
            >
              ETALA
            </div>
            <div style={{ width: "0.2rem", height: "3rem", background: "#17324A" }} />
            <div
              style={{
                width: "1.6rem",
                height: "1.6rem",
                borderRadius: "9999px",
                background: "#17324A",
                border: "0.3rem solid white",
              }}
            />
          </div>
        </OverlayView>

        {/* Pins of the selected category */}
        {locations
          .filter((m) => selected === m.category)
          .map((m) => {
            const isActive = activeId === m.id;
            return (
              <OverlayView
                key={m.id}
                position={{ lat: m.lat, lng: m.lng }}
                mapPaneName={OverlayView.OVERLAY_MOUSE_TARGET}
                zIndex={isActive ? 1000 : 1}
              >
                <div style={{ position: "relative" }}>
                  <button
                    type="button"
                    aria-label={m.name}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveId(isActive ? null : m.id);
                    }}
                    style={{
                      position: "absolute",
                      left: 0,
                      top: 0,
                      width: "6rem",
                      height: "6rem",
                      borderRadius: "9999px",
                      background: isActive ? PIN_ACTIVE_COLOR : PIN_COLOR,
                      border: "0.4rem solid white",
                      color: "white",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      cursor: "pointer",
                      boxShadow: "0 4px 14px rgba(0,0,0,0.3)",
                      transform: `translate(-50%, -50%) scale(${
                        isActive ? 1.25 : 1
                      })`,
                      transition: "transform 0.2s ease, background 0.2s ease",
                    }}
                  >
                    <CategoryIcon
                      name={m.category}
                      className="w-[3rem] h-[3rem]"
                    />
                  </button>

                  {/* Name bubble over the selected pin */}
                  {isActive && (
                    <div
                      style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        transform: "translate(-50%, calc(-100% - 5.4rem))",
                        background: "white",
                        color: "#003349",
                        padding: "1rem 2.4rem",
                        borderRadius: "9999px",
                        whiteSpace: "nowrap",
                        fontSize: "2.6rem",
                        fontWeight: 500,
                        boxShadow: "0 4px 14px rgba(0,0,0,0.2)",
                        pointerEvents: "none",
                      }}
                    >
                      {m.name}
                    </div>
                  )}
                </div>
              </OverlayView>
            );
          })}
      </GoogleMap>

      {/* Zoom buttons */}
      <div className="absolute end-[2.5rem] bottom-[2.5rem] flex flex-col gap-[1.5rem]">
        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => zoomBy(1)}
          className={zoomBtn}
        >
          +
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => zoomBy(-1)}
          className={zoomBtn}
        >
          −
        </button>
      </div>
    </div>
  );
}