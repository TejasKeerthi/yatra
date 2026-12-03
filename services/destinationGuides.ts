import type { Accommodation, DestinationGuide, GeneratedItinerary } from "../types";

type Profile = [food: string, gem: string, activity: string, budgetArea: string, midArea: string, premiumArea: string];

const profiles: Record<string, Profile> = {
  Jaipur: ["Pyaaz kachori and ghevar around the old city; try a dal baati churma thali for lunch.", "Anokhi Museum of Hand Printing in Amber.", "Book a block-printing workshop in Sanganer or Bagru.", "Bani Park", "C-Scheme", "Civil Lines"],
  Delhi: ["Try chole bhature, aloo tikki and jalebi in Chandni Chowk.", "Sunder Nursery, a garden with Mughal-era monuments beside Humayun’s Tomb.", "Take a heritage walk through Old Delhi or browse regional crafts at Dilli Haat.", "Paharganj", "Karol Bagh", "Connaught Place"],
  Agra: ["Try bedai with aloo sabzi for breakfast and petha from a local sweet shop.", "Chini Ka Rauza, a riverside tomb with traces of glazed tilework.", "Watch a marble-inlay demonstration and stroll by the river at Mehtab Bagh.", "Taj Ganj", "Fatehabad Road", "Taj East Gate Road"],
  Mumbai: ["Try vada pav, pav bhaji or a Parsi café breakfast in south Mumbai.", "Khotachiwadi, a pocket of historic houses in Girgaon.", "Walk the Kala Ghoda galleries or take the ferry to Elephanta when services are running.", "Colaba", "Fort", "Nariman Point"],
  Goa: ["Try Goan fish curry and rice, poi bread and bebinca.", "Divar Island, a quieter ferry trip from the Old Goa side of the Mandovi.", "Take a guided walk through Fontainhas or book a locally operated kayak outing in safe conditions.", "Anjuna", "Panaji", "Cavelossim"],
  Hyderabad: ["Try Hyderabadi biryani, Irani chai and Osmania biscuits around the old city.", "Taramati Baradari, an arcaded pavilion beyond Golconda.", "Browse bangles in Laad Bazaar or take a guided walk around the Qutb Shahi Tombs.", "Abids", "Banjara Hills", "HITEC City"],
  Bengaluru: ["Try masala dosa in Basavanagudi, filter coffee and Karnataka-style meals.", "Bugle Rock Park, a small green pocket in Basavanagudi.", "Join a morning Cubbon Park walk or visit a specialty coffee roastery.", "Majestic", "Richmond Town", "MG Road"],
  Mysuru: ["Try Mysore masala dosa, Mysore pak and a Karnataka meals plate.", "The Railway Museum near the railway station.", "Walk through Devaraja Market or visit a silk or sandalwood craft shop.", "Mandi Mohalla", "Lakshmipuram", "Siddhartha Layout"],
  Udaipur: ["Try a Rajasthani thali, dal baati and mirchi bada in the old city.", "Ahar Cenotaphs, with rows of carved pavilions east of the old city.", "Take a Lake Pichola boat ride or watch a traditional miniature-painting demonstration.", "Lal Ghat", "Fateh Sagar", "Lake Pichola"],
  Kochi: ["Try appam and stew, Kerala fish curry, or a vegetarian sadya.", "Aspinwall House and the waterfront lanes around Calvathy in Fort Kochi.", "Take a Fort Kochi walking tour or book a Kathakali performance.", "Fort Kochi", "Ernakulam", "Willingdon Island"],
  Chennai: ["Try idli, pongal, filter coffee and a banana-leaf Tamil meals plate.", "The temple streets around Thiruvanmiyur’s Marundeeswarar Temple.", "Take a Mylapore food walk or visit a classical music or dance performance.", "Triplicane", "T. Nagar", "Adyar"],
  Kolkata: ["Try kathi rolls, Bengali fish curry, mishti doi and sandesh.", "Kumartuli, the traditional potters’ quarter in north Kolkata.", "Browse College Street bookshops or take a Hooghly ferry ride.", "Sudder Street", "Park Street", "New Town"],
  Varanasi: ["Try kachori sabzi, tamatar chaat and Banarasi lassi.", "Ramnagar’s riverside lanes beyond the main ghats.", "Book a licensed sunrise boat ride or watch silk weaving in a workshop.", "Assi", "Bhelupur", "Cantonment"],
  Amritsar: ["Try Amritsari kulcha, chole and a glass of lassi.", "Ram Bagh, a historic garden associated with Maharaja Ranjit Singh.", "Join a heritage walk through the old city or visit the Partition Museum.", "Hall Bazaar", "Ranjit Avenue", "Airport Road"],
  Hampi: ["Try jolada rotti, vegetable palya and a North Karnataka thali.", "Achyutaraya Temple and its quieter bazaar street.", "Explore the royal enclosure with a local guide or cycle on suitable roads.", "Kamalapura", "Hosapete", "Kamalapura resort belt"],
  Ahmedabad: ["Try dhokla, fafda and jalebi, or order a Gujarati thali.", "Dada Harir Stepwell in Asarwa.", "Join an old-city pol heritage walk or see textile collections at a museum by appointment.", "Lal Darwaja", "Navrangpura", "Bodakdev"],
  Alappuzha: ["Try appam, puttu and kadala curry, and Kerala fish preparations.", "Kuttanad’s smaller canals and paddy-field villages.", "Take a short backwater canoe trip with a local operator.", "Alappuzha town", "Punnamada", "Mararikulam"],
  Munnar: ["Try Kerala meals, appam and stew; stop for locally grown tea.", "Chithirapuram, a quieter tea-growing area outside central Munnar.", "Visit a tea estate on a guided tour or take a short nature walk where permitted.", "Old Munnar", "Pallivasal", "Chinnakanal"],
  Shillong: ["Try jadoh, dohneiiong and pukhlein at a Khasi restaurant.", "Laitlum Canyon, a hill viewpoint outside Shillong.", "Browse Lewduh market or walk around Ward’s Lake.", "Police Bazaar", "Laitumkhrah", "Umiam Lake"],
  Srinagar: ["Try Kashmiri kahwa, nadru preparations and a wazwan-style meal.", "Harwan Garden, a quieter garden below the Zabarwan hills.", "Take a shikara ride on Dal Lake or walk through the old city with a guide.", "Dalgate", "Rajbagh", "Nigeen Lake"],
  Pune: ["Try misal pav, sabudana khichdi and a Maharashtrian thali.", "Vishrambaug Wada in the old city.", "Walk the market lanes around Tulshibaug or browse the Raja Dinkar Kelkar Museum.", "Shivajinagar", "Deccan Gymkhana", "Koregaon Park"],
  Tirupati: ["Try Andhra meals, pesarattu and pulihora.", "Chandragiri Fort near Tirupati.", "Visit a temple tank or explore the Chandragiri palace museum when open.", "Tirupati railway station", "Tiruchanur Road", "Alipiri"],
  Visakhapatnam: ["Try Andhra seafood, pesarattu and a rice-based meals plate.", "Thotlakonda, a Buddhist site overlooking the coast.", "Walk the beach road and visit the submarine museum.", "Dwaraka Nagar", "RK Beach", "Rushikonda"],
  Tawang: ["Look for thukpa, momos and Monpa buckwheat dishes.", "Urgelling Monastery near Tawang.", "Explore the monastery museum or arrange a locally guided valley drive.", "Tawang town", "Old Market", "Tawang town"],
  Guwahati: ["Try Assam-style fish tenga, khar and pitha.", "Sualkuchi, a weaving town west of Guwahati.", "Book a Brahmaputra cruise or visit a silk-weaving workshop.", "Paltan Bazaar", "Uzan Bazaar", "GS Road"],
  Kaziranga: ["Try Assamese rice meals, lentils and local fish.", "Kakochang Falls near Bokakhat.", "Book an authorized park safari through an operating range.", "Kohora", "Bagori", "Kaziranga resort belt"],
  "Bodh Gaya": ["Try litti chokha or a Tibetan-style bowl of thukpa near the monastery district.", "Sujata Stupa across the river.", "Take a quiet walk among the international monasteries.", "Bodh Gaya town", "Domuhan Road", "Mahabodhi Temple area"],
  Nalanda: ["Try litti chokha, dal and a Bihari meals plate.", "Kundalpur, a pilgrimage site near Nalanda.", "Pair the university ruins with the archaeology museum and a local guide.", "Rajgir railway station", "Rajgir town", "Rajgir resort belt"],
  Chandigarh: ["Try Punjabi chole, stuffed parathas and lassi.", "Le Corbusier Centre in Sector 19.", "Walk the Sukhna Lake promenade or explore the Capitol Complex on an authorized visit.", "Sector 22", "Sector 35", "Sector 17"],
  Jagdalpur: ["Look for Bastar rice dishes and local seasonal vegetables.", "Tamra Ghoomar waterfall west of Jagdalpur.", "Visit a Bastar craft workshop or take a guided waterfall circuit.", "Jagdalpur town", "Jagdalpur city centre", "Chitrakote Falls"],
  Diu: ["Try coastal fish curry, Gujarati snacks and a local thali.", "The lanes around St Paul’s Church.", "Cycle the seafront or explore the fort ramparts.", "Diu town", "Fudam", "Nagoa Beach"],
  Kurukshetra: ["Try stuffed parathas, kadhi and Haryana-style vegetarian meals.", "Sheikh Chilli’s Tomb in Thanesar.", "Walk the Brahma Sarovar circuit or visit the local science centre.", "Kurukshetra station", "Thanesar", "Pipli Road"],
  Shimla: ["Try Himachali siddu, madra and a local thali.", "Annandale and its heritage grounds below the Ridge.", "Walk from the Ridge to Jakhu or take a heritage railway ride.", "Lower Bazaar", "Circular Road", "Chharabra"],
  Manali: ["Try siddu, a Himachali thali, or trout where offered.", "Naggar’s older lanes and castle above the valley.", "Walk the cedar trails near Dhungri or book a local excursion to Naggar.", "Old Manali", "Aleo", "Prini"],
  Ranchi: ["Try dhuska and ghugni or a rice-based Jharkhand meal.", "Tagore Hill and its wooded approach.", "Take a local day trip to a waterfall when access is open.", "Station Road", "Lalpur", "Main Road Ranchi"],
  Leh: ["Try skyu, thukpa and Ladakhi butter tea.", "Stok village and its heritage museum.", "Explore the old town lanes at an easy pace after acclimatizing.", "Changspa", "Fort Road", "Shey–Thiksey area"],
  Agatti: ["Look for coconut-based fish dishes and rice meals through your accommodation.", "Explore the quieter lagoon-side stretches recommended by your host.", "Arrange permitted lagoon snorkeling or a boat trip with a local operator.", "Agatti village", "Agatti Island", "Agatti lagoon"],
  Khajuraho: ["Look for Bundelkhand-style thalis and regional dal dishes.", "The Eastern Group’s Jain temples away from the main complex.", "Take a guided sculpture walk through the Western Group.", "Khajuraho market", "Jain Mandir Road", "Airport Road Khajuraho"],
  Sanchi: ["Try poha and jalebi for breakfast and a central Indian thali.", "Udayagiri Caves near Vidisha.", "Take a guided walk around Sanchi’s gateways and visit the museum.", "Vidisha", "Sanchi town", "Bhopal"],
  Imphal: ["Try eromba, singju and a Manipuri rice meal.", "Andro’s traditional pottery village east of Imphal.", "Browse Ima Keithel or visit the Manipur State Museum.", "Thangal Bazaar", "Lamphelpat", "North AOC"],
  Aizawl: ["Try bai, sawhchiar and other Mizo rice dishes.", "Aizawl’s hillside walking lanes around Durtlang.", "Visit Bara Bazaar or walk around viewpoints recommended by a local guide.", "Bara Bazaar", "Zarkawt", "Chaltlang"],
  Kohima: ["Try smoked pork with bamboo shoot or a Naga rice meal.", "Khonoma village, west of Kohima.", "Explore the Naga Heritage Village at Kisama with a local guide.", "Kohima town", "High School Junction", "Kisama area"],
  Puri: ["Try Odia dalma, chhena poda and coastal rice or fish meals.", "Raghurajpur, a heritage crafts village near Puri.", "Watch a pattachitra painting demonstration or walk the waterfront.", "Grand Road", "Chakratirtha Road", "Marine Drive Puri"],
  Konark: ["Try Odia dalma, pakhala and locally prepared fish dishes.", "Ramachandi’s estuary and temple area.", "Visit the interpretation centre or walk at Chandrabhaga Beach.", "Konark town", "Chandrabhaga Road", "Puri–Konark Marine Drive"],
  Puducherry: ["Try Tamil meals, seafood and French-influenced bakery dishes.", "The quieter streets around the Tamil Quarter.", "Take a heritage walk or cycle the seafront in the morning.", "Heritage Town", "White Town", "White Town seafront"],
  Gangtok: ["Try momos, thukpa and Sikkimese fermented greens.", "Enchey Monastery above the central town.", "Walk MG Marg or visit the Namgyal Institute of Tibetology.", "Deorali", "Development Area", "Tadong"],
  Agartala: ["Try Tripuri dishes such as mosdeng and rice-based local meals.", "Heritage Park in Agartala or the temple precinct at Old Agartala.", "Explore the Tripura State Museum or browse local bamboo crafts.", "Battala", "Dhaleswar", "VIP Road Agartala"],
  Rishikesh: ["Try vegetarian Garhwali meals, mandua roti and local cafés.", "The quieter riverbank paths around Gita Bhawan.", "Join a yoga session or take a guided river walk.", "Tapovan", "Muni Ki Reti", "Shivpuri"],
  Nainital: ["Try Kumaoni aloo ke gutke and bal mithai.", "Pangot’s woodland trails outside town.", "Book an official Naini Lake boat ride or walk the lakefront.", "Tallital", "Mallital", "Ayarpata"],
  "Sri Vijaya Puram": ["Try island seafood, coconut curries and rice meals.", "Chidiya Tapu’s wooded shoreline south of town.", "Visit a local marine museum or take a scheduled boat to Netaji Subhas Chandra Bose Island.", "Aberdeen Bazaar", "Dollygunj", "Corbyn’s Cove"],
  "Swaraj Dweep": ["Try island fish curries and coconut-based dishes.", "The mangrove-lined creeks inland from the main beach areas.", "Book a licensed snorkeling or diving outing when sea conditions permit.", "Govind Nagar", "Vijay Nagar", "Radhanagar Beach"],
  Jaisalmer: ["Try ker sangri, gatte ki sabzi and a Rajasthani thali.", "The cenotaphs at Bada Bagh outside town.", "Take a guided walk through the fort or book a licensed desert excursion.", "Near Fort Gate", "Hanuman Circle", "Sam Road"],
  Jodhpur: ["Try mirchi bada, mawa kachori and a Rajasthani thali.", "Toorji Ka Jhalra, a stepwell below the fort.", "Walk the blue lanes around Navchokiya with a local guide.", "Clock Tower", "Ratanada", "Umaid Bhawan area"],
  Darjeeling: ["Try Darjeeling tea, momos and thukpa.", "The old cemetery and hillside paths near the town centre.", "Take a scheduled heritage railway ride or visit a tea estate.", "Chowk Bazaar", "Gandhi Road", "Chowrasta"],
  Madurai: ["Try jigarthanda, idli, kari dosa and Tamil meals.", "Vandiyur Mariamman Teppakulam, a large temple tank.", "Take a food walk around the temple streets or visit the Gandhi Memorial Museum.", "Periyar", "KK Nagar", "Alagarkoil Road"],
  Thanjavur: ["Try a Tamil meals plate, filter coffee and locally made sweets.", "Saraswathi Mahal Library in the royal palace complex.", "Watch a bronze-casting or Thanjavur painting demonstration by arrangement.", "Old Bus Stand", "New Bus Stand", "Pudukkottai Road"],
  Gokarna: ["Try coastal Karnataka fish meals or vegetarian Udupi-style food.", "The smaller coves between Kudle and Om Beach.", "Walk a marked coastal path when weather and daylight permit.", "Gokarna town", "Kudle Beach", "Om Beach"],
};

export function getDestinationGuide(city: string): { guide: DestinationGuide; stays: Accommodation[] } {
  const [food, hiddenGem, activity, budget, mid, premium] = profiles[city] ?? [
    "Look for regional thalis and local cafés near the town centre.",
    "Ask a local guide about a quieter heritage precinct or neighbourhood walk.",
    "Take a guided walk or visit a local market.",
    city, city, city,
  ];
  const stays: Accommodation[] = [
    { name: `Guesthouses near ${budget}`, type: "Budget", priceRange: "Target: under ₹2,000/night",
      description: "Compare hostels, homestays and basic private rooms.", rating: 0, searchQuery: `budget guesthouses hostels ${budget} ${city}` },
    { name: `Hotels near ${mid}`, type: "Mid-range", priceRange: "Target: ₹2,000–₹5,000/night",
      description: city === "Delhi" ? "Compare private rooms and transport access. One property to check is Hotel Godwin Deluxe in Paharganj." : "Compare private rooms, breakfast and transport access.", rating: 0, searchQuery: `mid-range hotels ${mid} ${city}` },
    { name: `Premium stays near ${premium}`, type: "Premium", priceRange: "Target: over ₹5,000/night",
      description: city === "Jaipur" ? "Compare full-service stays. One option is Rambagh Palace on Bhawani Singh Road."
        : city === "Goa" ? "Compare coastal resorts such as Radisson Blu Resort Goa in Cavelossim."
        : "Compare boutique hotels, resorts and higher-service stays.", rating: 0, searchQuery: `premium boutique hotels resorts ${premium} ${city}` },
  ];
  return { guide: { city, food, hiddenGem, activity }, stays };
}


export function addMissingTripGuides(itinerary: GeneratedItinerary, location: string): GeneratedItinerary {
  return {
    ...itinerary,
    days: itinerary.days.map(day => {
      const city = day.guide?.city ?? day.segments[0]?.location ?? location;
      if (!Object.hasOwn(profiles, city) || (day.guide && day.suggestedStays.length)) return day;
      const { guide, stays } = getDestinationGuide(city);
      return { ...day, guide: day.guide ?? guide, suggestedStays: day.suggestedStays.length ? day.suggestedStays : stays };
    }),
  };
}
