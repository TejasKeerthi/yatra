import React, { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { Compass, MapPin, Moon, Sun } from "lucide-react";
import { TravelProfile, useTravelSession } from "./components/TravelProfile";
import { AttractionDetailsModal } from "./components/AttractionDetailsModal";
import { CatalogExplorer, CatalogHome, emptyFilters, type CatalogFilters } from "./components/CatalogExplorer";
import { catalog, planFromCatalog, searchCatalog, usesCatalog } from "./services/catalogPlanner";
import { customStop } from "./services/customStops";
import { addMissingTripGuides } from "./services/destinationGuides";
import { getSharedTrip } from "./services/shareService";
import type { Attraction, GeneratedItinerary } from "./types";
import "./catalog.css";

type View = "home" | "explore" | "itinerary" | "profile";
const draftKey = "yatra-trip-draft";
const ItineraryView = lazy(() => import("./components/ItineraryView").then(module => ({ default: module.ItineraryView })));

function loadDraft(): Attraction[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(draftKey) || "[]");
    if (!Array.isArray(ids)) return [];
    const places = new Map<string, Attraction>();
    for (const entry of ids) {
      const place = typeof entry === "string" ? catalog.find(item => item.id === entry) : customStop(entry);
      if (place) places.set(place.id, place);
    }
    return [...places.values()];
  } catch {
    return [];
  }
}

function clearTripLink() {
  const url = new URL(window.location.href);
  url.searchParams.delete("trip");
  url.searchParams.delete("view");
  if (new URLSearchParams(url.hash.slice(1)).has("trip")) url.hash = "";
  window.history.replaceState({}, "", url);
}

function AppContent() {
  const [view, setView] = useState<View>(() => new URLSearchParams(location.search).get("view") === "profile" ? "profile" : "home");
  const openRecovery = useCallback(() => setView("profile"), []);
  const account = useTravelSession(openRecovery);
  const [filters, setFilters] = useState<CatalogFilters>(emptyFilters);
  const [aiResults, setAiResults] = useState<Attraction[] | null>(null);
  const [selected, setSelected] = useState(loadDraft);
  const [activePlace, setActivePlace] = useState<Attraction | null>(null);
  const [itinerary, setItinerary] = useState<GeneratedItinerary | null>(null);
  const [tripLabel, setTripLabel] = useState("");
  const [isSharedTrip, setIsSharedTrip] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState("");
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return (localStorage.getItem("theme") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    try { localStorage.setItem("theme", darkMode ? "dark" : "light"); } catch { /* Theme still applies. */ }
  }, [darkMode]);

  useEffect(() => {
    try { localStorage.setItem(draftKey, JSON.stringify(selected.map(place => place.id.startsWith("custom:") ? place : place.id))); } catch { /* In-memory draft remains. */ }
  }, [selected]);

  useEffect(() => {
    const openTrip = () => {
      const legacyId = new URLSearchParams(window.location.search).get("trip");
      const payload = new URLSearchParams(window.location.hash.slice(1)).get("trip");
      if (!legacyId && !payload) return;
      const trip = getSharedTrip(legacyId, payload);
      setError(trip ? null : "The shared trip could not be found.");
      setIsSharedTrip(Boolean(trip));
      if (!trip) {
        setView("home");
        return;
      }
      setActivePlace(null);
      setTripLabel(trip.location);
      setItinerary(addMissingTripGuides(trip.itinerary, trip.location));
      setView("itinerary");
    };
    openTrip();
    window.addEventListener("hashchange", openTrip);
    return () => window.removeEventListener("hashchange", openTrip);
  }, []);

  function navigate(next: View) {
    clearTripLink();
    setError(null);
    setActivePlace(null);
    setView(next);
    window.scrollTo(0, 0);
  }

  async function explore(next: CatalogFilters) {
    setFilters(next);
    setAiResults(null);
    navigate("explore");
    if (!usesCatalog && next.query && !searchCatalog(next.query).length) {
      setLoading("Finding attractions…");
      try {
        const { searchAttractionsInLocation } = await import("./services/geminiService");
        const attractions = await searchAttractionsInLocation(next.query);
        setAiResults(attractions);
      } catch {
        setError("AI search is unavailable. Try a destination in the catalog.");
      } finally {
        setLoading("");
      }
    }
  }

  function toggle(attraction: Attraction) {
    setSelected(current => current.some(place => place.id === attraction.id)
      ? current.filter(place => place.id !== attraction.id)
      : [...current, attraction]);
  }

  function move(index: number, direction: number) {
    setSelected(current => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }

  async function createItinerary() {
    if (!selected.length) return;
    const destinations = [...new Set(selected.flatMap(place => place.city ? [place.city] : []))];
    const label = destinations.length > 1 ? "India" : destinations[0] ?? (filters.query || "India");
    try {
      let plan: GeneratedItinerary;
      if (usesCatalog || selected.every(place => place.city)) {
        plan = planFromCatalog(label, selected);
      } else {
        setLoading("Building your itinerary…");
        const { generateTripItinerary } = await import("./services/geminiService");
        plan = await generateTripItinerary(label, selected);
      }
      setTripLabel(label);
      setItinerary(plan);
      setIsSharedTrip(false);
      navigate("itinerary");
    } catch {
      setError("The itinerary couldn’t be created. Please try again.");
    } finally {
      setLoading("");
    }
  }

  return (
    <div className="yatra-app">
      <header className="site-header">
        <div className="site-header-inner">
          <button type="button" className="brand-mark" onClick={() => navigate("home")} disabled={Boolean(loading)} aria-label="Raah India home">
            <span><Compass size={23} /></span> Raah India
          </button>
          <nav aria-label="Main navigation">
            <button type="button" className="header-explore" onClick={() => explore(emptyFilters)} disabled={Boolean(loading)}>Explore</button>
            <button type="button" className="header-profile" aria-current={view === "profile" ? "page" : undefined}
              onClick={() => navigate("profile")} disabled={Boolean(loading)}>For you</button>
            <button type="button" className="header-trip" onClick={() => navigate("explore")} disabled={Boolean(loading)}>
              <MapPin size={17} aria-hidden="true" /> <span>My trip</span> <strong>{selected.length}</strong>
            </button>
            <button type="button" className="icon-button" aria-label="Toggle color theme" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <Sun size={21} /> : <Moon size={21} />}
            </button>
          </nav>
        </div>
      </header>
      <main className="yatra-main">
        {loading ? <p className="loading-state" role="status">{loading}</p> : (
          <>
            {view === "home" && (
              <>
                {error && <p className="catalog-error" role="alert">{error}</p>}
                <CatalogHome onExplore={explore} />
              </>
            )}
            {view === "explore" && (
              <CatalogExplorer filters={filters} onFiltersChange={next => { setFilters(next); setAiResults(null); }}
                aiResults={aiResults} selected={selected} error={error} onHome={() => navigate("home")}
                onToggle={toggle} onAddCustom={place => setSelected(current =>
                  current.some(stop => stop.id === place.id) ? current : [...current, place])} onDetails={setActivePlace} onCreate={createItinerary} onMove={move} onClear={() => setSelected([])} />
            )}
            {view === "profile" && <TravelProfile key={account.session?.user.id ?? "guest"} {...account}
              selected={selected} onToggle={toggle} onDetails={setActivePlace} />}
            {view === "itinerary" && itinerary && (
              <Suspense fallback={<p className="loading-state" role="status">Opening itinerary…</p>}>
                <ItineraryView itinerary={itinerary} locationName={tripLabel}
                  onReset={() => navigate("home")} onEdit={isSharedTrip ? undefined : () => navigate("explore")} />
              </Suspense>
            )}
          </>
        )}
      </main>
      {activePlace && <AttractionDetailsModal key={activePlace.id} attraction={activePlace} onClose={() => setActivePlace(null)}
        isSelected={selected.some(place => place.id === activePlace.id)} onToggle={toggle} />}
    </div>
  );
}

class ErrorBoundary extends React.Component<React.PropsWithChildren, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="empty-results">
        <h1>Raah India couldn’t load</h1>
        <button type="button" className="ui-button button-primary" onClick={() => location.reload()}>Reload page</button>
      </main>
    ) : this.props.children;
  }
}

export default function App() {
  return <ErrorBoundary><AppContent /></ErrorBoundary>;
}
