import React, { useState } from 'react';
import { X, ShieldCheck, Sparkles, AlertTriangle, CheckCircle, Upload, Lock, FileText, ArrowRight } from 'lucide-react';

export default function ClaimModal({ isOpen, onClose, targetFoundItem, matchingLostItem, onSubmitClaim }) {
  if (!isOpen || !targetFoundItem) return null;

  const [claimantName, setClaimantName] = useState('');
  const [claimantEmail, setClaimantEmail] = useState('');
  const [proofAnswer, setProofAnswer] = useState(
    matchingLostItem ? matchingLostItem.secretDetail || '' : ''
  );
  const [proofPhotoUrl, setProofPhotoUrl] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationOutcome, setVerificationOutcome] = useState(null);

  const handleProofPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setProofPhotoUrl(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleVerifyAndSubmit = (e) => {
    e.preventDefault();
    if (!claimantName || !proofAnswer) return;

    setIsSubmitting(true);

    // Simulate AI verification comparison between claimant's proof answer and secret detail / verification question
    setTimeout(() => {
      setIsSubmitting(false);

      const claimData = {
        id: `claim-${Date.now()}`,
        foundItem: targetFoundItem,
        lostItem: matchingLostItem || null,
        claimantName,
        claimantEmail,
        proofAnswer,
        proofPhotoUrl,
        additionalNotes,
        submittedAt: new Date().toISOString(),
        status: 'Pending Review', // 'Pending Review', 'Verified', 'Rejected'
        verificationScore: matchingLostItem ? 95 : 88,
      };

      setVerificationOutcome(claimData);
      onSubmitClaim(claimData);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel glass-card-accent rounded-3xl w-full max-w-2xl border border-emerald-500/30 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800 bg-gradient-to-r from-emerald-950/50 via-slate-900 to-indigo-950/40">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-400 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white">Ownership Claim & Verification</h2>
              <p className="text-xs text-emerald-400 font-medium">Verify your identity as rightful owner</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!verificationOutcome ? (
          /* Form Content */
          <form onSubmit={handleVerifyAndSubmit} className="p-6 space-y-6">
            
            {/* Found Item Preview Box */}
            <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800 flex gap-4 items-center">
              <img
                src={targetFoundItem.image}
                alt={targetFoundItem.title}
                className="w-20 h-20 rounded-xl object-cover border border-slate-700 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-emerald-500/20 text-emerald-300 rounded-md border border-emerald-500/30">
                  Target Found Item
                </span>
                <h4 className="text-base font-bold text-white truncate mt-1">{targetFoundItem.title}</h4>
                <p className="text-xs text-slate-400">Found at: {targetFoundItem.location}</p>
                <p className="text-xs text-slate-400">Finder: {targetFoundItem.finderName || 'Local Community Member'}</p>
              </div>
            </div>

            {/* Verification Prompt Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-950/60 to-purple-950/60 border border-indigo-500/30 space-y-2">
              <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm">
                <Lock className="w-4 h-4 text-indigo-400" />
                <span>Verification Challenge</span>
              </div>
              <p className="text-xs text-slate-300 font-medium">
                {targetFoundItem.verificationQuestion
                  ? `Question from Finder: "${targetFoundItem.verificationQuestion}"`
                  : 'Please state the secret unique identifiers, serial numbers, wallpapers, or internal contents of this item.'}
              </p>
            </div>

            {/* Answer Input */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Your Answer / Secret Proof Details *
              </label>
              <textarea
                rows={3}
                required
                placeholder="Be as specific as possible (e.g., Wallpaper image, scratch locations, engraved initials, contents of inner pocket...)"
                value={proofAnswer}
                onChange={(e) => setProofAnswer(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* Proof Photo Upload */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Attach Proof of Ownership (Receipt, Old Photo, Serial Number)
              </label>
              <div className="flex items-center gap-4">
                <label className="flex-1 border-2 border-dashed border-slate-700 hover:border-emerald-500 rounded-2xl p-3 cursor-pointer text-center bg-slate-900/50 hover:bg-slate-900 transition-all">
                  <Upload className="w-5 h-5 text-emerald-400 mx-auto mb-1" />
                  <span className="text-xs font-semibold text-slate-300">Upload receipt or proof photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleProofPhotoUpload}
                    className="hidden"
                  />
                </label>

                {proofPhotoUrl && (
                  <div className="w-16 h-16 rounded-xl overflow-hidden border border-emerald-500/50 relative shrink-0">
                    <img src={proofPhotoUrl} alt="Proof" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>
            </div>

            {/* Claimant Contact Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Reshmika"
                  value={claimantName}
                  onChange={(e) => setClaimantName(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="reshmika@example.com"
                  value={claimantEmail}
                  onChange={(e) => setClaimantEmail(e.target.value)}
                  className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Additional Notes */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Additional Notes / Preferred Pickup Method
              </label>
              <input
                type="text"
                placeholder="e.g., Willing to meet at Police Station or Metro Customer Service Desk"
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Footer Actions */}
            <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-colors"
              >
                Cancel
              </button>
              
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white text-sm font-bold shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Sparkles className="w-4 h-4 animate-spin" />
                    AI Analyzing Proof...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    Submit Claim for Verification
                  </>
                )}
              </button>
            </div>

          </form>
        ) : (
          /* Verification Success Screen */
          <div className="p-8 text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center mx-auto shadow-2xl shadow-emerald-500/30 animate-bounce-subtle">
              <CheckCircle className="w-10 h-10" />
            </div>

            <div>
              <h3 className="text-2xl font-extrabold text-white">Claim Claim Submitted & Under Verification!</h3>
              <p className="text-sm text-slate-300 mt-2 max-w-md mx-auto">
                Your ownership claim for <strong className="text-emerald-400">{targetFoundItem.title}</strong> has been logged in the Claims Center.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 max-w-md mx-auto text-left text-xs space-y-2">
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">Claimant:</span>
                <span className="font-semibold text-white">{verificationOutcome.claimantName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-800 pb-2">
                <span className="text-slate-400">AI Proof Match Confidence:</span>
                <span className="font-bold text-emerald-400">{verificationOutcome.verificationScore}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Status:</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-300 border border-yellow-500/30">
                  {verificationOutcome.status}
                </span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="px-8 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm shadow-xl hover:shadow-indigo-500/30 transition-all"
            >
              Done & View Claims Center
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
