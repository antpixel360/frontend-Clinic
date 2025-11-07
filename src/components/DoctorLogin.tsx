import React, { useState } from "react";
import { requestDoctorOtp, verifyDoctorOtp } from "../lib/doctorAuthApi";

interface Props {
  onAuthenticated: (token: string) => void;
}

const DoctorLogin: React.FC<Props> = ({ onAuthenticated }) => {
  const [mobile, setMobile] = useState("");
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mobile.length !== 10) {
      setError("Enter 10 digit mobile.");
      return;
    }
    setError(""); setLoading(true);
    try {
      await requestDoctorOtp(mobile);
      setSent(true);
    } catch (err: any) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length < 4) { setError("Invalid OTP."); return; }
    setError(""); setLoading(true);
    try {
      const token = await verifyDoctorOtp(mobile, code);
      onAuthenticated(token);
    } catch (err: any) {
      setError(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-xl shadow-md space-y-6">
      <h2 className="text-xl font-bold text-slate-800">Doctor Portal Login</h2>
      {!sent ? (
        <form onSubmit={sendOtp} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Mobile Number</label>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g,"").slice(-10))}
              className="w-full border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-sky-400"
              placeholder="Enter 10 digits"
              maxLength={10}
              required
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={loading || mobile.length !== 10}
            className="w-full py-2 rounded-md bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send OTP"}
          </button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Enter OTP</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g,"").slice(0,6))}
              className="w-full border rounded-md px-3 py-2 tracking-widest text-center focus:outline-none focus:ring-2 focus:ring-sky-400 font-mono"
              placeholder="------"
              maxLength={6}
              required
            />
            <p className="text-xs text-slate-500 mt-1">Check SMS (expires in 5 min)</p>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => { setSent(false); setCode(""); }}
                className="flex-1 py-2 rounded-md border font-semibold text-slate-700 hover:bg-slate-50"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading || code.length < 4}
                className="flex-1 py-2 rounded-md bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold disabled:opacity-60"
              >
                {loading ? "Verifying..." : "Verify OTP"}
              </button>
            </div>
        </form>
      )}
    </div>
  );
};

export default DoctorLogin;