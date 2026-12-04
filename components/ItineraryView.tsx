
import React, { useEffect, useRef, useState } from 'react';
import { GeneratedItinerary, DayPlan, ItinerarySegment } from '../types';
import { ArrowLeft, ArrowUpRight, Map as MapIcon, Sun, Sunset, Moon, Navigation, Share2, Footprints, FileDown, Utensils, Sparkles, Lightbulb, ShieldAlert, Wallet, MapPinPlus, TrainFront, Cloud, CloudRain, CloudLightning, CloudSnow, BedDouble } from 'lucide-react';
import { createTripLink } from '../services/shareService';
import { downloadItineraryPDF } from '../services/pdfService';
import { fetchWeather, WeatherData, getWeatherCondition } from '../services/weatherService';
import { VisitDetails } from './VisitDetails';
import { catalogPlace } from '../services/catalogPlanner';
import { directionsUrl, formatDistance, straightLineKm } from '../services/tripDistance';
import { ShareModal } from './ShareModal';
import * as L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface ItineraryViewProps {
  itinerary: GeneratedItinerary;
  locationName: string;
  onReset: () => void;
  onEdit?: () => void;
  coordinates?: { lat: number; lng: number }; // Used for weather
}

export const ItineraryView: React.FC<ItineraryViewProps> = ({ itinerary, locationName, onReset, onEdit, coordinates }) => {
  const [activeDay, setActiveDay] = useState(1);
  const [stayBudget, setStayBudget] = useState("");
  const budgetOptions = [...new Set(itinerary.days.flatMap(day => day.suggestedStays.map(stay => stay.type)))];
  const [shareError, setShareError] = useState<string | null>(null);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  useEffect(() => {
    const loadWeather = async () => {
      // Use coordinates from prop, or fallback to first segment of first day
      let lat, lng;
      if (coordinates) {
        lat = coordinates.lat;
        lng = coordinates.lng;
      } else if (itinerary.days[0]?.segments[0]?.coordinates) {
        lat = itinerary.days[0].segments[0].coordinates.lat;
        lng = itinerary.days[0].segments[0].coordinates.lng;
      }

      if (lat !== undefined && lng !== undefined) {
        const data = await fetchWeather(lat, lng);
        setWeather(data);
      }
    };
    loadWeather();
  }, [coordinates, itinerary]);

  const handleShare = () => {
    try {
      setShareUrl(createTripLink(itinerary, locationName));
      setIsShareModalOpen(true);
      setShareError(null);
    } catch (error) {
      setShareError(error instanceof Error ? error.message : "Failed to create a share link.");
    }
  };

  const handleDownloadPDF = () => {
    downloadItineraryPDF(itinerary, locationName);
  };

  return (
    <div className="max-w-7xl mx-auto pb-20 smooth-slide-up">
      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        url={shareUrl || ''} 
      />

      <div className="itinerary-heading">
        {onEdit && <button type="button" className="back-link" onClick={onEdit}><ArrowLeft size={17} /> Edit stops</button>}
        <h1>{itinerary.title}</h1>
        <p>{itinerary.overview}</p>
        <div className="itinerary-actions">
          <button type="button" className="ui-button button-outline" onClick={handleDownloadPDF}><FileDown size={17} /> Download PDF</button>
          <button type="button" className="ui-button button-primary" onClick={handleShare}><Share2 size={17} /> Share trip</button>
          <button type="button" className="ui-button button-outline" onClick={() => document.getElementById("trip-map")?.scrollIntoView()}><MapIcon size={17} /> View trip map</button>
        </div>
        {weather && (
          <div className="trip-weather" aria-label="Destination weather">
            <span>
              {getWeatherIcon(getWeatherCondition(weather.current.weatherCode).iconType, 18)}
              <strong>{weather.current.temperature}°C</strong> Now
            </span>
            {weather.forecast.map((day, index) => (
              <span key={index}>{day.date} <strong>{day.maxTemp}°</strong>
                {getWeatherIcon(getWeatherCondition(day.weatherCode).iconType, 16)}</span>
            ))}
          </div>
        )}
      </div>

      {shareError && <p role="alert" className="mb-4 text-red-600 dark:text-red-300">{shareError}</p>}

      {budgetOptions.length > 0 && (
        <label className="trip-budget-filter">
          <span>Hotel budget per night</span>
          <select aria-label="Hotel budget per night" value={stayBudget} onChange={event => setStayBudget(event.target.value)}>
            <option value="">All budgets</option>
            {budgetOptions.map(budget => <option key={budget}>{budget}</option>)}
          </select>
        </label>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative">
        {/* Left Column: Itinerary Timeline */}
        <div className="space-y-12 order-2 lg:order-1">
          {itinerary.days.map((day, index) => (
            <div 
              key={day.day} 
              id={`day-${day.day}`}
              className="scroll-mt-24"
            >
              <DaySection day={day} budget={stayBudget} previous={itinerary.days[index - 1]?.segments.slice(-1)[0]} />
            </div>
          ))}
          
          <div className="mt-16 text-center">
            <button
              onClick={onReset}
              className="px-8 py-3 bg-slate-900 dark:bg-brand-600 text-white rounded-full font-semibold shadow-lg hover:bg-slate-800 dark:hover:bg-brand-700 transition-colors"
            >
              Plan Another Trip
            </button>
          </div>
        </div>

        <section id="trip-map" className="trip-map-panel order-1 lg:order-2 lg:sticky lg:top-6" aria-labelledby="trip-map-title">
          <div className="trip-map-heading">
            <h2 id="trip-map-title"><MapIcon size={20} /> Trip map</h2>
            <p>Numbered pins mark your stops. Lines show visit order.</p>
          </div>
          {itinerary.days.length > 1 && (
            <div className="trip-map-days" role="group" aria-label="Map day">
              {[0, ...itinerary.days.map(day => day.day)].map(day => (
                <button type="button" key={day} className="ui-button button-outline" aria-pressed={day === activeDay}
                  onClick={() => setActiveDay(day)}>{day ? `Day ${day}` : "All days"}</button>
              ))}
            </div>
          )}
          <MapComponent itinerary={itinerary} activeDay={activeDay} />
        </section>
      </div>
    </div>
  );
};

const getWeatherIcon = (type: string, size: number) => {
  const className = "text-slate-600 dark:text-slate-300";
  switch(type) {
    case 'sun': return <Sun size={size} className="text-amber-500" />;
    case 'cloud': return <Cloud size={size} className={className} />;
    case 'rain': return <CloudRain size={size} className="text-blue-400" />;
    case 'storm': return <CloudLightning size={size} className="text-purple-500" />;
    case 'snow': return <CloudSnow size={size} className="text-cyan-300" />;
    default: return <Sun size={size} className={className} />;
  }
};

const MapComponent: React.FC<{ itinerary: GeneratedItinerary; activeDay: number }> = ({ itinerary, activeDay }) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const [tileIssue, setTileIssue] = useState(false);

  useEffect(() => {
    if (!mapContainer.current) return;
    const map = L.map(mapContainer.current, { scrollWheelZoom: false }).setView([20.59, 78.96], 5);
    mapRef.current = map;
    const baseLayer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    });
    baseLayer.on("load", () => {
      setTileIssue(!baseLayer.getContainer()?.querySelector(".leaflet-tile-loaded"));
    });
    baseLayer.addTo(map);

    const resize = new ResizeObserver(() => map.invalidateSize());
    resize.observe(mapContainer.current);
    return () => {
      resize.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const layer = L.layerGroup().addTo(map);
    const bounds = L.latLngBounds([]);
    const days = activeDay ? itinerary.days.filter(day => day.day === activeDay) : itinerary.days;
    let number = 0;
    for (const day of days) {
      const path: L.LatLngExpression[] = [];
      for (const segment of day.segments) {
        if (!segment.coordinates) continue;
        const point: L.LatLngExpression = [segment.coordinates.lat, segment.coordinates.lng];
        path.push(point);
        bounds.extend(point);
        const label = document.createElement("span");
        label.className = "trip-map-pin";
        label.textContent = String(++number);
        const popup = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = segment.title;
        popup.append(title, document.createElement("br"), `Day ${day.day} · ${segment.timeOfDay}`);
        L.marker(point, {
          title: segment.title,
          alt: segment.title,
          icon: L.divIcon({ className: "trip-map-icon", html: label, iconSize: [32, 32], iconAnchor: [16, 16] }),
        }).bindPopup(popup).addTo(layer);
      }
      if (path.length > 1) L.polyline(path, { color: "#4f46e5", weight: 4, dashArray: "7, 9" }).addTo(layer);
    }
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [38, 38], maxZoom: 15 });
    return () => { layer.remove(); };
  }, [itinerary, activeDay]);

  return (
    <div>
      <div ref={mapContainer} className="trip-map-canvas" role="region" aria-label="Interactive itinerary map" />
      {tileIssue && <p className="trip-map-note" role="status">The background map is temporarily unavailable. Stop pins are still visible.</p>}
    </div>
  );
};

function TransferLeg({ from, to }: { from?: ItinerarySegment; to: ItinerarySegment }) {
  if (!from?.coordinates || !to.coordinates) return null;
  return (
    <div className="trip-transfer">
      <div><strong>{from.title} → {to.title}</strong><span>{formatDistance(straightLineKm(from.coordinates, to.coordinates))} straight-line distance</span></div>
      <a href={directionsUrl(to.coordinates, from.coordinates)} target="_blank" rel="noreferrer">Route &amp; travel time <ArrowUpRight size={14} /></a>
    </div>
  );
}

function DaySection({ day, budget, previous }: { day: DayPlan; budget: string; previous?: ItinerarySegment }) {
  const stays = budget ? day.suggestedStays.filter(stay => stay.type === budget) : day.suggestedStays;
  return (
    <section>
      <h2 className="trip-day-heading">Day {day.day}{day.guide && <span> · {day.guide.city}</span>}</h2>
      <div className="space-y-4">
        {day.segments.map((segment, index) => (
          <React.Fragment key={index}>
            <TransferLeg from={day.segments[index - 1] ?? previous} to={segment} />
            <TimelineItem segment={segment} />
          </React.Fragment>
        ))}
      </div>
      {day.guide && (
        <div className="day-guide">
          <h3>Explore beyond your stops</h3>
          <div className="day-guide-grid">
            <InfoBadge icon={<Utensils size={16} />} title="Local food" content={day.guide.food} />
            <InfoBadge icon={<Sparkles size={16} />} title="Hidden gem" content={day.guide.hiddenGem} />
            <InfoBadge icon={<Footprints size={16} />} title="Activity to try" content={day.guide.activity} />
          </div>
        </div>
      )}
      {day.suggestedStays.length > 0 && (
        <div className="day-guide">
          <h3><BedDouble size={18} /> Where to stay</h3>
          {stays.some(stay => stay.searchQuery) && <p>Nightly targets are in INR. Check current prices and availability for your dates.</p>}
          <div className="day-guide-grid">
            {stays.map(stay => (
              <article className="stay-guidance" key={stay.name}>
                <span>{stay.type}</span>
                <h4>{stay.name}</h4>
                <strong>{stay.priceRange}</strong>
                <p>{stay.description}</p>
                {stay.rating > 0 && <p>Rating {stay.rating}</p>}
                {stay.searchQuery && (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(stay.searchQuery)}`}
                    rel="noreferrer" target="_blank">Find stays <ArrowUpRight size={15} /></a>
                )}
              </article>
            ))}
          </div>
          {!stays.length && <p>No suggestions in this budget for this day.</p>}
        </div>
      )}
    </section>
  );
}

const InfoBadge: React.FC<{ icon: React.ReactNode; title: string; content?: string; colorClass?: string }> = ({ icon, title, content, colorClass = "bg-slate-50 text-slate-700 dark:bg-slate-700 dark:text-slate-300" }) => {
  if (!content) return null;
  return (
    <div className={`p-3 rounded-xl border border-transparent dark:border-slate-700/50 text-sm ${colorClass}`}>
      <div className="flex items-center gap-2 mb-1.5 font-bold opacity-80 uppercase tracking-wider text-[10px]">
        {icon}
        {title}
      </div>
      <div className="leading-relaxed text-xs md:text-sm">
        {content}
      </div>
    </div>
  );
};

const TimelineItem: React.FC<{ segment: ItinerarySegment }> = ({ segment }) => {
  const getIcon = (time: string) => {
    const t = time.toLowerCase();
    if (t.includes('morning')) return <Sun className="text-amber-500" size={20} />;
    if (t.includes('afternoon') || t.includes('lunch')) return <Sun className="text-orange-500" size={20} />;
    if (t.includes('evening') || t.includes('dinner')) return <Sunset className="text-indigo-500" size={20} />;
    return <Moon className="text-slate-400" size={20} />;
  };

  return (
    <div>
      <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-50 dark:bg-slate-700 rounded-lg">
              {getIcon(segment.timeOfDay)}
            </div>
            <div>
              <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider block mb-0.5">
                {segment.timeOfDay}
              </span>
              <h4 className="text-xl font-bold text-slate-900 dark:text-white">{segment.title}</h4>
            </div>
          </div>
          {segment.location && (
            <div className="flex items-center gap-1.5 text-xs font-medium text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/20 px-3 py-1.5 rounded-full self-start">
              <Navigation size={12} />
              {segment.location}
            </div>
          )}
        </div>

        {/* Main Description */}
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6 border-b border-slate-100 dark:border-slate-700 pb-4">
          {segment.description}
        </p>

        <details className="segment-visit">
          <summary>Plan your visit</summary>
          <VisitDetails place={catalogPlace(segment.title, segment.location) ?? {
            name: segment.title, city: segment.location, category: "", coordinates: segment.coordinates,
          }} />
        </details>
        {segment.travelEstimate && <p className="mb-3 text-sm">{segment.travelEstimate}</p>}
        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <InfoBadge 
            icon={<Utensils size={14} />} 
            title="Nearby Food" 
            content={segment.foodRecommendations}
            colorClass="bg-orange-50 text-orange-800 dark:bg-orange-900/20 dark:text-orange-200" 
          />
          <InfoBadge 
            icon={<Sparkles size={14} />} 
            title="Hidden Gems" 
            content={segment.hiddenGems}
            colorClass="bg-purple-50 text-purple-800 dark:bg-purple-900/20 dark:text-purple-200" 
          />
          <InfoBadge 
            icon={<Lightbulb size={14} />} 
            title="Insider Tips" 
            content={segment.insiderTips}
            colorClass="bg-yellow-50 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-200" 
          />
          <InfoBadge 
            icon={<TrainFront size={14} />} 
            title="Transport" 
            content={segment.transportation}
            colorClass="bg-blue-50 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200" 
          />
          <InfoBadge 
            icon={<ShieldAlert size={14} />} 
            title="Safety Notes" 
            content={segment.safety}
            colorClass="bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-200" 
          />
           <InfoBadge 
            icon={<Wallet size={14} />} 
            title="Budget Tips" 
            content={segment.budget}
            colorClass="bg-emerald-50 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-200" 
          />
          {segment.addOns && (
             <div className="md:col-span-2">
                <InfoBadge 
                  icon={<MapPinPlus size={14} />} 
                  title="Add-on Places" 
                  content={segment.addOns}
                  colorClass="bg-slate-50 text-slate-600 dark:bg-slate-700/50 dark:text-slate-300" 
                />
             </div>
          )}
        </div>
      </div>
    </div>
  );
};
