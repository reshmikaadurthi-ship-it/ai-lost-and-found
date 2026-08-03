import React from 'react';
import { X, MapPin, Calendar, Tag, ShieldCheck, Sparkles, User, Mail, AlertCircle, ArrowRight } from 'lucide-react';
import { calculateAIMatch } from '../utils/aiMatcher';

export default function ItemDetailModal({ isOpen, onClose, item, allItems, onClaimItem, onSelectRelatedItem }) {
  if (!isOpen || !item) return null;

  const isLost = item.type === 'lost';

  // Calculate matches specifically for this item against opposing items
  const opposingItems = allItems.filter(other => other.type !== item.type);
  const matchedPairs = opposingItems
    .map(other => {
      const match = isLost ? calculateAIMatch(item, other) : calculateAIMatch(other, item);
      return { item: other, match };
    })
    .filter(pair => pair.match.score >= 40)
    .sort((a, b) => b.match.score - a.match.score)
    .slice(0, 3);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel glass-card-accent rounded-3xl w-full max-w-3xl border border-slate-800 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in duration-200">
        
        {/* Header Bar */}
        <div className="relative h-64 w-full bg-slate-900 overflow-hidden">
          <img
            src={item.image}
            alt={item.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent"></div>
          
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-slate-950/70 hover:bg-slate-900 text-white flex items-center justify-center border border-slate-700/60 backdrop-blur-md transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-6 right-6">
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`px-3 py-1 text-xs font-extrabold uppercase rounded-xl border backdrop-blur-md ${
                  isLost
                    ? 'bg-rose-500/80 text-white border-rose-400/40'
                    : 'bg-emerald-500/80 text-white border-emerald-400/40'
                }`}
              >
                {isLost ? 'Lost Item' : 'Found Item'}
              </span>
              <span className="px-3 py-1 text-xs font-semibold rounded-xl bg-slate-900/80 text-slate-300 border border-slate-700">
                {item.category}
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-white">{item.title}</h2>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          
          {/* Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Location</span>
              <span className="text-xs font-bold text-white flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span className="truncate">{item.location}</span>
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Date</span>
              <span className="text-xs font-bold text-white flex items-center gap-1 mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{item.date}</span>
              </span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Brand</span>
              <span className="text-xs font-bold text-white block mt-0.5">{item.brand || 'N/A'}</span>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-slate-400 block">Color</span>
              <span className="text-xs font-bold text-white block mt-0.5">{item.color || 'N/A'}</span>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-bold text-white mb-2">Description</h3>
            <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/50 p-4 rounded-2xl border border-slate-800/80">
              {item.description}
            </p>
          </div>

          {/* Verification Challenge / Secret details */}
          {(item.secretDetail || item.verificationQuestion) && (
            <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/40 space-y-1">
              <span className="text-xs font-bold text-indigo-300 uppercase tracking-wider block">
                {isLost ? 'Secret Proof Detail (Private)' : 'Finder Verification Question'}
              </span>
              <p className="text-xs text-slate-300">
                {item.secretDetail || item.verificationQuestion}
              </p>
            </div>
          )}

          {/* Contact Details */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center text-slate-300">
                <User className="w-4 h-4" />
              </div>
              <div>
                <span className="text-slate-400 block">Reported By</span>
                <span className="font-bold text-white">{item.contactName || item.finderName || 'Verified User'}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 text-indigo-400 font-semibold">
              <Mail className="w-4 h-4" />
              <span>{item.contactEmail || item.finderContact || 'contact@findit.ai'}</span>
            </div>
          </div>

          {/* AI Recommended Matches specifically for this item */}
          {matchedPairs.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-400" />
                  <h4 className="text-sm font-bold text-white">
                    AI Potential Matches for this item ({matchedPairs.length})
                  </h4>
                </div>
              </div>

              <div className="space-y-2">
                {matchedPairs.map(({ item: matchedItem, match }) => (
                  <div
                    key={matchedItem.id}
                    onClick={() => onSelectRelatedItem(matchedItem)}
                    className="p-3 rounded-2xl bg-slate-900 hover:bg-slate-800/90 border border-slate-800 hover:border-indigo-500/40 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={matchedItem.image}
                        alt={matchedItem.title}
                        className="w-12 h-12 rounded-xl object-cover border border-slate-700 shrink-0"
                      />
                      <div className="min-w-0">
                        <h5 className="text-xs font-bold text-white group-hover:text-indigo-300 truncate">
                          {matchedItem.title}
                        </h5>
                        <p className="text-[11px] text-slate-400 truncate">
                          {matchedItem.location} • {matchedItem.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="px-2.5 py-1 text-xs font-bold rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {match.score}% Match
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Footer */}
          <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-sm font-semibold transition-colors"
            >
              Close
            </button>

            {!isLost && (
              <button
                onClick={() => {
                  onClose();
                  onClaimItem(item);
                }}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-sm font-bold shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                Claim Ownership & Verify Proof
              </button>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
