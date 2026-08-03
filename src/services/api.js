/**
 * Frontend API Service Layer
 * Connects React UI to Express REST API server with LocalStorage fallback.
 */

const API_BASE = 'http://localhost:5000/api';

export const apiService = {
  // Check backend server health
  async checkHealth() {
    try {
      const res = await fetch(`${API_BASE}/health`);
      return res.ok;
    } catch {
      return false;
    }
  },

  // Get items (with category, type, and search filters)
  async getItems(type = '', category = '', search = '') {
    try {
      const params = new URLSearchParams();
      if (type) params.append('type', type);
      if (category && category !== 'All Categories') params.append('category', category);
      if (search) params.append('search', search);

      const res = await fetch(`${API_BASE}/items?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        return data.items;
      }
    } catch (err) {
      console.warn('Backend API offline, falling back to LocalStorage:', err);
    }
    return null; // Signals caller to use LocalStorage fallback
  },

  // Post a new lost or found item
  async createItem(itemData) {
    try {
      const res = await fetch(`${API_BASE}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemData),
      });
      if (res.ok) {
        const data = await res.json();
        return data.item;
      }
    } catch (err) {
      console.warn('Backend API offline during item creation:', err);
    }
    return null;
  },

  // Fetch top AI match pairings across all items
  async getAIMatches() {
    try {
      const res = await fetch(`${API_BASE}/matches`);
      if (res.ok) {
        const data = await res.json();
        return data.matches;
      }
    } catch (err) {
      console.warn('Backend API offline during match calculation:', err);
    }
    return null;
  },

  // Submit an ownership claim
  async submitClaim(claimData) {
    try {
      const res = await fetch(`${API_BASE}/claims`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(claimData),
      });
      if (res.ok) {
        const data = await res.json();
        return data.claim;
      }
    } catch (err) {
      console.warn('Backend API offline during claim submission:', err);
    }
    return null;
  },

  // Get all ownership claims
  async getClaims() {
    try {
      const res = await fetch(`${API_BASE}/claims`);
      if (res.ok) {
        const data = await res.json();
        return data.claims;
      }
    } catch (err) {
      console.warn('Backend API offline during fetching claims:', err);
    }
    return null;
  },

  // Update claim status (Verified, Rejected, Reunited)
  async updateClaimStatus(claimId, status) {
    try {
      const res = await fetch(`${API_BASE}/claims/${claimId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        const data = await res.json();
        return data.claim;
      }
    } catch (err) {
      console.warn('Backend API offline during claim status update:', err);
    }
    return null;
  }
};
