/**
 * Database Persistence Module for AI Lost & Found Server
 * Handles disk-persisted CRUD operations for items and claims.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

// Initial seed data
const SEED_DATA = {
  items: [
    {
      id: 'lost-101',
      type: 'lost',
      title: 'iPhone 15 Pro - Midnight Dark Blue',
      category: 'Electronics',
      brand: 'Apple',
      color: 'Blue',
      location: 'Central Metro Station Terminal 3',
      date: '2026-08-01',
      description: 'Lost my iPhone 15 Pro in a matte dark blue finish. Has a slight scratch on the top left corner bezel. Left it on the platform bench near escalator.',
      secretDetail: 'Lock screen is a wallpaper of a Golden Retriever dog wearing space goggles. Serial ends in 8892.',
      image: 'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=800&q=80',
      tags: ['iPhone', 'Apple', 'Blue', 'Electronics', 'Metro'],
      contactName: 'Alex Rivera',
      contactEmail: 'alex.rivera@example.com',
      status: 'Active',
      createdAt: '2026-08-01T14:30:00Z'
    },
    {
      id: 'lost-102',
      type: 'lost',
      title: 'Vintage Brown Leather Wallet',
      category: 'Wallet & Bags',
      brand: 'Fossil',
      color: 'Brown',
      location: 'Downtown City Park near Fountain',
      date: '2026-08-02',
      description: 'Bifold genuine leather wallet with brass snap closure. Contains my library card, driver license, and transit pass.',
      secretDetail: 'Small embossed initials "A.R." inside the coin pocket + a vintage 1995 silver coin tucked behind credit cards.',
      image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
      tags: ['Wallet', 'Leather', 'Brown', 'Fossil'],
      contactName: 'Marcus Vance',
      contactEmail: 'marcus.v@example.com',
      status: 'Active',
      createdAt: '2026-08-02T09:15:00Z'
    },
    {
      id: 'lost-103',
      type: 'lost',
      title: 'Golden Retriever Dog (Name: Rusty)',
      category: 'Pets',
      brand: 'N/A',
      color: 'Gold',
      location: 'Maplewood Park & Oak Street',
      date: '2026-08-02',
      description: 'Friendly 2-year-old Golden Retriever. Very energetic, responds to Rusty. Wearing a red nylon collar with a silver bell.',
      secretDetail: 'Microchipped ID #9820003412. Has a distinctive heart-shaped white fur patch on his chest.',
      image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80',
      tags: ['Pet', 'Dog', 'Golden Retriever', 'Friendly'],
      contactName: 'Sarah Jenkins',
      contactEmail: 'sarah.j@example.com',
      status: 'Active',
      createdAt: '2026-08-02T16:00:00Z'
    },
    {
      id: 'found-201',
      type: 'found',
      title: 'Dark Blue iPhone found on Metro Bench',
      category: 'Electronics',
      brand: 'Apple',
      color: 'Blue',
      location: 'Central Metro Station Terminal 3 Escalator',
      date: '2026-08-01',
      description: 'Found a blue iPhone lying on bench near platform escalator. Phone is powered on but locked. Preserved safely with station lost & found agent.',
      verificationQuestion: 'What is the wallpaper background image on the lock screen?',
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=800&q=80',
      tags: ['iPhone', 'Blue', 'Electronics', 'Metro Station'],
      finderName: 'Officer Miller',
      finderContact: 'transit.security@metro.gov',
      status: 'Active',
      createdAt: '2026-08-01T15:00:00Z'
    },
    {
      id: 'found-202',
      type: 'found',
      title: 'Brown Genuine Leather Wallet near Park Fountain',
      category: 'Wallet & Bags',
      brand: 'Fossil',
      color: 'Brown',
      location: 'Downtown City Park near Fountain',
      date: '2026-08-02',
      description: 'Handed over by a jogger who spotted it under the oak bench by the water fountain. Has cards and cash inside intact.',
      verificationQuestion: 'What are the initials embossed inside the coin pocket, or what special vintage item is tucked inside?',
      image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
      tags: ['Wallet', 'Leather', 'Brown', 'Park'],
      finderName: 'Elena Rostova',
      finderContact: 'elena.r@example.com',
      status: 'Active',
      createdAt: '2026-08-02T11:30:00Z'
    }
  ],
  claims: [
    {
      id: 'claim-101',
      foundItemId: 'found-201',
      lostItemId: 'lost-101',
      claimantName: 'Alex Rivera',
      claimantEmail: 'alex.rivera@example.com',
      proofAnswer: 'Lock screen wallpaper is my retriever dog wearing space goggles. Serial ends in 8892.',
      submittedAt: '2026-08-02T10:15:00Z',
      status: 'Pending Review',
      verificationScore: 95
    }
  ]
};

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initialize database if missing
if (!fs.existsSync(DB_FILE)) {
  fs.writeFileSync(DB_FILE, JSON.stringify(SEED_DATA, null, 2));
}

function readDB() {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading database file:', err);
    return SEED_DATA;
  }
}

function writeDB(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
    return true;
  } catch (err) {
    console.error('Error writing to database:', err);
    return false;
  }
}

module.exports = {
  // Items Operations
  getAllItems: () => {
    const db = readDB();
    return db.items || [];
  },

  getItemById: (id) => {
    const db = readDB();
    return (db.items || []).find(i => i.id === id) || null;
  },

  addItem: (itemData) => {
    const db = readDB();
    const newItem = {
      id: `${itemData.type || 'item'}-${Date.now()}`,
      status: 'Active',
      createdAt: new Date().toISOString(),
      ...itemData
    };
    db.items = [newItem, ...(db.items || [])];
    writeDB(db);
    return newItem;
  },

  updateItemStatus: (id, status) => {
    const db = readDB();
    db.items = (db.items || []).map(item => item.id === id ? { ...item, status } : item);
    writeDB(db);
    return db.items.find(i => i.id === id) || null;
  },

  // Claims Operations
  getAllClaims: () => {
    const db = readDB();
    return db.claims || [];
  },

  addClaim: (claimData) => {
    const db = readDB();
    const newClaim = {
      id: `claim-${Date.now()}`,
      submittedAt: new Date().toISOString(),
      status: 'Pending Review',
      verificationScore: 90,
      ...claimData
    };
    db.claims = [newClaim, ...(db.claims || [])];
    writeDB(db);
    return newClaim;
  },

  updateClaimStatus: (id, status) => {
    const db = readDB();
    db.claims = (db.claims || []).map(c => c.id === id ? { ...c, status } : c);
    writeDB(db);
    return db.claims.find(c => c.id === id) || null;
  }
};
