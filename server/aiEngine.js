/**
 * Server-Side AI Match Engine for AI Lost & Found
 * Calculates similarity, attribute match confidence, and match breakdowns.
 */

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

function calculateSetSimilarity(setA, setB) {
  if (setA.size === 0 || setB.size === 0) return 0;
  const intersection = new Set([...setA].filter((x) => setB.has(x)));
  const union = new Set([...setA], [...setB]);
  return intersection.size / union.size;
}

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
  if (!cA || !cB) return 0.5;
  if (cA === cB) return 1.0;

  for (const [key, synonyms] of Object.entries(COLOR_SYNONYMS)) {
    const group = [key, ...synonyms];
    if (group.includes(cA) && group.includes(cB)) return 0.9;
  }
  return 0.2;
}

function calculateDatePlausibility(dateLostStr, dateFoundStr) {
  if (!dateLostStr || !dateFoundStr) return 0.7;
  const lostDate = new Date(dateLostStr);
  const foundDate = new Date(dateFoundStr);
  const diffDays = (foundDate - lostDate) / (1000 * 60 * 60 * 24);

  if (diffDays < -1) return 0.1;
  if (diffDays >= -1 && diffDays <= 2) return 1.0;
  if (diffDays > 2 && diffDays <= 7) return 0.85;
  if (diffDays > 7 && diffDays <= 30) return 0.6;
  return 0.3;
}

/**
 * Calculates match score between a Lost item and a Found item
 */
function calculateAIMatch(lostItem, foundItem) {
  if (!lostItem || !foundItem) return { score: 0, reasons: [] };

  // 1. Category Score (25%)
  const categoryScore = (lostItem.category && foundItem.category &&
    lostItem.category.toLowerCase() === foundItem.category.toLowerCase()) ? 1.0 : 0;

  // 2. Text & Description Score (30%)
  const lostTokens = tokenize(`${lostItem.title} ${lostItem.description} ${lostItem.brand}`);
  const foundTokens = tokenize(`${foundItem.title} ${foundItem.description} ${foundItem.brand}`);
  const textSim = calculateSetSimilarity(lostTokens, foundTokens);
  
  let titleBonus = 0;
  if (lostItem.title && foundItem.title) {
    const lTitle = lostItem.title.toLowerCase();
    const fTitle = foundItem.title.toLowerCase();
    if (lTitle.includes(fTitle) || fTitle.includes(lTitle)) titleBonus = 0.3;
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

  // Composite Weighted Score Calculation
  const totalScoreRaw =
    categoryScore * 0.25 +
    textScore * 0.30 +
    attributeScore * 0.20 +
    locScore * 0.15 +
    dateScore * 0.10;

  const scorePercentage = Math.round(Math.min(99, Math.max(15, totalScoreRaw * 100)));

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
 * Computes all top matches between Lost items and Found items
 */
function findTopMatches(items, minScore = 35) {
  const lostItems = items.filter(i => i.type === 'lost');
  const foundItems = items.filter(i => i.type === 'found');
  const matches = [];

  lostItems.forEach(lost => {
    foundItems.forEach(found => {
      const match = calculateAIMatch(lost, found);
      if (match.score >= minScore) {
        matches.push({
          id: `${lost.id}-${found.id}`,
          lostItem: lost,
          foundItem: found,
          match
        });
      }
    });
  });

  return matches.sort((a, b) => b.match.score - a.match.score);
}

module.exports = {
  calculateAIMatch,
  findTopMatches
};
