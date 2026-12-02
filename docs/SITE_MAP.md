# ClosetMatch - Site Map (Specification 2, final)

Source: the Analyst's final hierarchical site map in Specification 2 (23 pages). Every box is
one page in the React client; the page heading matches the box label exactly. Routes are
defined in `client/src/siteMap.js`.

```
ClosetMatch Home                                   /
├── My Closet                                      /closet
│   ├── View Clothing                              /closet/items
│   ├── Add Clothing                               /closet/add
│   ├── Clothing Details                           /closet/items/:id
│   ├── Edit Clothing                              /closet/items/:id/edit
│   ├── Find Matches                               /closet/matches
│   └── Organize/Filter by Category                /closet/categories
├── My Outfits                                     /outfits
│   ├── Create Outfit                              /outfits/create
│   ├── Swap/Replace Clothing                      /outfits/swap
│   ├── Save Outfit                                /outfits/save
│   ├── View Saved Outfits                         /outfits/saved
│   └── Remove Clothing from Outfit                /outfits/remove
├── Outfit Planner                                 /planner
│   ├── View Planned Outfits                       /planner/plans
│   ├── Plan an Outfit                             /planner/new
│   └── Choose Date/Occasion                       /planner/new/date
└── Wardrobe Usage                                 /usage
    ├── Record Clothing Usage                      /usage/record
    ├── View Usage History                         /usage/history
    ├── View Rarely Worn Items                     /usage/rarely-worn
    └── Track When Clothing Is Worn                /usage/tracking
```

Navigation: a bottom bar (Home, Closet, Outfits, Planner, Usage) is on every page, each
section page links to its child pages, and every child page shows a breadcrumb back to its
parent. Screenshots of all 23 pages: `docs/prototype-2/ClosetMatch_Prototype_2.pdf`.
