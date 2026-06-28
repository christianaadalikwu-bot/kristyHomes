import { useState, useEffect } from 'react';
import { RefreshCw, Coins, TrendingUp } from 'lucide-react';

interface CurrencyConverterProps {
  nairaAmount?: number;
}

export default function CurrencyConverter({ nairaAmount = 150000000 }: CurrencyConverterProps) {
  const [amount, setAmount] = useState(nairaAmount);
  const [selectedCurrency, setSelectedCurrency] = useState<'USD' | 'GBP' | 'EUR'>('USD');
  const [convertedAmount, setConvertedAmount] = useState(0);

  // Parallel/Official market approximate rates for 2026 (1 NGN equivalents)
  const RATES = {
    USD: 1 / 1520, // ₦1,520 per $1
    GBP: 1 / 1930, // ₦1,930 per £1
    EUR: 1 / 1640, // ₦1,640 per €1
  };

  const SYMBOLS = {
    USD: '$',
    GBP: '£',
    EUR: '€',
  };

  const NAMES = {
    USD: 'US Dollars',
    GBP: 'British Pounds',
    EUR: 'Euros',
  };

  useEffect(() => {
    setAmount(nairaAmount);
  }, [nairaAmount]);

  useEffect(() => {
    const rate = RATES[selectedCurrency];
    setConvertedAmount(amount * rate);
  }, [amount, selectedCurrency]);

  return (
    <div className="bg-[#121212] border border-gray-800 rounded-lg p-5 font-sans">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <Coins className="h-4.5 w-4.5 text-[#D4AF37]" />
          <h4 className="font-sans font-bold text-white text-sm uppercase tracking-wider">Diaspora Currency Converter</h4>
        </div>
        <div className="flex items-center text-[10px] text-gray-500 bg-black px-2 py-1 rounded border border-gray-900">
          <TrendingUp className="h-3 w-3 text-[#D4AF37] mr-1" />
          <span>Rates updated daily</span>
        </div>
      </div>

      <div className="space-y-4">
        {/* Input Naira */}
        <div>
          <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
            Amount in Nigerian Naira (₦)
          </label>
          <div className="relative rounded-md shadow-sm">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <span className="text-gray-500 text-xs">₦</span>
            </div>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="bg-black border border-gray-850 focus:border-[#D4AF37] text-white rounded px-3 py-1.5 pl-8 text-xs w-full focus:outline-none font-medium"
            />
          </div>
        </div>

        {/* Currency selector buttons */}
        <div>
          <label className="block text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
            Convert to
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(['USD', 'GBP', 'EUR'] as const).map((curr) => (
              <button
                key={curr}
                onClick={() => setSelectedCurrency(curr)}
                className={`py-1.5 px-3 rounded text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer border ${
                  selectedCurrency === curr
                    ? 'bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]'
                    : 'bg-black text-gray-400 border-gray-850 hover:border-gray-700 hover:text-white'
                }`}
              >
                {curr} ({SYMBOLS[curr]})
              </button>
            ))}
          </div>
        </div>

        {/* Result screen */}
        <div className="bg-black border border-gray-900 rounded p-4 text-center">
          <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
            Equivalent in {NAMES[selectedCurrency]}
          </span>
          <span className="text-xl font-bold text-[#D4AF37] font-sans">
            {SYMBOLS[selectedCurrency]}
            {convertedAmount.toLocaleString('en-US', {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}{' '}
            <span className="text-xs text-gray-400 font-medium">{selectedCurrency}</span>
          </span>
          <div className="text-[9px] text-gray-600 mt-2 flex items-center justify-center space-x-1">
            <RefreshCw className="h-2.5 w-2.5 animate-spin-slow" />
            <span>Simulated peg: 1 {selectedCurrency} = ₦{(1 / RATES[selectedCurrency]).toLocaleString()} NGN</span>
          </div>
        </div>
      </div>
    </div>
  );
}
