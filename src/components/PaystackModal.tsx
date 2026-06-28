import React, { useState, useEffect } from 'react';
import { X, CreditCard, Shield, Download, CheckCircle, RefreshCw, Smartphone, Award } from 'lucide-react';
import { Property, Transaction } from '../types';

interface PaystackModalProps {
  property: Property;
  onClose: () => void;
  onPaymentSuccess: (transaction: Transaction) => void;
}

export default function PaystackModal({ property, onClose, onPaymentSuccess }: PaystackModalProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'details' | 'payment' | 'processing' | 'success'>('details');
  const [cardNumber, setCardNumber] = useState('4081 2948 1029 4832');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('284');
  const [txRef, setTxRef] = useState('');
  const [finalTx, setFinalTx] = useState<Transaction | null>(null);

  useEffect(() => {
    // Generate a unique reference prefix
    setTxRef(`KST-${Date.now()}-${Math.floor(Math.random() * 10000)}`);
  }, []);

  const handleDetailsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName.trim() && email.trim() && phone.trim()) {
      setStep('processing');
      try {
        const response = await fetch('/api/paystack/initialize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            amount: property.price,
            property_id: property.id,
            customer_name: fullName,
            customer_phone: phone,
            property_title: property.title
          })
        });

        const data = await response.json();
        if (response.ok && data.authorization_url) {
          // Redirect browser directly to Paystack payment gateway!
          window.location.href = data.authorization_url;
        } else {
          alert("Failed to initialize Paystack checkout. Please try again.");
          setStep('details');
        }
      } catch (err) {
        console.error("Paystack initialization error", err);
        alert("Network error connecting to Paystack gateway. Please try again.");
        setStep('details');
      }
    }
  };

  const handleSimulatedPayment = async () => {
    setStep('processing');

    try {
      // Simulate verification callback on backend
      const response = await fetch('/api/transactions/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: fullName,
          customer_email: email,
          customer_phone: phone,
          property_id: property.id,
          property_title: property.title,
          amount: property.price,
          reference: txRef,
          payment_status: 'Successful'
        })
      });

      const data = await response.json();
      if (response.ok && data.success) {
        setFinalTx(data.transaction);
        setTimeout(() => {
          setStep('success');
          onPaymentSuccess(data.transaction);
        }, 2000);
      } else {
        alert("Payment verification failed on the server. Please try again.");
        setStep('payment');
      }
    } catch (err) {
      console.error("Verification error", err);
      alert("Network error during verification simulation.");
      setStep('payment');
    }
  };

  const handlePrintReceipt = () => {
    if (!finalTx) return;

    const receiptHTML = `
      <html>
        <head>
          <title>Payment Receipt - ${finalTx.transaction_reference}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #111; max-width: 650px; margin: 0 auto; line-height: 1.5; }
            .header { text-align: center; border-bottom: 3px solid #D4AF37; padding-bottom: 20px; margin-bottom: 30px; }
            .header h1 { font-size: 24px; text-transform: uppercase; margin: 0; font-weight: bold; }
            .header h2 { font-size: 14px; color: #D4AF37; margin: 5px 0 0; text-transform: uppercase; letter-spacing: 2px; }
            .title { text-align: center; font-size: 18px; font-weight: bold; margin-bottom: 20px; text-transform: uppercase; color: #333; }
            .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 15px; margin-bottom: 30px; }
            .item { font-size: 13px; }
            .item strong { display: block; text-transform: uppercase; font-size: 10px; color: #666; margin-bottom: 3px; }
            .table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            .table th { background: #f4f4f4; border-bottom: 2px solid #ccc; font-size: 12px; text-transform: uppercase; font-weight: bold; padding: 10px; text-align: left; }
            .table td { padding: 12px 10px; border-bottom: 1px solid #eee; font-size: 13px; }
            .table td.amount { text-align: right; font-weight: bold; }
            .footer { text-align: center; font-size: 11px; color: #777; margin-top: 50px; border-top: 1px solid #eee; padding-top: 20px; }
            .stamp { border: 2px dashed #059669; color: #059669; display: inline-block; padding: 5px 15px; font-size: 14px; font-weight: bold; text-transform: uppercase; transform: rotate(-5deg); margin-top: 10px; border-radius: 4px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Kristy Homes</h1>
            <h2>Luxury Real Estate & Investments</h2>
          </div>
          <div class="title">Official Transaction Receipt</div>
          <div class="grid">
            <div class="item"><strong>Transaction Date</strong>${new Date(finalTx.created_at).toLocaleString()}</div>
            <div class="item"><strong>Transaction Reference</strong>${finalTx.transaction_reference}</div>
            <div class="item"><strong>Customer Full Name</strong>${finalTx.customer_name}</div>
            <div class="item"><strong>Customer Email</strong>${finalTx.customer_email}</div>
            <div class="item"><strong>Customer Phone</strong>${finalTx.customer_phone}</div>
            <div class="item"><strong>Payment Gateway</strong>Paystack Gateway (Simulated)</div>
          </div>
          <table class="table">
            <thead>
              <tr>
                <th>Property Details</th>
                <th>Payment Status</th>
                <th style="text-align: right;">Total Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>${finalTx.property_title}</strong><br/>Location: ${property.location}</td>
                <td><span style="color:#059669; font-weight:bold;">${finalTx.payment_status}</span></td>
                <td class="amount">₦${finalTx.amount.toLocaleString('en-NG')}</td>
              </tr>
            </tbody>
          </table>
          <div style="text-align: center; margin-top: 30px;">
            <div class="stamp">Verified Paid</div>
          </div>
          <div class="footer">
            <p>Thank you for choosing Kristy Homes. Property allocations are dispatched within 24 hours.<br/>For support, contact allocations@kristyhomes.com or WhatsApp +234 812 345 6789.</p>
            <p>Plot 12, Admiralty Way, Lekki Phase 1, Lagos, Nigeria.</p>
          </div>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(receiptHTML);
      printWindow.document.close();
      printWindow.print();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      {/* Container */}
      <div className="bg-white rounded-lg shadow-2xl max-w-md w-full overflow-hidden flex flex-col border border-gray-100 font-sans text-gray-800">
        
        {/* Header - Styled like Paystack modal checkout */}
        <div className="bg-[#121212] px-5 py-4 text-white flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="bg-emerald-500 h-2 w-2 rounded-full animate-ping" />
            <div>
              <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-bold block">Secure Checkout</span>
              <span className="font-sans font-bold text-sm tracking-wide">
                KRISTY HOMES <span className="text-gray-400 text-xs">on</span> <span className="text-emerald-400 font-extrabold text-xs">paystack</span>
              </span>
            </div>
          </div>
          {step !== 'processing' && (
            <button onClick={onClose} className="text-gray-400 hover:text-white p-1 rounded hover:bg-white/5 transition-colors cursor-pointer">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Property Context Box */}
        <div className="bg-gray-50 border-b border-gray-100 px-5 py-3.5 flex justify-between items-center text-xs">
          <div>
            <strong className="text-gray-900 font-sans block truncate max-w-[200px]">{property.title}</strong>
            <span className="text-gray-500 font-mono text-[10px]">{property.location}</span>
          </div>
          <div className="text-right">
            <span className="text-gray-400 text-[10px] uppercase block font-semibold">Price</span>
            <span className="text-emerald-600 font-bold font-mono">₦{property.price.toLocaleString('en-NG')}</span>
          </div>
        </div>

        {/* Steps */}
        <div className="p-5 flex-grow">
          {/* Step 1: Customer Details */}
          {step === 'details' && (
            <form onSubmit={handleDetailsSubmit} className="space-y-4">
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100 pb-1.5">
                Buyer Contact Credentials
              </h4>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Provide matching credentials. These details are used to issue your Certificate of Occupancy (C of O) and transaction logs.
              </p>

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                  Full Legal Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dr. Charles Ogundipe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-white border border-gray-300 focus:border-emerald-500 rounded px-3 py-2 text-xs text-gray-850 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  placeholder="charles.ogundipe@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-gray-300 focus:border-emerald-500 rounded px-3 py-2 text-xs text-gray-850 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+1 713 555 0192"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-white border border-gray-300 focus:border-emerald-500 rounded px-3 py-2 text-xs text-gray-850 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full bg-[#121212] hover:bg-black text-white py-2.5 rounded font-sans font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer mt-4 flex items-center justify-center space-x-2"
              >
                <span>Proceed to Payment Options</span>
              </button>
            </form>
          )}

          {/* Step 2: Payment Portal */}
          {step === 'payment' && (
            <div className="space-y-4">
              <div className="border border-emerald-100 bg-emerald-50/50 rounded p-3 text-xs flex items-center space-x-2.5">
                <Shield className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
                <span className="text-emerald-800 text-[11px]">
                  Secure transactions protected by multi-node escrow and SSL filters.
                </span>
              </div>

              <div className="bg-gray-50 rounded border border-gray-100 p-3.5 space-y-3">
                <div className="flex items-center space-x-2 border-b border-gray-200 pb-2">
                  <CreditCard className="h-4 w-4 text-[#D4AF37]" />
                  <span className="text-xs font-bold text-gray-700 uppercase">Simulated Card Checkout</span>
                </div>

                <div className="space-y-2">
                  <div>
                    <label className="block text-[9px] text-gray-500 font-bold uppercase mb-0.5">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      className="w-full bg-white border border-gray-200 focus:border-emerald-500 rounded px-2.5 py-1.5 text-xs focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[9px] text-gray-500 font-bold uppercase mb-0.5">Expiry</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(e.target.value)}
                        className="w-full bg-white border border-gray-200 focus:border-emerald-500 rounded px-2.5 py-1.5 text-xs text-center focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] text-gray-500 font-bold uppercase mb-0.5">CVV</label>
                      <input
                        type="password"
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value)}
                        className="w-full bg-white border border-gray-200 focus:border-emerald-500 rounded px-2.5 py-1.5 text-xs text-center focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="text-[10px] text-gray-400 text-center flex items-center justify-center space-x-1">
                <Smartphone className="h-3.5 w-3.5" />
                <span>An OTP pin simulation will run upon hitting authorization.</span>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-4 pt-2">
                <button
                  onClick={() => setStep('details')}
                  className="border border-gray-300 text-gray-600 py-2.5 rounded font-bold text-xs uppercase tracking-wider hover:bg-gray-50 cursor-pointer"
                >
                  Back
                </button>
                <button
                  onClick={handleSimulatedPayment}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded font-sans font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center space-x-1.5"
                >
                  <span>Authorize ₦{property.price.toLocaleString('en-NG')}</span>
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Processing Loader */}
          {step === 'processing' && (
            <div className="py-12 text-center flex flex-col items-center justify-center">
              <RefreshCw className="h-10 w-10 text-[#D4AF37] animate-spin mb-4" />
              <h4 className="font-bold text-sm text-gray-800">Redirecting to Paystack Secure Gateway</h4>
              <p className="text-xs text-gray-500 max-w-xs mt-1.5 leading-relaxed">
                Connecting to Paystack servers to secure your payment transaction channel...
              </p>
            </div>
          )}

          {/* Step 4: Success Screen */}
          {step === 'success' && (
            <div className="py-6 text-center space-y-5">
              <div className="mx-auto h-14 w-14 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                <CheckCircle className="h-8 w-8 animate-bounce" />
              </div>

              <div>
                <h3 className="font-sans font-bold text-gray-800 text-base uppercase">Payment Accomplished</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-xs mx-auto">
                  Congratulations, <strong>{fullName}</strong>! You have successfully acquired the <strong>{property.title}</strong>.
                </p>
              </div>

              {finalTx && (
                <div className="bg-gray-50 border border-gray-100 rounded p-3.5 space-y-1.5 text-xs text-left">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Transaction ID:</span>
                    <span className="font-mono font-bold text-gray-700">{finalTx.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Reference Number:</span>
                    <span className="font-mono font-bold text-gray-700">{finalTx.transaction_reference}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Receipt ID:</span>
                    <span className="font-mono font-bold text-gray-700 text-emerald-600">{finalTx.receipt_url}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Naira Settled:</span>
                    <span className="font-mono font-bold text-emerald-600">₦{finalTx.amount.toLocaleString('en-NG')}</span>
                  </div>
                </div>
              )}

              <div className="border-t border-gray-100 pt-4 space-y-2">
                <button
                  onClick={handlePrintReceipt}
                  className="w-full bg-[#121212] hover:bg-black text-white py-2.5 rounded text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-colors cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download / Print Receipt PDF</span>
                </button>
                <button
                  onClick={onClose}
                  className="w-full border border-gray-300 text-gray-600 py-2 rounded text-xs font-semibold hover:bg-gray-50 cursor-pointer"
                >
                  Return to Listings
                </button>
              </div>

              <div className="flex items-center justify-center space-x-1 text-[9px] text-gray-400">
                <Award className="h-3.5 w-3.5 text-[#D4AF37]" />
                <span>Kristy Homes allocation deed has been initiated successfully.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
