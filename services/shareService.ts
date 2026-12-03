import { GeneratedItinerary } from "../types";

type SharedTrip = { location: string; itinerary: GeneratedItinerary };
const maxLinkPayload = 32_000;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const hasTextFields = (value: Record<string, unknown>, fields: string[]) =>
  fields.every(field => typeof value[field] === "string");

const isSharedTrip = (value: unknown): value is SharedTrip => {
  if (!isRecord(value) || typeof value.location !== "string" || !isRecord(value.itinerary)) return false;
  const itinerary = value.itinerary;
  if (!hasTextFields(itinerary, ["title", "overview"]) || !Array.isArray(itinerary.days) || !itinerary.days.length) return false;

  return itinerary.days.every((day, index) =>
    isRecord(day) && day.day === index + 1 &&
    (day.guide === undefined || (isRecord(day.guide) && hasTextFields(day.guide, ["city", "food", "hiddenGem", "activity"]))) &&
    Array.isArray(day.segments) && day.segments.length > 0 &&
    day.segments.every(segment => {
      if (!isRecord(segment) || !hasTextFields(segment, [
        "timeOfDay", "title", "description", "foodRecommendations", "hiddenGems",
        "insiderTips", "transportation", "travelEstimate", "safety", "budget", "addOns",
      ])) return false;

      const point = segment.coordinates;
      return (segment.location === undefined || typeof segment.location === "string") &&
        (point === undefined || (isRecord(point) &&
          typeof point.lat === "number" && Math.abs(point.lat) <= 90 &&
          typeof point.lng === "number" && Math.abs(point.lng) <= 180));
    }) &&
    Array.isArray(day.suggestedStays) && day.suggestedStays.every(stay =>
      isRecord(stay) && hasTextFields(stay, ["name", "type", "priceRange", "description"]) &&
      typeof stay.rating === "number" && Number.isFinite(stay.rating) &&
      (stay.searchQuery === undefined || typeof stay.searchQuery === "string")
    )
  );
};

export const createTripLink = (itinerary: GeneratedItinerary, location: string): string => {
  const bytes = new TextEncoder().encode(JSON.stringify({ itinerary, location }));
  if (bytes.length > maxLinkPayload * 0.75) {
    throw new Error("This trip is too large to share as a link. Share the PDF instead.");
  }

  const payload = btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const url = new URL(window.location.href);
  url.searchParams.delete("trip");
  url.hash = new URLSearchParams({ trip: payload }).toString();
  return url.href;
};

export const getSharedTrip = (legacyId: string | null, payload: string | null): SharedTrip | null => {
  try {
    const text = payload
      ? payload.length <= maxLinkPayload
        ? new TextDecoder("utf-8", { fatal: true }).decode(
          Uint8Array.from(atob(payload.replace(/-/g, "+").replace(/_/g, "/")), char => char.charCodeAt(0)),
        )
        : null
      : legacyId && localStorage.getItem(`trip_${legacyId}`);
    const value: unknown = text && JSON.parse(text);
    return isSharedTrip(value) ? value : null;
  } catch {
    return null;
  }
};
