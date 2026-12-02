import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { service } from '../services/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { RARELY_WORN_DAYS } from '../lib/constants.js';
import { formatDate, pluralize, todayISO } from '../lib/format.js';
import { validateUsage, hasErrors } from '../lib/validation.js';
import { Async, ClothingCard, EmptyState, Field, HubLinks, ItemThumb, Stat } from '../components/ui.jsx';

export function WardrobeUsagePage() {
  const state = useAsync(() => Promise.all([service.listUsage(), service.getRarelyWorn()]));
  return (
    <Async state={state}>
      {([usage, rarely]) => (
        <>
          <div className="stats">
            <Stat label="Times recorded" value={usage.length} />
            <Stat label="Rarely worn" value={rarely.length} />
          </div>
          <HubLinks
            links={[
              { to: '/usage/record', title: 'Record Clothing Usage', description: 'Log an item you wore' },
              { to: '/usage/history', title: 'View Usage History', description: 'Everything you’ve recorded' },
              { to: '/usage/rarely-worn', title: 'View Rarely Worn Items', description: `Not worn in ${RARELY_WORN_DAYS}+ days` },
              { to: '/usage/tracking', title: 'Track When Clothing Is Worn', description: 'Times worn and last worn per item' },
            ]}
          />
        </>
      )}
    </Async>
  );
}

export function RecordUsagePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [values, setValues] = useState({ clothing_id: params.get('item') || '', worn_date: todayISO(), notes: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const state = useAsync(() => service.listClothing());
  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateUsage(values, todayISO());
    setErrors(found);
    if (hasErrors(found)) return;
    setSaving(true);
    try {
      await service.recordUsage(values);
      navigate('/usage/history', { state: { flash: 'Usage recorded.' } });
    } catch (err) {
      setErrors({ form: err.message });
      setSaving(false);
    }
  }

  return (
    <Async state={state}>
      {(items) => {
        const item = items.find((i) => i.clothing_id === values.clothing_id);
        return (
          <form className="form" onSubmit={handleSubmit} noValidate>
            <Field label="Clothing item" htmlFor="usage-item" error={errors.clothing_id}>
              <select id="usage-item" value={values.clothing_id} onChange={set('clothing_id')}>
                <option value="">Choose what you wore</option>
                {items.map((c) => <option key={c.clothing_id} value={c.clothing_id}>{c.name}</option>)}
              </select>
            </Field>
            {item && <ClothingCard item={item} />}
            <Field label="Date worn" htmlFor="usage-date" error={errors.worn_date}>
              <input id="usage-date" type="date" max={todayISO()} value={values.worn_date} onChange={set('worn_date')} />
            </Field>
            <Field label="Notes (optional)" htmlFor="usage-notes" error={errors.notes}>
              <textarea id="usage-notes" rows="3" value={values.notes} onChange={set('notes')} placeholder="e.g. Team presentation" />
            </Field>
            {errors.form && <p className="error" role="alert">{errors.form}</p>}
            <div className="form-actions">
              <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving…' : 'Record Usage'}</button>
            </div>
          </form>
        );
      }}
    </Async>
  );
}

export function UsageHistoryPage() {
  const state = useAsync(() => service.listUsage());
  return (
    <Async state={state}>
      {(records) =>
        records.length === 0 ? (
          <EmptyState message="No usage recorded yet." to="/usage/record" action="Record Clothing Usage" />
        ) : (
          <ul className="timeline">
            {records.map((r) => (
              <li key={r.usage_id}>
                {r.clothing && <ItemThumb item={r.clothing} size="sm" />}
                <div>
                  <strong>{r.clothing?.name ?? 'Removed item'}</strong>
                  <span className="muted">{formatDate(r.worn_date)}</span>
                  {r.notes && <span>{r.notes}</span>}
                </div>
              </li>
            ))}
          </ul>
        )
      }
    </Async>
  );
}

export function RarelyWornPage() {
  const state = useAsync(() => service.getRarelyWorn());
  return (
    <Async state={state}>
      {(items) => (
        <>
          <p className="muted">Items never worn or not worn in the last {RARELY_WORN_DAYS} days.</p>
          {items.length === 0 ? (
            <EmptyState message="Great job — you’re wearing everything in your closet." />
          ) : (
            <div className="list">
              {items.map((item) => (
                <ClothingCard key={item.clothing_id} item={item} to={`/closet/items/${item.clothing_id}`}>
                  <span className="tag tag-warn">
                    {item.last_worn ? `Last worn ${pluralize(item.days_since_worn, 'day')} ago` : 'Never worn'}
                  </span>
                </ClothingCard>
              ))}
            </div>
          )}
        </>
      )}
    </Async>
  );
}

export function TrackWornPage() {
  const state = useAsync(() => service.getUsageSummary());
  const [message, setMessage] = useState(null);

  async function wearToday(item) {
    await service.recordUsage({ clothing_id: item.clothing_id, worn_date: todayISO(), notes: '' });
    setMessage(`${item.name} marked as worn today.`);
    state.reload();
  }

  return (
    <Async state={state}>
      {(summary) => (
        <>
          {message && <p className="flash" role="status">{message}</p>}
          <table className="usage-table">
            <thead>
              <tr><th>Item</th><th>Times worn</th><th>Last worn</th><th><span className="sr-only">Action</span></th></tr>
            </thead>
            <tbody>
              {summary.map((item) => (
                <tr key={item.clothing_id}>
                  <td><Link to={`/closet/items/${item.clothing_id}`}>{item.name}</Link></td>
                  <td>{item.times_worn}</td>
                  <td>{item.last_worn ? formatDate(item.last_worn) : 'Never'}</td>
                  <td><button type="button" className="btn btn-small btn-secondary" onClick={() => wearToday(item)}>Worn today</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Async>
  );
}
