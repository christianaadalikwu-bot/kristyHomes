import React, { useState, useEffect } from 'react';
import { X, Sparkles, BookOpen, ShieldCheck, Mail } from 'lucide-react';

export default function ExitIntentPopup() {
  const [isVisible, setIsVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    // Check if they've already seen or dismissed this in this session
    const dismissed = sessionStorage.getItem('exit_intent_dismissed');
    if (dismissed) return;

    const handleMouseLeave = (e: MouseEvent) => {
      // If cursor leaves the top edge of the window
      if (e.clientY < 5) {
        setIsVisible(true);
      }
    };

    document.addEventListener('mouseleave', handleMouseLeave);
    return () => document.removeEventListener('mouseleave', handleMouseLeave);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem('exit_intent_dismissed', 'true');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
      sessionStorage.setItem('exit_intent_dismissed', 'true');
      setTimeout(() => {
        setIsVisible(false);
      }, 4000);
    }
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-55 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans">
      <div className="bg-[#0A0A0A] border border-[#D4AF37]/40 rounded-lg max-w-md w-full p-6 relative overflow-hidden shadow-2xl text-center">
        {/* Decorative Gold overlay */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-[#D4AF37]" />

        {/* Close Button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 text-gray-500 hover:text-white p-1 rounded-full hover:bg-gray-900 transition-colors cursor-pointer"
        >
          <X className="h-4.5 w-4.5" />
        </button>

        {!submitted ? (
          <div className="space-y-4 pt-2">
            <div className="inline-flex p-2.5 bg-[#D4AF37]/10 text-[#D4AF37] rounded-full border border-[#D4AF37]/20">
              <BookOpen className="h-6 w-6 animate-pulse" />
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase block flex items-center justify-center space-x-1">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Exclusive Diaspora Offer</span>
              </span>
              <h3 className="font-sans font-bold text-white text-lg leading-snug">
                Own the 2026 Lekki & Abuja Land Banking Guide for Free!
              </h3>
              <p className="text-xs text-gray-400 max-w-sm mx-auto leading-relaxed">
                Before you go, secure our highly coveted, premium market prospectus outlining which land blocks are set to appreciate by 45%+ this fiscal year.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-2.5">
              <input
                type="text"
                placeholder="Your Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-2 text-xs text-white w-full focus:outline-none"
                required
              />
              <input
                type="email"
                placeholder="Enter Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-2 text-xs text-white w-full focus:outline-none"
                required
              />
              <button
                type="submit"
                className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black font-sans font-bold text-xs uppercase tracking-widest py-2.5 rounded transition-colors cursor-pointer flex items-center justify-center space-x-1.5 shadow-lg"
              >
                <Mail className="h-4 w-4" />
                <span>Receive Prospectus Instant PDF</span>
              </button>
            </form>

            <div className="flex items-center justify-center space-x-1.5 text-[9px] text-gray-500 pt-1">
              <ShieldCheck className="h-4 w-4 text-[#D4AF37]" />
              <span>We value your inbox. Zero spam, certified security.</span>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-6">
            <div className="inline-flex p-2.5 bg-green-950/40 border border-green-900 text-green-400 rounded-full">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-white font-bold text-base uppercase">Prospectus Dispatched!</h3>
              <p className="text-xs text-gray-400 max-w-xs mx-auto leading-relaxed">
                Check your email inbox, {fullName || 'Valued Client'}. We've sent your <strong>2026 Land Banking Guide</strong>. Welcome to the elite tier of real estate investing.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
