import { Attraction, GeneratedItinerary } from "../types";
import { ACCURATE_ATTRACTIONS } from "./attractionDatabase";

export const usesCatalog = !import.meta.env.VITE_GEMINI_API_KEY?.trim();
const catalog = Object.values(ACCURATE_ATTRACTIONS);
export const catalogCities = [...new Set(catalog.map(attraction => attraction.city))];

const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

export const searchCatalog = (query: string): Attraction[] => {
  const terms = normalize(query).split(" ").filter(term => term && term !== "in");
  if (!terms.length) return [];
  return catalog.filter(attraction => {
    const searchable = normalize(`${attraction.name} ${attraction.city} ${attraction.category}`).split(" ");
    return terms.every(term => searchable.some(word =>
      word === term || (term.endsWith("s") && word === term.slice(0, -1))
    ));
  });
};

export const planFromCatalog = (query: string, attractions: Attraction[]): GeneratedItinerary => {
  const days: GeneratedItinerary["days"] = [];
  const times = ["Morning", "Afternoon", "Evening"];

  for (let index = 0; index < attractions.length; index += times.length) {
    days.push({
      day: days.length + 1,
      suggestedStays: [],
      segments: attractions.slice(index, index + times.length).map((attraction, slot) => {
        const details = ACCURATE_ATTRACTIONS[attraction.id];
        return {
          timeOfDay: times[slot],
          title: attraction.name,
          description: attraction.description,
          location: details?.city,
          coordinates: attraction.coordinates,
          foodRecommendations: "",
          hiddenGems: "",
          insiderTips: `Listed hours: ${attraction.openingHours}. Check current hours before visiting.`,
          transportation: "",
          travelEstimate: `Time at stop: ${attraction.estimatedTime}`,
          safety: "",
          budget: details?.entryFee ? `Listed admission: ${details.entryFee}. Verify current prices.` : "",
          addOns: "",
        };
      }),
    });
  }

  return {
    title: `${query} itinerary`,
    overview: "Built from Yatra’s attraction catalog. Allow time for travel between stops and check opening hours before confirming your schedule.",
    days,
  };
};
