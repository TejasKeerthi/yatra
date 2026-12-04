import { useDeferredValue, useMemo, useState } from "react";
import { ArrowDown, ArrowDownRight, ArrowLeft, ArrowRight, ArrowUp, MapPin, Search, X } from "lucide-react";
import type { Attraction } from "../types";
import { catalog, catalogCategories, catalogDestinations, searchCatalog } from "../services/catalogPlanner";
import { customStop } from "../services/customStops";
import { AttractionCard } from "./AttractionCard";
import { AttractionPhoto, PhotoCredit } from "./AttractionPhoto";

export type CatalogFilters = {
  query: string;
  destination: string;
  category: string;
};

export const emptyFilters: CatalogFilters = { query: "", destination: "", category: "" };

interface ExplorerProps {
  filters: CatalogFilters;
  onFiltersChange: (filters: CatalogFilters) => void;
  aiResults: Attraction[] | null;
  selected: Attraction[];
  error: string | null;
  onHome: () => void;
  onToggle: (attraction: Attraction) => void;
  onAddCustom: (attraction: Attraction) => void;
  onDetails: (attraction: Attraction) => void;
  onCreate: () => void;
  onMove: (index: number, direction: number) => void;
  onClear: () => void;
}

const pageSize = 12;
const featuredCategories = ["Trekking", "Pilgrimages", "Wildlife", "Beaches", "Adventure", "Waterfalls", "Museums", "Markets"];
const regions = [...new Set(catalogDestinations.map(destination => destination.region))].sort();

export function CatalogHome({ onExplore }: { onExplore: (filters: CatalogFilters) => void }) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("");
  const destinations = catalogDestinations.filter(item => !region || item.region === region);
  const featured = catalog.find(attraction => attraction.name === "Taj Mahal") ?? catalog[0];

  return (
    <>
      <section className="catalog-hero">
        <div className="catalog-hero-copy">
          <h1>Explore India.<br /><em>Make it your trip.</em></h1>
          <p>Find the places you want to see, choose your stops, and turn them into an itinerary you can share.</p>
          <form className="catalog-search" onSubmit={event => {
            event.preventDefault();
            onExplore({ ...emptyFilters, query: query.trim() });
          }}>
            <Search size={21} aria-hidden="true" />
            <input type="search" aria-label="Search destinations or attractions" placeholder="Try Jaipur or beaches" value={query}
              onChange={event => setQuery(event.target.value)} />
            <button className="ui-button button-primary" type="submit">Explore <ArrowRight size={17} /></button>
          </form>
          <div className="hero-counts"><strong>{catalog.length} attractions</strong><span aria-hidden="true">·</span>{catalogDestinations.length} destinations <span aria-hidden="true">·</span>{regions.length} states and UTs</div>
        </div>
        <figure className="catalog-hero-photo">
          <div className="photo-frame">
            <AttractionPhoto attraction={featured} eager />
            <figcaption><MapPin size={18} /><span><strong>{featured.name}</strong><small>{featured.city}, {featured.region}</small></span></figcaption>
          </div>
          <PhotoCredit attraction={featured} />
        </figure>
      </section>
      <section className="category-section" aria-labelledby="category-heading">
        <h2 id="category-heading">Browse by interest</h2>
        <div className="category-links">
          {featuredCategories.map(category => (
            <button className="ui-button button-outline" type="button" key={category}
              onClick={() => onExplore({ ...emptyFilters, category })}>{category} <ArrowRight size={15} /></button>
          ))}
        </div>
      </section>
      <section className="destination-section" aria-labelledby="destination-heading">
        <div className="destination-heading">
          <h2 id="destination-heading">Browse destinations</h2>
          <button type="button" className="ui-button button-outline" onClick={() => onExplore(emptyFilters)}>All attractions <ArrowRight size={16} /></button>
        </div>
        <label className="directory-filter">
          <span>State or union territory</span>
          <select aria-label="State or union territory" value={region} onChange={event => setRegion(event.target.value)}>
            <option value="">All of India</option>
            {regions.map(name => <option key={name}>{name}</option>)}
          </select>
        </label>
        <div className="destination-grid">
          {destinations.map(destination => (
            <div className="destination-tile" key={destination.name}>
              <button type="button" className="photo-frame" onClick={() => onExplore({ ...emptyFilters, destination: destination.name })}
                aria-label={`Explore ${destination.name}`}>
                <AttractionPhoto attraction={destination.cover} decorative />
                <span className="destination-tile-label">
                  <span><strong>{destination.name}</strong><small>{destination.region} · {destination.count} attractions</small></span>
                  <ArrowDownRight size={19} aria-hidden="true" />
                </span>
              </button>
              <PhotoCredit attraction={destination.cover} />
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export function CatalogExplorer({
  filters, onFiltersChange, aiResults, selected, error, onHome, onToggle, onAddCustom, onDetails, onCreate, onMove, onClear,
}: ExplorerProps) {
  const [limit, setLimit] = useState(pageSize);
  const [customMessage, setCustomMessage] = useState("");
  const [alphabetical, setAlphabetical] = useState(false);
  const deferred = useDeferredValue(filters);
  const filtered = useMemo(() => {
    const matches = aiResults ?? searchCatalog(deferred.query, deferred.destination, deferred.category);
    return alphabetical ? [...matches].sort((a, b) => a.name.localeCompare(b.name)) : matches;
  }, [aiResults, deferred, alphabetical]);
  const selectedIds = new Set(selected.map(attraction => attraction.id));

  const updateFilter = (key: keyof CatalogFilters, value: string) => {
    setLimit(pageSize);
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className="catalog-explorer">
      <button type="button" onClick={onHome} className="back-link"><ArrowLeft size={17} /> Destinations</button>
      <div className="explorer-heading">
        <h1>{filters.destination || "Explore attractions"}</h1>
        <p className="results-count" aria-live="polite">{filtered.length} {filtered.length === 1 ? "attraction" : "attractions"}</p>
      </div>
      <div className="catalog-filters">
        <label className="search-filter">
          <span>Search attractions</span>
          <span className="filter-input"><Search size={18} aria-hidden="true" /><input type="search" value={filters.query}
            placeholder="Name, city or category" onChange={event => updateFilter("query", event.target.value)} /></span>
        </label>
        <label>
          <span>Destination</span>
          <select aria-label="Destination" value={filters.destination} onChange={event => updateFilter("destination", event.target.value)}>
            <option value="">Any city</option>
            {catalogDestinations.map(destination => <option key={destination.name}>{destination.name}</option>)}
          </select>
        </label>
        <label>
          <span>Category</span>
          <select aria-label="Category" value={filters.category} onChange={event => updateFilter("category", event.target.value)}>
            <option value="">Any type</option>
            {catalogCategories.map(category => <option key={category}>{category}</option>)}
          </select>
        </label>
        <label>
          <span>Sort by</span>
          <select aria-label="Sort by" value={alphabetical ? "name" : "featured"} onChange={event => {
            setAlphabetical(event.target.value === "name");
            setLimit(pageSize);
          }}>
            <option value="featured">Featured</option>
            <option value="name">Name A–Z</option>
          </select>
        </label>
      </div>
      {error && <p role="alert" className="catalog-error">{error}</p>}
      <div className="explorer-layout">
        <section aria-label="Attraction results">
          {filtered.length ? (
            <div className="place-grid">
              {filtered.slice(0, limit).map(attraction => (
                <AttractionCard key={attraction.id} attraction={attraction}
                  isSelected={selectedIds.has(attraction.id)} onToggle={onToggle} onViewDetails={onDetails} />
              ))}
            </div>
          ) : (
            <div className="empty-results">
              <Search size={27} />
              <h2>No attractions found</h2>
              <p>Try another name or clear your filters.</p>
              <button className="ui-button button-outline" type="button" onClick={() => onFiltersChange(emptyFilters)}>Clear filters</button>
            </div>
          )}
          {limit < filtered.length && (
            <button type="button" className="ui-button button-outline show-more" onClick={() => setLimit(limit + pageSize)}>
              Show more attractions <ArrowDown size={16} />
            </button>
          )}
        </section>
        <aside className="trip-panel" aria-labelledby="trip-panel-title">
          <div className="trip-panel-heading">
            <h2 id="trip-panel-title">Your trip</h2>
            <span aria-live="polite">{selected.length} {selected.length === 1 ? "stop" : "stops"}</span>
          </div>
          <details className="custom-stop">
            <summary>Add a place outside the catalog</summary>
            <p>Paste the latitude and longitude from the place’s map pin.</p>
            <form onSubmit={event => {
              event.preventDefault();
              const form = event.currentTarget;
              const fields = new FormData(form);
              const place = customStop({
                name: fields.get("name"), city: fields.get("city"),
                coordinates: { lat: Number(fields.get("latitude")), lng: Number(fields.get("longitude")) },
              });
              if (!place) return setCustomMessage("Enter a place, city and valid coordinates.");
              if (selectedIds.has(place.id)) return setCustomMessage("This place is already in your trip.");
              onAddCustom(place);
              setCustomMessage(`${place.name} added to your trip.`);
              form.reset();
            }}>
              <label>Place name <input name="name" required maxLength={100} /></label>
              <label>City or area <input name="city" required maxLength={100} /></label>
              <label>Latitude <input name="latitude" type="number" required step="any" min="-90" max="90" /></label>
              <label>Longitude <input name="longitude" type="number" required step="any" min="-180" max="180" /></label>
              <button type="submit" className="ui-button button-outline">Add stop</button>
            </form>
            {customMessage && <p role="status">{customMessage}</p>}
          </details>
          {!selected.length && <p className="trip-empty">Add attractions as you browse. Your picks stay in this list when you change filters.</p>}
          {selected.length > 0 && (
            <ol className="trip-stops" aria-label="Selected attractions">
              {selected.map((attraction, index) => (
                <li key={attraction.id}>
                  <span className="stop-number">{index + 1}</span>
                  <span className="stop-name">{attraction.name}<small>{attraction.city}</small></span>
                  <div className="stop-actions">
                    <button type="button" className="icon-button" aria-label={`Move ${attraction.name} up`}
                      disabled={index === 0} onClick={() => onMove(index, -1)}><ArrowUp size={15} /></button>
                    <button type="button" className="icon-button" aria-label={`Move ${attraction.name} down`}
                      disabled={index === selected.length - 1} onClick={() => onMove(index, 1)}><ArrowDown size={15} /></button>
                    <button type="button" className="icon-button" aria-label={`Remove ${attraction.name} from trip`}
                      onClick={() => onToggle(attraction)}><X size={16} /></button>
                  </div>
                </li>
              ))}
            </ol>
          )}
          <button type="button" className="ui-button button-primary" disabled={!selected.length} onClick={onCreate}>
            Create itinerary <ArrowRight size={17} />
          </button>
          {selected.length > 0 && <button type="button" className="clear-trip" onClick={onClear}>Clear all stops</button>}
        </aside>
      </div>
    </div>
  );
}
