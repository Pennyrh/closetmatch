import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import * as Closet from './pages/ClosetPages.jsx';
import * as Outfits from './pages/OutfitPages.jsx';
import * as Planner from './pages/PlannerPages.jsx';
import * as Usage from './pages/UsagePages.jsx';
import { pageById } from './siteMap.js';

const elements = {
  home: <HomePage />,
  closet: <Closet.MyClosetPage />,
  'view-clothing': <Closet.ViewClothingPage />,
  'add-clothing': <Closet.AddClothingPage />,
  'clothing-details': <Closet.ClothingDetailsPage />,
  'edit-clothing': <Closet.EditClothingPage />,
  'find-matches': <Closet.FindMatchesPage />,
  'filter-category': <Closet.FilterByCategoryPage />,
  outfits: <Outfits.MyOutfitsPage />,
  'create-outfit': <Outfits.CreateOutfitPage />,
  'swap-clothing': <Outfits.SwapClothingPage />,
  'save-outfit': <Outfits.SaveOutfitPage />,
  'saved-outfits': <Outfits.SavedOutfitsPage />,
  'remove-clothing': <Outfits.RemoveClothingPage />,
  planner: <Planner.OutfitPlannerPage />,
  'planned-outfits': <Planner.PlannedOutfitsPage />,
  'plan-outfit': <Planner.PlanOutfitPage />,
  'choose-date': <Planner.ChooseDatePage />,
  usage: <Usage.WardrobeUsagePage />,
  'record-usage': <Usage.RecordUsagePage />,
  'usage-history': <Usage.UsageHistoryPage />,
  'rarely-worn': <Usage.RarelyWornPage />,
  'track-worn': <Usage.TrackWornPage />,
};

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {Object.entries(elements).map(([id, element]) => (
          <Route key={id} path={pageById[id].path} element={element} />
        ))}
        <Route path="*" element={null} />
      </Route>
    </Routes>
  );
}
