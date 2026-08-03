import React from 'react';
import { Sparkles, ShieldCheck, ArrowRight, CheckCircle2, AlertCircle, MapPin, Calendar } from 'lucide-react';

export default function AIMatchCard({ matchResult, onInitiateClaim, onViewDetail }) {
  const { lostItem, foundItem, match } = matchResult;
  const score = match.score;

  // Determine badge theme based on match score
  let scoreColor = 'from-emerald-500 to-teal-400 border-emerald-400';
  let badgeText = 'High Probability Match';
  if (score < 75 && score >= 50) {
    scoreColor = 'from-indigo-500 to-purple-400 border-indigo-400';
    badgeText = 'Moderate Match';
  } else if (score < 50) {
    scoreColor = 'from-amber-500 to-orange-400 border-amber-400';
    badgeText = 'Possible Match';
  }

  return (
    <div className="glass-panel glass-card-accent rounded-3xl p-6 relative overflow-hidden border border-slate-800 shadow-2xl">
      
      {/* Background Subtle AI Glow */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Top Bar with Match Score */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className={`w-14 h-14 rounded-2xl bg-gradient-to-tr ${scoreColor} flex items-center justify-center text-slate-950 font-black text-xl shadow-lg border`}>
            {score}%
          </div>
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-purple-400" />
              <span className="text-sm font-bold text-white uppercase tracking-wider">{badgeText}</span>
            </div>
            <p className="text-xs text-slate-400">Calculated by FindIt AI Matcher Engine</p>
          </div>
        </div>

        {/* Attribute Badges */}
        <div className="flex flex-wrap gap-2">
          {match.categoryMatch && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Category Match
            </span>
          )}
          {match.colorMatch && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Color Match
            </span>
          )}
          {match.locationMatch && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-purple-500/15 text-purple-400 border border-purple-500/30 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Location Proximity
            </span>
          )}
        </div>
      </div>

      {/* Side-by-Side Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
        
        {/* Left: Lost Item */}
        <div className="bg-slate-900/80 rounded-2xl p-4 border border-rose-900/30 flex gap-4 items-center">
          <img
            src={lostItem.image}
            alt={lostItem.title}
            className="w-24 h-24 rounded-xl object-cover border border-slate-700 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded-md">
              Reported Lost
            </span>
            <h4 className="text-sm font-bold text-white truncate mt-1">{lostItem.title}</h4>
            <div className="text-xs text-slate-400 space-y-0.5 mt-1">
              <p className="flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-rose-400" /> {lostItem.location}
              </p>
              <p className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" /> Lost on: {lostItem.date}
              </p>
            </div>
          </div>
        </div>

        {/* Right: Found Item */}
        <div className="bg-slate-900/80 rounded-2xl p-4 border border-emerald-900/30 flex gap-4 items-center">
          <img
            src={foundItem.image}
            alt={foundItem.title}
            className="w-24 h-24 rounded-xl object-cover border border-slate-700 shrink-0"
          />
          <div className="min-w-0 flex-1">
            <span className="px-2 py-0.5 text-[10px] font-extrabold uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md">
              Reported Found
            </span>
            <h4 className="text-sm font-bold text-white truncate mt-1">{foundItem.title}</h4>
            <div className="text-xs text-slate-400 space-y-0.5 mt-1">
              <p className="flex items-center gap-1 truncate">
                <MapPin className="w-3 h-3 text-emerald-400" /> {foundItem.location}
              </p>
              <p className="flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-400" /> Found on: {foundItem.date}
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* AI Reasons Summary & Claim Action */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-slate-800">
        <div className="text-xs text-slate-300 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
          <span>
            <strong>AI Logic:</strong> {match.reasons.join(' • ')}
          </span>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <button
            onClick={() => onViewDetail(foundItem)}
            className="flex-1 sm:flex-none px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            Compare Details
          </button>
          
          <button
            onClick={() => onInitiateClaim(foundItem, lostItem)}
            className="flex-1 sm:flex-none px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white text-xs font-bold shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            Claim & Verify Ownership
          </button>
        </div>
      </div>

    </div>
  );
}
