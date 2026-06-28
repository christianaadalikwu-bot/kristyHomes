import React, { useState, useEffect } from 'react';
import { User, Mail, Phone, Lock, Heart, ShoppingBag, Download, KeyRound } from 'lucide-react';
import { Property, Transaction } from '../types';

interface UserAccountProps {
  savedProperties: Property[];
  onRemoveFavorite: (id: string) => void;
  onViewDetails: (prop: Property) => void;
  onLoginStateChange: (email: string | null) => void;
  userEmail: string | null;
}

export default function UserAccount({
  savedProperties,
  onRemoveFavorite,
  onViewDetails,
  onLoginStateChange,
  userEmail,
}: UserAccountProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [secQuestion, setSecQuestion] = useState('What was your first car?');
  const [secAnswer, setSecAnswer] = useState('');

  // Password recovery states
  const [isForgot, setIsForgot] = useState(false);
  const [forgotStep, setForgotStep] = useState<1 | 2>(1); // 1 = enter email, 2 = answer & reset
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotQuestion, setForgotQuestion] = useState('');
  const [forgotAnswer, setForgotAnswer] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [profileName, setProfileName] = useState('Dr. Charles Ogundipe');
  const [profilePhone, setProfilePhone] = useState('+1 713 555 0192');

  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loadingTx, setLoadingTx] = useState(false);

  // Sync user profile names if preset
  useEffect(() => {
    if (userEmail) {
      if (userEmail.toLowerCase().includes('ogundipe')) {
        setProfileName('Dr. Charles Ogundipe');
        setProfilePhone('+1 713 555 0192');
      } else if (userEmail.toLowerCase().includes('nze')) {
        setProfileName('Chioma Nze');
        setProfilePhone('+234 803 987 6543');
      } else {
        const localName = localStorage.getItem('user_name') || userEmail.split('@')[0];
        setProfileName(localName);
        setProfilePhone(localStorage.getItem('user_phone') || '+234 ');
      }
      fetchUserHistory(userEmail);
    }
  }, [userEmail]);

  const fetchUserHistory = async (email: string) => {
    setLoadingTx(true);
    try {
      const res = await fetch('/api/transactions');
      if (res.ok) {
        const txs: Transaction[] = await res.json();
        const filtered = txs.filter(t => t.customer_email.toLowerCase() === email.toLowerCase());
        setTransactions(filtered);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingTx(false);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      if (isRegister) {
        // Register client
        const response = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: emailInput.trim(),
            password: passwordInput,
            full_name: nameInput.trim(),
            phone_number: phoneInput.trim(),
            security_question: secQuestion,
            security_answer: secAnswer.trim()
          })
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Registration failed');
        }

        // Save locally and log in
        localStorage.setItem('user_name', nameInput);
        localStorage.setItem('user_phone', phoneInput);
        setProfileName(nameInput);
        setProfilePhone(phoneInput);
        onLoginStateChange(emailInput.trim());
        setSuccessMessage('Account registered successfully!');
      } else {
        // Log in client
        const response = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: emailInput.trim(),
            password: passwordInput
          })
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.error || 'Login failed');
        }

        // Success - log in
        localStorage.setItem('user_name', data.full_name);
        localStorage.setItem('user_phone', data.phone_number);
        setProfileName(data.full_name);
        setProfilePhone(data.phone_number);
        onLoginStateChange(emailInput.trim());
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFetchForgotPasswordQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    if (!forgotEmail.trim()) {
      setErrorMessage('Please enter your email address');
      return;
    }
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/auth/security-question?email=${encodeURIComponent(forgotEmail.trim())}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch security question');
      }

      setForgotQuestion(data.security_question);
      setForgotStep(2);
    } catch (err: any) {
      setErrorMessage(err.message || 'Could not locate account with that email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    if (!forgotAnswer.trim() || !forgotNewPassword.trim()) {
      setErrorMessage('Please answer the security question and specify a new password');
      return;
    }
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          security_answer: forgotAnswer.trim(),
          new_password: forgotNewPassword
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Password reset failed');
      }

      setSuccessMessage('Password reset successfully! Please log in with your new password.');
      setIsForgot(false);
      setForgotStep(1);
      setEmailInput(forgotEmail);
      setPasswordInput(forgotNewPassword);
    } catch (err: any) {
      setErrorMessage(err.message || 'Incorrect security answer. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    onLoginStateChange(null);
    setEmailInput('');
    setPasswordInput('');
    setErrorMessage('');
    setSuccessMessage('');
  };

  const handleDownloadReceipt = (tx: Transaction) => {
    const receiptHTML = `
      <html>
        <head>
          <title>Kristy Homes - Receipt</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #111; max-width: 650px; margin: 0 auto; line-height: 1.5; }
            .header { text-align: center; border-bottom: 3px solid #D4AF37; padding-bottom: 20px; }
            .title { text-align: center; font-size: 18px; font-weight: bold; margin-top: 20px; text-transform: uppercase; }
            .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 15px; margin: 30px 0; }
            .item { font-size: 13px; }
            .item strong { display: block; font-size: 10px; color: #666; margin-bottom: 3px; text-transform: uppercase; }
            .footer { text-align: center; font-size: 11px; color: #777; margin-top: 60px; border-t: 1px solid #eee; padding-top: 20px; }
            .stamp { border: 2px dashed #059669; color: #059669; display: inline-block; padding: 5px 15px; font-size: 14px; font-weight: bold; text-transform: uppercase; transform: rotate(-5deg); margin-top: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin:0; text-transform:uppercase;">Kristy Homes</h1>
            <h3 style="margin:5px 0 0; color:#D4AF37; letter-spacing:1px;">LUXURY REAL ESTATE PROPERTIES</h3>
          </div>
          <div class="title">Transaction Payment Receipt</div>
          <div class="grid">
            <div class="item"><strong>Date</strong>${new Date(tx.created_at).toLocaleString()}</div>
            <div class="item"><strong>Reference</strong>${tx.transaction_reference}</div>
            <div class="item"><strong>Client Name</strong>${tx.customer_name}</div>
            <div class="item"><strong>Client Email</strong>${tx.customer_email}</div>
            <div class="item"><strong>Allocated Asset</strong>${tx.property_title}</div>
            <div class="item"><strong>Settled Amount</strong>₦${tx.amount.toLocaleString()} NGN</div>
          </div>
          <div style="text-align:center;">
            <div class="stamp">Verified Paid</div>
          </div>
          <div class="footer">
            <p>Thank you for choosing Kristy Homes. Instant digital deed issued safely.</p>
            <p>Plot 12, Admiralty Way, Lekki Phase 1, Lagos, Nigeria.</p>
          </div>
        </body>
      </html>
    `;
    const w = window.open('', '_blank');
    if (w) {
      w.document.write(receiptHTML);
      w.document.close();
      w.print();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 pt-28 pb-12 sm:pt-32 font-sans text-gray-700">
      {!userEmail ? (
        /* Sign In / Recovery Screen */
        <div className="bg-white border border-gray-200 rounded-lg max-w-md mx-auto p-8 relative shadow-2xl text-left">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#D4AF37]" />
          
          {/* Header */}
          <div className="text-center mb-6 space-y-1">
            <KeyRound className="h-8 w-8 text-[#D4AF37] mx-auto mb-2" />
            <h3 className="font-sans font-bold text-[#0A0A0A] text-lg uppercase tracking-wider">
              {isForgot 
                ? 'Password Recovery' 
                : isRegister 
                  ? 'Create Account' 
                  : 'Client Access Portal'}
            </h3>
            <p className="text-xs text-gray-500">
              {isForgot 
                ? 'Verify security credentials to unlock and reset password' 
                : isRegister 
                  ? 'Register your investor details safely' 
                  : 'Manage invoices, saved assets, and receipt dispatches'}
            </p>
          </div>

          {/* Feedback messages */}
          {errorMessage && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded text-xs mb-4 font-medium">
              ⚠️ {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded text-xs mb-4 font-medium">
              ✅ {successMessage}
            </div>
          )}

          {isForgot ? (
            /* Forgot password mode */
            <div className="space-y-4 text-xs text-gray-700">
              {forgotStep === 1 ? (
                <form onSubmit={handleFetchForgotPasswordQuestion} className="space-y-4">
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Enter your registered email</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. charles@example.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white py-2.5 rounded font-sans font-bold text-xs uppercase tracking-widest mt-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? 'Locating Account...' : 'Get Security Question'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleResetPassword} className="space-y-4">
                  <div className="bg-amber-50 border border-amber-200 p-3 rounded text-gray-800">
                    <span className="font-bold text-[10px] uppercase text-amber-800 block mb-1">Security Question:</span>
                    <p className="italic font-medium text-xs">"{forgotQuestion}"</p>
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Your Answer</label>
                    <input
                      type="text"
                      required
                      placeholder="Type your security answer"
                      value={forgotAnswer}
                      onChange={(e) => setForgotAnswer(e.target.value)}
                      className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">New Secure Password</label>
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 rounded font-sans font-bold text-xs uppercase tracking-widest mt-2 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? 'Updating Password...' : 'Reset & Unlock Account'}
                  </button>
                </form>
              )}
              
              <button
                type="button"
                onClick={() => { setIsForgot(false); setForgotStep(1); setErrorMessage(''); setSuccessMessage(''); }}
                className="w-full text-center text-xs text-gray-500 hover:text-black transition-colors mt-4 block cursor-pointer"
              >
                ← Back to Login
              </button>
            </div>
          ) : (
            /* Login & Registration Form */
            <form onSubmit={handleAuth} className="space-y-4 text-xs text-gray-700">
              {isRegister && (
                <>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Your Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dr. Charles Ogundipe"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">WhatsApp / Phone</label>
                    <input
                      type="tel"
                      required
                      placeholder="+234 812 345 6789"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-gray-600 font-bold mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="charles@example.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-gray-600 font-bold">Password</label>
                  {!isRegister && (
                    <button
                      type="button"
                      onClick={() => { setIsForgot(true); setForgotStep(1); setErrorMessage(''); setSuccessMessage(''); }}
                      className="text-[10px] text-gray-400 hover:text-[#D4AF37] cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                />
              </div>

              {isRegister && (
                <>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Security Question (for password recovery)</label>
                    <select
                      value={secQuestion}
                      onChange={(e) => setSecQuestion(e.target.value)}
                      className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                    >
                      <option value="What was your first car?">What was your first car?</option>
                      <option value="What is your pet's name?">What is your pet's name?</option>
                      <option value="In what city were you born?">In what city were you born?</option>
                      <option value="What is your mother's maiden name?">What is your mother's maiden name?</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-600 font-bold mb-1">Security Question Answer</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Toyota"
                      value={secAnswer}
                      onChange={(e) => setSecAnswer(e.target.value)}
                      className="bg-gray-50 border border-gray-200 focus:border-[#D4AF37] rounded px-3 py-2 w-full text-gray-800 focus:outline-none"
                    />
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-[#D4AF37] hover:bg-[#D4AF37]/90 text-white py-2.5 rounded font-sans font-bold text-xs uppercase tracking-widest mt-6 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting 
                  ? 'Processing...' 
                  : isRegister 
                    ? 'Sign Up' 
                    : 'Secure Log In'}
              </button>
            </form>
          )}

          {/* Quick accounts help simulation */}
          {!isForgot && !isRegister && (
            <div className="bg-gray-50 border border-gray-200 rounded p-3 mt-6 text-[10px] text-gray-500 space-y-1 text-left">
              <span className="font-bold text-gray-700 block">💡 Pro Investor Demo accounts:</span>
              <div>• Doctor Profile (Pass: <span className="font-medium">charles123</span>): <span className="text-[#D4AF37] font-semibold">charles.ogundipe@example.com</span></div>
              <div>• Tech Lead (Pass: <span className="font-medium">chioma123</span>): <span className="text-[#D4AF37] font-semibold">chioma.tech@example.com</span></div>
            </div>
          )}

          {!isForgot && (
            <button
              onClick={() => { setIsRegister(!isRegister); setErrorMessage(''); setSuccessMessage(''); }}
              className="w-full text-center text-xs text-gray-500 hover:text-[#D4AF37] transition-colors mt-6 font-medium cursor-pointer"
            >
              {isRegister ? 'Already have an investor profile? Log In' : "Don't have an account? Sign Up"}
            </button>
          )}
        </div>
      ) : (
        /* Profile Dashboard */
        <div className="space-y-8">
          {/* User Header Info card */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 relative flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div className="absolute top-0 left-0 right-0 h-1 bg-[#D4AF37]" />
            <div className="flex items-center space-x-4">
              <div className="h-14 w-14 bg-[#D4AF37]/10 border border-[#D4AF37]/30 rounded-full flex items-center justify-center text-[#D4AF37]">
                <User className="h-7 w-7" />
              </div>
              <div className="text-left">
                <span className="text-[9px] uppercase tracking-widest text-[#D4AF37] font-bold block">Certified Investor</span>
                <h3 className="font-sans font-bold text-[#0A0A0A] text-lg">{profileName}</h3>
                <div className="text-xs text-gray-500 font-mono flex flex-wrap gap-x-3 mt-0.5">
                  <span>{userEmail}</span>
                  <span>•</span>
                  <span>{profilePhone}</span>
                </div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="border border-red-200 text-red-600 hover:bg-red-50 px-4 py-2 rounded text-xs uppercase font-bold tracking-wider transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </div>

          {/* Grid: Saved vs Purchase History */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Saved properties */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4 text-left shadow-sm">
              <h4 className="font-sans font-bold text-[#0A0A0A] text-xs uppercase tracking-wider flex items-center space-x-2 border-b border-gray-200 pb-2">
                <Heart className="h-4 w-4 text-[#D4AF37]" />
                <span>Saved Assets ({savedProperties.length})</span>
              </h4>

              {savedProperties.length === 0 ? (
                <div className="py-12 text-center text-xs text-gray-400">
                  No saved properties yet. Browse our luxury duplexes, lands, and apartments and click the heart icon.
                </div>
              ) : (
                <div className="space-y-3 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                  {savedProperties.map((prop) => (
                    <div key={prop.id} className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex justify-between items-center gap-3">
                      <div className="flex items-center space-x-3 overflow-hidden">
                        <img src={prop.images[0]} alt={prop.title} className="h-11 w-11 object-cover rounded border border-gray-200 shrink-0" />
                        <div className="overflow-hidden">
                          <span className="font-bold text-[#0A0A0A] text-xs block truncate">{prop.title}</span>
                          <span className="text-[10px] text-gray-500 font-mono">{prop.location}</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end shrink-0">
                        <span className="text-[#D4AF37] font-mono font-bold text-xs">₦{prop.price.toLocaleString()}</span>
                        <div className="space-x-2 mt-1">
                          <button onClick={() => onViewDetails(prop)} className="text-[10px] text-gray-500 hover:text-black underline cursor-pointer">View</button>
                          <button onClick={() => onRemoveFavorite(prop.id)} className="text-[10px] text-red-600 hover:text-red-800 underline cursor-pointer">Remove</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Purchase History */}
            <div className="bg-white border border-gray-200 rounded-lg p-5 space-y-4 text-left shadow-sm">
              <h4 className="font-sans font-bold text-[#0A0A0A] text-xs uppercase tracking-wider flex items-center space-x-2 border-b border-gray-200 pb-2">
                <ShoppingBag className="h-4 w-4 text-[#D4AF37]" />
                <span>Transaction & Deed History</span>
              </h4>

              {loadingTx ? (
                <div className="py-12 text-center text-xs text-[#D4AF37] animate-pulse font-semibold">
                  Querying transaction logs...
                </div>
              ) : transactions.length === 0 ? (
                <div className="py-12 text-center text-xs text-gray-400">
                  No settled purchase histories on this email account. Any buyouts completed through Paystack show up here instantly.
                </div>
              ) : (
                <div className="space-y-3 max-h-[380px] overflow-y-auto custom-scrollbar pr-1">
                  {transactions.map((tx) => (
                    <div key={tx.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <span className="font-bold text-[#0A0A0A] text-xs block truncate max-w-[180px]">{tx.property_title}</span>
                          <span className="text-[9px] text-gray-500 font-mono block mt-0.5">Ref: {tx.transaction_reference}</span>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider border shrink-0 ${
                          tx.payment_status === 'Successful'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {tx.payment_status}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-2.5 border-t border-gray-200">
                        <span className="text-emerald-700 font-mono font-bold text-xs">₦{tx.amount.toLocaleString()}</span>
                        {tx.payment_status === 'Successful' && (
                          <button
                            onClick={() => handleDownloadReceipt(tx)}
                            className="bg-white hover:bg-gray-50 border border-gray-200 px-2.5 py-1 text-[9px] text-gray-700 font-bold uppercase tracking-wider flex items-center space-x-1.5 rounded transition-all cursor-pointer"
                          >
                            <Download className="h-3 w-3 text-[#D4AF37]" />
                            <span>Download Receipt</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
