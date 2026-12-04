import { ImageOff } from "lucide-react";
import { useState } from "react";
import type { Attraction } from "../types";

export function AttractionPhoto({ attraction, eager = false, decorative = false }: {
  attraction: Attraction;
  eager?: boolean;
  decorative?: boolean;
}) {
  const [failure, setFailure] = useState<{ source: string; attempts: number }>();
  const photoUrl = attraction.photo?.url;
  const bundled = photoUrl?.startsWith("photos/");
  const source = bundled ? `${import.meta.env.BASE_URL}${photoUrl}` : photoUrl;
  const attempts = failure?.source === source ? failure?.attempts ?? 0 : 0;
  const urls = source ? [source] : [];
  if (source && /^https:\/\/(thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/thumb\//.test(source)) {
    const alternate = source.replace(/^https:\/\/(thumb|upload)\.wikimedia\.org/,
      (_, host: string) => `https://${host === "thumb" ? "upload" : "thumb"}.wikimedia.org`);
    const smaller = alternate.replace(/\/(?:960|1280|3840)px-/, "/330px-");
    if (smaller !== alternate) urls.push(smaller);
    urls.push(alternate);
  }
  const displayUrl = urls[attempts];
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
      {photo.url.startsWith("photos/") && " · WebP thumbnail"}
    </p>
  );
}
