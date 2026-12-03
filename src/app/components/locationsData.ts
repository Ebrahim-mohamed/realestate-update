// app/components/locationsData.ts
// Shared by the map and the side panel.

export type Eta = { seconds: number; meters: number; approx: boolean };

export type LocationItem = {
  id: number;
  lat: number;
  lng: number;
  name: string;
  category: string;
};

export const center = { lat: 29.9059596, lng: 31.0558759 };

export const locations: LocationItem[] = [
  { id: 1, lat: 29.9759002, lng: 31.1308735, name: "Giza Pyramids", category: "landmarks" },
  { id: 2, lat: 30.0154, lng: 31.1893, name: "Grand Egyptian Museum", category: "landmarks" },
  { id: 3, lat: 30.056021, lng: 30.976639, name: "Sheikh Zayed City", category: "landmarks" },
  { id: 4, lat: 29.9719, lng: 30.9465, name: "Egyptian Media Production City", category: "landmarks" },
  { id: 5, lat: 30.1147, lng: 30.8933, name: "Sphinx International Airport", category: "landmarks" },
  { id: 30, lat: 29.955866, lng: 31.0431214, name: "6th October Military Hospital", category: "hospitals" },
  { id: 31, lat: 29.9458854, lng: 31.0748197, name: "Magdi Yacoub Global Heart Centre", category: "hospitals" },
  { id: 32, lat: 29.9485858, lng: 31.0968937, name: "Al Waha Hospital", category: "hospitals" },
  { id: 10, lat: 30.0275, lng: 30.9869, name: "Nile University.", category: "education" },
  { id: 13, lat: 29.9533, lng: 30.9525, name: "Misr University for Science and Technology", category: "education" },
  { id: 14, lat: 29.977, lng: 30.948, name: "6th of October University", category: "education" },
  { id: 15, lat: 30.0619, lng: 30.9496, name: "Zewail City of Science and Technology", category: "education" },
  { id: 40, lat: 30.0167, lng: 31.0667, name: "Newgiza University", category: "education" },
  { id: 16, lat: 29.9719, lng: 31.0177, name: "Mall of Egypt", category: "shopping" },
  { id: 18, lat: 30.0068, lng: 30.9746, name: "Mall of Arabia", category: "shopping" },
  { id: 19, lat: 29.9718, lng: 31.0195, name: "Ski Egypt", category: "shopping" },
  { id: 21, lat: 30.0121, lng: 31.1515, name: "Dream Park", category: "entertainment" },
  { id: 22, lat: 29.9628, lng: 31.0248, name: "Magic Land", category: "entertainment" },
  { id: 23, lat: 29.972, lng: 31.018, name: "VOX Cinemas", category: "entertainment" },
];

// Rough estimate used until Google returns the real driving time (or if the API is not enabled)
export function estimateFallback(lat: number, lng: number): Eta {
  const R = 6371;
  const dLat = ((lat - center.lat) * Math.PI) / 180;
  const dLng = ((lng - center.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((center.lat * Math.PI) / 180) *
      Math.cos((lat * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  const km = 2 * R * Math.asin(Math.sqrt(a));
  const roadKm = km * 1.3;
  return { seconds: (roadKm / 45) * 3600, meters: roadKm * 1000, approx: true };
}

export function buildFallbackEtas(): Record<number, Eta> {
  const result: Record<number, Eta> = {};
  locations.forEach((l) => {
    result[l.id] = estimateFallback(l.lat, l.lng);
  });
  return result;
}

export function formatDuration(seconds: number, isRTL: boolean) {
  const mins = Math.max(1, Math.round(seconds / 60));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return isRTL ? `${mins} د` : `${mins} min`;
  return isRTL ? `${h} س ${m} د` : `${h} hr ${m} min`;
}

export function formatDistance(meters: number, isRTL: boolean) {
  return `${(meters / 1000).toFixed(1)} ${isRTL ? "كم" : "km"}`;
}

// The sentence shown under the category, e.g. "About 25 min by car from Etala"
export function etaSentence(eta: Eta, isRTL: boolean) {
  const time = `${eta.approx ? "~" : ""}${formatDuration(eta.seconds, isRTL)}`;
  return isRTL
    ? `حوالي ${time} بالسيارة من إتالا`
    : `About ${time} by car from Etala`;
}

// Whole minutes, e.g. 25
export function etaMinutes(eta: Eta) {
  return Math.max(1, Math.round(eta.seconds / 60));
}

// Kilometers with one decimal, e.g. "12.4"
export function etaKm(eta: Eta) {
  return (eta.meters / 1000).toFixed(1);
}