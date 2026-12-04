import type { Attraction } from "../types";

export const interestOptions = {
  "Trekking & adventure": ["Trekking", "Adventure", "Viewpoints", "Hills"],
  "Pilgrimages": ["Pilgrimages", "Monasteries", "Ghats"],
  "History & culture": ["Heritage", "Culture", "Forts", "Palaces", "Museums", "Caves"],
  "Beaches & waterfronts": ["Beaches", "Waterfronts", "Lakes", "Islands"],
  "Wildlife & nature": ["Wildlife", "Waterfalls", "Gardens", "Nature", "Valleys"],
  "Markets & city life": ["Markets", "Food", "Neighbourhoods", "Family", "Entertainment"],
} as const;

export type Interest = keyof typeof interestOptions;
export const interests = Object.keys(interestOptions) as Interest[];
export type Preferences = { interests: Interest[]; region: string; pace: "relaxed" | "active" | "any" };
export const emptyPreferences: Preferences = { interests: [], region: "", pace: "any" };

export function recommendAttractions(catalog: Attraction[], preferences: Preferences, limit = 12) {
  const ranked = catalog.flatMap((attraction, index) => {
    if (preferences.region && attraction.region !== preferences.region) return [];
    const tags = attraction.category.split(",").map(tag => tag.trim());
    const matches = preferences.interests.filter(interest =>
      interestOptions[interest].some(tag => tags.includes(tag)));
    if (!matches.length) return [];
    const active = tags.some(tag => ["Trekking", "Adventure"].includes(tag));
    const relaxed = tags.some(tag => ["Gardens", "Beaches", "Museums", "Waterfronts", "Lakes"].includes(tag));
    const paceMatch = preferences.pace === "active" ? active : preferences.pace === "relaxed" && relaxed;
    return [{ attraction, matches, score: matches.length * 4 + Number(paceMatch), index }];
  }).sort((a, b) => b.score - a.score || a.index - b.index);

  const cityCounts = new Map<string, number>();
  const featured = [];
  const overflow = [];
  for (const result of ranked) {
    const city = result.attraction.city ?? "";
    const count = cityCounts.get(city) ?? 0;
    (count < 2 ? featured : overflow).push(result);
    cityCounts.set(city, count + 1);
  }
  return [...featured, ...overflow].slice(0, limit);
}
