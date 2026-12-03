import { ArrowUpRight, Check, MapPin, Plus, Star } from "lucide-react";
import type { Attraction } from "../types";
import { AttractionPhoto } from "./AttractionPhoto";

interface AttractionCardProps {
  attraction: Attraction;
  isSelected: boolean;
  onToggle: (attraction: Attraction) => void;
  onViewDetails: (attraction: Attraction) => void;
}

export function AttractionCard({ attraction, isSelected, onToggle, onViewDetails }: AttractionCardProps) {
  return (
    <article className={`place-card ${isSelected ? "place-card-selected" : ""}`}>
      <button type="button" className="place-card-photo photo-frame" onClick={() => onViewDetails(attraction)}
        aria-label={`View details for ${attraction.name}`}>
        <AttractionPhoto attraction={attraction} decorative />
        {attraction.photo && <span className="photo-action" aria-hidden="true"><ArrowUpRight size={17} /></span>}
      </button>
      <div className="place-card-body">
        <div className="place-meta">
          <span>{attraction.category}</span>
          {attraction.city && <span><MapPin size={13} /> {attraction.city}</span>}
          {attraction.rating > 0 && <span><Star size={13} /> {attraction.rating.toFixed(1)}</span>}
        </div>
        <h3>{attraction.name}</h3>
        <p>{attraction.description}</p>
        <button type="button" className={`ui-button ${isSelected ? "button-selected" : "button-outline"}`}
          aria-label={`${isSelected ? "Remove" : "Add"} ${attraction.name}`} aria-pressed={isSelected}
          onClick={() => onToggle(attraction)}>
          {isSelected ? <><Check size={16} /> Added to trip</> : <><Plus size={16} /> Add to trip</>}
        </button>
      </div>
    </article>
  );
}
