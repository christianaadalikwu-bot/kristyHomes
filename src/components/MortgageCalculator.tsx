import { useState, useEffect } from 'react';
import { Calculator, Percent, Calendar, DollarSign, Wallet } from 'lucide-react';

interface MortgageCalculatorProps {
  initialPrice?: number;
}

export default function MortgageCalculator({ initialPrice = 150000000 }: MortgageCalculatorProps) {
  const [propertyPrice, setPropertyPrice] = useState(initialPrice);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [downPaymentAmount, setDownPaymentAmount] = useState((initialPrice * 20) / 100);
  const [interestRate, setInterestRate] = useState(16); // Standard Nigerian bank interest rate avg
  const [loanTermYears, setLoanTermYears] = useState(15);
  const [monthlyPayment, setMonthlyPayment] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);

  // Sync when initial price changes
  useEffect(() => {
    setPropertyPrice(initialPrice);
    const amount = (initialPrice * downPaymentPercent) / 100;
    setDownPaymentAmount(amount);
  }, [initialPrice]);

  // Recalculate down payment when percent changes
  const handlePercentChange = (val: number) => {
    setDownPaymentPercent(val);
    const amount = (propertyPrice * val) / 100;
    setDownPaymentAmount(amount);
  };

  // Recalculate percent when amount changes
  const handleAmountChange = (val: number) => {
    setDownPaymentAmount(val);
    if (propertyPrice > 0) {
      const pct = (val / propertyPrice) * 100;
      setDownPaymentPercent(Math.min(100, Math.max(0, parseFloat(pct.toFixed(1)))));
    }
  };

  // Run calculation
  useEffect(() => {
    const principal = propertyPrice - downPaymentAmount;
    const monthlyRate = interestRate / 12 / 100;
    const numberOfPayments = loanTermYears * 12;

    if (principal <= 0) {
      setMonthlyPayment(0);
      setTotalPayment(0);
      setTotalInterest(0);
      return;
    }

    if (monthlyRate === 0) {
      const payment = principal / numberOfPayments;
      setMonthlyPayment(payment);
      setTotalPayment(principal);
      setTotalInterest(0);
      return;
    }

    const x = Math.pow(1 + monthlyRate, numberOfPayments);
    const monthly = (principal * monthlyRate * x) / (x - 1);

    if (isFinite(monthly)) {
      setMonthlyPayment(monthly);
      const total = monthly * numberOfPayments;
      setTotalPayment(total);
      setTotalInterest(total - principal);
    }
  }, [propertyPrice, downPaymentAmount, interestRate, loanTermYears]);

  const principalAmount = propertyPrice - downPaymentAmount;
  const principalPercentage = totalPayment > 0 ? (principalAmount / totalPayment) * 100 : 0;
  const interestPercentage = totalPayment > 0 ? (totalInterest / totalPayment) * 100 : 0;

  return (
    <div className="bg-[#121212] border border-gray-800 rounded-lg p-6 font-sans">
      <div className="flex items-center space-x-2.5 mb-6">
        <div className="p-2 bg-[#D4AF37]/10 text-[#D4AF37] rounded">
          <Calculator className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-sans font-bold text-white text-lg">Mortgage & Financing Calculator</h3>
          <p className="text-xs text-gray-500">Calculate estimated monthly payments for your dream home.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Inputs */}
        <div className="space-y-5">
          {/* Property Price */}
          <div>
            <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Property Value (₦)
            </label>
            <div className="relative rounded-md shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-gray-500 text-sm">₦</span>
              </div>
              <input
                type="number"
                value={propertyPrice}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setPropertyPrice(val);
                  setDownPaymentAmount((val * downPaymentPercent) / 100);
                }}
                className="bg-black border border-gray-800 focus:border-[#D4AF37] rounded-md pl-8 pr-3 py-2 text-sm text-white w-full focus:outline-none"
              />
            </div>
          </div>

          {/* Down Payment slider & input */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">
                Down Payment
              </label>
              <span className="text-xs text-[#D4AF37] font-medium">{downPaymentPercent}% of total</span>
            </div>
            <div className="grid grid-cols-3 gap-2 mb-2">
              <div className="col-span-2 relative rounded-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 text-sm">₦</span>
                </div>
                <input
                  type="number"
                  value={Math.round(downPaymentAmount)}
                  onChange={(e) => handleAmountChange(Number(e.target.value))}
                  className="bg-black border border-gray-800 focus:border-[#D4AF37] rounded-md pl-8 pr-3 py-1.5 text-xs text-white w-full focus:outline-none"
                />
              </div>
              <div className="relative rounded-md">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={downPaymentPercent}
                  onChange={(e) => handlePercentChange(Number(e.target.value))}
                  className="bg-black border border-gray-800 focus:border-[#D4AF37] rounded-md px-3 py-1.5 text-xs text-white w-full focus:outline-none text-right"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <span className="text-gray-500 text-xs">%</span>
                </div>
              </div>
            </div>
            <input
              type="range"
              min="10"
              max="90"
              step="5"
              value={downPaymentPercent}
              onChange={(e) => handlePercentChange(Number(e.target.value))}
              className="w-full h-1 bg-gray-900 rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
            />
          </div>

          {/* Interest rate & Term */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Interest Rate (Annual)
              </label>
              <div className="relative rounded-md shadow-sm">
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  max="40"
                  value={interestRate}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="bg-black border border-gray-800 focus:border-[#D4AF37] rounded-md px-3 py-2 text-sm text-white w-full focus:outline-none"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <Percent className="h-3.5 w-3.5 text-gray-500" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Loan Tenure
              </label>
              <div className="relative rounded-md shadow-sm">
                <select
                  value={loanTermYears}
                  onChange={(e) => setLoanTermYears(Number(e.target.value))}
                  className="bg-black border border-gray-800 focus:border-[#D4AF37] rounded-md px-3 py-2 text-sm text-white w-full focus:outline-none appearance-none"
                >
                  <option value={5}>5 Years</option>
                  <option value={10}>10 Years</option>
                  <option value={15}>15 Years</option>
                  <option value={20}>20 Years</option>
                  <option value={25}>25 Years</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <Calendar className="h-3.5 w-3.5 text-gray-500" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Outputs */}
        <div className="bg-black/40 border border-gray-900 rounded-lg p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                Estimated Monthly Payment
              </span>
              <span className="text-2xl sm:text-3xl font-sans font-bold text-[#D4AF37]">
                ₦{Math.round(monthlyPayment).toLocaleString('en-NG')}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-900">
              <div>
                <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block">
                  Loan Principal
                </span>
                <span className="text-sm font-sans font-medium text-gray-300">
                  ₦{Math.round(principalAmount).toLocaleString('en-NG')}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block">
                  Down Payment
                </span>
                <span className="text-sm font-sans font-medium text-gray-300">
                  ₦{Math.round(downPaymentAmount).toLocaleString('en-NG')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div>
                <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block">
                  Total Interest
                </span>
                <span className="text-sm font-sans font-medium text-gray-300">
                  ₦{Math.round(totalInterest).toLocaleString('en-NG')}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block">
                  Total Debt Payable
                </span>
                <span className="text-sm font-sans font-medium text-gray-300">
                  ₦{Math.round(totalPayment).toLocaleString('en-NG')}
                </span>
              </div>
            </div>
          </div>

          {/* Breakdown Graphic bar */}
          <div className="mt-6 pt-4 border-t border-gray-900">
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-2">
              Payment Composition Ratio
            </span>
            <div className="h-2 w-full rounded-full bg-gray-900 flex overflow-hidden">
              <div
                className="bg-gray-400 h-full transition-all duration-300"
                style={{ width: `${principalPercentage}%` }}
                title={`Principal: ${principalPercentage.toFixed(1)}%`}
              />
              <div
                className="bg-[#D4AF37] h-full transition-all duration-300"
                style={{ width: `${interestPercentage}%` }}
                title={`Interest: ${interestPercentage.toFixed(1)}%`}
              />
            </div>
            <div className="flex justify-between text-[10px] text-gray-500 mt-2">
              <span className="flex items-center space-x-1">
                <span className="h-1.5 w-1.5 bg-gray-400 rounded-full inline-block" />
                <span>Principal ({principalPercentage.toFixed(0)}%)</span>
              </span>
              <span className="flex items-center space-x-1">
                <span className="h-1.5 w-1.5 bg-[#D4AF37] rounded-full inline-block" />
                <span>Total Interest ({interestPercentage.toFixed(0)}%)</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
