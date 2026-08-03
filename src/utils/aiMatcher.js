/**
 * AI Matcher Utilities for AI Lost & Found
 * Calculates similarity, attribute match confidence, and match breakdowns.
 */

// Helper to tokenize and clean text
function tokenize(text) {
  if (!text) return new Set();
  return new Set(
    text
      .toLowerCase()
      .replace(/[^\w\s]/gi, ' ')
      .split(/\s+/)
      .filter((word) => word.length > 2)
  );
}

// Jaccard similarity for sets
function calculateSetSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA], [...setB]);
  return intersection.size / union.size;
}

// Color comparison matching
const COLOR_SYNONYMS = {
  black: ['dark', 'charcoal', 'jet', 'onyx'],
  blue: ['navy', 'cyan', 'azure', 'sky', 'indigo'],
  red: ['crimson', 'scarlet', 'maroon', 'ruby'],
  green: ['emerald', 'olive', 'mint', 'lime'],
  white: ['silver', 'cream', 'ivory', 'off-white'],
  brown: ['tan', 'beige', 'khaki', 'leather'],
  gold: ['yellow', 'brass'],
};

function doColorsMatch(colorA = '', colorB = '') {
  const cA = colorA.toLowerCase().trim();
  const cB = colorB.toLowerCase().trim();
  if (!cA || !cB) return 0.5; // neutral fallback
  if (cA === cB) return 1.0;

  for (const [key, synonyms] of Object.entries(COLOR_SYNONYMS)) {
    const group = [key, ...synonyms];
    if (group.includes(cA) && group.includes(cB)) {
      return 0.9;
    }
  }
  return 0.2;
}

// Date plausibility calculation
function calculateDatePlausibility(dateLostStr, dateFoundStr) {
  if (!dateLostStr || !dateFoundStr) return 0.7;
  const lostDate = new Date(dateLostStr);
  const foundDate = new Date(dateFoundStr);

  const diffTime = foundDate - lostDate;
  const diffDays = diffTime / (1000 * 60 * 60 * 24);

  // If found before lost by more than 1 day, likely low match
  if (diffDays < -1) return 0.1;

  // Found on same day or within 7 days
  if (diffDays >= -1 && diffDays <= 2) return 1.0;
  if (diffDays > 2 && diffDays <= 7) return 0.85;
  if (diffDays > 7 && diffDays <= 30) return 0.6;
  return 0.3;
}

/**
 * Calculates match score between a Lost item and a Found item
 */
export function calculateAIMatch(lostItem, foundItem) {
  if (!lostItem || !foundItem) return { score: 0, details: [] };

  // 1. Category Score (25%)
  let categoryScore = 0;
  if (lostItem.category && foundItem.category) {
    if (lostItem.category.toLowerCase() === foundItem.category.toLowerCase()) {
      categoryScore = 1.0;
    }
  }

  // 2. Text & Description Score (30%)
  const lostTokens = tokenize(`${lostItem.title} ${lostItem.description} ${lostItem.brand}`);
  const foundTokens = tokenize(`${foundItem.title} ${foundItem.description} ${foundItem.brand}`);
  const textSim = calculateSetSimilarity(lostTokens, foundTokens);
  
  // Direct substring / title match bonus
  let titleBonus = 0;
  if (lostItem.title && foundItem.title) {
    const lTitle = lostItem.title.toLowerCase();
    const fTitle = foundItem.title.toLowerCase();
    if (lTitle.includes(fTitle) || fTitle.includes(lTitle)) {
      titleBonus = 0.3;
    }
  }
  const textScore = Math.min(1.0, textSim * 1.5 + titleBonus);

  // 3. Color & Brand Attributes (20%)
  const colorScore = doColorsMatch(lostItem.color, foundItem.color);
  let brandScore = 0.5;
  if (lostItem.brand && foundItem.brand) {
    brandScore = lostItem.brand.toLowerCase() === foundItem.brand.toLowerCase() ? 1.0 : 0.2;
  }
  const attributeScore = colorScore * 0.6 + brandScore * 0.4;

  // 4. Location Proximity (15%)
  const lostLocTokens = tokenize(lostItem.location);
  const foundLocTokens = tokenize(foundItem.location);
  const locSim = calculateSetSimilarity(lostLocTokens, foundLocTokens);
  const locScore = locSim > 0 ? Math.max(0.7, locSim * 1.2) : 0.3;

  // 5. Date Plausibility (10%)
  const dateScore = calculateDatePlausibility(lostItem.date, foundItem.date);

  // Composite Weighted Score
  const totalScoreRaw =
    categoryScore * 0.25 +
    textScore * 0.30 +
    attributeScore * 0.20 +
    locScore * 0.15 +
    dateScore * 0.10;

  const scorePercentage = Math.round(Math.min(99, Math.max(15, totalScoreRaw * 100)));

  // Generate Human-Readable Reason Breakdown
  const reasons = [];
  if (categoryScore === 1.0) reasons.push(`Exact Category Match (${lostItem.category})`);
  if (colorScore >= 0.9) reasons.push(`Color Match (${lostItem.color || 'Similar tones'})`);
  if (brandScore === 1.0) reasons.push(`Brand Match (${lostItem.brand})`);
  if (locSim > 0) reasons.push(`Location Overlap (${lostItem.location})`);
  if (dateScore >= 0.85) reasons.push(`Dates align closely`);

  return {
    score: scorePercentage,
    reasons: reasons.length > 0 ? reasons : ['General Keyword & Description Match'],
    categoryMatch: categoryScore === 1.0,
    colorMatch: colorScore >= 0.8,
    locationMatch: locSim > 0,
    dateMatch: dateScore >= 0.85,
  };
}

/**
 * Auto-extract AI tags from text or uploaded filename
 */
export function extractAITags(title = '', description = '', category = '') {
  const combined = `${title} ${description} ${category}`.toLowerCase();
  const tags = new Set();

  const keywords = [
    'iphone', 'apple', 'samsung', 'wallet', 'leather', 'black', 'blue', 'red',
    'silver', 'gold', 'airpods', 'headphones', 'keys', 'keychain', 'dog', 'pet',
    'cat', 'ring', 'backpack', 'bag', 'watch', 'passport', 'id card', 'laptop',
    'macbook', 'sony', 'nike', 'sunglasses'
  ];

  keywords.forEach(kw => {
    if (combined.includes(kw)) {
      tags.add(kw.charAt(0).toUpperCase() + kw.slice(1));
    }
  });

  if (category) tags.add(category);
  return Array.from(tags).slice(0, 5);
}
