import React, { useState } from 'react';
import { Sparkles, Brain, DollarSign, MapPin, Building, Target, FileText, ArrowRight, CheckCircle2, Copy, Printer, X } from 'lucide-react';

interface AIRecommendationProps {
  onClose?: () => void;
  onSelectProperty?: (id: string) => void;
}

export default function AIRecommendation({ onClose, onSelectProperty }: AIRecommendationProps) {
  const [name, setName] = useState('');
  const [budget, setBudget] = useState(150000000);
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [buyerGoals, setBuyerGoals] = useState('Diaspora Nigerian seeking premium rental yield and long-term capital preservation.');
  
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [report, setReport] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const loadingSteps = [
    "Analyzing active Lekki & Abuja property catalogs...",
    "Evaluating historical capital appreciation indexes (2024-2026)...",
    "Calculating projected rental yields & short-let feasibility...",
    "Verifying legal titles, C of O, and zoning consent matches...",
    "Compiling personalized elite investment prospectus..."
  ];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setReport(null);
    setError(null);
    setLoadingStep(0);

    // Animate loading steps
    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < loadingSteps.length - 1) {
          return prev + 1;
        }
        clearInterval(interval);
        return prev;
      });
    }, 2000);

    try {
      const response = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, budget, location, propertyType, buyerGoals }),
      });

      const data = await response.json();
      clearInterval(interval);

      if (response.ok) {
        setReport(data.recommendation);
      } else {
        setError(data.error || "Failed to compile your recommendation report. Please ensure your Gemini API Key is configured.");
      }
    } catch (err: any) {
      clearInterval(interval);
      setError("Network or server connection failed. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (report) {
      navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    const printContent = document.getElementById("ai-report-content");
    if (printContent) {
      const originalContent = document.body.innerHTML;
      document.body.innerHTML = `
        <div style="padding: 40px; font-family: sans-serif; color: #111; line-height: 1.6;">
          <h2 style="color: #D4AF37; text-align: center; font-size: 24px; text-transform: uppercase;">Kristy Homes - Premium AI Investment Prospectus</h2>
          <hr style="border-color: #D4AF37; margin-bottom: 30px;" />
          ${printContent.innerHTML}
        </div>
      `;
      window.print();
      document.body.innerHTML = originalContent;
      // Force page reload to restore state
      window.location.reload();
    }
  };

  // Simple Markdown to HTML parser
  const renderMarkdown = (text: string) => {
    return text.split('\n').map((line, idx) => {
      let trimmed = line.trim();
      
      // Headers
      if (trimmed.startsWith('### ')) {
        return <h4 key={idx} className="text-base font-bold text-white mt-5 mb-2 font-sans border-b border-gray-800 pb-1">{trimmed.replace('### ', '')}</h4>;
      }
      if (trimmed.startsWith('## ')) {
        return <h3 key={idx} className="text-lg font-bold text-[#D4AF37] mt-6 mb-3 font-sans uppercase tracking-wider">{trimmed.replace('## ', '')}</h3>;
      }
      if (trimmed.startsWith('# ')) {
        return <h2 key={idx} className="text-xl font-extrabold text-white mt-8 mb-4 font-sans text-center tracking-wide border-[#D4AF37] border-b-2 pb-2">{trimmed.replace('# ', '')}</h2>;
      }

      // Bold formatting helper inside lists or paragraphs
      const parseBold = (str: string) => {
        const parts = str.split('**');
        return parts.map((part, i) => (i % 2 === 1 ? <strong key={i} className="text-[#D4AF37] font-semibold">{part}</strong> : part));
      };

      // Bullet points
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const content = trimmed.substring(2);
        return (
          <li key={idx} className="text-xs text-gray-300 leading-relaxed list-disc ml-5 mb-1.5">
            {parseBold(content)}
          </li>
        );
      }

      // Numbered Lists
      if (/^\d+\.\s/.test(trimmed)) {
        const match = trimmed.match(/^(\d+)\.\s(.*)/);
        if (match) {
          return (
            <li key={idx} className="text-xs text-gray-300 leading-relaxed list-decimal ml-5 mb-2">
              <span className="font-bold text-[#D4AF37] mr-1">{match[1]}.</span>
              {parseBold(match[2])}
            </li>
          );
        }
      }

      // Blockquote
      if (trimmed.startsWith('> ')) {
        return (
          <blockquote key={idx} className="border-l-4 border-[#D4AF37] bg-black/40 p-3 my-4 rounded text-xs text-gray-400 italic">
            {parseBold(trimmed.replace('> ', ''))}
          </blockquote>
        );
      }

      if (trimmed === '') return <div key={idx} className="h-2" />;

      return (
        <p key={idx} className="text-xs text-gray-300 leading-relaxed mb-3">
          {parseBold(trimmed)}
        </p>
      );
    });
  };

  return (
    <div className="bg-[#121212] border border-gray-800 rounded-lg p-6 font-sans">
      {/* Close trigger for modal version */}
      {onClose && (
        <div className="flex justify-end -mt-2 mb-2">
          <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded-full hover:bg-gray-950 transition-colors cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center space-x-3 mb-6">
        <div className="p-2.5 bg-[#D4AF37]/10 text-[#D4AF37] rounded-lg border border-[#D4AF37]/20">
          <Brain className="h-6 w-6 animate-pulse" />
        </div>
        <div>
          <h3 className="font-sans font-bold text-white text-lg flex items-center space-x-1.5 uppercase tracking-wider">
            <span>Kristy Homes AI Advisor</span>
            <Sparkles className="h-4 w-4 text-[#D4AF37]" />
          </h3>
          <p className="text-xs text-gray-500">
            Harness Gemini AI to match your profile with ideal, high-yield luxury listings.
          </p>
        </div>
      </div>

      {/* Main Grid */}
      {!report && !loading && (
        <form onSubmit={handleGenerate} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Name */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Dr. Charles Ogundipe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-2 text-xs text-white w-full focus:outline-none"
              />
            </div>

            {/* Budget */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Maximum Investment Budget (₦)
              </label>
              <select
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-2 text-xs text-white w-full focus:outline-none appearance-none"
              >
                <option value={20000000}>Up to ₦20 Million (Lands/Plat)</option>
                <option value={100000000}>Up to ₦100 Million</option>
                <option value={200000000}>Up to ₦200 Million</option>
                <option value={350000000}>Up to ₦350 Million</option>
                <option value={600000000}>Up to ₦600 Million (Premium Luxury)</option>
                <option value={0}>Open Budget (Show Best Yields)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Preferred Location */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Preferred Location
              </label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-2 text-xs text-white w-full focus:outline-none appearance-none"
              >
                <option value="">Any District (Abuja & Lagos)</option>
                <option value="Lekki Phase 1, Lagos">Lekki, Lagos</option>
                <option value="Banana Island, Lagos">Banana Island, Lagos</option>
                <option value="Maitama, Abuja">Maitama, Abuja</option>
                <option value="Guzape, Abuja">Guzape, Abuja</option>
                <option value="Idu District, Abuja">Idu, Abuja</option>
              </select>
            </div>

            {/* Property Type */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
                Desired Property Type
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-2 text-xs text-white w-full focus:outline-none appearance-none"
              >
                <option value="">Any Type (Duplex, Apartment, Land)</option>
                <option value="Duplex">Duplexes Only</option>
                <option value="Apartment">Apartments Only</option>
                <option value="Land">Land Plots Only</option>
              </select>
            </div>
          </div>

          {/* Investment Goals */}
          <div>
            <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">
              Investment Profile & Strategic Goals
            </label>
            <textarea
              rows={3}
              placeholder="e.g. I am a diaspora buyer in Houston seeking secure cash-flow through shortlets, or I want long-term land appreciating investments in growing sectors of Abuja."
              value={buyerGoals}
              onChange={(e) => setBuyerGoals(e.target.value)}
              className="bg-black border border-gray-850 focus:border-[#D4AF37] rounded px-3 py-2 text-xs text-white w-full focus:outline-none resize-none"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/95 text-black font-sans font-bold text-xs uppercase tracking-widest py-3 rounded flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg hover:shadow-[#D4AF37]/20"
          >
            <span>Analyze Profile & Compile Prospectus</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      )}

      {/* Loading State */}
      {loading && (
        <div className="py-12 flex flex-col items-center justify-center text-center">
          <div className="relative mb-6">
            <div className="h-16 w-16 border-4 border-gray-800 border-t-[#D4AF37] rounded-full animate-spin" />
            <Brain className="h-6 w-6 text-[#D4AF37] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
          </div>
          <h4 className="text-white font-sans font-bold text-sm uppercase tracking-wider mb-2">Simulating Expert Consultation</h4>
          <p className="text-xs text-[#D4AF37] font-medium max-w-sm px-4 animate-pulse">
            {loadingSteps[loadingStep]}
          </p>
          <p className="text-[10px] text-gray-500 mt-6 italic">This may take up to 10 seconds</p>
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="bg-red-950/20 border border-red-900/50 rounded-lg p-5 text-center my-4">
          <p className="text-xs text-red-400 font-semibold mb-3">{error}</p>
          <div className="flex justify-center space-x-4">
            <button
              onClick={() => setError(null)}
              className="bg-gray-950 hover:bg-gray-900 text-white text-xs px-4 py-2 border border-gray-800 rounded font-medium cursor-pointer"
            >
              Adjust Profile
            </button>
          </div>
        </div>
      )}

      {/* Recommendation Report Output */}
      {report && !loading && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between border-b border-gray-800 pb-3 gap-2">
            <span className="text-[10px] font-bold text-[#D4AF37] tracking-widest uppercase flex items-center space-x-1">
              <FileText className="h-3.5 w-3.5" />
              <span>Investment Advisory Report Generated</span>
            </span>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleCopy}
                className="bg-black border border-gray-850 hover:border-[#D4AF37] text-gray-300 hover:text-white px-3 py-1.5 rounded text-xs flex items-center space-x-1 transition-colors cursor-pointer"
                title="Copy to clipboard"
              >
                <CheckCircle2 className={`h-3.5 w-3.5 text-green-500 transition-opacity ${copied ? 'opacity-100' : 'opacity-0 absolute'}`} />
                <Copy className={`h-3.5 w-3.5 ${copied ? 'opacity-0 absolute' : 'opacity-100'}`} />
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={handlePrint}
                className="bg-black border border-gray-850 hover:border-[#D4AF37] text-gray-300 hover:text-white px-3 py-1.5 rounded text-xs flex items-center space-x-1 transition-colors cursor-pointer"
                title="Print report"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print</span>
              </button>
              <button
                onClick={() => setReport(null)}
                className="bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 text-[#D4AF37] px-3 py-1.5 rounded text-xs font-semibold cursor-pointer"
              >
                New Profile
              </button>
            </div>
          </div>

          <div
            id="ai-report-content"
            className="bg-black/40 border border-gray-900 rounded-lg p-5 max-h-[480px] overflow-y-auto custom-scrollbar text-left font-sans"
          >
            {renderMarkdown(report)}
          </div>
          
          <div className="bg-[#D4AF37]/5 border border-[#D4AF37]/10 rounded p-4 text-center">
            <p className="text-xs text-gray-400">
              Would you like to lock in this recommended investment? All Kristy Homes purchases include instant legal allocations.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
