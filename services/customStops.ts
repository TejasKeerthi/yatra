import type { Attraction } from "../types";

export function customStop(input: unknown): Attraction | null {
  if (!input || typeof input !== "object") return null;
  const { name, city, coordinates } = input as Partial<Attraction>;
  if (typeof name !== "string" || !name.trim() || name.length > 100 ||
      typeof city !== "string" || !city.trim() || city.length > 100 || !coordinates) return null;
  const { lat, lng } = coordinates;
  if (!Number.isFinite(lat) || Math.abs(lat) > 90 || !Number.isFinite(lng) || Math.abs(lng) > 180) return null;

  return {
    id: `custom:${JSON.stringify([name.trim().toLowerCase(), city.trim().toLowerCase(), lat, lng])}`,
    name: name.trim(), city: city.trim(), coordinates: { lat, lng },
    category: "Custom stop", description: "A place you added to your own trip.",
    rating: 0, openingHours: "", estimatedTime: "", reviews: [],
  };
}
