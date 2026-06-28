import React, { useState } from 'react';
import { X, Heart, Scale, ShieldAlert, MapPin, Building2, User, Mail, Phone, Bookmark, Send, Calendar } from 'lucide-react';
import { Property, Inquiry } from '../types';
import MortgageCalculator from './MortgageCalculator';
import CurrencyConverter from './CurrencyConverter';
import InspectionBooking from './InspectionBooking';

interface PropertyDetailsModalProps {
  property: Property;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  isFavorite: boolean;
  onToggleCompare: (prop: Property) => void;
  isInCompare: boolean;
  onBuyNow: (prop: Property) => void;
  similarProperties: Property[];
  onSelectProperty: (prop: Property) => void;
}

export default function PropertyDetailsModal({
  property,
  onClose,
  onToggleFavorite,
  isFavorite,
  onToggleCompare,
  isInCompare,
  onBuyNow,
  similarProperties,
  onSelectProperty,
}: PropertyDetailsModalProps) {
  const [activeImage, setActiveImage] = useState(property.images[0]);
  const [inqName, setInqName] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqMsg, setInqMsg] = useState(`Hello, I am highly interested in "${property.title}" and would like to receive legal document summaries.`);
  const [inqSent, setInqSent] = useState(false);

  const handleInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: inqName,
          email: inqEmail,
          phone: inqPhone,
          message: inqMsg,
          property_id: property.id,
          property_title: property.title
        })
      });

      if (response.ok) {
        setInqSent(true);
        setInqName('');
        setInqEmail('');
        setInqPhone('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/90 backdrop-blur-sm flex justify-center p-4">
      <div className="bg-[#0A0A0A] border border-gray-850 rounded-lg max-w-5xl w-full max-h-[92vh] overflow-y-auto custom-scrollbar flex flex-col font-sans text-gray-300 relative my-auto">
        
        {/* Sticky Close Header */}
        <div className="sticky top-0 bg-[#0A0A0A]/95 backdrop-blur-sm z-10 px-6 py-4 border-b border-gray-850 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase border border-[#D4AF37]/30 px-2.5 py-1 rounded">
              Kristy Prime Asset
            </span>
            <span className="text-xs text-gray-500 font-mono">Ref ID: {property.id}</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-900 transition-colors cursor-pointer">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-8">
          
          {/* Main Visual Presentation Gallery */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Gallery Images column */}
            <div className="lg:col-span-7 space-y-3">
              <div className="aspect-video w-full rounded overflow-hidden border border-gray-850 bg-black">
                <img src={activeImage} alt={property.title} className="h-full w-full object-cover transition-all duration-300 hover:scale-105" />
              </div>
              <div className="flex gap-2 overflow-x-auto pb-1 max-w-full">
                {property.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`h-14 w-20 shrink-0 rounded overflow-hidden border transition-all cursor-pointer ${
                      activeImage === img ? 'border-[#D4AF37] opacity-100 ring-1 ring-[#D4AF37]' : 'border-gray-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Buying Action column */}
            <div className="lg:col-span-5 bg-[#121212] border border-gray-850 rounded p-5 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="bg-[#D4AF37]/10 text-[#D4AF37] px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider inline-block">
                    {property.property_type}
                  </span>
                  <h3 className="font-sans font-bold text-white text-base sm:text-lg">{property.title}</h3>
                  <div className="flex items-center text-xs text-gray-500 font-medium">
                    <MapPin className="h-3.5 w-3.5 text-[#D4AF37] mr-1 shrink-0" />
                    <span>{property.location}</span>
                  </div>
                </div>

                <div className="border-t border-b border-gray-950 py-3 flex justify-between items-center bg-black/10 px-3 rounded">
                  <div>
                    <span className="text-[10px] uppercase text-gray-500 font-bold block">Settlement Price</span>
                    <span className="text-[#D4AF37] font-sans font-extrabold text-lg sm:text-xl font-mono">
                      ₦{property.price.toLocaleString('en-NG')}
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                    property.status === 'Available' ? 'bg-emerald-950/40 text-emerald-400 border-emerald-900/50 animate-pulse' : 'bg-red-950/40 text-red-400 border-red-900/50'
                  }`}>
                    {property.status === 'Available' ? 'Available' : 'Sold Out'}
                  </span>
                </div>

                {/* specifications details */}
                <div className="grid grid-cols-3 gap-2.5 text-center bg-black/40 border border-gray-900 rounded p-3">
                  <div>
                    <span className="text-[9px] text-gray-500 block uppercase font-bold">Land Area</span>
                    <span className="text-white text-xs font-semibold">{property.specifications.area}</span>
                  </div>
                  {property.specifications.bedrooms && (
                    <>
                      <div>
                        <span className="text-[9px] text-gray-500 block uppercase font-bold">Bedrooms</span>
                        <span className="text-white text-xs font-semibold">{property.specifications.bedrooms} Beds</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-500 block uppercase font-bold">Bathrooms</span>
                        <span className="text-white text-xs font-semibold">{property.specifications.bathrooms} Baths</span>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* Favorites, Compare, Buy Actions */}
              <div className="space-y-2 mt-6">
                {property.status === 'Available' ? (
                  <button
                    onClick={() => onBuyNow(property)}
                    className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black py-2.5 rounded font-sans font-bold text-xs uppercase tracking-widest transition-colors cursor-pointer text-center block shadow-lg hover:shadow-[#D4AF37]/10"
                  >
                    Instant Purchase
                  </button>
                ) : (
                  <div className="w-full bg-red-950/25 border border-red-900/40 text-red-400 text-center py-2.5 rounded text-xs uppercase tracking-wider select-none font-bold">
                    Property Sold Out
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={() => onToggleFavorite(property.id)}
                    className={`py-2 border rounded text-xs font-semibold uppercase tracking-wider flex items-center justify-center space-x-1.5 cursor-pointer transition-colors ${
                      isFavorite
                        ? 'bg-[#D4AF37]/10 border-[#D4AF37] text-[#D4AF37]'
                        : 'border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white'
                    }`}
                  >
                    <Heart className="h-4 w-4 shrink-0" />
                    <span>{isFavorite ? 'Saved' : 'Save'}</span>
                  </button>
                  <button
                    onClick={() => onToggleCompare(property)}
                    className={`py-2 border rounded text-xs font-semibold uppercase tracking-wider flex items-center justify-center space-x-1.5 cursor-pointer transition-colors ${
                      isInCompare
                        ? 'bg-[#D4AF37]/10 border-[#D4AF37] text-[#D4AF37]'
                        : 'border-gray-800 text-gray-400 hover:border-gray-700 hover:text-white'
                    }`}
                  >
                    <Scale className="h-4 w-4 shrink-0" />
                    <span>{isInCompare ? 'Comparing' : 'Compare'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Description, Facilities, Landmarks */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
            
            {/* Left Content column */}
            <div className="lg:col-span-8 space-y-8 text-left">
              <div className="space-y-3">
                <h4 className="text-white text-sm font-bold uppercase tracking-wider border-l-2 border-[#D4AF37] pl-3">
                  Asset Overview
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed whitespace-pre-wrap">
                  {property.description}
                </p>
              </div>

              {/* Facilities Grid */}
              <div className="space-y-3">
                <h4 className="text-white text-sm font-bold uppercase tracking-wider border-l-2 border-[#D4AF37] pl-3">
                  Premium Facilities Included
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {property.facilities.map((fac, idx) => (
                    <div key={idx} className="bg-[#121212] border border-gray-900 rounded px-3 py-2 text-xs flex items-center space-x-2">
                      <span className="h-1.5 w-1.5 bg-[#D4AF37] rounded-full inline-block shrink-0" />
                      <span className="text-gray-300">{fac}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Nearby Landmarks */}
              <div className="space-y-3">
                <h4 className="text-white text-sm font-bold uppercase tracking-wider border-l-2 border-[#D4AF37] pl-3">
                  Notable Nearby Landmarks
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {property.landmarks.map((l, idx) => (
                    <div key={idx} className="bg-[#121212] border border-gray-900 rounded p-3 text-xs flex items-center space-x-3">
                      <MapPin className="h-4 w-4 text-[#D4AF37] shrink-0" />
                      <span className="text-gray-300 font-medium">{l}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Embedded Calculator widget */}
              <MortgageCalculator initialPrice={property.price} />

              {/* Currency Converter */}
              <CurrencyConverter nairaAmount={property.price} />
            </div>

            {/* Right Booking/Inquiry Column */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* Agent card */}
              <div className="bg-[#121212] border border-gray-850 rounded p-5 space-y-4 text-left">
                <h4 className="text-white text-xs font-bold uppercase tracking-wider border-b border-gray-800 pb-2">
                  Assigned Listing Agent
                </h4>
                <div className="flex items-center space-x-3">
                  <img src={property.agent.avatar} alt={property.agent.name} className="h-12 w-12 rounded-full object-cover border border-gray-800" />
                  <div>
                    <h5 className="font-bold text-white text-xs">{property.agent.name}</h5>
                    <span className="text-[10px] text-gray-500">Kristy Senior Advisor</span>
                  </div>
                </div>
                <div className="space-y-2.5 pt-3 border-t border-gray-950 text-[11px] text-gray-400">
                  <div className="flex items-center space-x-2">
                    <Phone className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                    <span>{property.agent.phone}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Mail className="h-3.5 w-3.5 text-[#D4AF37] shrink-0" />
                    <span>{property.agent.email}</span>
                  </div>
                </div>
              </div>

              {/* Interactive Inspection Portal */}
              <InspectionBooking property={property} />

              {/* Inquiry Form */}
              <div className="bg-[#121212] border border-gray-850 rounded p-5 space-y-4 text-left">
                <h4 className="text-white text-xs font-bold uppercase tracking-wider border-b border-gray-800 pb-2">
                  Direct Listing Inquiry
                </h4>
                {inqSent ? (
                  <div className="bg-emerald-950/20 border border-emerald-900/50 rounded p-4 text-center text-emerald-400 text-xs">
                    Inquiry submitted! An advisor will call you within 15 minutes.
                  </div>
                ) : (
                  <form onSubmit={handleInquiry} className="space-y-3 text-xs">
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold uppercase mb-0.5">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={inqName}
                        onChange={(e) => setInqName(e.target.value)}
                        className="w-full bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-1.5 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold uppercase mb-0.5">Email</label>
                      <input
                        type="email"
                        required
                        placeholder="john@example.com"
                        value={inqEmail}
                        onChange={(e) => setInqEmail(e.target.value)}
                        className="w-full bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-1.5 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] text-gray-500 font-bold uppercase mb-0.5">Inquiry Message</label>
                      <textarea
                        rows={3}
                        required
                        value={inqMsg}
                        onChange={(e) => setInqMsg(e.target.value)}
                        className="w-full bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-1.5 focus:outline-none resize-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full bg-transparent border border-[#D4AF37] text-[#D4AF37] hover:bg-[#D4AF37] hover:text-black py-2 rounded text-xs font-bold uppercase transition-all cursor-pointer"
                    >
                      Send Message
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Similar Properties */}
          {similarProperties.length > 0 && (
            <div className="pt-8 border-t border-gray-900 text-left">
              <h4 className="text-white text-sm font-bold uppercase tracking-wider mb-6 border-l-2 border-[#D4AF37] pl-3">
                Similar High-Yield Asset Listings
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                {similarProperties.map((prop) => (
                  <div
                    key={prop.id}
                    onClick={() => {
                      onSelectProperty(prop);
                      setActiveImage(prop.images[0]);
                      document.querySelector('.overflow-y-auto')?.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="bg-[#121212] border border-gray-900 rounded overflow-hidden cursor-pointer hover:border-[#D4AF37]/50 transition-all flex flex-col justify-between"
                  >
                    <div className="aspect-video w-full overflow-hidden">
                      <img src={prop.images[0]} alt="" className="h-full w-full object-cover" />
                    </div>
                    <div className="p-4 space-y-1">
                      <span className="text-[9px] uppercase font-bold text-[#D4AF37] tracking-wider">{prop.property_type}</span>
                      <h5 className="font-bold text-white text-xs truncate">{prop.title}</h5>
                      <p className="text-gray-500 text-[9px] font-mono">{prop.location}</p>
                      <p className="text-[#D4AF37] font-bold text-xs mt-1">₦{prop.price.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
