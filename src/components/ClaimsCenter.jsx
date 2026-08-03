import React from 'react';
import { ShieldCheck, CheckCircle2, Clock, XCircle, Sparkles, MapPin, ExternalLink, ShieldAlert } from 'lucide-react';

export default function ClaimsCenter({ claims, onUpdateClaimStatus }) {
  if (!claims || claims.length === 0) {
    return (
      <div className="glass-panel rounded-3xl p-12 text-center max-w-2xl mx-auto space-y-4 border border-slate-800">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center mx-auto">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <h3 className="text-xl font-bold text-white">No Active Ownership Claims</h3>
        <p className="text-sm text-slate-400">
          When a user claims a found item or verifies proof of ownership, claim status and AI verification logs will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            Claims & Proof Verification Hub
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Review submitted ownership claims, verify secret proof challenges, and authorize safe handovers.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900 px-4 py-2 rounded-2xl border border-slate-800 text-xs text-slate-300">
          <Sparkles className="w-4 h-4 text-emerald-400" />
          <span>Active Claims: <strong>{claims.length}</strong></span>
        </div>
      </div>

      {/* Claims List */}
      <div className="space-y-4">
        {claims.map((claim) => (
          <div
            key={claim.id}
            className="glass-panel rounded-3xl p-6 border border-slate-800 hover:border-slate-700 transition-all space-y-4"
          >
            
            {/* Top Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">
                    Claim for: {claim.foundItem?.title}
                  </h4>
                  <p className="text-xs text-slate-400">
                    Submitted by <strong>{claim.claimantName}</strong> ({claim.claimantEmail}) on {new Date(claim.submittedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Status Badge */}
              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 text-xs font-bold rounded-xl border flex items-center gap-1.5 ${
                    claim.status === 'Verified' || claim.status === 'Reunited'
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                      : claim.status === 'Rejected'
                      ? 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                      : 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
                  }`}
                >
                  {claim.status === 'Verified' && <CheckCircle2 className="w-3.5 h-3.5" />}
                  {claim.status === 'Pending Review' && <Clock className="w-3.5 h-3.5 animate-spin" />}
                  {claim.status === 'Rejected' && <XCircle className="w-3.5 h-3.5" />}
                  {claim.status}
                </span>

                <span className="px-3 py-1 text-xs font-extrabold rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                  {claim.verificationScore || 90}% AI Confidence
                </span>
              </div>
            </div>

            {/* Proof Body Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              
              {/* Submitted Proof Details */}
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2">
                <span className="font-bold text-indigo-300 block uppercase tracking-wider text-[10px]">
                  Claimant Proof Answer
                </span>
                <p className="text-slate-200 leading-relaxed font-mono bg-slate-950 p-3 rounded-xl border border-slate-800">
                  "{claim.proofAnswer}"
                </p>

                {claim.additionalNotes && (
                  <p className="text-slate-400 mt-2">
                    <strong>Note:</strong> {claim.additionalNotes}
                  </p>
                )}
              </div>

              {/* Found Item Context & Photo */}
              <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex gap-4 items-center">
                <img
                  src={claim.foundItem?.image}
                  alt={claim.foundItem?.title}
                  className="w-20 h-20 rounded-xl object-cover border border-slate-700 shrink-0"
                />
                <div className="space-y-1">
                  <span className="text-[10px] font-bold text-emerald-400 uppercase">Found Location</span>
                  <p className="text-white font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-indigo-400" />
                    {claim.foundItem?.location}
                  </p>
                  <p className="text-slate-400 text-[11px]">
                    Finder: {claim.foundItem?.finderName || 'Local Member'}
                  </p>
                </div>
              </div>

            </div>

            {/* Verification Control Buttons */}
            <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
              <span className="text-xs text-slate-400">
                Update verification state for this item:
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onUpdateClaimStatus(claim.id, 'Verified')}
                  className="px-3.5 py-1.5 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Approve Ownership Proof
                </button>

                <button
                  onClick={() => onUpdateClaimStatus(claim.id, 'Reunited')}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20"
                >
                  Mark Item as Reunited 🎉
                </button>

                <button
                  onClick={() => onUpdateClaimStatus(claim.id, 'Rejected')}
                  className="px-3.5 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/40 text-rose-300 border border-rose-800/40 text-xs font-semibold transition-all"
                >
                  Reject Claim
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* Safe Handover Advice Box */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900 border border-indigo-500/30 space-y-3">
        <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm">
          <ShieldAlert className="w-5 h-5 text-indigo-400" />
          <span>Safe Exchange Guidelines</span>
        </div>
        <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-5">
          <li>Always meet in a well-lit, public location (e.g. Police station lobby, Bank vestibule, Metro customer service desk).</li>
          <li>Never share sensitive financial passwords or personal identity credentials.</li>
          <li>Verify serial numbers or secret physical marks in person before transferring high-value electronics.</li>
        </ul>
      </div>

    </div>
  );
}
