import { ArrowUpRight, CalendarDays, IndianRupee, MapPin, Phone } from "lucide-react";
import type { Attraction } from "../types";
import { visitContacts, visitInfo } from "../services/visitInfo";
import { directionsUrl } from "../services/tripDistance";

type VisitPlace = Pick<Attraction, "city" | "name" | "category"> & { coordinates?: Attraction["coordinates"] };

export function VisitDetails({ place }: { place: VisitPlace }) {
  const info = visitInfo(place);
  const contacts = visitContacts(place.city);
  return (
    <div className="visit-details">
      <dl>
        <div><dt><IndianRupee size={15} /> Entry fee</dt><dd>{info.fee ?? "Fee or permit price varies by site. Confirm before visiting."}</dd></div>
        {info.hours && <div><dt>Opening hours</dt><dd>{info.hours}</dd></div>}
        <div><dt><CalendarDays size={15} /> Best time to visit</dt><dd>{info.bestTime}</dd></div>
        <div><dt><MapPin size={15} /> How to reach</dt><dd>{info.reach}</dd></div>
        <div>
          <dt><Phone size={15} /> Visitor help</dt>
          {contacts.map(contact => <dd key={contact.number}><a href={`tel:${contact.number.replaceAll(" ", "")}`}>{contact.number}</a>
            {" · "}<a href={contact.url} target="_blank" rel="noreferrer">{contact.name}</a></dd>)}
        </div>
      </dl>
      <div className="dialog-links">
        {place.coordinates && <a href={directionsUrl(place.coordinates)} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={14} /></a>}
        {info.officialUrl && <a href={info.officialUrl} target="_blank" rel="noreferrer">Official visitor info <ArrowUpRight size={14} /></a>}
        {info.feeSource && <a href={info.feeSource} target="_blank" rel="noreferrer">Published fee source <ArrowUpRight size={14} /></a>}
      </div>
    </div>
  );
}
