// Express API implementation of the ClosetMatch service. The browser only ever talks to
// the ClosetMatch API (VITE_API_URL); it never connects to Supabase directly.
const API_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

async function request(method, path, body) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) {
    const details = data?.details ? Object.values(data.details).join(' ') : '';
    const error = new Error(details || data?.error || `Request failed (${res.status})`);
    error.status = res.status;
    throw error;
  }
  return data;
}

const qs = (params) => {
  const entries = Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '');
  return entries.length ? `?${new URLSearchParams(entries)}` : '';
};

export const apiService = {
  getCurrentUser: () => request('GET', '/me'),

  listClothing: ({ category } = {}) => request('GET', `/clothing${qs({ category })}`),
  getClothing: (id) => request('GET', `/clothing/${id}`),
  createClothing: (values) => request('POST', '/clothing', values),
  updateClothing: (id, values) => request('PATCH', `/clothing/${id}`, values),
  deleteClothing: (id, { replacementId } = {}) => request('DELETE', `/clothing/${id}${qs({ replacement_id: replacementId })}`),
  getMatches: (id) => request('GET', `/clothing/${id}/matches`),

  listOutfits: () => request('GET', '/outfits'),
  getOutfit: (id) => request('GET', `/outfits/${id}`),
  createOutfit: ({ name, clothing_ids }) => request('POST', '/outfits', { name, clothing_ids }),
  swapOutfitItem: (outfitId, oldId, newId) => request('PUT', `/outfits/${outfitId}/items/${oldId}`, { new_clothing_id: newId }),
  removeOutfitItem: (outfitId, clothingId) => request('DELETE', `/outfits/${outfitId}/items/${clothingId}`),

  listPlans: () => request('GET', '/plans'),
  createPlan: (values) => request('POST', '/plans', values),

  listUsage: () => request('GET', '/usage'),
  recordUsage: (values) => request('POST', '/usage', values),
  getUsageSummary: () => request('GET', '/usage/summary'),
  getRarelyWorn: (days) => request('GET', `/usage/rarely-worn${qs({ days })}`),
};
