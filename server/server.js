/**
 * AI Lost & Found Express REST API Server
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');
const { calculateAIMatch, findTopMatches } = require('./aiEngine');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Logging Middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// --- REST API ENDPOINTS ---

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    system: 'AI Lost & Found REST Backend',
    timestamp: new Date().toISOString()
  });
});

// 1. GET /api/items - Get all lost & found items (supports type, category, search filters)
app.get('/api/items', (req, res) => {
  try {
    const { type, category, search } = req.query;
    let items = db.getAllItems();

    if (type) {
      items = items.filter(i => i.type === type.toLowerCase());
    }

    if (category && category !== 'All Categories') {
      items = items.filter(i => i.category === category);
    }

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(i =>
        i.title.toLowerCase().includes(q) ||
        i.description.toLowerCase().includes(q) ||
        i.location.toLowerCase().includes(q) ||
        (i.brand && i.brand.toLowerCase().includes(q))
      );
    }

    res.json({ success: true, count: items.length, items });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 2. GET /api/items/:id - Get single item details with candidate AI matches
app.get('/api/items/:id', (req, res) => {
  try {
    const item = db.getItemById(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // Find candidate AI matches for this specific item against opposing items
    const allItems = db.getAllItems();
    const opposingItems = allItems.filter(other => other.type !== item.type);
    
    const candidateMatches = opposingItems
      .map(other => {
        const match = item.type === 'lost'
          ? calculateAIMatch(item, other)
          : calculateAIMatch(other, item);
        return { item: other, match };
      })
      .filter(m => m.match.score >= 35)
      .sort((a, b) => b.match.score - a.match.score);

    res.json({ success: true, item, candidateMatches });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 3. POST /api/items - Report a new Lost or Found item
app.post('/api/items', (req, res) => {
  try {
    const { title, type, category, location, date, description } = req.body;
    if (!title || !type || !category || !location || !description) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields (title, type, category, location, description)'
      });
    }

    const newItem = db.addItem(req.body);

    // Calculate immediate AI matches for this newly published item
    const allItems = db.getAllItems();
    const opposingItems = allItems.filter(other => other.type !== newItem.type);
    const instantMatches = opposingItems
      .map(other => {
        const match = newItem.type === 'lost'
          ? calculateAIMatch(newItem, other)
          : calculateAIMatch(other, newItem);
        return { item: other, match };
      })
      .filter(m => m.match.score >= 40)
      .sort((a, b) => b.match.score - a.match.score);

    res.status(201).json({
      success: true,
      message: `Item successfully reported as ${newItem.type.toUpperCase()}`,
      item: newItem,
      aiMatchCount: instantMatches.length,
      topMatch: instantMatches.length > 0 ? instantMatches[0] : null
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 4. GET /api/matches - Run AI Smart Matcher across all Lost & Found items
app.get('/api/matches', (req, res) => {
  try {
    const minScore = req.query.minScore ? parseInt(req.query.minScore) : 35;
    const allItems = db.getAllItems();
    const matches = findTopMatches(allItems, minScore);

    res.json({
      success: true,
      totalMatches: matches.length,
      minScore,
      matches
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 5. POST /api/match/calculate - Calculate custom match score between two items
app.post('/api/match/calculate', (req, res) => {
  try {
    const { lostItem, foundItem } = req.body;
    if (!lostItem || !foundItem) {
      return res.status(400).json({ success: false, message: 'Both lostItem and foundItem objects are required' });
    }

    const matchResult = calculateAIMatch(lostItem, foundItem);
    res.json({ success: true, match: matchResult });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 6. GET /api/claims - Get list of submitted ownership claims
app.get('/api/claims', (req, res) => {
  try {
    const claims = db.getAllClaims();
    const allItems = db.getAllItems();

    // Populate target foundItem and lostItem objects for response clarity
    const populatedClaims = claims.map(claim => {
      const foundItem = claim.foundItemId ? db.getItemById(claim.foundItemId) : claim.foundItem;
      const lostItem = claim.lostItemId ? db.getItemById(claim.lostItemId) : claim.lostItem;
      return { ...claim, foundItem, lostItem };
    });

    res.json({ success: true, count: claims.length, claims: populatedClaims });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 7. POST /api/claims - Submit an ownership claim
app.post('/api/claims', (req, res) => {
  try {
    const { claimantName, claimantEmail, proofAnswer, foundItem } = req.body;
    if (!claimantName || !proofAnswer) {
      return res.status(400).json({ success: false, message: 'Claimant name and proof answer are required' });
    }

    const newClaim = db.addClaim({
      ...req.body,
      foundItemId: foundItem ? foundItem.id : req.body.foundItemId,
      lostItemId: req.body.lostItem ? req.body.lostItem.id : req.body.lostItemId
    });

    res.status(201).json({
      success: true,
      message: 'Ownership claim submitted to verification center',
      claim: newClaim
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 8. PATCH /api/claims/:id - Update claim status (Verified, Rejected, Reunited)
app.patch('/api/claims/:id', (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ success: false, message: 'New status is required' });
    }

    const updatedClaim = db.updateClaimStatus(req.params.id, status);
    if (!updatedClaim) {
      return res.status(404).json({ success: false, message: 'Claim not found' });
    }

    res.json({ success: true, message: `Claim status updated to ${status}`, claim: updatedClaim });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Serve Static Frontend Assets in Production Mode (if built)
const distPath = path.join(__dirname, '../dist');
if (require('fs').existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (req, res) => res.sendFile(path.join(distPath, 'index.html')));
}

// Start Express Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 AI Lost & Found REST API Server Running`);
  console.log(`📡 Endpoint URL: http://localhost:${PORT}/api`);
  console.log(`🔍 Health Check: http://localhost:${PORT}/api/health`);
  console.log(`====================================================`);
});
