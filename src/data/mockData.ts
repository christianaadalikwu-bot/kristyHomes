import { Property, BlogPost, Testimonial } from '../types';

export const INITIAL_PROPERTIES: Property[] = [
  {
    id: "prop-1",
    title: "5 Bedroom Luxury Smart Duplex",
    description: "Experience absolute luxury in this automated 5-bedroom detached duplex located in the heart of Lekki Phase 1. It features custom smart home automation, private elevator, fully fitted Italian kitchen, swimming pool, cinema room, study, rooftop terrace with panoramic ocean views, and 24/7 solar backup power. Perfectly designed for the discerning homeowner or investor seeking premium rental yield.",
    location: "Lekki Phase 1, Lagos",
    property_type: "Duplex",
    price: 320000000, // ₦320,000,000
    facilities: [
      "Swimming Pool",
      "Smart Automation",
      "Private Cinema",
      "Rooftop Terrace",
      "24/7 Solar Power",
      "Fitted Kitchen",
      "Gym",
      "24/7 Armed Security",
      "Water Treatment Plant"
    ],
    images: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=80"
    ],
    status: "Available",
    specifications: {
      bedrooms: 5,
      bathrooms: 6,
      area: "650 sqm",
      floors: 3
    },
    landmarks: ["Lekki Conservation Centre", "Nike Art Gallery", "The Pavilion Lekki"],
    agent: {
      name: "Tunde Alao",
      phone: "+234 812 345 6789",
      email: "tunde@kristyhomes.com",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80"
    },
    created_at: "2026-06-01T10:00:00Z"
  },
  {
    id: "prop-2",
    title: "3 Bedroom Premium Executive Duplex",
    description: "Strategically located in Abuja's premium residential hub, this 3-bedroom semi-detached duplex offers contemporary architecture combined with elegant finishes. It provides spacious living areas, a private boys' quarters, a mini garden, an electric fence, and fully-serviced facilities. Ideal for young families and investors looking for verified high-value assets in Abuja.",
    location: "Maitama, Abuja",
    property_type: "Duplex",
    price: 185000000, // ₦185,000,000
    facilities: [
      "Water Supply",
      "24/7 Security",
      "Parking Space",
      "Electricity",
      "Good Road Network",
      "Boys Quarters",
      "Fitted Wardrobes"
    ],
    images: [
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80"
    ],
    status: "Available",
    specifications: {
      bedrooms: 3,
      bathrooms: 4,
      area: "420 sqm",
      floors: 2
    },
    landmarks: ["Transcorp Hilton", "Millennium Park", "Sheraton Abuja"],
    agent: {
      name: "Amara Nwachukwu",
      phone: "+234 803 987 6543",
      email: "amara@kristyhomes.com",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=80"
    },
    created_at: "2026-06-10T12:00:00Z"
  },
  {
    id: "prop-3",
    title: "Luxury 2 Bedroom Waterfront Apartment",
    description: "Welcome to high-rise luxury at Banana Island. This beautifully decorated 2-bedroom waterfront apartment comes with custom marble flooring, floor-to-ceiling windows showing the Lagos Lagoon, integrated sound systems, access to a private jetty, infinite swimming pool, professional gym, and concierge services. An absolute goldmine for short-let rentals or personal residence.",
    location: "Banana Island, Lagos",
    property_type: "Apartment",
    price: 240000000, // ₦240,000,000
    facilities: [
      "Swimming Pool",
      "Waterfront View",
      "Gym",
      "Private Jetty",
      "24/7 Security",
      "Electricity",
      "Water Supply",
      "Concierge Service",
      "Underground Parking"
    ],
    images: [
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80"
    ],
    status: "Available",
    specifications: {
      bedrooms: 2,
      bathrooms: 3,
      area: "210 sqm",
      floors: 1
    },
    landmarks: ["Ikoyi Club 1938", "Lekki-Ikoyi Link Bridge", "Radisson Blu Lagos"],
    agent: {
      name: "Tunde Alao",
      phone: "+234 812 345 6789",
      email: "tunde@kristyhomes.com",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80"
    },
    created_at: "2026-06-15T08:30:00Z"
  },
  {
    id: "prop-4",
    title: "Verified Serviced Plots of Land at Idu",
    description: "Secure your future with prime land investments in our elite estate located at Idu, Abuja. These are fully verified, dry-land parcels complete with a Certificate of Occupancy (C of O). The estate features concrete drainage, paved road networks, streetlights, high security, and instant allocation upon purchase. Excellent property with a guaranteed 35%+ annual appreciation rate.",
    location: "Idu District, Abuja",
    property_type: "Land",
    price: 18000000, // ₦18,000,000 per plot
    facilities: [
      "Good Road Network",
      "Water Supply",
      "Electricity",
      "24/7 Security",
      "Perimeter Fencing",
      "Estate Gatehouse"
    ],
    images: [
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80"
    ],
    status: "Available",
    specifications: {
      area: "500 sqm"
    },
    landmarks: ["Idu Train Station", "National Open University", "Industrial Layout Idu"],
    agent: {
      name: "Amara Nwachukwu",
      phone: "+234 803 987 6543",
      email: "amara@kristyhomes.com",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=80"
    },
    created_at: "2026-06-20T15:00:00Z"
  },
  {
    id: "prop-5",
    title: "4 Bedroom Elite Terrace Duplex",
    description: "An elegant, architectural masterpiece offering luxury living on a budget. This 4-bedroom terrace duplex is nestled inside a peaceful gated community in Guzape, Abuja. Comes with premium fitted bathrooms, a massive family lounge, high headroom, an automated gate, and high-quality security systems. High value for diaspora buyers seeking passive rental income.",
    location: "Guzape, Abuja",
    property_type: "Duplex",
    price: 155000000, // ₦155,000,000
    facilities: [
      "Electricity",
      "24/7 Security",
      "Water Supply",
      "Good Road Network",
      "Kids Play Area",
      "Gym",
      "Fully Serviced Estate"
    ],
    images: [
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80"
    ],
    status: "Available",
    specifications: {
      bedrooms: 4,
      bathrooms: 5,
      area: "480 sqm",
      floors: 2
    },
    landmarks: ["COZA Abuja", "Myra Event Centre", "Guzape Hills"],
    agent: {
      name: "Amara Nwachukwu",
      phone: "+234 803 987 6543",
      email: "amara@kristyhomes.com",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&h=200&q=80"
    },
    created_at: "2026-06-22T09:00:00Z"
  },
  {
    id: "prop-6",
    title: "Prime Mixed-Use Land (2000 sqm)",
    description: "An exceptional opportunity to acquire 2000 square meters of prime commercial/residential mixed-use land along the main arterial corridor of Lekki, Lagos. Highly secured with a clean Governor's Consent title. Perfect for building shopping complexes, luxury hotel apartments, corporate headquarters, or premium residential developments.",
    location: "Lekki Expressway, Lagos",
    property_type: "Land",
    price: 450000000, // ₦450,000,000
    facilities: [
      "Good Road Network",
      "Electricity",
      "Perimeter Fencing",
      "Security Patrols"
    ],
    images: [
      "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80"
    ],
    status: "Available",
    specifications: {
      area: "2000 sqm"
    },
    landmarks: ["Lekki Toll Gate", "Chevron Nigeria Head Office", "Circa Non Pareil Lekki"],
    agent: {
      name: "Tunde Alao",
      phone: "+234 812 345 6789",
      email: "tunde@kristyhomes.com",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&h=200&q=80"
    },
    created_at: "2026-06-24T11:00:00Z"
  }
];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "blog-1",
    title: "Diaspora Real Estate Guide: Investing Safely in Nigeria",
    excerpt: "Learn how diaspora Nigerians can safely purchase verified homes and lands in Lagos and Abuja without falling victim to scammers or familial bottlenecks.",
    content: `Investing in real estate back home in Nigeria while living in the diaspora can be one of the most rewarding financial decisions, but it is often fraught with anxiety. Many have sent millions of Naira to relatives or unverified agents only to find empty land or uncompleted structures.

At **Kristy Homes**, we believe in architectural honesty and strict legal documentation. Here are 5 essential rules for diaspora buyers:

1. **Verify Land Titles Independently:** Never take an agent's word. Verify titles like 'Governor's Consent', 'Certificate of Occupancy (C of O)' or 'Excision' at the State Land Registry.
2. **Work with Registered Entities:** Avoid individual freelance agents. Corporate entities with physical offices in major hubs (like Lekki or Maitama) provide security and accountability.
3. **Inspect Virtually or via Trusted Independent Evaluators:** Demand comprehensive 3D walkthroughs, video call walkthroughs, and geotagged videos of active sites.
4. **Use Structured Escrow or Direct Milestone Payments:** Avoid paying full sums upfront. Break down investments into verified development milestones.
5. **Ensure Instant Physical Allocation:** Real estates with instant allocations upon down-payment reduce the risk of land encroachers or title overlaps.

Kristy Homes provides customized, fully virtual documentation, legal escrows, and live HD video tours for all diaspora clients, guaranteeing peace of mind.`,
    category: "Investment Tips",
    image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=600&q=80",
    date: "June 18, 2026",
    author: "Tunde Alao",
    readTime: "5 min read"
  },
  {
    id: "blog-2",
    title: "Why Maitama & Guzape are Abuja's Best Investment Havens",
    excerpt: "An in-depth analysis of Abuja's most profitable residential sectors and why capital appreciation continues to shatter projections in these districts.",
    content: `Abuja's property market is unique. Unlike Lagos, which is highly driven by maritime commercial activity and high density, Abuja offers well-planned infrastructure, serene environments, and heavy governmental presence. 

Among Abuja's many districts, Maitama and Guzape stand out as top-tier real estate investment spots. Here's why:

- **Capital Appreciation Rates:** Properties in Guzape have seen a staggering 40% capital appreciation in the last 24 months due to infrastructural extensions and premium security appeal.
- **Elite Tenant Profile:** Being home to foreign embassies, high-ranking governmental officials, and multinational executives, landlords enjoy stable rental yields paid in foreign currencies or premium lump sums.
- **Topographical Advantage:** Guzape's scenic, elevated hills offer panoramic views of Abuja city, driving up land premiums for custom architectural duplexes.

Whether you're developing high-end apartments for shortlets or purchasing luxury terrace homes, Maitama and Guzape represent bulletproof shelters for capital preservation.`,
    category: "Property Guides",
    image: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?auto=format&fit=crop&w=600&q=80",
    date: "June 22, 2026",
    author: "Amara Nwachukwu",
    readTime: "4 min read"
  },
  {
    id: "blog-3",
    title: "Understanding Land Titles in Nigeria: C of O vs Governor's Consent",
    excerpt: "Demystifying land titles to ensure you never buy disputed properties. Learn the difference, costs, and steps required to secure your asset.",
    content: `The foundation of any property investment is the title. In Nigeria, buying a property without a verified title is akin to building a house on sand. Unfortunately, land tenure systems are complex.

Let's demystify the two most crucial land documents you will encounter:

### 1. Certificate of Occupancy (C of O)
A C of O is a document issued by the State Government to lease land to an individual or corporate body for a term of 99 years. It is only issued ONCE for any given parcel of land.
- **Pros:** Offers massive leverage for bank loans; serves as primary evidence of ownership.
- **Cons:** Long processing times when applying for a new one.

### 2. Governor's Consent
When a property with a C of O is subsequently sold to another buyer, that new transaction requires 'Governor's Consent' to make the transfer legally valid. The Governor of the State must consent to the new transaction.
- **Pros:** Confirms legal transfer from a certified owner; completely secure against third-party claims.
- **Cons:** Entails administrative fees and taxes based on property valuation.

At **Kristy Homes**, every single property—from our serviced estate plots at Idu to our Banana Island high-rises—carries 100% verified legal papers. We handle documentation transfers for our clients seamlessly as part of our full-service delivery.`,
    category: "Real Estate News",
    image: "https://images.unsplash.com/photo-1450133064473-71024230f91b?auto=format&fit=crop&w=600&q=80",
    date: "June 25, 2026",
    author: "Tunde Alao",
    readTime: "6 min read"
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: "test-1",
    name: "Dr. Charles Ogundipe",
    role: "Cardiologist (Houston, USA)",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&h=150&q=80",
    quote: "Being in the diaspora makes real estate purchases in Nigeria terrifying. Kristy Homes changed that completely. I purchased my Maitama Duplex 100% virtually. From document search to Paystack deposit down-payment and immediate digital receipt delivery, the process was seamless. Truly premium service!",
    rating: 5
  },
  {
    id: "test-2",
    name: "Chioma Nze",
    role: "Tech Lead & Real Estate Investor",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
    quote: "I bought two serviced plots of land at Idu through Kristy Homes. What impressed me was the immediate allocation and zero issues with land Grabbers. Their customer service team answered every legal question with complete transparency. Highly recommended!",
    rating: 5
  },
  {
    id: "test-3",
    name: "Olawale & Sons Group",
    role: "Corporate Investors",
    avatar: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&h=150&q=80",
    quote: "We partner with Kristy Homes for commercial lands in Lagos. Their team provides outstanding investment advisory, helping us target land bankings with over 35% compound capital appreciation. Their escrow and documentation handling is the best in Nigeria.",
    rating: 5
  }
];
