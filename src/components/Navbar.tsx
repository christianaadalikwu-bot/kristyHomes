import { useState, useEffect } from 'react';
import { Menu, X, Heart, Scale, Phone, User, Settings } from 'lucide-react';
import { Property } from '../types';

interface NavbarProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  savedCount: number;
  compareCount: number;
  onOpenCompare: () => void;
  onOpenSaved: () => void;
  isAuthenticated: boolean;
  onLogout: () => void;
}

export default function Navbar({
  currentPage,
  setCurrentPage,
  savedCount,
  compareCount,
  onOpenCompare,
  onOpenSaved,
  isAuthenticated,
  onLogout
}: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { name: 'Home', id: 'home' },
    { name: 'Properties', id: 'properties' },
    { name: 'Services', id: 'services' },
    { name: 'About Us', id: 'about' },
    { name: 'Blog', id: 'blog' },
    { name: 'Contact Us', id: 'contact' },
  ];

  const handleNavClick = (id: string) => {
    setCurrentPage(id);
    setIsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav
      id="main-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-gray-200 py-3 shadow-sm'
          : 'bg-white/90 backdrop-blur-md border-b border-gray-100 py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={() => handleNavClick('home')}>
            <span className="font-sans font-bold text-xl sm:text-2xl tracking-widest text-[#0A0A0A]">
              KRISTY <span className="text-[#D4AF37]">HOMES</span>
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`font-sans font-medium text-sm tracking-wider uppercase transition-colors duration-200 cursor-pointer ${
                  currentPage === item.id
                    ? 'text-[#D4AF37]'
                    : 'text-gray-700 hover:text-[#D4AF37]'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="hidden lg:flex items-center space-x-5">
            {/* Saved shortcut */}
            <button
              onClick={onOpenSaved}
              className="relative p-2 text-gray-700 hover:text-[#D4AF37] transition-colors cursor-pointer"
              title="Saved Properties"
            >
              <Heart className="h-5 w-5" />
              {savedCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-white bg-[#D4AF37] rounded-full">
                  {savedCount}
                </span>
              )}
            </button>

            {/* Compare shortcut */}
            <button
              onClick={onOpenCompare}
              className="relative p-2 text-gray-700 hover:text-[#D4AF37] transition-colors cursor-pointer"
              title="Compare Properties"
            >
              <Scale className="h-5 w-5" />
              {compareCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-white bg-[#D4AF37] rounded-full">
                  {compareCount}
                </span>
              )}
            </button>

            {/* Auth / Account button */}
            <button
              onClick={() => handleNavClick('account')}
              className={`flex items-center space-x-1.5 text-xs tracking-wider uppercase font-medium border px-4 py-2 rounded transition-all duration-300 cursor-pointer ${
                currentPage === 'account'
                  ? 'border-[#D4AF37] bg-[#D4AF37] text-white'
                  : 'border-gray-300 text-gray-700 hover:border-[#D4AF37] hover:text-[#D4AF37]'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>{isAuthenticated ? 'Account' : 'Sign In'}</span>
            </button>

            {/* Quick Call */}
            <a
              href="tel:+2348123456789"
              className="bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white px-4 py-2 rounded font-sans font-semibold text-xs tracking-wider uppercase flex items-center space-x-1.5 transition-colors"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>Call Us</span>
            </a>
          </div>

          {/* Mobile menu button */}
          <div className="flex lg:hidden items-center space-x-4">
            <button
              onClick={onOpenSaved}
              className="relative p-1 text-gray-700 hover:text-[#D4AF37]"
            >
              <Heart className="h-5 w-5" />
              {savedCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold leading-none text-white bg-[#D4AF37] rounded-full">
                  {savedCount}
                </span>
              )}
            </button>

            <button
              onClick={onOpenCompare}
              className="relative p-1 text-gray-700 hover:text-[#D4AF37]"
            >
              <Scale className="h-5 w-5" />
              {compareCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex items-center justify-center px-1.5 py-0.5 text-[9px] font-bold leading-none text-white bg-[#D4AF37] rounded-full">
                  {compareCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-700 hover:text-[#D4AF37] focus:outline-none p-1"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="lg:hidden bg-white border-b border-gray-200 px-4 pt-2 pb-4 space-y-2 shadow-lg">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium tracking-wider uppercase ${
                currentPage === item.id
                  ? 'bg-[#D4AF37]/10 text-[#D4AF37]'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-[#D4AF37]'
              }`}
            >
              {item.name}
            </button>
          ))}
          <div className="pt-4 border-t border-gray-100 space-y-2">
            <button
              onClick={() => handleNavClick('account')}
              className="w-full bg-transparent border border-[#D4AF37] text-gray-700 px-4 py-2.5 rounded text-sm font-medium tracking-wider uppercase flex items-center justify-center space-x-2"
            >
              <User className="h-4 w-4" />
              <span>{isAuthenticated ? 'My Account' : 'Sign In / Register'}</span>
            </button>

            <a
              href="tel:+2348123456789"
              className="w-full bg-[#D4AF37] text-white px-4 py-2.5 rounded text-sm font-semibold tracking-wider uppercase flex items-center justify-center space-x-2"
            >
              <Phone className="h-4 w-4" />
              <span>Call Agent</span>
            </a>
          </div>
        </div>
      )}
    </nav>
  );
}
