import { ImageOff } from "lucide-react";
import { useState } from "react";
import type { Attraction } from "../types";

export function AttractionPhoto({ attraction, eager = false, decorative = false }: {
  attraction: Attraction;
  eager?: boolean;
  decorative?: boolean;
}) {
  const [failedUrl, setFailedUrl] = useState<string>();
  const source = attraction.photo?.url;
  return source && source !== failedUrl ? (
    <img
      alt={decorative ? "" : attraction.name}
      src={source}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailedUrl(source)}
    />
  ) : (
    <div className="photo-placeholder" aria-hidden={decorative || undefined}>
      <ImageOff size={24} />
      {!decorative && <span>Photo unavailable</span>}
    </div>
  );
}

export function PhotoCredit({ attraction }: { attraction: Attraction }) {
  const photo = attraction.photo;
  if (!photo) return null;
  return (
    <p className="photo-credit">
      Photo by <a href={photo.source} target="_blank" rel="noreferrer">{photo.author}</a>
      {" · "}
      {photo.licenseUrl
        ? <a href={photo.licenseUrl} target="_blank" rel="noreferrer">{photo.license}</a>
        : photo.license}
    </p>
  );
}
