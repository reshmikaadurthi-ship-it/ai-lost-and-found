import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ItemCard from './components/ItemCard';
import AIMatchCard from './components/AIMatchCard';
import ReportModal from './components/ReportModal';
import ClaimModal from './components/ClaimModal';
import ItemDetailModal from './components/ItemDetailModal';
import ClaimsCenter from './components/ClaimsCenter';
import { INITIAL_LOST_ITEMS, INITIAL_FOUND_ITEMS, CATEGORIES } from './data/mockItems';
import { calculateAIMatch } from './utils/aiMatcher';
import { Search, Sparkles, ShieldCheck, HeartHandshake, Layers, Filter, CheckCircle2, ArrowRight } from 'lucide-react';

export default function App() {
  // Navigation & View States
  const [activeTab, setActiveTab] = useState('lost'); // 'lost' | 'found' | 'ai-matcher' | 'claims'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');

  // Core Data States with LocalStorage Persistence
  const [items, setItems] = useState(() => {
    const saved = localStorage.getItem('findit_items');
    return saved ? JSON.parse(saved) : [...INITIAL_LOST_ITEMS, ...INITIAL_FOUND_ITEMS];
  });

  const [claims, setClaims] = useState(() => {
    const saved = localStorage.getItem('findit_claims');
    if (saved) return JSON.parse(saved);
    
    // Seed default claim for demonstration
    return [
      {
        id: 'claim-seed-1',
        foundItem: INITIAL_FOUND_ITEMS[0],
        lostItem: INITIAL_LOST_ITEMS[0],
        claimantName: 'Alex Rivera',
        claimantEmail: 'alex.rivera@example.com',
        proofAnswer: 'Lock screen wallpaper is my retriever dog wearing space goggles. Serial number ends in 8892.',
        submittedAt: '2026-08-02T10:15:00Z',
        status: 'Pending Review',
        verificationScore: 95
      }
    ];
  });

  // Modal Controls State
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [selectedDetailItem, setSelectedDetailItem] = useState(null);
  const [claimingFoundItem, setClaimingFoundItem] = useState(null);
  const [claimingLostItem, setClaimingLostItem] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Persist State to LocalStorage
  useEffect(() => {
    localStorage.setItem('findit_items', JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem('findit_claims', JSON.stringify(claims));
  }, [claims]);

  // Show Temporary Toast
  const showNotification = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 4000);
  };

  // Item Handlers
  const handleAddNewItem = (newItem) => {
    setItems((prev) => [newItem, ...prev]);
    showNotification(`Successfully posted ${newItem.type === 'lost' ? 'Lost' : 'Found'} item! AI Match Engine is scanning...`);
    
    // Switch to AI Matcher tab if new item was added
    setTimeout(() => {
      setActiveTab('ai-matcher');
    }, 600);
  };

  const handleInitiateClaim = (foundItem, matchingLost = null) => {
    setClaimingFoundItem(foundItem);
    setClaimingLostItem(matchingLost);
  };

  const handleSaveClaim = (claimData) => {
    setClaims((prev) => [claimData, ...prev]);
    showNotification('Claim ownership request submitted to verification center!');
  };

  const handleUpdateClaimStatus = (claimId, newStatus) => {
    setClaims((prev) =>
      prev.map((c) => (c.id === claimId ? { ...c, status: newStatus } : c))
    );
    showNotification(`Claim status updated to: ${newStatus}`);
  };

  // Filtered Items Computation
  const lostItems = items.filter((item) => item.type === 'lost');
  const foundItems = items.filter((item) => item.type === 'found');

  const getFilteredItems = (itemList) => {
    return itemList.filter((item) => {
      const matchesSearch =
        searchQuery === '' ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.brand && item.brand.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesCat =
        selectedCategory === 'All Categories' || item.category === selectedCategory;

      return matchesSearch && matchesCat;
    });
  };

  // AI Matches Auto-Calculation (pairing lost and found items)
  const aiMatches = React.useMemo(() => {
    const pairs = [];
    lostItems.forEach((lost) => {
      foundItems.forEach((found) => {
        const match = calculateAIMatch(lost, found);
        if (match.score >= 35) {
          pairs.push({
            id: `${lost.id}-${found.id}`,
            lostItem: lost,
            foundItem: found,
            match,
          });
        }
      });
    });

    return pairs.sort((a, b) => b.match.score - a.match.score);
  }, [items]);

  // Top Match Score helper for ItemCard badges
  const getTopMatchScoreForItem = (item) => {
    const relevant = aiMatches.filter((m) =>
      item.type === 'lost' ? m.lostItem.id === item.id : m.foundItem.id === item.id
    );
    return relevant.length > 0 ? relevant[0].match.score : null;
  };

  const displayedList = activeTab === 'lost' ? getFilteredItems(lostItems) : getFilteredItems(foundItems);
  const pendingClaimsCount = claims.filter((c) => c.status === 'Pending Review').length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      
      {/* Toast Notification Floating Bar */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-2xl bg-indigo-600 text-white font-bold text-sm shadow-2xl shadow-indigo-500/40 border border-indigo-400/40 flex items-center gap-2 animate-in fade-in slide-in-from-bottom duration-300">
          <Sparkles className="w-5 h-5 text-yellow-300 animate-spin" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenReportModal={() => setIsReportModalOpen(true)}
        pendingClaimsCount={pendingClaimsCount}
      />

      {/* Hero Section */}
      <section className="relative pt-12 pb-10 border-b border-slate-800/60 overflow-hidden">
        
        {/* Glow Spheres */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[300px] bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
          
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>AI-Powered Lost & Found Matcher System</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight">
            Lost Something? Found Something? <br />
            <span className="gradient-text">Let AI Reunite You Instantly.</span>
          </h1>

          <p className="text-slate-400 text-sm sm:text-base max-w-2xl mx-auto">
            Our automated AI Match Engine compares visual attributes, descriptions, dates, and locations while verifying ownership with secret proof challenges.
          </p>

          {/* Stats Cards Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto pt-4">
            <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="text-left">
                <span className="text-2xl font-extrabold text-white">{items.length}</span>
                <span className="text-xs text-slate-400 block font-medium">Items Reported</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="text-left">
                <span className="text-2xl font-extrabold text-purple-300">{aiMatches.length}</span>
                <span className="text-xs text-slate-400 block font-medium">AI Matches Detected</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-panel p-4 rounded-2xl border border-slate-800 flex items-center justify-between">
              <div className="text-left">
                <span className="text-2xl font-extrabold text-emerald-400">98.4%</span>
                <span className="text-xs text-slate-400 block font-medium">Reunion Accuracy</span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center">
                <HeartHandshake className="w-5 h-5" />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
        
        {/* Search & Category Filter Toolbar (Shown on Lost / Found tabs) */}
        {(activeTab === 'lost' || activeTab === 'found') && (
          <div className="glass-panel p-4 rounded-3xl border border-slate-800 flex flex-col md:flex-row gap-4 items-center justify-between shadow-xl">
            
            {/* Search Input */}
            <div className="relative flex-1 w-full">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="text"
                placeholder={`Search ${activeTab === 'lost' ? 'lost' : 'found'} items by title, brand, or location...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-3.5 text-xs text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" />
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

          </div>
        )}

        {/* Tab 1 & Tab 2: Item Grid Feed (Lost / Found) */}
        {(activeTab === 'lost' || activeTab === 'found') && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>{activeTab === 'lost' ? 'Browse Reported Lost Items' : 'Browse Reported Found Items'}</span>
                <span className="px-2.5 py-0.5 text-xs font-extrabold rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {displayedList.length}
                </span>
              </h2>

              <button
                onClick={() => setIsReportModalOpen(true)}
                className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                + Add New Report <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {displayedList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {displayedList.map((item) => (
                  <ItemCard
                    key={item.id}
                    item={item}
                    topMatchScore={getTopMatchScoreForItem(item)}
                    onSelect={(selected) => setSelectedDetailItem(selected)}
                    onClaim={(target) => handleInitiateClaim(target)}
                  />
                ))}
              </div>
            ) : (
              <div className="glass-panel rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4 border border-slate-800">
                <Search className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-lg font-bold text-white">No items found matching criteria</h3>
                <p className="text-xs text-slate-400">
                  Try clearing your search terms or selecting another category.
                </p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All Categories');
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: AI Smart Match Engine View */}
        {activeTab === 'ai-matcher' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-purple-400" />
                  AI Automated Smart Matcher Feed
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  High confidence match pairings calculated in real-time by similarity algorithms.
                </p>
              </div>

              <div className="px-4 py-2 rounded-2xl bg-indigo-950/60 border border-indigo-800/40 text-xs text-indigo-300 font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Scanning <strong>{lostItems.length} Lost</strong> vs <strong>{foundItems.length} Found</strong> items</span>
              </div>
            </div>

            {aiMatches.length > 0 ? (
              <div className="space-y-6">
                {aiMatches.map((pair) => (
                  <AIMatchCard
                    key={pair.id}
                    matchResult={pair}
                    onInitiateClaim={(found, lost) => handleInitiateClaim(found, lost)}
                    onViewDetail={(item) => setSelectedDetailItem(item)}
                  />
                ))}
              </div>
            ) : (
              <div className="glass-panel rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4 border border-slate-800">
                <Sparkles className="w-12 h-12 text-purple-400 mx-auto animate-pulse" />
                <h3 className="text-lg font-bold text-white">No AI matches detected yet</h3>
                <p className="text-xs text-slate-400">
                  As users report more lost and found items, the AI engine automatically evaluates and links potential matches.
                </p>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Claims & Proof Verification Hub */}
        {activeTab === 'claims' && (
          <ClaimsCenter
            claims={claims}
            onUpdateClaimStatus={handleUpdateClaimStatus}
          />
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-8 mt-16 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-bold text-slate-400">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>FindIt AI Lost & Found Platform</span>
          </div>
          <p>© 2026 FindIt AI. Built with intelligent match algorithms and verified ownership security.</p>
        </div>
      </footer>

      {/* Modals */}
      <ReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmitItem={handleAddNewItem}
      />

      <ClaimModal
        isOpen={!!claimingFoundItem}
        onClose={() => {
          setClaimingFoundItem(null);
          setClaimingLostItem(null);
        }}
        targetFoundItem={claimingFoundItem}
        matchingLostItem={claimingLostItem}
        onSubmitClaim={handleSaveClaim}
      />

      <ItemDetailModal
        isOpen={!!selectedDetailItem}
        onClose={() => setSelectedDetailItem(null)}
        item={selectedDetailItem}
        allItems={items}
        onClaimItem={(target) => handleInitiateClaim(target)}
        onSelectRelatedItem={(related) => setSelectedDetailItem(related)}
      />

    </div>
  );
}
