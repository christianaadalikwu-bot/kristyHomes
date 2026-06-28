import React, { useState } from 'react';
import { Calendar, Clock, Video, MapPin, CheckCircle, ShieldCheck, RefreshCw } from 'lucide-react';
import { Property, Inspection } from '../types';

interface InspectionBookingProps {
  property: Property;
  onSuccess?: (booking: Inspection) => void;
  onClose?: () => void;
}

export default function InspectionBooking({ property, onSuccess, onClose }: InspectionBookingProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('11:00');
  const [type, setType] = useState<'Physical' | 'Virtual'>('Physical');
  const [booked, setBooked] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('/api/inspections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: name,
          email,
          phone,
          property_id: property.id,
          property_title: property.title,
          date,
          time
        })
      });

      const data = await response.json();
      if (response.ok) {
        setBooked(true);
        if (onSuccess) {
          onSuccess(data);
        }
      } else {
        alert("Booking failed. Please try again.");
      }
    } catch (err) {
      console.error(err);
      alert("Network error booking your inspection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-[#121212] border border-gray-800 rounded-lg p-5 font-sans">
      {!booked ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex items-center space-x-2.5 mb-4">
            <Calendar className="h-5 w-5 text-[#D4AF37]" />
            <div>
              <h4 className="font-sans font-bold text-white text-sm uppercase tracking-wider">Book Property Inspection</h4>
              <p className="text-[10px] text-gray-500">Arrange a virtual HD tour or a guided physical site inspection.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mb-3">
            <button
              type="button"
              onClick={() => setType('Physical')}
              className={`py-2 px-3 rounded text-xs font-semibold uppercase tracking-wider transition-all border flex items-center justify-center space-x-1.5 cursor-pointer ${
                type === 'Physical'
                  ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]'
                  : 'bg-black text-gray-400 border-gray-850 hover:border-gray-700'
              }`}
            >
              <MapPin className="h-3.5 w-3.5" />
              <span>Physical Site</span>
            </button>
            <button
              type="button"
              onClick={() => setType('Virtual')}
              className={`py-2 px-3 rounded text-xs font-semibold uppercase tracking-wider transition-all border flex items-center justify-center space-x-1.5 cursor-pointer ${
                type === 'Virtual'
                  ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]'
                  : 'bg-black text-gray-400 border-gray-850 hover:border-gray-700'
              }`}
            >
              <Video className="h-3.5 w-3.5" />
              <span>Virtual HD Tour</span>
            </button>
          </div>

          <div className="space-y-3 text-xs text-gray-300">
            <div>
              <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Full Name</label>
              <input
                type="text"
                required
                placeholder="Dr. Charles Ogundipe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-1.5 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="charles@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-1.5 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">WhatsApp / Phone</label>
                <input
                  type="tel"
                  required
                  placeholder="+234 812 345 6789"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-1.5 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 flex items-center space-x-1">
                  <Calendar className="h-3 w-3 text-[#D4AF37]" />
                  <span>Preferred Date</span>
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-1.5 focus:outline-none text-white text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 flex items-center space-x-1">
                  <Clock className="h-3 w-3 text-[#D4AF37]" />
                  <span>Preferred Time</span>
                </label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-1.5 focus:outline-none text-white text-xs"
                >
                  <option value="09:00">09:00 AM</option>
                  <option value="11:00">11:00 AM</option>
                  <option value="13:00">01:00 PM</option>
                  <option value="15:00">03:00 PM</option>
                  <option value="17:00">05:00 PM</option>
                </select>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black font-sans font-bold text-xs uppercase tracking-wider py-2.5 rounded transition-all cursor-pointer flex items-center justify-center space-x-1.5"
          >
            {loading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <span>Schedule Inspection</span>
            )}
          </button>
        </form>
      ) : (
        <div className="py-6 text-center space-y-4">
          <div className="h-12 w-12 bg-green-950/40 text-green-400 border border-green-900 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <h4 className="text-white font-bold text-sm uppercase">Inspection Slotted!</h4>
            <p className="text-xs text-gray-400 mt-2 max-w-xs mx-auto leading-relaxed">
              We have booked your {type.toLowerCase()} tour on <strong>{date}</strong> at <strong>{time}</strong>. An agent will contact you via WhatsApp shortly to finalize connection details.
            </p>
          </div>
          <div className="flex items-center justify-center space-x-1.5 text-[9px] text-gray-500 pt-2 border-t border-gray-900">
            <ShieldCheck className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span>Kristy Homes Protection Assured</span>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-[#D4AF37] hover:underline text-xs font-semibold block mx-auto pt-2 cursor-pointer"
            >
              Close
            </button>
          )}
        </div>
      )}
    </div>
  );
}
