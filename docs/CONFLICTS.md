# Conflicts and Open Questions

Specification 2 (the Analyst's latest specification) is the source of truth. It replaced the
10-story list with 12 updated user stories, an approved schema, and a final 23-page site map,
which resolved most of the questions found while scaffolding. Items still open are marked
**Prototype assumption**; confirm them with the team or client.

## Resolved by Specification 2

| ID | Topic | Resolution |
|----|-------|------------|
| C1 | Share Outfits | Not in the 12 stories or the site map. Excluded. |
| C2 | Remove clothing | Deleting clothing must not delete saved outfits; the user is warned and can pick a replacement. Implemented on Clothing Details and `DELETE /api/clothing/:id`. |
| C4 | Edit saved outfit | Covered by Swap/Replace Clothing and Remove Clothing from Outfit pages. |
| C5 | Times worn / history | Track When Clothing Is Worn and View Usage History pages. |
| C6 | Story numbering | Spec 2 numbers stories 1-12; docs use those numbers. |
| Q2 | Accounts / login | No user roles in this version; User has name and unique email. The API acts for one configured user (see `api/README.md`). |
| Q6 | Picture required | Story 1 lists picture, name, color, category, size; all are required. |
| Q9 | Plan unsaved outfit | `OutfitPlan` references `Outfit`, so only saved outfits are planned. |
| -  | Reuse clothing | Story 9: one item can be in many outfits (`OutfitItem` join table). |
| -  | Weather suggestions | Possible future feature; not built. |

## Still open (Prototype assumptions)

| ID | Question | Prototype assumption |
|----|----------|----------------------|
| C3 | Delete a whole outfit? | Not on the site map, so not built. |
| Q1 | How does Find Matches decide? | Different category AND same color or one neutral color (white, black, grey, navy, beige, camel, brown, cream, tan, denim, khaki). Code: `api/src/lib/wardrobe.js`. |
| Q4 | What is "rarely worn"? | Never worn, or not worn in more than 30 days (`?days=` can change it). |
| Q5 | Category list | Fixed: Shirts, Pants, Shoes, Jackets, Accessories (from the Level 1 Specification; Spec 2 lists none). Enforced by a CHECK constraint. |
| Q7 | How is usage recorded? | One record per clothing item per wear, with optional notes. |
| Q8 | Outfit rules | Any 2 or more different items. |
| -  | Plan fields | A plan needs a date, an occasion, or both; dates cannot be in the past. Occasions offered: Work, School, Event, Vacation, Everyday. |
