import React, { useState } from 'react';
import { requestDoctorOtp, verifyDoctorOtp } from '../../lib/doctorAuthApi';

interface DoctorLoginProps {
  onAuthenticated: (token: string) => void;
}

const DoctorLogin: React.FC<DoctorLoginProps> = ({ onAuthenticated }) => {
  const [mobile, setMobile] = useState(''); // store only 10 digits
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const msisdn = mobile ? `+91${mobile}` : ''; // E.164 with India code

  async function sendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (mobile.length !== 10) { setError('Please enter a valid 10-digit mobile number.'); return; }
    setError('');
    setLoading(true);
    try {
      // If your backend expects 10 digits without +91, change msisdn -> mobile
      await requestDoctorOtp(msisdn);
      setSent(true);
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally { setLoading(false); }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (code.length < 4) { setError('Invalid OTP.'); return; }
    setError('');
    setLoading(true);
    try {
      // If your backend expects 10 digits without +91, change msisdn -> mobile
      const token = await verifyDoctorOtp(msisdn, code);
      onAuthenticated(token);
    } catch (err: any) {
      setError(err.message || 'Verification failed. Please check the OTP.');
    } finally { setLoading(false); }
  }

  return (
    <main className="min-h-screen bg-black text-slate-100 grid place-items-center py-16 px-4">
      <div className="w-full max-w-md">
        {/* Title */}
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-extrabold tracking-tight">
            Doctor Portal Login
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Secure one-time passcode via SMS
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/10 bg-neutral-900/70 backdrop-blur-sm shadow-[0_10px_30px_-12px_rgba(0,0,0,0.8)] overflow-hidden">
          <div className="p-6 sm:p-7">
            {!sent ? (
              <form onSubmit={sendOtp} className="space-y-5" aria-label="Request OTP">
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-2">
                    Mobile Number
                  </label>

                  {/* Input group with +91 prefix */}
                  <div className="flex items-stretch rounded-lg border border-white/10 bg-neutral-900 focus-within:ring-2 focus-within:ring-cyan-400/60">
                    <span className="px-3 sm:px-4 inline-flex items-center text-slate-300 bg-neutral-800 border-r border-white/10 select-none text-sm font-semibold tracking-wide rounded-l-lg">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={mobile}
                      onChange={(e) =>
                        setMobile(e.target.value.replace(/\D/g, '').slice(-10))
                      }
                      className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 px-3 py-2.5 rounded-r-lg focus:outline-none"
                      placeholder="10-digit mobile"
                      maxLength={10}
                      required
                      aria-label="10 digit mobile number"
                    />
                  </div>

                  <p className="mt-1.5 text-xs text-slate-500">
                    India only. We’ll send an OTP to {mobile ? msisdn : '+91XXXXXXXXXX'}.
                  </p>
                </div>

                {error && (
                  <p className="text-sm font-medium text-rose-400">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={loading || mobile.length !== 10}
                  className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold tracking-wide shadow-[0_12px_28px_-12px_rgba(56,189,248,0.6)] disabled:opacity-60 disabled:cursor-not-allowed transition-transform hover:translate-y-[-1px]"
                >
                  {loading ? 'Sending…' : 'Send OTP'}
                </button>
              </form>
            ) : (
              <form onSubmit={verify} className="space-y-5" aria-label="Verify OTP">
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-2">
                    Enter OTP
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={code}
                    onChange={(e) =>
                      setCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                    }
                    className="w-full border border-white/10 rounded-lg px-3 py-2.5 tracking-[0.6em] text-center focus:outline-none focus:ring-2 focus:ring-cyan-400/60 font-mono bg-neutral-900 text-slate-100 placeholder-slate-500"
                    placeholder="______"
                    maxLength={6}
                    required
                    aria-label="6 digit OTP"
                  />
                  <p className="text-xs text-slate-500 mt-2">
                    Sent to <span className="font-semibold text-slate-300">{msisdn}</span>. Expires in 5 minutes.
                  </p>
                </div>

                {error && (
                  <p className="text-sm font-medium text-rose-400">{error}</p>
                )}

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => { setSent(false); setCode(''); }}
                    className="flex-1 py-2.5 rounded-lg border border-white/10 bg-neutral-900 text-slate-200 font-semibold hover:bg-neutral-800 transition"
                  >
                    Change number
                  </button>
                  <button
                    type="submit"
                    disabled={loading || code.length < 4}
                    className="flex-1 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold tracking-wide shadow-[0_12px_28px_-12px_rgba(56,189,248,0.6)] disabled:opacity-60 disabled:cursor-not-allowed transition-transform hover:translate-y-[-1px]"
                  >
                    {loading ? 'Verifying…' : 'Verify OTP'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Small legal/help line */}
        <p className="mt-4 text-center text-xs text-slate-500">
          By continuing you agree to our terms. Trouble logging in? Contact clinic admin.
        </p>
      </div>
    </main>
  );
};

export default DoctorLogin;