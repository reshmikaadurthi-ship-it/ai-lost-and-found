import React from 'react';
import { MapPin, Calendar, Tag, ShieldCheck, Sparkles, Eye, ArrowUpRight } from 'lucide-react';

export default function ItemCard({ item, onSelect, onClaim, topMatchScore }) {
  const isLost = item.type === 'lost';

  return (
    <div className="glass-panel glass-panel-hover rounded-3xl overflow-hidden flex flex-col group relative border border-slate-800/80">
      
      {/* Top Image & Badge Container */}
      <div className="relative h-52 w-full overflow-hidden bg-slate-900">
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1584438784894-089d6a62b8fa?auto=format&fit=crop&w=800&q=80';
          }}
        />

        {/* Overlay Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>

        {/* Type Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span
            className={`px-3 py-1 text-xs font-extrabold uppercase tracking-wider rounded-xl backdrop-blur-md shadow-md ${
              isLost
                ? 'bg-rose-500/80 text-white border border-rose-400/40'
                : 'bg-emerald-500/80 text-white border border-emerald-400/40'
            }`}
          >
            {isLost ? 'Lost Item' : 'Found Item'}
          </span>

          <span className="px-2.5 py-1 text-xs font-semibold rounded-xl bg-slate-900/80 text-slate-300 border border-slate-700/60 backdrop-blur-md">
            {item.category}
          </span>
        </div>

        {/* AI High Match Badge (if applicable) */}
        {topMatchScore && topMatchScore >= 60 && (
          <div className="absolute top-3 right-3 px-3 py-1 text-xs font-bold rounded-xl bg-indigo-600/90 text-white border border-indigo-400/50 backdrop-blur-md flex items-center gap-1 shadow-lg shadow-indigo-500/30">
            <Sparkles className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
            <span>{topMatchScore}% AI Match</span>
          </div>
        )}
      </div>

      {/* Content Container */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <div className="flex items-center justify-between gap-2 text-xs text-slate-400 mb-1">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-indigo-400" />
              <span className="truncate max-w-[180px]">{item.location}</span>
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>{item.date}</span>
            </span>
          </div>

          <h3 className="text-lg font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1">
            {item.title}
          </h3>

          <p className="text-slate-400 text-xs mt-2 line-clamp-2 leading-relaxed">
            {item.description}
          </p>

          {/* Color & Brand tags */}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {item.brand && item.brand !== 'N/A' && (
              <span className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                {item.brand}
              </span>
            )}
            {item.color && (
              <span className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                Color: {item.color}
              </span>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t border-slate-800/80 flex items-center gap-2">
          <button
            onClick={() => onSelect(item)}
            className="flex-1 py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 border border-slate-700/60"
          >
            <Eye className="w-3.5 h-3.5" />
            View Details
          </button>

          {!isLost ? (
            <button
              onClick={() => onClaim(item)}
              className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Claim Item
            </button>
          ) : (
            <button
              onClick={() => onSelect(item)}
              className="flex-1 py-2 px-3 rounded-xl bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 border border-indigo-500/40 text-xs font-bold transition-all flex items-center justify-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Find Matches
            </button>
          )}
        </div>

      </div>

    </div>
  );
}
