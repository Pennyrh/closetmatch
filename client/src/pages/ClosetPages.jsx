import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { service } from '../services/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { CATEGORIES } from '../lib/constants.js';
import { formatDate, pluralize } from '../lib/format.js';
import ClothingForm from '../components/ClothingForm.jsx';
import { Async, ClothingCard, EmptyState, Field, HubLinks, ItemThumb, Stat } from '../components/ui.jsx';

export function MyClosetPage() {
  const state = useAsync(() => service.listClothing());
  return (
    <Async state={state}>
      {(items) => (
        <>
          <div className="stats">
            <Stat label="Items" value={items.length} />
            {CATEGORIES.slice(0, 2).map((c) => (
              <Stat key={c} label={c} value={items.filter((i) => i.category === c).length} />
            ))}
          </div>
          <HubLinks
            links={[
              { to: '/closet/items', title: 'View Clothing', description: 'Browse everything in your closet' },
              { to: '/closet/add', title: 'Add Clothing', description: 'Add a new item with a picture' },
              { to: '/closet/categories', title: 'Organize/Filter by Category', description: 'Shirts, pants, shoes, jackets, accessories' },
              { to: '/closet/matches', title: 'Find Matches', description: 'See what goes with an item' },
            ]}
          />
        </>
      )}
    </Async>
  );
}

export function ViewClothingPage() {
  const state = useAsync(() => service.listClothing());
  return (
    <Async state={state}>
      {(items) =>
        items.length === 0 ? (
          <EmptyState message="Your closet is empty." to="/closet/add" action="Add Clothing" />
        ) : (
          <>
            <div className="toolbar">
              <span className="muted">{pluralize(items.length, 'item')}</span>
              <Link className="btn btn-small" to="/closet/add">+ Add Clothing</Link>
            </div>
            <div className="list">
              {items.map((item) => (
                <ClothingCard key={item.clothing_id} item={item} to={`/closet/items/${item.clothing_id}`} />
              ))}
            </div>
          </>
        )
      }
    </Async>
  );
}

export function AddClothingPage() {
  const navigate = useNavigate();
  return (
    <ClothingForm
      submitLabel="Add Clothing"
      onCancel={() => navigate('/closet')}
      onSubmit={async (values) => {
        const item = await service.createClothing(values);
        navigate(`/closet/items/${item.clothing_id}`, { state: { flash: `${item.name} was added to your closet.` } });
      }}
    />
  );
}

export function ClothingDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const state = useAsync(() => Promise.all([service.getClothing(id), service.listClothing()]), [id]);
  const [confirming, setConfirming] = useState(false);
  const [replacementId, setReplacementId] = useState('');
  const [error, setError] = useState(null);

  async function handleDelete(item) {
    try {
      await service.deleteClothing(id, { replacementId: replacementId || undefined });
      navigate('/closet/items', { state: { flash: `${item.name} was removed from your closet.` } });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Async state={state}>
      {([item, all]) => {
        const replacements = all.filter((c) => c.clothing_id !== id && c.category === item.category);
        return (
          <>
            <div className="detail">
              <ItemThumb item={item} size="xl" />
              <h2>{item.name}</h2>
              <dl className="facts">
                <dt>Color</dt><dd>{item.color}</dd>
                <dt>Category</dt><dd>{item.category}</dd>
                <dt>Size</dt><dd>{item.size}</dd>
                <dt>Times worn</dt><dd>{item.times_worn}</dd>
                <dt>Last worn</dt><dd>{item.last_worn ? formatDate(item.last_worn) : 'Never'}</dd>
              </dl>
            </div>
            <section>
              <h2>Used in outfits</h2>
              {item.outfits.length === 0 ? (
                <p className="muted">Not used in any outfit yet.</p>
              ) : (
                <ul className="chips">{item.outfits.map((o) => <li key={o.outfit_id}>{o.name}</li>)}</ul>
              )}
            </section>
            <div className="button-grid">
              <Link className="btn" to={`/closet/items/${id}/edit`}>Edit Clothing</Link>
              <Link className="btn btn-secondary" to={`/closet/matches?item=${id}`}>Find Matches</Link>
              <Link className="btn btn-secondary" to={`/usage/record?item=${id}`}>Record Clothing Usage</Link>
              <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>Delete item</button>
            </div>
            {confirming && (
              <div className="warning" role="alertdialog" aria-label="Confirm delete">
                <p><strong>Delete {item.name}?</strong></p>
                {item.outfits.length > 0 ? (
                  <>
                    <p>This item is part of {pluralize(item.outfits.length, 'saved outfit')} ({item.outfits.map((o) => o.name).join(', ')}). The outfits will be kept. You can choose a replacement for them:</p>
                    <Field label="Replacement item (optional)" htmlFor="replacement">
                      <select id="replacement" value={replacementId} onChange={(e) => setReplacementId(e.target.value)}>
                        <option value="">No replacement — just remove it</option>
                        {replacements.map((c) => <option key={c.clothing_id} value={c.clothing_id}>{c.name}</option>)}
                      </select>
                    </Field>
                  </>
                ) : (
                  <p>This item is not used in any outfit.</p>
                )}
                {error && <p className="error">{error}</p>}
                <div className="form-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setConfirming(false)}>Cancel</button>
                  <button type="button" className="btn btn-danger" onClick={() => handleDelete(item)}>Delete</button>
                </div>
              </div>
            )}
          </>
        );
      }}
    </Async>
  );
}

export function EditClothingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const state = useAsync(() => service.getClothing(id), [id]);
  return (
    <Async state={state}>
      {(item) => (
        <ClothingForm
          initial={item}
          submitLabel="Save Changes"
          onCancel={() => navigate(`/closet/items/${id}`)}
          onSubmit={async (values) => {
            await service.updateClothing(id, values);
            navigate(`/closet/items/${id}`, { state: { flash: 'Your changes were saved.' } });
          }}
        />
      )}
    </Async>
  );
}

export function FindMatchesPage() {
  const [params, setParams] = useSearchParams();
  const selected = params.get('item') || '';
  const items = useAsync(() => service.listClothing());
  const matches = useAsync(() => (selected ? service.getMatches(selected) : Promise.resolve(null)), [selected]);

  return (
    <Async state={items}>
      {(all) => (
        <>
          <Field label="Choose an item" htmlFor="match-item">
            <select id="match-item" value={selected} onChange={(e) => setParams(e.target.value ? { item: e.target.value } : {})}>
              <option value="">Select a clothing item</option>
              {all.map((c) => <option key={c.clothing_id} value={c.clothing_id}>{c.name}</option>)}
            </select>
          </Field>
          {!selected && <p className="muted">Pick an item to see clothing in your closet that goes with it.</p>}
          {selected && (
            <Async state={matches}>
              {(result) =>
                result && (
                  <>
                    <ClothingCard item={result.item} />
                    <h2>{pluralize(result.matches.length, 'match')}</h2>
                    {result.matches.length === 0 ? (
                      <p className="muted">No matches yet. Try adding neutral pieces like white, black, or navy.</p>
                    ) : (
                      <div className="list">
                        {result.matches.map((m) => (
                          <ClothingCard key={m.clothing_id} item={m} to={`/closet/items/${m.clothing_id}`}>
                            <span className="tag">{m.reason}</span>
                          </ClothingCard>
                        ))}
                      </div>
                    )}
                    <Link className="btn" to={`/outfits/create?start=${result.item.clothing_id}`}>Create Outfit with this item</Link>
                  </>
                )
              }
            </Async>
          )}
        </>
      )}
    </Async>
  );
}

export function FilterByCategoryPage() {
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const state = useAsync(() => service.listClothing({ category: category || undefined }), [category]);
  return (
    <>
      <div className="filter-chips" role="group" aria-label="Category filter">
        <button type="button" className={!category ? 'active' : ''} onClick={() => setParams({})}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c} type="button" className={category === c ? 'active' : ''} onClick={() => setParams({ category: c })}>{c}</button>
        ))}
      </div>
      <Async state={state}>
        {(items) =>
          items.length === 0 ? (
            <EmptyState message={`No ${category ? category.toLowerCase() : 'clothing'} in your closet yet.`} to="/closet/add" action="Add Clothing" />
          ) : (
            <div className="list">
              {items.map((item) => (
                <ClothingCard key={item.clothing_id} item={item} to={`/closet/items/${item.clothing_id}`} />
              ))}
            </div>
          )
        }
      </Async>
    </>
  );
}
