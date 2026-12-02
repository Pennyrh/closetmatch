// Final hierarchical site map (Analyst's Specification 2). One entry per page; titles
// match the site map labels exactly.
export const siteMap = [
  { id: 'home', title: 'ClosetMatch Home', path: '/' },

  { id: 'closet', title: 'My Closet', path: '/closet', parent: 'home' },
  { id: 'view-clothing', title: 'View Clothing', path: '/closet/items', parent: 'closet' },
  { id: 'add-clothing', title: 'Add Clothing', path: '/closet/add', parent: 'closet' },
  { id: 'clothing-details', title: 'Clothing Details', path: '/closet/items/:id', parent: 'closet' },
  { id: 'edit-clothing', title: 'Edit Clothing', path: '/closet/items/:id/edit', parent: 'closet' },
  { id: 'find-matches', title: 'Find Matches', path: '/closet/matches', parent: 'closet' },
  { id: 'filter-category', title: 'Organize/Filter by Category', path: '/closet/categories', parent: 'closet' },

  { id: 'outfits', title: 'My Outfits', path: '/outfits', parent: 'home' },
  { id: 'create-outfit', title: 'Create Outfit', path: '/outfits/create', parent: 'outfits' },
  { id: 'swap-clothing', title: 'Swap/Replace Clothing', path: '/outfits/swap', parent: 'outfits' },
  { id: 'save-outfit', title: 'Save Outfit', path: '/outfits/save', parent: 'outfits' },
  { id: 'saved-outfits', title: 'View Saved Outfits', path: '/outfits/saved', parent: 'outfits' },
  { id: 'remove-clothing', title: 'Remove Clothing from Outfit', path: '/outfits/remove', parent: 'outfits' },

  { id: 'planner', title: 'Outfit Planner', path: '/planner', parent: 'home' },
  { id: 'planned-outfits', title: 'View Planned Outfits', path: '/planner/plans', parent: 'planner' },
  { id: 'plan-outfit', title: 'Plan an Outfit', path: '/planner/new', parent: 'planner' },
  { id: 'choose-date', title: 'Choose Date/Occasion', path: '/planner/new/date', parent: 'planner' },

  { id: 'usage', title: 'Wardrobe Usage', path: '/usage', parent: 'home' },
  { id: 'record-usage', title: 'Record Clothing Usage', path: '/usage/record', parent: 'usage' },
  { id: 'usage-history', title: 'View Usage History', path: '/usage/history', parent: 'usage' },
  { id: 'rarely-worn', title: 'View Rarely Worn Items', path: '/usage/rarely-worn', parent: 'usage' },
  { id: 'track-worn', title: 'Track When Clothing Is Worn', path: '/usage/tracking', parent: 'usage' },
];

export const pageById = Object.fromEntries(siteMap.map((p) => [p.id, p]));

export function breadcrumb(id) {
  const chain = [];
  let page = pageById[id];
  while (page) {
    chain.unshift(page);
    page = pageById[page.parent];
  }
  return chain;
}
