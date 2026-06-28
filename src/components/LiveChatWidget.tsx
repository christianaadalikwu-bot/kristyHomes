import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Shield, User, Bot, HelpCircle } from 'lucide-react';

export default function LiveChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'agent'; text: string; time: string }>>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize with welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          sender: 'agent',
          text: "Welcome to Kristy Homes! 🌟 I am your digital luxury concierge. How can I assist you with your property purchase or land investments in Lekki or Abuja today?",
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  }, []);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping]);

  const faqChips = [
    { label: "Are properties verified?", answer: "Yes, 100%! All our houses and land plots carry pristine titles (Certificate of Occupancy - C of O, Governor's Consent, or Gazette) registered at state secretariats. We guarantee absolute protection against land grabbers." },
    { label: "Do you have flexible installment plans?", answer: "We offer tailored financing and installment payment structures. You can make an initial down-payment of 20-30%, and spread the balance over 6, 12, or 18 months." },
    { label: "How do Diaspora Nigerians buy?", answer: "We specialize in secure diaspora investments. You can browse, compare, run virtual live video inspections, process payments via our integrated Paystack payment gateway, and receive instant digital PDF receipt & C of O allocations safely." },
  ];

  const triggerAgentResponse = (userText: string) => {
    setIsTyping(true);
    
    setTimeout(() => {
      let reply = "Thank you for reaching out! One of our senior property specialists has been alerted and will message you shortly. You can also directly call or WhatsApp us at +234 812 345 6789 for instant support.";
      
      // Match keywords
      const text = userText.toLowerCase();
      if (text.includes('price') || text.includes('cost') || text.includes('much')) {
        reply = "Our properties range from ₦18 Million (for serviced plots of land at Idu, Abuja) to ₦320 Million (for our luxury 5-bedroom smart duplex in Lekki, Lagos). We have options tailored to various budgets!";
      } else if (text.includes('instal') || text.includes('payment') || text.includes('plan')) {
        reply = "Absolutely! We support flexible installment terms. Typically, you make a 20% down-payment and can comfortably spread the rest over up to 18 months.";
      } else if (text.includes('location') || text.includes('where')) {
        reply = "Kristy Homes currently has high-yield development projects in Lekki Phase 1 (Lagos), Banana Island (Lagos), Maitama (Abuja), Guzape (Abuja), and Idu District (Abuja).";
      }

      setMessages(prev => [
        ...prev,
        {
          sender: 'agent',
          text: reply,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setMessages(prev => [
      ...prev,
      {
        sender: 'user',
        text: userMsg,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    setInput('');
    triggerAgentResponse(userMsg);
  };

  const handleChipClick = (chip: typeof faqChips[0]) => {
    setMessages(prev => [
      ...prev,
      {
        sender: 'user',
        text: chip.label,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    setIsTyping(true);
    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        {
          sender: 'agent',
          text: chip.answer,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsTyping(false);
    }, 1000);
  };

  return (
    <div id="live-chat-container" className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Chat button bubble */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black p-4 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 cursor-pointer border border-[#0A0A0A] relative"
        >
          <MessageSquare className="h-6 w-6" />
          <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-green-500 border border-black"></span>
          </span>
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="bg-[#0A0A0A] border border-[#D4AF37]/30 rounded-lg shadow-2xl w-[320px] sm:w-[350px] h-[480px] flex flex-col overflow-hidden">
          {/* Header */}
          <div className="bg-[#121212] border-b border-gray-850 p-4 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="relative">
                <div className="h-9 w-9 bg-gradient-to-tr from-[#D4AF37] to-[#0A0A0A] rounded-full flex items-center justify-center border border-[#D4AF37]/30">
                  <Bot className="h-4.5 w-4.5 text-white" />
                </div>
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-green-500 rounded-full border border-[#0A0A0A]" />
              </div>
              <div>
                <h4 className="text-white text-xs font-bold uppercase tracking-wider">Kristy Advisor</h4>
                <div className="flex items-center text-[9px] text-gray-500">
                  <Shield className="h-2.5 w-2.5 text-[#D4AF37] mr-0.5" />
                  <span>Secure & Private Concierge</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white p-1 rounded hover:bg-gray-900 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-grow p-4 overflow-y-auto space-y-4 custom-scrollbar bg-[#0D0D0D]">
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`flex items-start space-x-2 max-w-[80%] ${msg.sender === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 border ${
                    msg.sender === 'user' ? 'bg-gray-800 border-gray-750' : 'bg-[#D4AF37]/10 border-[#D4AF37]/30'
                  }`}>
                    {msg.sender === 'user' ? <User className="h-3.5 w-3.5 text-gray-400" /> : <Bot className="h-3.5 w-3.5 text-[#D4AF37]" />}
                  </div>
                  <div className="space-y-0.5">
                    <div className={`p-3 rounded text-[11px] leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-[#D4AF37] text-black font-medium rounded-tr-none'
                        : 'bg-[#141414] text-gray-300 rounded-tl-none border border-gray-900'
                    }`}>
                      {msg.text}
                    </div>
                    <span className="text-[8px] text-gray-600 block text-right">{msg.time}</span>
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-[#141414] border border-gray-900 p-3 rounded rounded-tl-none text-xs text-gray-500 flex items-center space-x-1">
                  <span className="h-1.5 w-1.5 bg-gray-500 rounded-full animate-bounce" />
                  <span className="h-1.5 w-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                  <span className="h-1.5 w-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]" />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* FAQ Chips */}
          <div className="px-3 py-2 bg-black border-t border-gray-900 space-y-1">
            <span className="text-[8px] text-gray-500 uppercase tracking-wider block font-bold flex items-center space-x-0.5">
              <HelpCircle className="h-2.5 w-2.5 text-[#D4AF37]" />
              <span>Instant Help Answers:</span>
            </span>
            <div className="flex gap-1.5 overflow-x-auto pb-1 max-w-full custom-scrollbar">
              {faqChips.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleChipClick(chip)}
                  className="bg-gray-950 border border-gray-850 hover:border-[#D4AF37]/30 hover:bg-gray-900 text-gray-400 hover:text-white px-2 py-1 rounded text-[9px] font-medium shrink-0 transition-all cursor-pointer"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Input field */}
          <form onSubmit={handleSend} className="p-3 bg-[#121212] border-t border-gray-850 flex items-center space-x-2">
            <input
              type="text"
              placeholder="Ask about prices, locations, plans..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="bg-black border border-gray-850 rounded px-3 py-1.5 text-[11px] text-white flex-grow focus:outline-none focus:border-[#D4AF37]"
            />
            <button
              type="submit"
              className="bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-black p-1.5 rounded transition-colors cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
