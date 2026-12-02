import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { service } from '../services/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { CATEGORIES } from '../lib/constants.js';
import { validateOutfitName } from '../lib/validation.js';
import { pluralize } from '../lib/format.js';
import { Async, ClothingCard, EmptyState, Field, HubLinks, ItemThumb, OutfitCard, Stat } from '../components/ui.jsx';

export function MyOutfitsPage() {
  const state = useAsync(() => service.listOutfits());
  return (
    <Async state={state}>
      {(outfits) => (
        <>
          <div className="stats">
            <Stat label="Saved outfits" value={outfits.length} />
            <Stat label="Items used" value={new Set(outfits.flatMap((o) => o.items.map((i) => i.clothing_id))).size} />
          </div>
          <HubLinks
            links={[
              { to: '/outfits/create', title: 'Create Outfit', description: 'Combine items from your closet' },
              { to: '/outfits/saved', title: 'View Saved Outfits', description: 'Outfits you have named and saved' },
              { to: '/outfits/swap', title: 'Swap/Replace Clothing', description: 'Change one item without starting over' },
              { to: '/outfits/remove', title: 'Remove Clothing from Outfit', description: 'Take an item out of an outfit' },
            ]}
          />
        </>
      )}
    </Async>
  );
}

export function CreateOutfitPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(() => (params.get('start') ? [params.get('start')] : []));
  const [error, setError] = useState(null);
  const state = useAsync(() => service.listClothing());

  const toggle = (id) => {
    setError(null);
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  };

  function handleContinue() {
    if (selected.length < 2) {
      setError('Select at least 2 items to create an outfit.');
      return;
    }
    navigate(`/outfits/save?items=${selected.join(',')}`);
  }

  return (
    <Async state={state}>
      {(items) => {
        const chosen = items.filter((i) => selected.includes(i.clothing_id));
        return (
          <>
            <section className="preview">
              <h2>Your outfit ({chosen.length})</h2>
              <div className="outfit-items">
                {chosen.length === 0 && <span className="muted">Tap items below to add them.</span>}
                {chosen.map((item) => (
                  <figure key={item.clothing_id}>
                    <ItemThumb item={item} size="sm" />
                    <figcaption>{item.name}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
            {error && <p className="error" role="alert">{error}</p>}
            {CATEGORIES.map((category) => {
              const inCategory = items.filter((i) => i.category === category);
              if (inCategory.length === 0) return null;
              return (
                <section key={category}>
                  <h2>{category}</h2>
                  <div className="list">
                    {inCategory.map((item) => (
                      <ClothingCard key={item.clothing_id} item={item} selected={selected.includes(item.clothing_id)} onClick={() => toggle(item.clothing_id)} />
                    ))}
                  </div>
                </section>
              );
            })}
            <div className="sticky-actions">
              <button type="button" className="btn" onClick={handleContinue}>Continue to Save Outfit</button>
            </div>
          </>
        );
      }}
    </Async>
  );
}

export function SaveOutfitPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const ids = (params.get('items') || '').split(',').filter(Boolean);
  const [name, setName] = useState('');
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const state = useAsync(() => service.listClothing());

  async function handleSubmit(e) {
    e.preventDefault();
    const nameError = validateOutfitName(name);
    if (nameError) return setError(nameError);
    if (ids.length < 2) return setError('An outfit needs at least 2 items. Go back to Create Outfit.');
    setSaving(true);
    try {
      const outfit = await service.createOutfit({ name: name.trim(), clothing_ids: ids });
      navigate('/outfits/saved', { state: { flash: `"${outfit.name}" was saved.` } });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (ids.length === 0)
    return <EmptyState message="No items selected yet. Start by choosing clothing for your outfit." to="/outfits/create" action="Create Outfit" />;

  return (
    <Async state={state}>
      {(items) => (
        <form className="form" onSubmit={handleSubmit} noValidate>
          <OutfitCard outfit={{ name: name.trim() || 'New outfit', items: items.filter((i) => ids.includes(i.clothing_id)) }} />
          <Field label="Outfit name" htmlFor="outfit-name" error={error}>
            <input id="outfit-name" value={name} onChange={(e) => { setName(e.target.value); setError(null); }} placeholder="e.g. Monday Office Look" />
          </Field>
          <div className="form-actions">
            <Link className="btn btn-secondary" to={`/outfits/create?start=${ids[0]}`}>Back</Link>
            <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save Outfit'}</button>
          </div>
        </form>
      )}
    </Async>
  );
}

export function SavedOutfitsPage() {
  const state = useAsync(() => service.listOutfits());
  return (
    <Async state={state}>
      {(outfits) =>
        outfits.length === 0 ? (
          <EmptyState message="You have no saved outfits yet." to="/outfits/create" action="Create Outfit" />
        ) : (
          <div className="list">
            {outfits.map((o) => (
              <OutfitCard key={o.outfit_id} outfit={o}>
                <Link className="btn btn-small btn-secondary" to={`/outfits/swap?outfit=${o.outfit_id}`}>Swap</Link>
                <Link className="btn btn-small btn-secondary" to={`/outfits/remove?outfit=${o.outfit_id}`}>Remove item</Link>
                <Link className="btn btn-small" to={`/planner/new/date?outfit=${o.outfit_id}`}>Plan</Link>
              </OutfitCard>
            ))}
          </div>
        )
      }
    </Async>
  );
}

function OutfitPicker({ outfits, value, onChange }) {
  return (
    <Field label="Outfit" htmlFor="outfit-picker">
      <select id="outfit-picker" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select a saved outfit</option>
        {outfits.map((o) => <option key={o.outfit_id} value={o.outfit_id}>{o.name}</option>)}
      </select>
    </Field>
  );
}

export function SwapClothingPage() {
  const [params, setParams] = useSearchParams();
  const outfitId = params.get('outfit') || '';
  const oldId = params.get('item') || '';
  const [newId, setNewId] = useState('');
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const state = useAsync(() => Promise.all([service.listOutfits(), service.listClothing()]));

  async function handleSwap() {
    if (!oldId) return setError('Choose the item you want to replace.');
    if (!newId) return setError('Choose a replacement item.');
    try {
      await service.swapOutfitItem(outfitId, oldId, newId);
      setMessage('Item swapped. The rest of the outfit stayed the same.');
      setNewId('');
      setParams({ outfit: outfitId, item: newId });
      state.reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Async state={state}>
      {([outfits, clothing]) => {
        const outfit = outfits.find((o) => o.outfit_id === outfitId);
        const old = outfit?.items.find((i) => i.clothing_id === oldId);
        const options = clothing
          .filter((c) => !outfit?.items.some((i) => i.clothing_id === c.clothing_id))
          .sort((a, b) => (b.category === old?.category) - (a.category === old?.category));
        return (
          <>
            <OutfitPicker outfits={outfits} value={outfitId} onChange={(v) => { setError(null); setMessage(null); setParams(v ? { outfit: v } : {}); }} />
            {message && <p className="flash" role="status">{message}</p>}
            {outfit && (
              <>
                <h2>1. Item to replace</h2>
                <div className="list">
                  {outfit.items.map((item) => (
                    <ClothingCard key={item.clothing_id} item={item} selected={item.clothing_id === oldId} onClick={() => { setError(null); setParams({ outfit: outfitId, item: item.clothing_id }); }} />
                  ))}
                </div>
                <h2>2. Replacement</h2>
                <Field label={old ? `Replace ${old.name} with` : 'Replacement item'} htmlFor="replacement">
                  <select id="replacement" value={newId} onChange={(e) => { setError(null); setNewId(e.target.value); }}>
                    <option value="">Choose from your closet</option>
                    {options.map((c) => (
                      <option key={c.clothing_id} value={c.clothing_id}>
                        {c.name} ({c.category}){old && c.category === old.category ? ' – same category' : ''}
                      </option>
                    ))}
                  </select>
                </Field>
                {error && <p className="error" role="alert">{error}</p>}
                <button type="button" className="btn" onClick={handleSwap}>Swap Item</button>
              </>
            )}
          </>
        );
      }}
    </Async>
  );
}

export function RemoveClothingPage() {
  const [params, setParams] = useSearchParams();
  const outfitId = params.get('outfit') || '';
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const state = useAsync(() => service.listOutfits());

  async function handleRemove(outfit, item) {
    try {
      await service.removeOutfitItem(outfit.outfit_id, item.clothing_id);
      setMessage(`${item.name} was removed from "${outfit.name}". The outfit was kept.`);
      state.reload();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <Async state={state}>
      {(outfits) => {
        const outfit = outfits.find((o) => o.outfit_id === outfitId);
        return (
          <>
            <OutfitPicker outfits={outfits} value={outfitId} onChange={(v) => { setMessage(null); setParams(v ? { outfit: v } : {}); }} />
            {message && <p className="flash" role="status">{message}</p>}
            {error && <p className="error" role="alert">{error}</p>}
            {outfit && (
              outfit.items.length === 0 ? (
                <EmptyState message="This outfit has no items left. Add one with Swap/Replace Clothing or create a new outfit." to="/outfits/create" action="Create Outfit" />
              ) : (
                <>
                  <p className="muted">{pluralize(outfit.items.length, 'item')} in {outfit.name}</p>
                  <div className="list">
                    {outfit.items.map((item) => (
                      <ClothingCard key={item.clothing_id} item={item}>
                        <button type="button" className="btn btn-small btn-danger" onClick={() => handleRemove(outfit, item)}>Remove from outfit</button>
                      </ClothingCard>
                    ))}
                  </div>
                </>
              )
            )}
          </>
        );
      }}
    </Async>
  );
}
