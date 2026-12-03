import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, MapPin, Plus, X } from "lucide-react";
import type { Attraction } from "../types";
import { hasImageStorage } from "../services/supabaseService";
import { useSupabaseImages } from "../hooks/useSupabaseImages";
import { ImageUploadComponent } from "./ImageUploadComponent";
import { AttractionPhoto, PhotoCredit } from "./AttractionPhoto";

interface AttractionDetailsModalProps {
  attraction: Attraction;
  onClose: () => void;
  isSelected: boolean;
  onToggle: (attraction: Attraction) => void;
}

export function AttractionDetailsModal({ attraction, onClose, isSelected, onToggle }: AttractionDetailsModalProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [showUpload, setShowUpload] = useState(false);
  const { allImages, refetch } = useSupabaseImages(attraction.id);

  useEffect(() => {
    const modal = dialog.current;
    modal?.showModal();
    return () => modal?.close();
  }, []);

  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${attraction.coordinates.lat},${attraction.coordinates.lng}`;

  return (
    <dialog ref={dialog} className="place-dialog" aria-labelledby="place-dialog-title"
      onCancel={event => { event.preventDefault(); onClose(); }}>
      <div className="dialog-layout">
        <div className="dialog-photo">
          <div className="photo-frame"><AttractionPhoto attraction={attraction} eager /></div>
          <PhotoCredit attraction={attraction} />
        </div>
        <div className="dialog-main">
          <div className="dialog-top">
            <span className="place-meta">{attraction.category}</span>
            <button type="button" className="icon-button" onClick={onClose} aria-label="Close attraction details"><X size={22} /></button>
          </div>
          <h2 id="place-dialog-title">{attraction.name}</h2>
          {attraction.city && <p className="dialog-city"><MapPin size={16} /> {attraction.city}, {attraction.region}</p>}
          <p>{attraction.description}</p>
          {attraction.openingHours && <p>Listed hours · {attraction.openingHours}</p>}
          <div className="dialog-links">
            <a href={mapUrl} target="_blank" rel="noreferrer">Maps <ArrowUpRight size={14} /></a>
            {attraction.sourceUrl && /^https?:\/\//i.test(attraction.sourceUrl) && (
              <a href={attraction.sourceUrl} target="_blank" rel="noreferrer">Place reference <ArrowUpRight size={14} /></a>
            )}
          </div>
          {allImages.length > 0 && (
            <div className="dialog-gallery">
              {allImages.map(image => <img key={image.id ?? image.image_url} src={image.image_url} alt={attraction.name} loading="lazy" />)}
            </div>
          )}
          {hasImageStorage && (
            <button type="button" className="ui-button button-outline" onClick={() => setShowUpload(!showUpload)}>
              {showUpload ? "Close photo upload" : "Add photos"}
            </button>
          )}
          {showUpload && <ImageUploadComponent attractionId={attraction.id} maxFiles={5} onUploadSuccess={refetch} />}
          <button type="button" className={`ui-button ${isSelected ? "button-selected" : "button-primary"}`}
            onClick={() => onToggle(attraction)} aria-pressed={isSelected}>
            {isSelected ? <><Check size={17} /> Remove from trip</> : <><Plus size={17} /> Add to trip</>}
          </button>
        </div>
      </div>
    </dialog>
  );
}
