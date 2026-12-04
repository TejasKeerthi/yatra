import type { Attraction } from "../types";

type VisitInfo = {
  fee?: string;
  hours?: string;
  bestTime: string;
  reach: string;
  officialUrl?: string;
  feeSource?: string;
};

export const visitorHelpline = {
  name: "India tourist helpline",
  number: "1363",
  url: "https://www.incredibleindia.gov.in/en/emergency",
};

const cityContacts: Record<string, typeof visitorHelpline> = {
  Tirupati: { name: "TTD visitor call centre", number: "+91 877 2277777", url: "https://news.tirumala.org/24x7-ttd-call-centre-services-rejuvinated/" },
  Agra: { name: "Uttar Pradesh Tourism, Agra office", number: "+91 562 2226431", url: "https://tajmahal.gov.in/contact-us.aspx" },
  Jaipur: { name: "Jaipur Tourist Reception Centre", number: "+91 141 2822863", url: "https://www.tourism.rajasthan.gov.in/contact-us.html" },
};

const agraTickets = "https://www.tajmahal.gov.in/ticketing.aspx";
const jaipurTickets = "https://jkk.artandculture.rajasthan.gov.in/content/ArtandCulture/en/ArchaeologyandMuseum/Onlinemonumentsticket.html";
const rajasthanRateReport = "https://www.cityofjaipur.com/news/2025/12/visiting-monuments-and-museums-will-become-more-expensive/";
const asiTickets = "https://asi.payumoney.com/";

const facts: Record<string, Partial<VisitInfo>> = {
  "Tirupati/Sri Venkateswara Temple": {
    fee: "TTD lists ₹300 for Special Entry Darshan. Check the official portal for other darshan options.",
    bestTime: "Plan around your confirmed darshan slot and allow time for the security queue.",
    reach: "Take a Tirumala-bound bus or taxi from Tirupati, then follow the directions for your booked reporting point.",
    officialUrl: "https://services.tirupatibalaji.ap.gov.in/",
  },
  "Kedarnath/Kedarnath Temple": {
    bestTime: "Aim for an early start on a clear day during the official temple season. Confirm opening dates and the trail cutoff.",
    reach: "Register through Uttarakhand Tourist Care, travel to Gaurikund and allow for the 16 km trek described by Uttarakhand Tourism.",
    officialUrl: "https://uttarakhandtourism.gov.in/destination/kedarnath",
  },
  "Govindghat/Valley of Flowers": {
    bestTime: "Visit during the official summer opening season and confirm current trail conditions and the latest permitted entry.",
    reach: "Travel by road to Govindghat and plan the approach via Ghangaria. Uttarakhand Tourism lists roughly 16 km from Govindghat.",
    officialUrl: "https://uttarakhandtourism.gov.in/destination/valley-of-flowers",
  },
  "Govindghat/Hemkund Sahib": {
    bestTime: "Start early from Ghangaria during the official opening season. Confirm access when you register.",
    reach: "Reach Govindghat by road, then travel via Ghangaria and follow the marked pilgrimage trail.",
    officialUrl: "https://registrationandtouristcare.uk.gov.in/",
  },
  "Kevadia/Statue of Unity": {
    fee: "General entry starts at ₹150 for adults and ₹90 for children. The viewing gallery has a separate ticket.",
    hours: "Tuesday to Sunday, 8 am–7 pm, with last monument entry at 6 pm. Check the calendar for exceptions.",
    bestTime: "Book a morning slot for cooler weather. Check show times separately if you want to stay after dark.",
    reach: "Take a train or road transport to Ekta Nagar and follow the official shuttle and ticket instructions.",
    officialUrl: "https://www.soutickets.in/attractions/statue-of-unity",
  },
  "Kanyakumari/Vivekananda Rock Memorial": {
    bestTime: "Aim for an early ferry and check conditions before heading to the jetty.",
    reach: "Walk to the ferry jetty in central Kanyakumari. See the district site for ferry booking and current fares.",
    officialUrl: "https://kanniyakumari.nic.in/tspot_vrm/",
  },
  "Haridwar/Har Ki Pauri": {
    bestTime: "Arrive before the evening Ganga Aarti to allow for crowds, or go early in the morning for a quieter visit.",
    reach: "Take an auto to the nearest permitted drop-off and follow the pedestrian access to the riverfront ghat.",
  },
  "Agra/Taj Mahal": {
    fee: "₹50 Indian adults, ₹1,100 most foreign visitors, ₹540 SAARC/BIMSTEC visitors. Main mausoleum ₹200 extra.",
    hours: "30 minutes before sunrise to 30 minutes before sunset. Closed Fridays to general visitors.",
    bestTime: "Book the first morning slot for softer light and fewer crowds.",
    reach: "From Agra Cantt, take a taxi or auto to the east or west gate approach. Continue on foot or by an available shuttle from the vehicle drop-off.",
    officialUrl: agraTickets,
  },
  "Agra/Agra Fort": { fee: "₹40–₹50 for Indian visitors. Foreign and concession rates vary by day and ticket type.", bestTime: "Start near opening for easier courtyard walks.", reach: "Take an auto or taxi to the visitor entrance at Amar Singh Gate.", officialUrl: agraTickets },
  "Agra/Mehtab Bagh": { fee: "₹25 Indian visitors, ₹300 most foreign visitors.", bestTime: "Visit late afternoon for the riverfront view, allowing time before closing.", reach: "Use a taxi or auto via the river crossing to the garden entrance.", officialUrl: agraTickets },
  "Agra/Fatehpur Sikri": { fee: "₹40–₹50 for Indian visitors. Other rates depend on nationality and day.", bestTime: "Reach in the morning before the open courtyards heat up.", reach: "Use a bus or taxi toward Fatehpur Sikri and check the shuttle arrangement at the visitor parking area.", officialUrl: agraTickets },
  "Agra/Akbar’s Tomb": { fee: "₹25–₹30 for Indian visitors. Check nationality-specific rates on the ticket page.", reach: "Take a taxi or auto to the Sikandra entrance.", bestTime: "Try the morning before the garden paths get hot.", officialUrl: agraTickets },
  "Jaipur/Hawa Mahal": {
    fee: "₹100 for Indian adults in the published 2026 rates. Check the booking portal for your ticket category.",
    bestTime: "See the street-facing façade in early morning light. Allow separate time for the interior after opening.",
    reach: "Take the Jaipur Metro to Badi Chaupar, then walk to the entrance behind the façade.",
    officialUrl: jaipurTickets, feeSource: rajasthanRateReport,
  },
  "Jaipur/Amber Fort": {
    fee: "Published 2026 rates list ₹200 for Indian adults and ₹1,000 for foreign adults.",
    bestTime: "Visit near opening to explore the exposed courtyards before peak heat and tour groups.",
    reach: "Take a bus, taxi or auto toward Amer and follow signs from the visitor drop-off to the entrance.",
    officialUrl: jaipurTickets, feeSource: rajasthanRateReport,
  },
  "Jaipur/Albert Hall Museum": { fee: "₹100 for Indian adults in the published 2026 rates. Check other categories in the booking portal.", bestTime: "Visit mid-morning for the galleries, or see the exterior separately after dark.", reach: "Head to Ram Niwas Garden by auto or taxi.", officialUrl: jaipurTickets, feeSource: rajasthanRateReport },
  "Jaipur/City Palace": { bestTime: "Arrive near opening and allow extra time for separate museum or guided-tour packages.", reach: "Use Badi Chaupar Metro and walk into the old city palace precinct.", officialUrl: "https://www.thecitypalacejaipur.com/" },
  "Delhi/Red Fort": { fee: "ASI lists ₹35 online for Indian visitors and ₹550 online for most foreign visitors. Special-event access and pricing can differ.", bestTime: "Try an opening-time visit. Check official notices for event restrictions and closures.", reach: "Take the Violet Line to Lal Qila and follow signs to the visitor entrance.", officialUrl: "https://asi.nic.in/pages/WorldHeritageRedFort" },
  "Delhi/Qutub Minar": { fee: "ASI lists ₹35 online for Indian visitors and ₹550 online for most foreign visitors. Special-event pricing can differ.", bestTime: "Morning or late afternoon gives softer light in the open ruins.", reach: "Use Qutab Minar Metro and take a short auto ride to the complex entrance.", officialUrl: "https://asi.nic.in/pages/WorldHeritageQutbMinar" },
  "Delhi/Humayun’s Tomb": { bestTime: "Visit near opening for quieter garden paths and softer light.", reach: "Take an auto or taxi from JLN Stadium Metro to the main visitor entrance.", officialUrl: asiTickets },
  "Delhi/India Gate": { bestTime: "Late afternoon into early evening for softer light on Kartavya Path.", reach: "Use Central Secretariat Metro and walk along Kartavya Path, or take a taxi to the nearest open drop-off." },
  "Mumbai/Gateway of India": { bestTime: "Go early for a quieter waterfront or late afternoon for harbour light.", reach: "Take a bus or taxi from Churchgate or CSMT toward Apollo Bunder and walk to the waterfront." },
  "Mumbai/Elephanta Caves": { bestTime: "Start with a morning ferry and check return sailings before leaving.", reach: "Take a scheduled ferry from the Gateway of India, then follow the jetty approach and steps to the caves.", officialUrl: asiTickets },
  "Goa/Palolem Beach": { bestTime: "Try early morning for a quieter shoreline or late afternoon for sunset.", reach: "Use Canacona as the nearest local hub. Take an auto or taxi to the main Palolem beach lane." },
  "Goa/Basilica of Bom Jesus": { bestTime: "Choose a visit outside worship services and confirm visitor access before leaving.", reach: "Take a bus or taxi from Panaji to Old Goa and walk to the church precinct." },
  "Hyderabad/Charminar": { bestTime: "Come early for quieter lanes or later for the market atmosphere. Check monument access separately.", reach: "Take a bus or auto toward Charminar and walk the final congested market streets.", officialUrl: asiTickets },
  "Amritsar/Golden Temple": { bestTime: "Early morning is a good quieter option. Allow time for the entrance queue, shoe deposit and head covering.", reach: "Take an auto or walk from the old city's outer streets; the last stretch is pedestrian.", officialUrl: "https://sgpc.net/" },
  "Hampi/Vittala Temple": { bestTime: "Start early because much of the complex is exposed.", reach: "Use the designated visitor approach from the Hampi area and check the operating shuttle or walking access.", officialUrl: asiTickets },
  "Leh/Leh Palace": { bestTime: "Visit early in your stay only after you’re acclimatised. For comfort, allow a slower walk uphill.", reach: "Start from Leh’s old town or take a local taxi toward the palace access road.", officialUrl: asiTickets },
};

const outdoorGuides: Record<string, Pick<VisitInfo, "bestTime" | "reach">> = {
  Trekking: { bestTime: "Use the locally recommended trekking season and start early in daylight. Confirm trail, weather and permit status before setting out.", reach: "Use the directions pin for the area. Confirm the actual trailhead, local transport and permitted access with the operator before departure." },
  Pilgrimages: { bestTime: "Check worship or darshan slots. A weekday morning is often quieter outside festivals.", reach: "Navigate to the visitor entrance or official drop-off, then follow the posted pedestrian and queue arrangements." },
  Beaches: { bestTime: "Early morning or late afternoon for less heat. Check tides and local flags before entering the water.", reach: "Navigate to a public beach access point and walk from the permitted drop-off." },
  Wildlife: { bestTime: "Use an official operating slot and check park closures for your dates. Book before travelling where required.", reach: "Confirm your assigned entry gate or safari zone. The park pin may be far from the gate on your ticket." },
  Waterfalls: { bestTime: "Visit in daylight and check official access notices, especially after heavy rain.", reach: "Use the official approach and visitor parking area. Check whether the final walk is open." },
  Markets: { bestTime: "Check the market’s weekly closing day and visit when the stalls you want are open.", reach: "Use a nearby transit stop or auto drop-off and explore the market lanes on foot." },
  Museums: { bestTime: "Check the weekly closing day and last entry. A weekday near opening is a good starting point.", reach: "Use the directions link for the visitor entrance rather than the general building pin." },
};

export function visitInfo(place: Pick<Attraction, "city" | "name" | "category">): VisitInfo {
  const categories = place.category.split(",").map(category => category.trim());
  const base = (categories.includes("Trekking") ? outdoorGuides.Trekking :
    categories.map(category => outdoorGuides[category]).find(Boolean)) ?? {
      bestTime: "Try a weekday near opening for smaller crowds. Check closures and last admission before leaving.",
      reach: "Open directions from your starting point and confirm that the suggested drop-off serves the public entrance.",
    };
  return { ...base, ...facts[`${place.city}/${place.name}`] };
}

export function visitContacts(city?: string) {
  return city && Object.prototype.hasOwnProperty.call(cityContacts, city) ? [cityContacts[city], visitorHelpline] : [visitorHelpline];
}
