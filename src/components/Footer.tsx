import React, { useState } from 'react';
import { Mail, Phone, MapPin, Facebook, Instagram, Twitter, Linkedin, Send, ShieldCheck } from 'lucide-react';

interface FooterProps {
  setCurrentPage: (page: string) => void;
}

export default function Footer({ setCurrentPage }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  const handleLinkClick = (id: string) => {
    setCurrentPage(id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="main-footer" className="bg-gray-50 border-t border-gray-200 text-gray-600 font-sans">
      {/* Top Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand Info */}
          <div className="space-y-6">
            <span className="font-sans font-bold text-2xl tracking-widest text-[#0A0A0A] block">
              KRISTY <span className="text-[#D4AF37]">HOMES</span>
            </span>
            <p className="text-sm leading-relaxed text-gray-500">
              Kristy Homes is Nigeria's premier luxury real estate and land investment firm. We deliver verified, premium properties with absolute legal backing and exceptional capital returns for investors locally and in the diaspora.
            </p>
            <div className="flex space-x-4">
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-200 text-gray-700 rounded hover:text-[#D4AF37] hover:bg-gray-300 transition-colors">
                <Facebook className="h-4 w-4" />
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-200 text-gray-700 rounded hover:text-[#D4AF37] hover:bg-gray-300 transition-colors">
                <Instagram className="h-4 w-4" />
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-200 text-gray-700 rounded hover:text-[#D4AF37] hover:bg-gray-300 transition-colors">
                <Twitter className="h-4 w-4" />
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-gray-200 text-gray-700 rounded hover:text-[#D4AF37] hover:bg-gray-300 transition-colors">
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-sans font-semibold text-[#0A0A0A] uppercase tracking-wider text-sm mb-6 border-l-2 border-[#D4AF37] pl-3">
              Quick Links
            </h3>
            <ul className="space-y-3.5 text-sm">
              <li>
                <button onClick={() => handleLinkClick('home')} className="hover:text-[#D4AF37] text-gray-600 transition-colors cursor-pointer">Home</button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('properties')} className="hover:text-[#D4AF37] text-gray-600 transition-colors cursor-pointer">Browse Properties</button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('services')} className="hover:text-[#D4AF37] text-gray-600 transition-colors cursor-pointer">Our Services</button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('about')} className="hover:text-[#D4AF37] text-gray-600 transition-colors cursor-pointer">About Company</button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('blog')} className="hover:text-[#D4AF37] text-gray-600 transition-colors cursor-pointer">Articles & Blogs</button>
              </li>
              <li>
                <button onClick={() => handleLinkClick('contact')} className="hover:text-[#D4AF37] text-gray-600 transition-colors cursor-pointer">Contact Support</button>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="space-y-5">
            <h3 className="font-sans font-semibold text-[#0A0A0A] uppercase tracking-wider text-sm mb-1 border-l-2 border-[#D4AF37] pl-3">
              Office Locations
            </h3>
            <div className="space-y-4 text-sm text-gray-600">
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-gray-800 block text-xs uppercase">Lagos HQ:</strong>
                  <span>Plot 12, Admiralty Way, Lekki Phase 1, Lagos, Nigeria</span>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <MapPin className="h-5 w-5 text-[#D4AF37] shrink-0 mt-0.5" />
                <div>
                  <strong className="text-gray-800 block text-xs uppercase">Abuja Branch:</strong>
                  <span>45 Maitama Avenue, Maitama District, Abuja, Nigeria</span>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-[#D4AF37] shrink-0" />
                <span>+234 (0) 812 345 6789</span>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-[#D4AF37] shrink-0" />
                <span>info@kristyhomes.com</span>
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div className="space-y-6">
            <h3 className="font-sans font-semibold text-[#0A0A0A] uppercase tracking-wider text-sm mb-1 border-l-2 border-[#D4AF37] pl-3">
              Newsletter
            </h3>
            <p className="text-sm text-gray-500">
              Subscribe to get exclusive high-yield listings, market reports, and property investment guides.
            </p>
            {subscribed ? (
              <div className="bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] p-3 rounded text-xs flex items-center space-x-2">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Thank you! You have been subscribed successfully.</span>
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="email"
                  placeholder="Your Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white border border-gray-300 px-3 py-2 text-xs rounded text-gray-800 focus:outline-none focus:border-[#D4AF37] flex-grow"
                  required
                />
                <button
                  type="submit"
                  className="bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-[#0A0A0A] px-4 py-2 rounded text-xs font-semibold flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <span>Join</span>
                  <Send className="h-3 w-3" />
                </button>
              </form>
            )}
            <div className="flex items-center space-x-2 text-xs text-gray-400 border-t border-gray-200 pt-4">
              <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
              <span>We never spam or sell your personal details.</span>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="border-t border-gray-200 mt-16 pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-gray-500 space-y-4 md:space-y-0">
          <p>© 2026 Kristy Homes Limited. All rights reserved.</p>
          <div className="flex space-x-6">
            <a href="#" className="hover:text-[#D4AF37] text-gray-500 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-[#D4AF37] text-gray-500 transition-colors">Terms & Conditions</a>
            <button onClick={() => handleLinkClick('admin')} className="hover:text-[#D4AF37] text-gray-500 transition-colors cursor-pointer">Admin Login</button>
          </div>
        </div>
      </div>
    </footer>
  );
}
