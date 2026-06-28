import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  Award,
  Video,
  Heart,
  Scale,
  Sparkles,
  Phone,
  Mail,
  MapPin,
  HelpCircle,
  Plus,
  BookOpen,
  UserCheck,
  ChevronRight,
  ChevronLeft,
  DollarSign,
  MessageCircle
} from 'lucide-react';
import { Property, BlogPost } from './types';
import { INITIAL_PROPERTIES, BLOG_POSTS, TESTIMONIALS } from './data/mockData';
import { cleanImageUrl } from './utils';

// Sub-components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PropertyCompare from './components/PropertyCompare';
import LiveChatWidget from './components/LiveChatWidget';
import PaystackModal from './components/PaystackModal';
import AdminDashboard from './components/AdminDashboard';
import UserAccount from './components/UserAccount';
import PropertyDetailsModal from './components/PropertyDetailsModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'properties' | 'services' | 'about' | 'blog' | 'contact' | 'admin' | 'account'>('home');
  const [properties, setProperties] = useState<Property[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareList, setCompareList] = useState<Property[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [checkoutProperty, setCheckoutProperty] = useState<Property | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  
  // Search Filters State (Shares seamlessly between Home & Property Tab)
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterBudget, setFilterBudget] = useState(1000000000);

  // Admin Login State
  const [adminUser, setAdminUser] = useState('');
  const [adminPass, setAdminPass] = useState('');
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);

  // FAQ Accordions State
  const [activeFaq, setActiveFaq] = useState<number | null>(null);

  // Testimonial Slider State
  const [activeTestimonial, setActiveTestimonial] = useState(0);

  // Hero section image carousel state
  const [currentHeroIdx, setCurrentHeroIdx] = useState(0);
  const HERO_IMAGES = [
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1920&q=80",
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1920&q=80",
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1920&q=80",
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1920&q=80"
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentHeroIdx((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Contact Form State
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  // Load Properties on Startup from Backend
  const loadProperties = async () => {
    try {
      const response = await fetch('/api/properties');
      if (response.ok) {
        const data: Property[] = await response.json();
        const cleanedData = data.map(p => ({
          ...p,
          images: (p.images || []).map(cleanImageUrl)
        }));
        setProperties(cleanedData);
      } else {
        const cleanedInitial = INITIAL_PROPERTIES.map(p => ({
          ...p,
          images: (p.images || []).map(cleanImageUrl)
        }));
        setProperties(cleanedInitial);
      }
    } catch (err) {
      console.error(err);
      const cleanedInitial = INITIAL_PROPERTIES.map(p => ({
        ...p,
        images: (p.images || []).map(cleanImageUrl)
      }));
      setProperties(cleanedInitial);
    }
  };

  useEffect(() => {
    loadProperties();
    // Load local storage favorites
    const savedFavs = localStorage.getItem('kristy_favorites');
    if (savedFavs) {
      setFavorites(JSON.parse(savedFavs));
    }
    // Check if user session active
    const savedUser = localStorage.getItem('kristy_user_email');
    if (savedUser) {
      setUserEmail(savedUser);
    }
  }, []);

  // Synchronize hash with active tab for administrative bypass and basic tab routing
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#/admin') {
        setActiveTab('admin');
      } else if (hash === '#/account') {
        setActiveTab('account');
      } else if (hash === '#/properties') {
        setActiveTab('properties');
      } else if (hash === '#/services') {
        setActiveTab('services');
      } else if (hash === '#/about') {
        setActiveTab('about');
      } else if (hash === '#/blog') {
        setActiveTab('blog');
      } else if (hash === '#/contact') {
        setActiveTab('contact');
      } else if (hash === '#/home' || hash === '#/') {
        setActiveTab('home');
      }
    };

    // Check initial hash on load
    handleHashChange();

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Update hash when activeTab changes to keep URL sync (clearing hash cleanly when leaving admin)
  useEffect(() => {
    if (activeTab === 'admin') {
      if (window.location.hash !== '#/admin') {
        window.location.hash = '#/admin';
      }
    } else {
      if (window.location.hash === '#/admin') {
        // Clear hash cleanly without full page reload
        window.history.pushState("", document.title, window.location.pathname + window.location.search);
      }
    }
  }, [activeTab]);

  const handleToggleFavorite = (id: string) => {
    let updated;
    if (favorites.includes(id)) {
      updated = favorites.filter(favId => favId !== id);
    } else {
      updated = [...favorites, id];
    }
    setFavorites(updated);
    localStorage.setItem('kristy_favorites', JSON.stringify(updated));
  };

  const handleToggleCompare = (prop: Property) => {
    if (compareList.some(item => item.id === prop.id)) {
      setCompareList(prev => prev.filter(item => item.id !== prop.id));
    } else {
      if (compareList.length >= 3) {
        alert("You can compare a maximum of 3 properties side-by-side.");
        return;
      }
      setCompareList(prev => [...prev, prop]);
    }
  };

  const handleRemoveCompare = (id: string) => {
    setCompareList(prev => prev.filter(item => item.id !== id));
  };

  const handleUserLogin = (email: string | null) => {
    setUserEmail(email);
    if (email) {
      localStorage.setItem('kristy_user_email', email);
    } else {
      localStorage.removeItem('kristy_user_email');
    }
  };

  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminUser === 'kristy' && adminPass === 'kristy1234') {
      setIsAdminLoggedIn(true);
      setAdminUser('');
      setAdminPass('');
    } else {
      alert("Invalid administrative credentials. Access denied.");
    }
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: contactName,
          email: contactEmail,
          phone: contactPhone,
          message: contactMessage,
          property_title: "General Contact Form Inquiry"
        })
      });

      if (response.ok) {
        setContactSubmitted(true);
        setContactName('');
        setContactEmail('');
        setContactPhone('');
        setContactMessage('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filtered Properties Selector
  const filteredProperties = properties.filter((prop) => {
    const matchesSearch = prop.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          prop.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLocation = filterLocation === '' || prop.location.includes(filterLocation);
    const matchesType = filterType === '' || prop.property_type === filterType;
    const matchesBudget = prop.price <= filterBudget;

    return matchesSearch && matchesLocation && matchesType && matchesBudget;
  });

  const savedPropertiesList = properties.filter(p => favorites.includes(p.id));

  return (
    <div className="min-h-screen bg-white text-gray-800 flex flex-col justify-between selection:bg-[#D4AF37]/30 selection:text-black">
      
      {/* Structural Glassmorphic Navbar */}
      <Navbar
        currentPage={activeTab}
        setCurrentPage={(tab) => {
          setActiveTab(tab as any);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        savedCount={favorites.length}
        compareCount={compareList.length}
        onOpenCompare={() => setIsCompareOpen(true)}
        onOpenSaved={() => {
          setActiveTab('account');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isAuthenticated={!!userEmail}
        onLogout={() => handleUserLogin(null)}
      />

      {/* Main Container Content */}
      <main className="flex-grow">
        
        {/* 1. HOME TAB */}
        {activeTab === 'home' && (
          <div className="space-y-20 pb-20">
            {/* Minimalist Premium Hero Canvas */}
            <section className="relative min-h-[85vh] pt-28 pb-16 sm:pt-36 sm:pb-24 flex items-center justify-center bg-white overflow-hidden px-4">
              {/* Backing Ambient Graphic with Crossfade transitions */}
              <div className="absolute inset-0 z-0 flex items-center justify-center">
                <AnimatePresence mode="popLayout">
                  <motion.img
                    key={currentHeroIdx}
                    src={HERO_IMAGES[currentHeroIdx]}
                    alt="Kristy luxury villa background"
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 0.5, scale: 1.05 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.5 }}
                    className="absolute w-full h-full object-cover"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-white/40 to-white/95" />
              </div>

              <div className="max-w-4xl mx-auto text-center relative z-10 space-y-8 px-4 font-sans">
                <div className="space-y-4">
                  <span className="text-[10px] sm:text-xs uppercase tracking-widest text-[#D4AF37] font-bold block animate-pulse">
                    The Pinnacle of Luxury Real Estate & Secure Land Banking
                  </span>
                  <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-[#0A0A0A] leading-tight uppercase tracking-wider">
                    Unrivaled Trust.<br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#D4AF37] via-gray-700 to-[#D4AF37]">
                      Absolute Allocations.
                    </span>
                  </h1>
                  <p className="text-xs sm:text-sm text-gray-600 max-w-xl mx-auto leading-relaxed">
                    Connecting global property investors and Diaspora Nigerians with premier verified homes and land banking portfolios in Lekki Phase 1 and Abuja.
                  </p>
                </div>

                {/* Integrated Search Filter form */}
                <div className="bg-white border border-gray-200 shadow-xl rounded-lg p-5 max-w-3xl mx-auto">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left">
                    {/* Location selector */}
                    <div>
                      <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                        Zoning District
                      </label>
                      <select
                        value={filterLocation}
                        onChange={(e) => setFilterLocation(e.target.value)}
                        className="bg-gray-50 border border-gray-200 rounded px-2 py-2 text-xs text-gray-855 w-full focus:outline-none focus:border-[#D4AF37]"
                      >
                        <option value="">All Locations</option>
                        <option value="Lekki Phase 1, Lagos">Lekki, Lagos</option>
                        <option value="Banana Island, Lagos">Banana Island, Lagos</option>
                        <option value="Maitama, Abuja">Maitama, Abuja</option>
                        <option value="Guzape, Abuja">Guzape, Abuja</option>
                        <option value="Idu District, Abuja">Idu, Abuja</option>
                      </select>
                    </div>

                    {/* Type Selector */}
                    <div>
                      <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                        Property Class
                      </label>
                      <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value)}
                        className="bg-gray-50 border border-gray-200 rounded px-2 py-2 text-xs text-gray-855 w-full focus:outline-none focus:border-[#D4AF37]"
                      >
                        <option value="">All Types</option>
                        <option value="Duplex">Duplex</option>
                        <option value="Apartment">Apartment</option>
                        <option value="Land">Serviced Lands</option>
                      </select>
                    </div>

                    {/* Budget selector */}
                    <div>
                      <label className="block text-[9px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                        Maximum Budget
                      </label>
                      <select
                        value={filterBudget}
                        onChange={(e) => setFilterBudget(Number(e.target.value))}
                        className="bg-gray-50 border border-gray-200 rounded px-2 py-2 text-xs text-gray-855 w-full focus:outline-none focus:border-[#D4AF37]"
                      >
                        <option value={1000000000}>No limit</option>
                        <option value={30000000}>₦30M (Lands Only)</option>
                        <option value={100000000}>₦100M</option>
                        <option value={220000000}>₦220M</option>
                        <option value={400000000}>₦400M (Premium Estates)</option>
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setActiveTab('properties');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full bg-[#111111] hover:bg-[#D4AF37] hover:text-black text-white font-sans font-bold text-xs uppercase tracking-widest py-3 rounded mt-4 flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg"
                  >
                    <Search className="h-4 w-4" />
                    <span>Search Luxury Collection</span>
                  </button>
                </div>
              </div>
            </section>

            {/* Why Choose Us trust section */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="text-center space-y-3 mb-12">
                <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase block">Why Invest with Kristy Homes</span>
                <h2 className="font-sans font-bold text-[#0A0A0A] text-2xl uppercase tracking-wider">Unrivaled Security and Asset Preservation</h2>
                <p className="text-xs text-gray-500 max-w-md mx-auto">We eliminate transaction hazards for local and diaspora buyers through three core covenants.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="bg-white border border-gray-200 rounded-lg p-6 text-center space-y-4 hover:border-[#D4AF37]/60 hover:shadow-lg transition-all">
                  <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-full inline-flex border border-[#D4AF37]/20">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <h4 className="font-sans font-bold text-[#0A0A0A] text-sm uppercase">100% Verified Titles</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Every villa and land plot in our collection carries verified C of O or Governor's Consent, with full title clearances guaranteed prior to marketing.
                  </p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6 text-center space-y-4 hover:border-[#D4AF37]/60 hover:shadow-lg transition-all">
                  <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-full inline-flex border border-[#D4AF37]/20">
                    <Video className="h-6 w-6" />
                  </div>
                  <h4 className="font-sans font-bold text-[#0A0A0A] text-sm uppercase">Live HD Virtual Inspections</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Designed for diaspora clients. Connect with senior property managers for live video streaming walkthroughs of exact site plots and foundations.
                  </p>
                </div>

                <div className="bg-white border border-gray-200 rounded-lg p-6 text-center space-y-4 hover:border-[#D4AF37]/60 hover:shadow-lg transition-all">
                  <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] rounded-full inline-flex border border-[#D4AF37]/20">
                    <Award className="h-6 w-6" />
                  </div>
                  <h4 className="font-sans font-bold text-[#0A0A0A] text-sm uppercase">Instant Legal Allocations</h4>
                  <p className="text-xs text-gray-600 leading-relaxed">
                    Immediately upon successful gateway checkout, your digital payment receipt and allocation deed registry are recorded for title deed formulation.
                  </p>
                </div>
              </div>
            </section>

            {/* Featured Properties Showcase */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="flex flex-col sm:flex-row justify-between items-center mb-10 gap-4">
                <div className="text-left">
                  <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase block">Curated Selection</span>
                  <h2 className="font-sans font-bold text-[#0A0A0A] text-xl uppercase tracking-wider">Featured Luxury Estates</h2>
                </div>
                <button
                  onClick={() => {
                    setActiveTab('properties');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs text-[#D4AF37] font-semibold flex items-center space-x-1.5 hover:underline cursor-pointer"
                >
                  <span>View All Listings</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {properties.slice(0, 3).map((prop) => {
                  const isFav = favorites.includes(prop.id);
                  const isComp = compareList.some(item => item.id === prop.id);
                  return (
                    <div key={prop.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden flex flex-col justify-between hover:border-[#D4AF37]/60 hover:shadow-lg transition-all">
                      <div>
                        <div className="aspect-video w-full relative overflow-hidden border-b border-gray-200">
                          <img src={prop.images[0]} alt={prop.title} className="h-full w-full object-cover hover:scale-105 transition-transform duration-500" />
                          <button
                            onClick={() => handleToggleFavorite(prop.id)}
                            className={`absolute top-3 left-3 p-1.5 rounded-full backdrop-blur-sm transition-all cursor-pointer ${
                              isFav ? 'bg-[#D4AF37] text-white' : 'bg-black/50 text-gray-300 hover:text-white'
                            }`}
                          >
                            <Heart className="h-4.5 w-4.5 fill-current" />
                          </button>
                          <button
                            onClick={() => handleToggleCompare(prop)}
                            className={`absolute top-3 right-3 p-1.5 rounded-full backdrop-blur-sm transition-all cursor-pointer ${
                              isComp ? 'bg-[#D4AF37] text-white' : 'bg-black/50 text-gray-300 hover:text-white'
                            }`}
                            title="Add to compare"
                          >
                            <Scale className="h-4.5 w-4.5" />
                          </button>
                        </div>
                        
                        <div className="p-4 space-y-1 text-left">
                          <span className="text-[9px] uppercase font-bold text-[#D4AF37] tracking-wider">{prop.property_type}</span>
                          <h4 className="font-sans font-bold text-[#0A0A0A] text-sm truncate">{prop.title}</h4>
                          <div className="flex items-center text-xs text-gray-500">
                            <MapPin className="h-3 w-3 text-[#D4AF37] mr-1" />
                            <span className="truncate">{prop.location}</span>
                          </div>
                          
                          {prop.specifications.bedrooms && (
                            <div className="text-[10px] text-gray-500 font-mono pt-1">
                              {prop.specifications.bedrooms} Bed • {prop.specifications.bathrooms} Bath • {prop.specifications.area}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="p-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                        <span className="text-gray-800 font-mono font-bold text-xs">₦{prop.price.toLocaleString('en-NG')}</span>
                        <button
                          onClick={() => setSelectedProperty(prop)}
                          className="bg-transparent border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-white text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded transition-all cursor-pointer"
                        >
                          View Assets
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Testimonials Slider */}
            <section className="bg-[#121212]/50 border-t border-b border-gray-900 py-16">
              <div className="max-w-4xl mx-auto px-4 text-center space-y-8 relative">
                <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase block">Global Clientele Reviews</span>
                
                <div className="space-y-4">
                  <p className="text-base sm:text-lg italic text-white leading-relaxed max-w-2xl mx-auto">
                    "{TESTIMONIALS[activeTestimonial].quote}"
                  </p>
                  <div>
                    <h5 className="font-bold text-[#D4AF37] text-xs uppercase tracking-wider">{TESTIMONIALS[activeTestimonial].name}</h5>
                    <span className="text-[10px] text-gray-500">{TESTIMONIALS[activeTestimonial].role}</span>
                  </div>
                </div>

                <div className="flex justify-center space-x-3">
                  <button
                    onClick={() => setActiveTestimonial((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1))}
                    className="p-1.5 rounded border border-gray-850 hover:border-[#D4AF37] text-gray-400 hover:text-white cursor-pointer"
                  >
                    <ChevronLeft className="h-4.5 w-4.5" />
                  </button>
                  <button
                    onClick={() => setActiveTestimonial((prev) => (prev === TESTIMONIALS.length - 1 ? 0 : prev + 1))}
                    className="p-1.5 rounded border border-gray-850 hover:border-[#D4AF37] text-gray-400 hover:text-white cursor-pointer"
                  >
                    <ChevronRight className="h-4.5 w-4.5" />
                  </button>
                </div>
              </div>
            </section>

            {/* Blog insights preview */}
            <section className="max-w-7xl mx-auto px-4">
              <div className="flex justify-between items-center mb-10">
                <div className="text-left">
                  <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase block">Industry Advisory</span>
                  <h2 className="font-sans font-bold text-[#0A0A0A] text-xl uppercase tracking-wider">Latest Investment Insights</h2>
                </div>
                <button
                  onClick={() => {
                    setActiveTab('blog');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="text-xs text-[#D4AF37] font-semibold flex items-center space-x-1 hover:underline cursor-pointer"
                >
                  <span>Explore Blog</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {BLOG_POSTS.slice(0, 3).map((post) => (
                  <div
                    key={post.id}
                    onClick={() => {
                      setActiveTab('blog');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bg-white border border-gray-200 rounded-lg overflow-hidden cursor-pointer hover:border-[#D4AF37]/50 hover:shadow-lg transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="aspect-video w-full overflow-hidden border-b border-gray-200">
                        <img src={post.image} alt={post.title} className="h-full w-full object-cover hover:scale-105 transition-transform duration-500" />
                      </div>
                      <div className="p-4 text-left space-y-2">
                        <span className="text-[9px] uppercase font-bold text-[#D4AF37] font-mono tracking-wider">{post.category}</span>
                        <h4 className="font-sans font-bold text-[#0A0A0A] text-xs sm:text-sm line-clamp-2">{post.title}</h4>
                        <p className="text-[11px] text-gray-500 font-medium">Published: {new Date(post.date).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* 2. PROPERTIES TAB */}
        {activeTab === 'properties' && (
          <div className="max-w-7xl mx-auto px-4 pt-28 pb-12 sm:pt-32 space-y-10">
            {/* Header Title */}
            <div className="text-left space-y-2">
              <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase block">Kristy Portfolios</span>
              <h2 className="font-sans font-bold text-white text-2xl uppercase tracking-wider">Luxury Properties Collection</h2>
              <p className="text-xs text-gray-500">Refined apartments, duplexes, and verified land plots ready for allocations.</p>
            </div>

            {/* Filter controls toolbar */}
            <div className="bg-white border border-gray-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs text-gray-650 shadow-md">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search keywords..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded px-3 py-2 w-full text-gray-800 focus:outline-none focus:border-[#D4AF37] pl-8"
                />
                <Search className="h-3.5 w-3.5 text-gray-400 absolute left-2.5 top-2.5" />
              </div>

              <div>
                <select
                  value={filterLocation}
                  onChange={(e) => setFilterLocation(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded px-3 py-2 w-full text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="">All Locations</option>
                  <option value="Lekki Phase 1, Lagos">Lekki, Lagos</option>
                  <option value="Banana Island, Lagos">Banana Island, Lagos</option>
                  <option value="Maitama, Abuja">Maitama, Abuja</option>
                  <option value="Guzape, Abuja">Guzape, Abuja</option>
                  <option value="Idu District, Abuja">Idu, Abuja</option>
                </select>
              </div>

              <div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="bg-gray-50 border border-gray-200 rounded px-3 py-2 w-full text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value="">All Property Types</option>
                  <option value="Duplex">Duplex</option>
                  <option value="Apartment">Apartment</option>
                  <option value="Land">Serviced Land</option>
                </select>
              </div>

              <div>
                <select
                  value={filterBudget}
                  onChange={(e) => setFilterBudget(Number(e.target.value))}
                  className="bg-gray-50 border border-gray-200 rounded px-3 py-2 w-full text-gray-800 focus:outline-none focus:border-[#D4AF37]"
                >
                  <option value={1000000000}>No Price Limit</option>
                  <option value={30000000}>Up to ₦30 Million</option>
                  <option value={100000000}>Up to ₦100 Million</option>
                  <option value={220000000}>Up to ₦220 Million</option>
                  <option value={400000000}>Up to ₦400 Million</option>
                </select>
              </div>
            </div>

            {/* Properties Grid */}
            {filteredProperties.length === 0 ? (
              <div className="py-20 text-center text-xs text-gray-500">
                No properties match your current filters. Clear parameters to browse full collection.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-left">
                {filteredProperties.map((prop) => {
                  const isFav = favorites.includes(prop.id);
                  const isComp = compareList.some(item => item.id === prop.id);
                  return (
                    <div key={prop.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden flex flex-col justify-between hover:border-[#D4AF37]/60 hover:shadow-lg transition-all">
                      <div>
                        <div className="aspect-video w-full relative overflow-hidden border-b border-gray-200">
                          <img src={prop.images[0]} alt={prop.title} className="h-full w-full object-cover hover:scale-105 transition-transform duration-500" />
                          <button
                            onClick={() => handleToggleFavorite(prop.id)}
                            className={`absolute top-3 left-3 p-1.5 rounded-full backdrop-blur-sm transition-all cursor-pointer ${
                              isFav ? 'bg-[#D4AF37] text-white' : 'bg-black/50 text-gray-300 hover:text-white'
                            }`}
                          >
                            <Heart className="h-4.5 w-4.5 fill-current" />
                          </button>
                          <button
                            onClick={() => handleToggleCompare(prop)}
                            className={`absolute top-3 right-3 p-1.5 rounded-full backdrop-blur-sm transition-all cursor-pointer ${
                              isComp ? 'bg-[#D4AF37] text-white' : 'bg-black/50 text-gray-300 hover:text-white'
                            }`}
                            title="Add to compare"
                          >
                            <Scale className="h-4.5 w-4.5" />
                          </button>
                        </div>
                        
                        <div className="p-4 space-y-1">
                          <span className="text-[9px] uppercase font-bold text-[#D4AF37] tracking-wider">{prop.property_type}</span>
                          <h4 className="font-sans font-bold text-[#0A0A0A] text-sm truncate">{prop.title}</h4>
                          <div className="flex items-center text-xs text-gray-500">
                            <MapPin className="h-3 w-3 text-[#D4AF37] mr-1" />
                            <span className="truncate">{prop.location}</span>
                          </div>
                          
                          {prop.specifications.bedrooms && (
                            <div className="text-[10px] text-gray-500 font-mono pt-1">
                              {prop.specifications.bedrooms} Bed • {prop.specifications.bathrooms} Bath • {prop.specifications.area}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="p-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
                        <span className="text-gray-800 font-mono font-bold text-xs">₦{prop.price.toLocaleString('en-NG')}</span>
                        <button
                          onClick={() => setSelectedProperty(prop)}
                          className="bg-transparent border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-white text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded transition-all cursor-pointer"
                        >
                          View Details
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 3. SERVICES TAB */}
        {activeTab === 'services' && (
          <div className="max-w-4xl mx-auto px-4 pt-28 pb-12 sm:pt-32 space-y-12">
            <div className="text-center space-y-2">
              <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase block">Our Specializations</span>
              <h2 className="font-sans font-bold text-[#0A0A0A] text-2xl uppercase tracking-wider">Bespoke Real Estate Services</h2>
              <p className="text-xs text-gray-500 max-w-md mx-auto">Providing luxury, secure land acquisitions and real estate consulting.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-left">
              <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-3 hover:shadow-md transition-all">
                <h4 className="font-sans font-bold text-[#0A0A0A] text-sm uppercase">1. Luxury Sales & Acquisitions</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  We specialize in high-end duplexes, fully finished smart apartments, and elite commercial spaces across prime sectors of Lagos and Abuja.
                </p>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-3 hover:shadow-md transition-all">
                <h4 className="font-sans font-bold text-[#0A0A0A] text-sm uppercase">2. Secured Land Banking</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Strategic agricultural and commercial layout land banking, offering up to 45%+ compound yearly appreciation on verified legal title certificates.
                </p>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-3 hover:shadow-md transition-all">
                <h4 className="font-sans font-bold text-[#0A0A0A] text-sm uppercase">3. Dedicated Diaspora Handover</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Complete representation for offshore investors. Includes legal allocations escrow custody, instant digital documentation, and site video streaming.
                </p>
              </div>

              <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-3 hover:shadow-md transition-all">
                <h4 className="font-sans font-bold text-[#0A0A0A] text-sm uppercase">4. Property Management</h4>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Professional estate management, facility monitoring, gym maintenance, power grids maintenance, and security protocols monitoring.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 4. ABOUT TAB */}
        {activeTab === 'about' && (
          <div className="max-w-3xl mx-auto px-4 pt-28 pb-12 sm:pt-32 space-y-12 text-left">
            <div className="text-center space-y-2">
              <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase block">Our Heritage</span>
              <h2 className="font-sans font-bold text-[#0A0A0A] text-2xl uppercase tracking-wider">About Kristy Homes</h2>
              <p className="text-xs text-gray-500">Crafting elite spaces and establishing transactions trust since 2018.</p>
            </div>

            <div className="space-y-6 text-xs text-gray-650 leading-relaxed">
              <p>
                Kristy Homes is Nigeria's premier, security-first luxury real estate and land banking development company. Formed with a singular mandate of eliminating property transaction hazards, we provide pristine, legal title-backed property options for local and diaspora investors.
              </p>
              <p>
                Headquartered in Lekki Phase 1, Lagos, with key district offices in Maitama, Abuja, our portfolios represent outstanding architectural craftsmanship, premium materials execution, and robust smart-home amenities.
              </p>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4 shadow-sm">
              <h4 className="font-sans font-bold text-[#0A0A0A] text-xs uppercase tracking-wider border-b border-gray-200 pb-2">
                Executive Locations
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <span className="text-[#D4AF37] font-sans font-bold block mb-1">Lagos Head Office</span>
                  <p className="text-gray-600">Plot 12, Admiralty Way, Lekki Phase 1, Lagos, Nigeria.</p>
                </div>
                <div>
                  <span className="text-[#D4AF37] font-sans font-bold block mb-1">Abuja Branch Office</span>
                  <p className="text-gray-600">Kristy Plaza, Gana Street, Maitama District, Abuja.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. BLOG TAB */}
        {activeTab === 'blog' && (
          <div className="max-w-4xl mx-auto px-4 pt-28 pb-12 sm:pt-32 space-y-10">
            <div className="text-left space-y-1">
              <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase block">Property News</span>
              <h2 className="font-sans font-bold text-[#0A0A0A] text-2xl uppercase tracking-wider">Advisory & Market Insights</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {BLOG_POSTS.map((post) => (
                <div key={post.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden text-left flex flex-col justify-between hover:shadow-md transition-all">
                  <div>
                    <img src={post.image} alt={post.title} className="aspect-video w-full object-cover border-b border-gray-200" />
                    <div className="p-4 space-y-2">
                      <span className="text-[9px] uppercase font-bold text-[#D4AF37] font-mono tracking-wider">{post.category}</span>
                      <h4 className="font-sans font-bold text-[#0A0A0A] text-xs sm:text-sm line-clamp-2">{post.title}</h4>
                      <p className="text-[11px] text-gray-500">By Admin • {new Date(post.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. CONTACT TAB */}
        {activeTab === 'contact' && (
          <div className="max-w-5xl mx-auto px-4 pt-28 pb-12 sm:pt-32 space-y-12">
            <div className="text-center space-y-2">
              <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase block">Direct Channels</span>
              <h2 className="font-sans font-bold text-[#0A0A0A] text-2xl uppercase tracking-wider">Connect With Us</h2>
              <p className="text-xs text-gray-500">Our concierge team is available 24/7 for support and document reviews.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
              {/* Form column */}
              <div className="lg:col-span-7 bg-white border border-gray-200 rounded-lg p-6 shadow-sm">
                <h4 className="font-sans font-bold text-[#0A0A0A] text-xs uppercase tracking-wider border-b border-gray-200 pb-3 mb-4">
                  Send Instant Inquiry
                </h4>
                {contactSubmitted ? (
                  <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-5 text-center text-emerald-700 text-xs font-semibold">
                    Thank you! Your message has been received. Our senior property manager will call you shortly.
                  </div>
                ) : (
                  <form onSubmit={handleContactSubmit} className="space-y-4 text-xs text-gray-700">
                    <div>
                      <label className="block text-gray-600 font-bold mb-1">Your Full Name</label>
                      <input
                        type="text"
                        required
                        value={contactName}
                        onChange={(e) => setContactName(e.target.value)}
                        className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-gray-600 font-bold mb-1">Email</label>
                        <input
                          type="email"
                          required
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 font-bold mb-1">WhatsApp / Phone</label>
                        <input
                          type="tel"
                          required
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-gray-600 font-bold mb-1">Inquiry Details</label>
                      <textarea
                        rows={4}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white py-2.5 rounded font-sans font-bold text-xs uppercase tracking-widest mt-4 cursor-pointer"
                    >
                      Dispatch Message
                    </button>
                  </form>
                )}
              </div>

              {/* FAQ and Contact info column */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-3 shadow-sm">
                  <h4 className="text-[#0A0A0A] text-xs font-bold uppercase tracking-wider border-b border-gray-200 pb-2">
                    Contact Channels
                  </h4>
                  <div className="space-y-3 text-xs font-mono text-gray-600">
                    <div className="flex items-center space-x-2">
                      <Phone className="h-4 w-4 text-[#D4AF37]" />
                      <span>+234 812 345 6789</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-[#D4AF37]" />
                      <span>advisors@kristyhomes.com</span>
                    </div>
                  </div>
                </div>

                {/* FAQ Accordions */}
                <div className="space-y-3">
                  <h4 className="text-[#0A0A0A] text-xs font-bold uppercase tracking-wider border-b border-gray-200 pb-2">
                    Frequently Asked Questions
                  </h4>

                  {[
                    { q: "How can Diaspora Nigerians securely purchase?", a: "We specialize in secure diaspora client portfolios. Run live virtual walkthrough inspections with our verified senior managers, complete checkout via secure Paystack processing, and receive certified legal digital titles instantly." },
                    { q: "Are title documents verified by state governments?", a: "Absolutely. All our listed homes and lands carry clean Certificate of Occupancy (C of O), Governor's Consent, or pristine Gazettes fully verified at Lagos Land Registry (Alausa) or Abuja AGIS offices." }
                  ].map((faq, idx) => (
                    <div key={idx} className="bg-white border border-gray-200 rounded-lg shadow-sm">
                      <button
                        onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                        className="w-full text-left p-3.5 text-xs text-gray-800 font-semibold flex items-center justify-between cursor-pointer"
                      >
                        <span>{faq.q}</span>
                        <span>{activeFaq === idx ? '-' : '+'}</span>
                      </button>
                      {activeFaq === idx && (
                        <div className="p-3.5 pt-0 text-xs text-gray-500 border-t border-gray-200 leading-relaxed">
                          {faq.a}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 7. ADMIN TAB */}
        {activeTab === 'admin' && (
          <div className="max-w-6xl mx-auto px-4 pt-28 pb-12 sm:pt-32">
            {!isAdminLoggedIn ? (
              <div className="bg-white border border-gray-200 rounded-lg max-w-sm mx-auto p-8 relative shadow-2xl">
                <div className="absolute top-0 left-0 right-0 h-1 bg-[#D4AF37]" />
                <div className="text-center mb-6">
                  <ShieldCheck className="h-8 w-8 text-[#D4AF37] mx-auto mb-2 animate-pulse" />
                  <h3 className="font-sans font-bold text-[#0A0A0A] text-sm uppercase tracking-wider">Admin Staff Authentication</h3>
                  <p className="text-[10px] text-gray-500 mt-1">Provide credential keys to log into database.</p>
                </div>

                <form onSubmit={handleAdminAuth} className="space-y-4 text-xs text-gray-700">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Username</label>
                    <input
                      type="text"
                      required
                      placeholder="kristy"
                      value={adminUser}
                      onChange={(e) => setAdminUser(e.target.value)}
                      className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={adminPass}
                      onChange={(e) => setAdminPass(e.target.value)}
                      className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white py-2.5 rounded font-sans font-bold text-xs uppercase tracking-widest mt-6 cursor-pointer"
                  >
                    Authorize Login
                  </button>
                </form>

                <div className="bg-gray-50 border border-gray-200 rounded p-3 mt-6 text-[9px] text-gray-500 font-mono text-center">
                  <span>Demo Credentials: kristy / kristy1234</span>
                </div>
              </div>
            ) : (
              <AdminDashboard onPropertyChange={loadProperties} />
            )}
          </div>
        )}

        {/* 8. ACCOUNT TAB */}
        {activeTab === 'account' && (
          <UserAccount
            savedProperties={savedPropertiesList}
            onRemoveFavorite={handleToggleFavorite}
            onViewDetails={(prop) => setSelectedProperty(prop)}
            onLoginStateChange={handleUserLogin}
            userEmail={userEmail}
          />
        )}
      </main>

      {/* Footer Area */}
      <Footer setCurrentPage={(tab) => {
        setActiveTab(tab as any);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }} />

      {/* Floating Property Comparison Bar */}
      {compareList.length > 0 && (
        <div className="fixed bottom-6 left-6 z-30 font-sans">
          <button
            onClick={() => setIsCompareOpen(true)}
            className="bg-[#D4AF37] text-black font-semibold text-xs px-4 py-3 rounded-full flex items-center space-x-2 shadow-2xl border border-black cursor-pointer animate-pulse-subtle"
          >
            <Scale className="h-4.5 w-4.5" />
            <span>Compare Properties ({compareList.length})</span>
          </button>
        </div>
      )}

      {/* Modals & Popups Overlays */}

      {/* Comparison Tool Modal */}
      {isCompareOpen && (
        <PropertyCompare
          properties={compareList}
          onRemove={handleRemoveCompare}
          onClose={() => setIsCompareOpen(false)}
          onBuyNow={(prop) => {
            setIsCompareOpen(false);
            setCheckoutProperty(prop);
          }}
          onViewDetails={(prop) => {
            setIsCompareOpen(false);
            setSelectedProperty(prop);
          }}
        />
      )}

      {/* Property Details Modal */}
      {selectedProperty && (
        <PropertyDetailsModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          onToggleFavorite={handleToggleFavorite}
          isFavorite={favorites.includes(selectedProperty.id)}
          onToggleCompare={handleToggleCompare}
          isInCompare={compareList.some(item => item.id === selectedProperty.id)}
          onBuyNow={(prop) => {
            setSelectedProperty(null);
            setCheckoutProperty(prop);
          }}
          similarProperties={properties.filter(p => p.property_type === selectedProperty.property_type && p.id !== selectedProperty.id)}
          onSelectProperty={(prop) => setSelectedProperty(prop)}
        />
      )}

      {/* Integrated Paystack Simulated Gateway Checkout */}
      {checkoutProperty && (
        <PaystackModal
          property={checkoutProperty}
          onClose={() => setCheckoutProperty(null)}
          onPaymentSuccess={() => {
            loadProperties();
          }}
        />
      )}

      {/* Floating Concierge Chat Widget */}
      <LiveChatWidget />

      {/* Floating WhatsApp Quick Connect Button */}
      <a
        href="https://wa.link/u8sq52"
        target="_blank"
        rel="noopener noreferrer"
        id="whatsapp-floating-button"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] hover:bg-[#20ba56] text-white p-4 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 group border-2 border-white"
        title="Chat on WhatsApp"
      >
        <MessageCircle className="h-6 w-6" />
        <span className="max-w-0 overflow-hidden group-hover:max-w-xs group-hover:ml-2 transition-all duration-300 text-xs font-bold uppercase tracking-wider whitespace-nowrap">
          WhatsApp Us
        </span>
      </a>

    </div>
  );
}
