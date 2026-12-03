import { ImageOff } from "lucide-react";
import { useState } from "react";
import type { Attraction } from "../types";

export function AttractionPhoto({ attraction, eager = false, decorative = false }: {
  attraction: Attraction;
  eager?: boolean;
  decorative?: boolean;
}) {
  const [failure, setFailure] = useState<{ source: string; attempts: number }>();
  const source = attraction.photo?.url;
  const attempts = failure?.source === source ? failure?.attempts ?? 0 : 0;
  const alternate = source?.replace(
    /^https:\/\/(thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/thumb\//,
    (_, host: string) => `https://${host === "thumb" ? "upload" : "thumb"}.wikimedia.org/wikipedia/commons/thumb/`,
  );
  const displayUrl = attempts === 0 ? source : attempts === 1 && alternate !== source ? alternate : undefined;
  return displayUrl && source ? (
    <img
      alt={decorative ? "" : attraction.name}
      src={displayUrl}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailure({ source, attempts: attempts + 1 })}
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
