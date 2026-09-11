export type LatLng = { lat: number; lng: number };

const EARTH_RADIUS_METERS = 6371000;
const MIN_SEARCH_RADIUS_METERS = 500;
const MAX_SEARCH_RADIUS_METERS = 50000;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function haversineDistanceMeters(a: LatLng, b: LatLng): number {
  const dLat = toRadians(b.lat - a.lat);
  const dLng = toRadians(b.lng - a.lng);
  const lat1 = toRadians(a.lat);
  const lat2 = toRadians(b.lat);

  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return EARTH_RADIUS_METERS * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function clampSearchRadiusMeters(distanceMeters: number): number {
  return Math.min(Math.max(distanceMeters, MIN_SEARCH_RADIUS_METERS), MAX_SEARCH_RADIUS_METERS);
}
