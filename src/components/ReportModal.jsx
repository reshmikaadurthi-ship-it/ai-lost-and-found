import React, { useState } from 'react';
import { X, Sparkles, Upload, MapPin, Calendar, Tag, AlertCircle, HelpCircle } from 'lucide-react';
import { CATEGORIES } from '../data/mockItems';
import { extractAITags } from '../utils/aiMatcher';

export default function ReportModal({ isOpen, onClose, onSubmitItem }) {
  if (!isOpen) return null;

  const [type, setType] = useState('lost'); // 'lost' | 'found'
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [brand, setBrand] = useState('');
  const [color, setColor] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [description, setDescription] = useState('');
  const [secretDetail, setSecretDetail] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isSimulatingAI, setIsSimulatingAI] = useState(false);
  const [aiTags, setAiTags] = useState([]);

  // Default preset images for fast demo testing if user doesn't upload
  const PRESET_IMAGES = [
    'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
    'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=800&q=80'
  ];

  const handleTitleOrDescChange = (newTitle, newDesc, newCat) => {
    const tags = extractAITags(newTitle, newDesc, newCat);
    setAiTags(tags);
  };

  const handleImageFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setIsSimulatingAI(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result);
        setTimeout(() => {
          setIsSimulatingAI(false);
          setAiTags((prev) => [...prev, 'Uploaded Photo', 'AI Verified Image']);
        }, 800);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !location || !description) return;

    const finalImage = imageUrl || PRESET_IMAGES[Math.floor(Math.random() * PRESET_IMAGES.length)];

    const newItem = {
      id: `${type}-${Date.now()}`,
      type,
      title,
      category,
      brand: brand || 'N/A',
      color: color || 'Standard',
      location,
      date,
      description,
      secretDetail: type === 'lost' ? secretDetail : undefined,
      verificationQuestion: type === 'found' ? secretDetail : undefined,
      image: finalImage,
      tags: aiTags.length > 0 ? aiTags : [category, color || 'Item'],
      contactName: contactName || 'Anonymous User',
      contactEmail: contactEmail || 'user@example.com',
      status: 'Active',
      createdAt: new Date().toISOString()
    };

    onSubmitItem(newItem);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-panel glass-card-accent rounded-3xl w-full max-w-2xl border border-slate-700/80 shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in duration-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">Report Lost or Found Item</h2>
              <p className="text-xs text-slate-400">FindIt AI will scan and auto-match your listing</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          
          {/* Type Selector Toggle */}
          <div className="grid grid-cols-2 gap-3 p-1.5 bg-slate-900 rounded-2xl border border-slate-800">
            <button
              type="button"
              onClick={() => setType('lost')}
              className={`py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                type === 'lost'
                  ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <AlertCircle className="w-4 h-4" />
              I Lost Something
            </button>
            <button
              type="button"
              onClick={() => setType('found')}
              className={`py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 ${
                type === 'found'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              I Found Something
            </button>
          </div>

          {/* Title & Category */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Item Title *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. iPhone 15 Pro Blue / Brown Leather Wallet"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  handleTitleOrDescChange(e.target.value, description, category);
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Category *
              </label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  handleTitleOrDescChange(title, description, e.target.value);
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors"
              >
                {CATEGORIES.filter((c) => c !== 'All Categories').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Brand & Color & Location */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Brand / Manufacturer
              </label>
              <input
                type="text"
                placeholder="e.g. Apple, Sony, Fossil"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Primary Color
              </label>
              <input
                type="text"
                placeholder="e.g. Midnight Blue, Black, Gold"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                {type === 'lost' ? 'Date Lost' : 'Date Found'}
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Location */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              {type === 'lost' ? 'Location Lost *' : 'Location Found *'}
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                placeholder="e.g. Metro Station Terminal 3, Park Fountain, Cafe Parking"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Public Description *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Provide a clear description of the item, condition, and circumstances..."
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                handleTitleOrDescChange(title, e.target.value, category);
              }}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Secret Details / Verification Question (Anti-Fraud ownership security) */}
          <div className="p-4 rounded-2xl bg-indigo-950/40 border border-indigo-800/40 space-y-2">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-indigo-400" />
              <h4 className="text-xs font-bold text-indigo-200 uppercase tracking-wider">
                {type === 'lost' ? 'Secret Proof Detail (Private)' : 'Ownership Verification Question'}
              </h4>
            </div>
            <p className="text-[11px] text-slate-400">
              {type === 'lost'
                ? 'Only used to verify when someone claims to have found your item (e.g. wallpaper picture, serial number ending, hidden mark inside).'
                : 'Question asked to anyone claiming this item to prove they are the true owner.'}
            </p>
            <input
              type="text"
              placeholder={
                type === 'lost'
                  ? 'e.g. Wallpaper is my dog wearing space goggles; serial ends in 8892'
                  : 'e.g. What picture wallpaper is on the lock screen or what initials are inside?'
              }
              value={secretDetail}
              onChange={(e) => setSecretDetail(e.target.value)}
              className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-indigo-700/60 text-white text-sm focus:outline-none focus:border-indigo-400"
            />
          </div>

          {/* Image Upload + Live AI Tag Extraction */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">
              Upload Item Photo
            </label>
            <div className="flex items-center gap-4">
              <label className="flex-1 border-2 border-dashed border-slate-700 hover:border-indigo-500 rounded-2xl p-4 cursor-pointer text-center bg-slate-900/50 hover:bg-slate-900 transition-all">
                <Upload className="w-6 h-6 text-indigo-400 mx-auto mb-1" />
                <span className="text-xs font-semibold text-slate-300">Click to choose image file</span>
                <span className="block text-[10px] text-slate-500 mt-0.5">JPG, PNG up to 10MB</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageFileChange}
                  className="hidden"
                />
              </label>

              {imageUrl && (
                <div className="w-20 h-20 rounded-2xl overflow-hidden border border-slate-700 relative shrink-0">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  {isSimulatingAI && (
                    <div className="absolute inset-0 bg-indigo-950/80 backdrop-blur-sm flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-indigo-400 animate-spin" />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* AI Tags Preview */}
            {aiTags.length > 0 && (
              <div className="flex items-center gap-2 mt-3">
                <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                <span className="text-xs text-slate-400 font-semibold">Extracted AI Tags:</span>
                <div className="flex flex-wrap gap-1">
                  {aiTags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/30"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Contact Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Your Name</label>
              <input
                type="text"
                placeholder="e.g. Reshmika"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Email / Phone</label>
              <input
                type="email"
                placeholder="reshmika@example.com"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="w-full px-4 py-2 rounded-xl bg-slate-900 border border-slate-700/80 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Submit Footer */}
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
              className={`px-6 py-2.5 rounded-xl text-white text-sm font-bold shadow-lg transition-all flex items-center gap-2 ${
                type === 'lost'
                  ? 'bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500 shadow-rose-600/25'
                  : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 shadow-emerald-600/25'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Publish Listing & Run AI Match
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
