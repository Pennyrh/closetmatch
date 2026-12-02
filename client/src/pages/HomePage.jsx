import { Link } from 'react-router-dom';
import { service } from '../services/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { Async, HubLinks, Stat, OutfitCard } from '../components/ui.jsx';
import { formatDate } from '../lib/format.js';

export default function HomePage() {
  const state = useAsync(async () => {
    const [user, clothing, outfits, plans, rarely] = await Promise.all([
      service.getCurrentUser(),
      service.listClothing(),
      service.listOutfits(),
      service.listPlans(),
      service.getRarelyWorn(),
    ]);
    return { user, clothing, outfits, plans, rarely };
  });

  return (
    <Async state={state}>
      {({ user, clothing, outfits, plans, rarely }) => (
        <>
          <p className="lead">Hi {user.name.split(' ')[0]}, what are you wearing today?</p>
          <div className="stats">
            <Stat label="Clothing items" value={clothing.length} />
            <Stat label="Saved outfits" value={outfits.length} />
            <Stat label="Rarely worn" value={rarely.length} />
          </div>
          {plans[0] && (
            <section>
              <h2>Next planned outfit</h2>
              <p className="muted">{formatDate(plans[0].planned_date)}{plans[0].occasion ? ` · ${plans[0].occasion}` : ''}</p>
              <OutfitCard outfit={plans[0].outfit}>
                <Link className="btn btn-secondary" to="/planner/plans">View Planned Outfits</Link>
              </OutfitCard>
            </section>
          )}
          <HubLinks
            links={[
              { to: '/closet', title: 'My Closet', description: 'View, add, and organize your clothing' },
              { to: '/outfits', title: 'My Outfits', description: 'Create, save, and update outfits' },
              { to: '/planner', title: 'Outfit Planner', description: 'Plan outfits for a date or occasion' },
              { to: '/usage', title: 'Wardrobe Usage', description: 'Track what you wear and what you don’t' },
            ]}
          />
        </>
      )}
    </Async>
  );
}
