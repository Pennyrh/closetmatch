# ClosetMatch - Product Requirements Document (PRD)

**Course:** MINS 350 - Business Systems Analysis
**Version:** 0.2 (Prototype 2, Specification 2)
**Sources:** Baseline Plan (Oct 11, 2026), Level 1 Specification, User Stories (`docs/source-documents/`)

## 1. Summary

ClosetMatch is a digital wardrobe application. It gives users one place to see the clothes they own, combine them into outfits, save and plan outfits, and track what they wear, so they make better use of clothing they already have. Version 1 focuses on organizing clothing and creating outfits. It is **not** a shopping application.

## 2. Problem

People have trouble deciding what to wear, forget clothing they own, and repeat the same outfits.

## 3. Users

- College students, working adults, and others who choose outfits for school, work, events, or everyday activities.
- Some are fashion-interested and want to try combinations; others just want to save time.
- Users have varying wardrobe sizes and experience with wardrobe apps, so data entry per item must stay minimal (picture, name, color, category).

## 4. Usage context

- Primarily used on mobile devices (taking pictures of clothes), also laptop or tablet.
- Mostly used at home while getting ready or organizing, or while planning for school, work, an event, or a vacation.
- An internet connection is assumed for main features.
- Common actions (add clothing, create outfit, mark as worn) must be quick and simple.

## 5. Scope: the 12 user stories (Specification 2)

Specification 2 (the Analyst's latest specification) replaces the earlier 10-story list.

| # | Story | Statement |
|---|-------|-----------|
| 1 | Add Clothing | Add a clothing item with a picture, name, color, category, and size to keep track of the clothing I own. |
| 2 | Organize Clothing | Organize my clothing by category to easily find the type of clothing I am looking for. |
| 3 | Edit Clothing | Edit a clothing item to correct or update its information. |
| 4 | View Clothing Details | View information about a clothing item to easily recognize it. |
| 5 | Find Matches | Find clothing that matches another item to create different outfit combinations. |
| 6 | Create Outfit | Combine clothing items to create an outfit. |
| 7 | Save Outfit | Name and save an outfit to use it again later. |
| 8 | Swap Clothing | Replace one item in an outfit without creating it again. |
| 9 | Reuse Clothing | Use the same clothing item in different outfits. |
| 10 | Plan Outfit | Plan an outfit for a date or occasion to decide what to wear ahead of time. |
| 11 | Track Clothing Usage | Record when I wear a clothing item to track how often I use my clothes. |
| 12 | View Rarely Worn Clothing | See clothing I rarely wear to make better use of my wardrobe. |

Detailed acceptance criteria are in [`TASKS.md`](TASKS.md). Pages: [`SITE_MAP.md`](SITE_MAP.md).

## 6. Functional requirements

| ID | Requirement | Story |
|----|-------------|-------|
| FR-1 | Add a clothing item with picture, name, color, category, and size (all required). | 1 |
| FR-2 | Categories: Shirts, Pants, Shoes, Jackets, Accessories (see CONFLICTS Q5). | 2 |
| FR-3 | View the closet and filter it by category. | 2 |
| FR-4 | Edit an item's picture, name, color, category, and size. | 3 |
| FR-5 | View an item's details, times worn, last worn, and the outfits that use it. | 4 |
| FR-6 | Select an item and see other closet items that match it (rule: CONFLICTS Q1). | 5 |
| FR-7 | Select 2+ items and view them together as an outfit. | 6 |
| FR-8 | Name and save an outfit; view saved outfits. | 7 |
| FR-9 | Replace one item in a saved outfit; remove an item from an outfit without deleting the outfit. | 8 |
| FR-10 | The same item can belong to many outfits. | 9 |
| FR-11 | Plan a saved outfit for a date, an occasion, or both. | 10 |
| FR-12 | Record that an item was worn on a date; show usage history, times worn, and last worn. | 11 |
| FR-13 | List items never worn or not worn in more than 30 days. | 12 |
| FR-14 | Deleting clothing warns the user, keeps saved outfits, and offers a replacement item. | Spec 2 |

## 7. Non-functional requirements

- **Simplicity:** adding an item takes only the five fields in Story 1.
- **Mobile-first:** responsive layout usable on phone screens; works on laptop/tablet.
- **Privacy and security:** every API query is scoped to the wardrobe owner; RLS blocks the public anon key; the service-role key never reaches the browser.
- **Connectivity:** online-only; no offline mode required.

## 8. Out of scope (v1)

From the Baseline Plan exclusions list and rejected stories:

1. Purchasing clothing through the app (US-29 rejected).
2. Online clothing stores and payment processing.
3. Automatic purchases or shopping recommendations.
4. VR / AR fitting rooms.
5. Clothing resale or rental.
6. Laundry pickup or delivery.
7. Advanced AI that generates new clothing designs.
8. Integration with physical wardrobe devices or smart closets.
9. Sharing outfits with friends (US-28 rejected; see C1).
10. Clothing brand field (US-08 rejected).
11. Automatically generated outfits (US-19 rejected).

## 9. Technology

| Layer | Technology | Folder |
|-------|------------|--------|
| Client | React 18 + Vite + React Router | `client/` |
| API | Node.js + Express (port 3000), documented in `api/openapi.yaml` | `api/` |
| Database | Supabase Postgres with Row Level Security | `db/` |

The client calls only the Express API; only the API holds the Supabase service-role key.

## 10. Assumptions and open questions

See [`CONFLICTS.md`](CONFLICTS.md). Items Specification 2 leaves open are implemented as
documented prototype assumptions.

## 11. Success criteria

From the Baseline Plan: the project is successful when users can add and organize clothing, create and save outfits, plan what to wear, and track wardrobe usage through an easy-to-use application.
