/* ==========================================================================
   SOLSTICE TRAVELS — Seed Data & LocalStorage Persistence Store
   ========================================================================== */

(function () {
  const STORE_KEY = 'solstice_travels_state_v1';

  const CURRENCIES = {
    INR: { code: 'INR', symbol: '₹', rate: 1 },
    USD: { code: 'USD', symbol: '$', rate: 0.012 },
    EUR: { code: 'EUR', symbol: '€', rate: 0.011 }
  };

  const DEFAULT_PACKAGES = [
    {
      id: 'pkg-rajasthan',
      title: 'Royal Rajasthan Heritage Circuit',
      destination: 'Udaipur · Jodhpur · Jaipur',
      region: 'India',
      category: 'Cultural',
      duration: '7 Days / 6 Nights',
      days: 7,
      priceINR: 48500,
      originalINR: 56000,
      rating: 4.9,
      reviews: 312,
      bestSeason: 'Oct – Mar',
      image: './assets/rajasthan.jpg',
      imgPos: 'center center',
      badge: 'Bestseller',
      summary: 'Stay in restored sandstone havelis, glide across Lake Pichola at sunset, and explore desert forts with private historians.',
      highlights: ['Lake Pichola private boat', 'Heritage palace stays', 'Private chauffeur SUV', 'Amber Fort sunrise tour'],
      inclusions: ['6 nights heritage accommodation', 'Daily breakfast & 2 royal dinners', 'Private AC SUV with driver', 'Monument entry & English-speaking guide'],
      exclusions: ['Domestic flights', 'Personal expenses & tips', 'Optional hot-air balloon ride'],
      itinerary: [
        { day: 'Day 1', title: 'Arrival in Jaipur', desc: 'Airport welcome, check-in to a restored courtyard haveli, and evening stroll through Johari Bazaar.' },
        { day: 'Day 2', title: 'Amber Fort & Pink City', desc: 'Sunrise visit to Amber Fort, Hawa Mahal, City Palace, and a private block-printing workshop.' },
        { day: 'Day 3', title: 'Drive to Jodhpur', desc: 'Scenic drive to the Blue City. Sunset rooftop dinner overlooking the illuminated Mehrangarh Fort.' },
        { day: 'Day 4', title: 'Mehrangarh & Stepwells', desc: 'Guided exploration of Mehrangarh Fort, Jaswant Thada, and Toorji Ka Jhalra stepwell.' },
        { day: 'Day 5', title: 'Ranakpur to Udaipur', desc: 'Stop at the marble carvings of Ranakpur Jain Temple before arriving in lakeside Udaipur.' },
        { day: 'Day 6', title: 'Lake Pichola & Palaces', desc: 'City Palace tour, Jagdish Temple, and private golden-hour boat cruise on Lake Pichola.' },
        { day: 'Day 7', title: 'Departure', desc: 'Leisurely breakfast overlooking the lake and private transfer to Udaipur Airport.' }
      ]
    },
    {
      id: 'pkg-santorini',
      title: 'Santorini & Aegean Caldera Escape',
      destination: 'Oia · Fira · Imerovigli, Greece',
      region: 'Europe',
      category: 'Honeymoon',
      duration: '6 Days / 5 Nights',
      days: 6,
      priceINR: 138000,
      originalINR: 158000,
      rating: 4.95,
      reviews: 198,
      bestSeason: 'Apr – Oct',
      image: './assets/santorini.jpg',
      imgPos: 'center center',
      badge: 'Signature',
      summary: 'Cliffside whitewashed suites, private catamaran sailing around the volcanic caldera, and sunlit vineyard tastings.',
      highlights: ['Caldera-view suite', 'Private sunset catamaran', 'Assyrtiko wine tasting', 'Schengen visa concierge'],
      inclusions: ['5 nights boutique cliffside suite', 'Daily Mediterranean breakfast', 'Sunset catamaran cruise with BBQ', 'Return airport & port transfers'],
      exclusions: ['International airfare', 'Schengen visa fee', 'Lunches & personal drinks'],
      itinerary: [
        { day: 'Day 1', title: 'Touchdown in Santorini', desc: 'Private transfer to your whitewashed suite in Oia. Champagne welcome overlooking the caldera.' },
        { day: 'Day 2', title: 'Fira to Oia Cliff Walk', desc: 'Guided morning coastal walk followed by afternoon leisure in your plunge pool.' },
        { day: 'Day 3', title: 'Volcanic Catamaran Sail', desc: 'Sail past Red Beach, White Beach, and hot springs with a freshly grilled dinner on deck.' },
        { day: 'Day 4', title: 'Vineyards & Pyrgos Village', desc: 'Sample rare volcanic wines at two cliffside estates and watch sunset from Pyrgos castle.' },
        { day: 'Day 5', title: 'Akrotiri & Leisure', desc: 'Explore the ancient ruins of Akrotiri and enjoy a candlelit farewell dinner in Imerovigli.' },
        { day: 'Day 6', title: 'Departure', desc: 'Morning espresso over the Aegean and chauffeured transfer to Santorini Airport.' }
      ]
    },
    {
      id: 'pkg-kerala',
      title: 'Kerala Backwaters & Misty Hills',
      destination: 'Munnar · Thekkady · Alleppey',
      region: 'India',
      category: 'Luxury',
      duration: '5 Days / 4 Nights',
      days: 5,
      priceINR: 34500,
      originalINR: 41000,
      rating: 4.88,
      reviews: 421,
      bestSeason: 'Sep – Mar',
      image: './assets/kerala.jpg',
      imgPos: 'center center',
      badge: 'Top Rated',
      summary: 'Drift through emerald palm-fringed canals on a private wooden kettuvallam houseboat after touring Munnar tea estates.',
      highlights: ['Private luxury houseboat', 'Munnar tea plantation stay', 'Ayurvedic spa ritual', 'Chef-prepared Sadya meal'],
      inclusions: ['3 nights boutique resorts + 1 night houseboat', 'All meals on houseboat', 'Breakfast at resorts', 'Private chauffeur & sightseeing'],
      exclusions: ['Flights to Kochi', 'Spa upgrades', 'Camera fees at sanctuaries'],
      itinerary: [
        { day: 'Day 1', title: 'Kochi to Munnar', desc: 'Drive past Cheeyappara waterfalls into rolling emerald tea gardens.' },
        { day: 'Day 2', title: 'Tea Estates & Eravikulam', desc: 'Private tea tasting, Eravikulam National Park, and evening bonfire.' },
        { day: 'Day 3', title: 'Thekkady Spice Trails', desc: 'Walk through organic cardamom and pepper estates; optional boat safari on Periyar Lake.' },
        { day: 'Day 4', title: 'Alleppey Private Houseboat', desc: 'Board your timber houseboat with personal chef. Glide through tranquil lagoons at dusk.' },
        { day: 'Day 5', title: 'Fort Kochi & Departure', desc: 'Morning cruise through misty canals followed by transfer to Kochi Airport.' }
      ]
    },
    {
      id: 'pkg-swiss',
      title: 'Swiss Alps Panoramic Rail Journey',
      destination: 'Zurich · Lucerne · Zermatt · St. Moritz',
      region: 'Europe',
      category: 'Adventure',
      duration: '8 Days / 7 Nights',
      days: 8,
      priceINR: 184000,
      originalINR: 205000,
      rating: 4.92,
      reviews: 164,
      bestSeason: 'May – Sep / Dec – Feb',
      image: './assets/swiss.jpg',
      imgPos: 'center center',
      badge: 'Limited Seats',
      summary: 'Cross stone viaducts aboard the iconic red panoramic trains beneath snow-dusted alpine peaks with First-Class Swiss Travel Pass.',
      highlights: ['Glacier Express First Class', 'Matterhorn Gornergrat rail', 'Lake Lucerne cruise', '4-star alpine chalets'],
      inclusions: ['7 nights 4-star alpine hotels', '8-day Swiss Travel Pass (1st Class)', 'Daily Swiss breakfast buffet', 'Seat reservations on Glacier Express'],
      exclusions: ['International flights', 'Visa & travel insurance', 'Lunches & dinners'],
      itinerary: [
        { day: 'Day 1', title: 'Arrive in Zurich', desc: 'Seamless rail transfer to Lucerne along the lakeshore. Evening walk across Chapel Bridge.' },
        { day: 'Day 2', title: 'Mt. Pilatus Golden Round Trip', desc: 'Steamer, cogwheel railway, and aerial cableway overlooking alpine peaks.' },
        { day: 'Day 3', title: 'Lucerne to Interlaken', desc: 'Scenic panoramic train over Brünig Pass into the Bernese Oberland.' },
        { day: 'Day 4', title: 'Jungfraujoch — Top of Europe', desc: 'Ascend to Europe’s highest railway station surrounded by glacial ice.' },
        { day: 'Day 5', title: 'Zermatt & Matterhorn', desc: 'Arrive in car-free Zermatt village beneath the iconic Matterhorn pyramid.' },
        { day: 'Day 6', title: 'Glacier Express to St. Moritz', desc: 'Full-day iconic red train across the Landwasser Viaduct and Oberalp Pass.' },
        { day: 'Day 7', title: 'Zurich Old Town', desc: 'Return to Zurich for lakeside strolling, chocolate workshops, and farewell dinner.' },
        { day: 'Day 8', title: 'Departure', desc: 'Express rail transfer directly to Zurich Airport terminal.' }
      ]
    },
    {
      id: 'pkg-bali',
      title: 'Ubud Rice Terraces & Bali Retreat',
      destination: 'Ubud · Sidemen · Uluwatu, Indonesia',
      region: 'Asia',
      category: 'Honeymoon',
      duration: '6 Days / 5 Nights',
      days: 6,
      priceINR: 62000,
      originalINR: 74000,
      rating: 4.89,
      reviews: 289,
      bestSeason: 'Apr – Oct',
      image: './assets/bali.jpg',
      imgPos: 'center center',
      badge: 'Popular',
      summary: 'Infinity pools suspended over lush jungle valleys, sunrise temple rituals, private Balinese cooking, and clifftop sunsets.',
      highlights: ['Private pool jungle villa', 'Floating sunrise breakfast', 'Tegallalang terrace walk', 'Uluwatu Kecak fire dance'],
      inclusions: ['3 nights Ubud pool villa + 2 nights Uluwatu', 'Daily breakfast & 1 floating breakfast', 'Private English-speaking driver', '90-minute Balinese couple massage'],
      exclusions: ['Flights to Denpasar', 'Visa on arrival fee', 'Personal shopping'],
      itinerary: [
        { day: 'Day 1', title: 'Arrival in Ubud', desc: 'Airport pickup with floral garland and check-in to your infinity-pool jungle villa.' },
        { day: 'Day 2', title: 'Rice Terraces & Water Temple', desc: 'Sunrise walk across Tegallalang terraces and purification ritual at Tirta Empul.' },
        { day: 'Day 3', title: 'Cooking Class & Spa', desc: 'Organic market visit, Balinese culinary class, and afternoon flower-bath spa.' },
        { day: 'Day 4', title: 'Transfer to Uluwatu', desc: 'Drive south to dramatic limestone cliffs. Sunset Kecak dance at Uluwatu Temple.' },
        { day: 'Day 5', title: 'Secret Beaches & Seafood', desc: 'Relax at Melasti Beach followed by candlelit seafood dinner on Jimbaran Bay.' },
        { day: 'Day 6', title: 'Departure', desc: 'Morning swim and private airport drop.' }
      ]
    },
    {
      id: 'pkg-udaipur-weekend',
      title: 'Udaipur Luxury Lake Weekend',
      destination: 'Udaipur, Rajasthan',
      region: 'India',
      category: 'Luxury',
      duration: '3 Days / 2 Nights',
      days: 3,
      priceINR: 24500,
      originalINR: 29000,
      rating: 4.85,
      reviews: 147,
      bestSeason: 'Sep – Mar',
      image: './assets/rajasthan.jpg',
      imgPos: 'right bottom',
      badge: 'Quick Escape',
      summary: 'An effortless long weekend of lantern-lit sandstone courtyards, private shikara rides, and rooftop Mewari dining.',
      highlights: ['Palace courtyard suite', 'Private shikara cruise', 'Monsoon Palace sunset', 'Curated tasting menu'],
      inclusions: ['2 nights lake-view heritage suite', 'Daily breakfast', 'Private airport transfers', 'Evening lake cruise'],
      exclusions: ['Flights/trains', 'Monument tickets', 'Alcoholic beverages'],
      itinerary: [
        { day: 'Day 1', title: 'Arrive & Lake Cruise', desc: 'Check-in with rose-petal welcome and golden-hour boat ride across Lake Pichola.' },
        { day: 'Day 2', title: 'Palaces & Bazaars', desc: 'City Palace guided tour, Saheliyon-ki-Bari gardens, and rooftop sunset dinner.' },
        { day: 'Day 3', title: 'Leisure & Farewell', desc: 'Unhurried courtyard brunch and transfer to the airport.' }
      ]
    }
  ];

  const DEFAULT_HOTELS = [
    {
      id: 'htl-pichola',
      name: 'The Aravalli Lake Haveli',
      location: 'Udaipur, Rajasthan',
      stars: 5,
      rating: 4.92,
      reviews: 418,
      pricePerNightINR: 18500,
      image: './assets/rajasthan.jpg',
      imgPos: 'center center',
      amenities: ['Pool', 'Spa', 'Breakfast', 'Lake View', 'Airport Transfer'],
      description: 'An 18th-century sandstone courtyard palace overlooking Lake Pichola with carved arches, reflecting pools, and candlelit terraces.',
      rooms: [
        { type: 'Courtyard Deluxe', multiplier: 1 },
        { type: 'Lakefront Heritage Suite', multiplier: 1.45 },
        { type: 'Royal Maharani Villa', multiplier: 2.1 }
      ]
    },
    {
      id: 'htl-santorini',
      name: 'Thera Cliff Sanctuary',
      location: 'Oia, Santorini',
      stars: 5,
      rating: 4.96,
      reviews: 276,
      pricePerNightINR: 34000,
      image: './assets/santorini.jpg',
      imgPos: 'right center',
      amenities: ['Infinity Pool', 'Ocean View', 'Breakfast', 'Private Terrace', 'Concierge'],
      description: 'Carved directly into the caldera cliffside with heated plunge pools, bougainvillea terraces, and uninterrupted Aegean sunsets.',
      rooms: [
        { type: 'Caldera Junior Suite', multiplier: 1 },
        { type: 'Cliffside Plunge Pool Suite', multiplier: 1.38 },
        { type: 'Private Two-Bedroom Villa', multiplier: 2.0 }
      ]
    },
    {
      id: 'htl-ubud',
      name: 'Surya Canopy Retreat',
      location: 'Ubud, Bali',
      stars: 5,
      rating: 4.9,
      reviews: 332,
      pricePerNightINR: 15800,
      image: './assets/bali.jpg',
      imgPos: 'center center',
      amenities: ['Infinity Pool', 'Spa', 'Breakfast', 'Yoga Pavilion', 'Airport Transfer'],
      description: 'Architectural teak villas floating above emerald rice terraces with morning mist, organic dining, and holistic spa rituals.',
      rooms: [
        { type: 'Terrace Canopy Suite', multiplier: 1 },
        { type: 'Jungle Pool Villa', multiplier: 1.4 },
        { type: 'Valley View Residence', multiplier: 1.9 }
      ]
    },
    {
      id: 'htl-kerala',
      name: 'Vembanad Palm House',
      location: 'Alleppey, Kerala',
      stars: 4,
      rating: 4.86,
      reviews: 205,
      pricePerNightINR: 11200,
      image: './assets/kerala.jpg',
      imgPos: 'center center',
      amenities: ['Waterfront', 'Breakfast', 'Ayurveda Spa', 'Houseboat Dock', 'Free Wi-Fi'],
      description: 'Quiet coconut-grove retreat along the backwaters featuring timber verandas, private canoe excursions, and coastal cuisine.',
      rooms: [
        { type: 'Garden Veranda Room', multiplier: 1 },
        { type: 'Lagoon Waterfront Cottage', multiplier: 1.35 },
        { type: 'Private Kettuvallam Overnight', multiplier: 1.85 }
      ]
    },
    {
      id: 'htl-swiss',
      name: 'Alpina Ridge Grand Chalet',
      location: 'Zermatt, Switzerland',
      stars: 5,
      rating: 4.94,
      reviews: 184,
      pricePerNightINR: 39500,
      image: './assets/swiss.jpg',
      imgPos: 'center center',
      amenities: ['Alpine View', 'Heated Spa', 'Breakfast', 'Ski Concierge', 'Rail Pickup'],
      description: 'Timber-and-stone mountain sanctuary facing the snowy peaks, complete with panoramic terrace, Nordic sauna, and hearth lounge.',
      rooms: [
        { type: 'Alpine Classic Room', multiplier: 1 },
        { type: 'Panoramic Balcony Suite', multiplier: 1.42 },
        { type: 'Chalet Penthouse', multiplier: 2.2 }
      ]
    },
    {
      id: 'htl-jaipur',
      name: 'Amber Veranda Boutique Inn',
      location: 'Jaipur, Rajasthan',
      stars: 4,
      rating: 4.81,
      reviews: 259,
      pricePerNightINR: 9400,
      image: './assets/rajasthan.jpg',
      imgPos: 'left top',
      amenities: ['Courtyard Pool', 'Breakfast', 'Rooftop Dining', 'Free Wi-Fi', 'Airport Transfer'],
      description: 'Intimate 16-room boutique haveli featuring lime-plaster arches, hand-loomed linens, and sunset views over Nahargarh hills.',
      rooms: [
        { type: 'Heritage Queen', multiplier: 1 },
        { type: 'Arched Courtyard Suite', multiplier: 1.3 },
        { type: 'Terrace Pavilion', multiplier: 1.7 }
      ]
    }
  ];

  const SERVICES = [
    {
      id: 'srv-visa',
      title: 'Visa & Passport Concierge',
      tag: '99.2% Approval',
      desc: 'End-to-end document verification, Schengen/Japan/UK appointment scheduling, and doorstep biometric guidance.',
      priceINR: 3500,
      icon: 'passport'
    },
    {
      id: 'srv-flights',
      title: 'Private Flight Desk',
      tag: 'Best-Fare Hold',
      desc: 'Multi-city routing, business-class upgrades, lounge access, and real-time disruption rebooking handled by humans.',
      priceINR: 2000,
      icon: 'plane'
    },
    {
      id: 'srv-transfers',
      title: 'Chauffeured Transfers',
      tag: '24/7 Meet & Greet',
      desc: 'Flight-tracked airport pickups in luxury sedans or SUVs across 48 destinations with transparent flat pricing.',
      priceINR: 4200,
      icon: 'car'
    },
    {
      id: 'srv-insurance',
      title: 'Comprehensive Travel Shield',
      tag: 'Medical + Trip',
      desc: 'Zero-hassle coverage for medical emergencies, delayed baggage, flight cancellations, and adventure sports.',
      priceINR: 1850,
      icon: 'shield'
    },
    {
      id: 'srv-custom',
      title: 'Bespoke Itinerary Design',
      tag: 'Tailor-Made',
      desc: 'Dedicated trip designer curating honeymoons, milestone anniversaries, and multi-generational family journeys.',
      priceINR: 5000,
      icon: 'compass'
    },
    {
      id: 'srv-corporate',
      title: 'Corporate Offsites & MICE',
      tag: 'Groups 15–300',
      desc: 'Executive retreats, summit venues, team adventures, and consolidated GST invoicing for modern companies.',
      priceINR: 15000,
      icon: 'briefcase'
    },
    {
      id: 'srv-guides',
      title: 'Local Historians & Guides',
      tag: 'Private Access',
      desc: 'After-hours museum entry, culinary walks, and certified multilingual guides who bring every story to life.',
      priceINR: 3200,
      icon: 'map'
    },
    {
      id: 'srv-photo',
      title: 'Destination Photography',
      tag: 'Editorial Shoots',
      desc: 'Editorial couple, solo, or family photo sessions with top local photographers and 48-hour gallery delivery.',
      priceINR: 12000,
      icon: 'camera'
    }
  ];

  const ADDONS = [
    { id: 'addon-insurance', title: 'Comprehensive Travel Insurance', desc: 'Medical, baggage & cancellation protection', priceINR: 1850 },
    { id: 'addon-transfer', title: 'Private Airport Chauffeur (Round-trip)', desc: 'Flight-tracked meet & greet SUV', priceINR: 4200 },
    { id: 'addon-dinner', title: 'Candlelit Welcome Dinner', desc: 'Curated 4-course local tasting menu', priceINR: 3600 },
    { id: 'addon-guide', title: 'Dedicated Private Historian Guide', desc: 'Full-day private cultural & culinary tour', priceINR: 4800 }
  ];

  const DEFAULT_PROMOS = [
    { code: 'SOLSTICE10', type: 'percent', value: 10, active: true, desc: '10% off any tour or hotel booking' },
    { code: 'WELCOME2000', type: 'flat', value: 2000, active: true, desc: 'Flat ₹2,000 off your first trip' },
    { code: 'HONEYMOON15', type: 'percent', value: 15, active: true, desc: '15% off romantic escapes' }
  ];

  const DEFAULT_BOOKINGS = [
    {
      ref: 'SOL-2026-4812',
      createdAt: '2026-12-20T10:15:00Z',
      bookingType: 'package',
      itemId: 'pkg-rajasthan',
      itemTitle: 'Royal Rajasthan Heritage Circuit',
      itemImage: './assets/rajasthan.jpg',
      travelerName: 'Aarav Mehta',
      email: 'aarav.mehta@example.com',
      phone: '+91 98201 44510',
      checkIn: '2027-01-18',
      checkOut: '2027-01-25',
      adults: 2,
      children: 0,
      rooms: 1,
      addons: ['Private Airport Chauffeur (Round-trip)'],
      promoCode: 'SOLSTICE10',
      subtotalINR: 101200,
      discountINR: 10120,
      taxINR: 10930,
      totalINR: 102010,
      paymentMethod: 'UPI',
      status: 'Confirmed',
      specialRequests: 'Vegetarian royal thali preferred.'
    },
    {
      ref: 'SOL-2026-5091',
      createdAt: '2026-12-24T14:40:00Z',
      bookingType: 'hotel',
      itemId: 'htl-santorini',
      itemTitle: 'Thera Cliff Sanctuary (Caldera Junior Suite)',
      itemImage: './assets/santorini.jpg',
      travelerName: 'Priya Nair',
      email: 'priya.nair@example.com',
      phone: '+91 99001 77822',
      checkIn: '2027-05-12',
      checkOut: '2027-05-16',
      adults: 2,
      children: 0,
      rooms: 1,
      addons: ['Candlelit Welcome Dinner'],
      promoCode: '',
      subtotalINR: 139600,
      discountINR: 0,
      taxINR: 16752,
      totalINR: 156352,
      paymentMethod: 'Credit Card',
      status: 'Confirmed',
      specialRequests: 'Honeymoon decor setup.'
    },
    {
      ref: 'SOL-2026-5324',
      createdAt: '2026-12-27T08:05:00Z',
      bookingType: 'package',
      itemId: 'pkg-kerala',
      itemTitle: 'Kerala Backwaters & Misty Hills',
      itemImage: './assets/kerala.jpg',
      travelerName: 'Rohan Kulkarni',
      email: 'rohan.k@example.com',
      phone: '+91 98450 22319',
      checkIn: '2027-02-06',
      checkOut: '2027-02-11',
      adults: 3,
      children: 1,
      rooms: 2,
      addons: ['Comprehensive Travel Insurance'],
      promoCode: 'WELCOME2000',
      subtotalINR: 122600,
      discountINR: 2000,
      taxINR: 14472,
      totalINR: 135072,
      paymentMethod: 'Pending',
      status: 'Pending',
      specialRequests: 'Early check-in if available.'
    }
  ];

  const DEFAULT_INQUIRIES = [
    {
      id: 'inq-1',
      name: 'Neha Sharma',
      email: 'neha.sharma@example.com',
      service: 'Visa & Passport Concierge',
      message: 'Need Schengen visa guidance for 2 travelers heading to Greece and Switzerland in April.',
      createdAt: '2026-12-26T12:20:00Z',
      status: 'New'
    },
    {
      id: 'inq-2',
      name: 'Vikram Desai',
      email: 'vikram@meridiantech.in',
      service: 'Corporate Offsites & MICE',
      message: 'Planning a 45-person leadership retreat in Udaipur for 3 nights in February.',
      createdAt: '2026-12-27T09:10:00Z',
      status: 'Replied'
    }
  ];

  const TESTIMONIALS = [
    {
      quote: 'Every transfer, palace suite, and sunset boat was timed effortlessly. Our driver in Rajasthan felt like an old friend showing us his home.',
      name: 'Ananya & Siddharth Rao',
      trip: 'Royal Rajasthan Circuit',
      initials: 'AR'
    },
    {
      quote: 'Aria helped us compare Bali vs Santorini on our budget in two minutes, and the actual booking + e-ticket experience was remarkably crisp.',
      name: 'Meera Iyer',
      trip: 'Ubud Rice Terraces Retreat',
      initials: 'MI'
    },
    {
      quote: 'The Swiss First-Class rail connections were seamless from Zurich all the way to Zermatt. Worth every rupee for the stress-free planning.',
      name: 'Kabir Malhotra',
      trip: 'Swiss Alps Rail Journey',
      initials: 'KM'
    }
  ];

  const MAP_PINS = [
    {
      id: 'pin-santorini',
      name: 'Santorini, Greece',
      x: 492,
      y: 168,
      region: 'Europe',
      best: 'Apr – Oct',
      temp: '24°C',
      pkgId: 'pkg-santorini',
      desc: 'Caldera cliffside villas, volcanic wine estates, and golden Aegean sailing.'
    },
    {
      id: 'pin-swiss',
      name: 'Swiss Alps',
      x: 462,
      y: 132,
      region: 'Europe',
      best: 'May – Sep / Dec – Feb',
      temp: '14°C',
      pkgId: 'pkg-swiss',
      desc: 'Iconic panoramic red trains crossing stone viaducts under alpine glaciers.'
    },
    {
      id: 'pin-rajasthan',
      name: 'Udaipur & Jaipur, India',
      x: 632,
      y: 206,
      region: 'India',
      best: 'Oct – Mar',
      temp: '26°C',
      pkgId: 'pkg-rajasthan',
      desc: 'Sandstone royal havelis, Lake Pichola cruises, and desert heritage.'
    },
    {
      id: 'pin-kerala',
      name: 'Kerala Backwaters, India',
      x: 642,
      y: 256,
      region: 'India',
      best: 'Sep – Mar',
      temp: '28°C',
      pkgId: 'pkg-kerala',
      desc: 'Private wooden houseboats gliding peacefully through palm-lined lagoons.'
    },
    {
      id: 'pin-bali',
      name: 'Ubud & Uluwatu, Bali',
      x: 734,
      y: 286,
      region: 'Asia',
      best: 'Apr – Oct',
      temp: '29°C',
      pkgId: 'pkg-bali',
      desc: 'Emerald rice terraces, jungle infinity pools, and serene temple rituals.'
    }
  ];

  function createDefaultState() {
    return {
      currency: 'INR',
      packages: structuredClone(DEFAULT_PACKAGES),
      hotels: structuredClone(DEFAULT_HOTELS),
      bookings: structuredClone(DEFAULT_BOOKINGS),
      inquiries: structuredClone(DEFAULT_INQUIRIES),
      promos: structuredClone(DEFAULT_PROMOS),
      subscribers: ['traveler@yuvrajtravelagency.in'],
      wishlist: ['pkg-santorini'],
      pendingBooking: null,
      bookingDraft: null,
      adminAuth: { username: 'admin', password: 'yuvraj2026', loggedIn: false },
      chatHistory: [
        {
          role: 'bot',
          text: 'Hello! I am Aria, your personal Yuvraj Travel Agency concierge. Tell me your destination, budget, travel style, or booking ID (like SOL-2026-4812) and I will help right away.',
          cards: []
        }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(createDefaultState(), parsed);
    } catch (e) {
      return createDefaultState();
    }
  }

  const state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Could not persist state to localStorage', e);
    }
  }

  function resetState() {
    const fresh = createDefaultState();
    Object.keys(state).forEach((k) => delete state[k]);
    Object.assign(state, fresh);
    saveState();
  }

  function formatMoney(amountINR) {
    const cur = CURRENCIES[state.currency] || CURRENCIES.INR;
    const converted = Math.round(Number(amountINR || 0) * cur.rate);
    const locale = cur.code === 'INR' ? 'en-IN' : 'en-US';
    return cur.symbol + converted.toLocaleString(locale);
  }

  function generateRef() {
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `SOL-2026-${rand}`;
  }

  window.SolsticeData = {
    CURRENCIES,
    SERVICES,
    ADDONS,
    TESTIMONIALS,
    MAP_PINS,
    state,
    saveState,
    resetState,
    formatMoney,
    generateRef
  };
})();
