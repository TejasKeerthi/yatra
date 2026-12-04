import { Attraction, GeneratedItinerary } from "../types";

import { catalogEntries } from "./catalogData";
import { getDestinationGuide } from "./destinationGuides";

export const usesCatalog = !import.meta.env.VITE_GEMINI_API_KEY?.trim();
export const catalog: Attraction[] = catalogEntries.map(entry => ({
  ...entry,
  category: entry.category.replace("Sacred sites", "Pilgrimages"),
  id: `${entry.city}-${entry.name}`.toLowerCase().normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
  estimatedTime: "",
  openingHours: "",
  rating: 0,
  reviews: [],
}));

const destinations = new Map<string, { name: string; region: string; count: number; cover: Attraction }>();
for (const attraction of catalog) {
  const destination = destinations.get(attraction.city);
  if (destination) {
    destination.count++;
  } else {
    destinations.set(attraction.city, {
      name: attraction.city, region: attraction.region, count: 1, cover: attraction,
    });
  }
}
export const catalogDestinations = [...destinations.values()];
const categoryTags = (category: string) => category.split(",").map(tag => tag.trim());
export const catalogCategories = [...new Set(catalog.flatMap(attraction => categoryTags(attraction.category)))].sort();
export const catalogPlace = (name: string, city: string) =>
  catalog.find(attraction => attraction.name === name && attraction.city === city);

const normalize = (text: string) => text.toLowerCase().normalize("NFKD")
  .replace(/[‘’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();

const aliases: Record<string, string> = {
  trek: "trekking", treking: "trekking", piligrimage: "pilgrimage", piligrimages: "pilgrimages", sacred: "pilgrimages",
  churches: "church", beaches: "beach", monument: "heritage", monuments: "heritage",
  bangalore: "bengaluru", mysore: "mysuru", bombay: "mumbai", calcutta: "kolkata",
  cochin: "kochi", banaras: "varanasi", neighborhood: "neighbourhood",
};

export const searchCatalog = (query: string, destination = "", category = ""): Attraction[] => {
  const terms = normalize(query).split(" ").filter(term => term && term !== "in");
  return catalog.filter(attraction => {
    if ((destination && attraction.city !== destination) || (category && !categoryTags(attraction.category).includes(category))) return false;
    const words = normalize(`${attraction.name} ${attraction.city} ${attraction.region} ${attraction.category} ${attraction.description}`).split(" ");
    return terms.every(term => words.some(word =>
      word.startsWith(term) || word.startsWith(aliases[term] ?? term) ||
      (term.length > 3 && term.endsWith("s") && word.startsWith(term.slice(0, -1)))
    ));
  });
};

export const planFromCatalog = (query: string, attractions: Attraction[]): GeneratedItinerary => {
  const days: GeneratedItinerary["days"] = [];
  const times = ["Morning", "Afternoon", "Evening"];
  const groups = new Map<string, Attraction[]>();

  for (const attraction of attractions) {
    const city = attraction.city ?? query;
    const group = groups.get(city) ?? [];
    group.push(attraction);
    groups.set(city, group);
  }

  for (const [city, group] of groups) {
    const { guide, stays } = getDestinationGuide(city);
    for (let index = 0; index < group.length; index += times.length) {
      days.push({
        day: days.length + 1,
        guide,
        suggestedStays: stays,
        segments: group.slice(index, index + times.length).map((attraction, slot) => {
          return {
            timeOfDay: times[slot],
            title: attraction.name,
            description: attraction.description,
            location: city,
            coordinates: attraction.coordinates,
            foodRecommendations: "",
            hiddenGems: "",
            insiderTips: "Confirm current opening hours before visiting.",
            transportation: "Check the route from your previous stop and allow time for transfers.",
            travelEstimate: attraction.estimatedTime ? `Time at stop: ${attraction.estimatedTime}` : "",
            safety: "",
            budget: "",
            addOns: "",
          };
        }),
      });
    }
  }

  return {
    title: `${groups.size === 1 ? groups.keys().next().value : "India"} itinerary`,
    overview: "Your selected stops are grouped by destination, with up to three visits per day. Allow extra time for transfers between destinations.",
    days,
  };
};
