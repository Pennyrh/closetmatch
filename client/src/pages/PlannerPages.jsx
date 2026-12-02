import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { service } from '../services/index.js';
import { useAsync } from '../hooks/useAsync.js';
import { OCCASIONS } from '../lib/constants.js';
import { formatDate, todayISO } from '../lib/format.js';
import { validatePlan, hasErrors } from '../lib/validation.js';
import { Async, EmptyState, Field, HubLinks, OutfitCard, Stat } from '../components/ui.jsx';

export function OutfitPlannerPage() {
  const state = useAsync(() => service.listPlans());
  return (
    <Async state={state}>
      {(plans) => (
        <>
          <div className="stats">
            <Stat label="Planned outfits" value={plans.length} />
            <Stat label="Next plan" value={plans[0]?.planned_date ? formatDate(plans[0].planned_date).split(',')[0] : '—'} />
          </div>
          <HubLinks
            links={[
              { to: '/planner/plans', title: 'View Planned Outfits', description: 'See what you’ve planned to wear' },
              { to: '/planner/new', title: 'Plan an Outfit', description: 'Pick a saved outfit to plan ahead' },
              { to: '/planner/new/date', title: 'Choose Date/Occasion', description: 'Set when or where you’ll wear it' },
            ]}
          />
        </>
      )}
    </Async>
  );
}

export function PlannedOutfitsPage() {
  const state = useAsync(() => service.listPlans());
  return (
    <Async state={state}>
      {(plans) =>
        plans.length === 0 ? (
          <EmptyState message="No outfits planned yet." to="/planner/new" action="Plan an Outfit" />
        ) : (
          <div className="list">
            {plans.map((p) => (
              <div key={p.plan_id}>
                <p className="plan-when">
                  <strong>{p.planned_date ? formatDate(p.planned_date) : 'No date set'}</strong>
                  {p.occasion && <span className="tag">{p.occasion}</span>}
                </p>
                <OutfitCard outfit={p.outfit} />
              </div>
            ))}
          </div>
        )
      }
    </Async>
  );
}

export function PlanOutfitPage() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState('');
  const [error, setError] = useState(null);
  const state = useAsync(() => service.listOutfits());

  function handleContinue() {
    if (!selected) return setError('Choose an outfit to plan.');
    navigate(`/planner/new/date?outfit=${selected}`);
  }

  return (
    <Async state={state}>
      {(outfits) =>
        outfits.length === 0 ? (
          <EmptyState message="Save an outfit first, then you can plan it." to="/outfits/create" action="Create Outfit" />
        ) : (
          <>
            <p className="muted">Step 1 of 2: choose a saved outfit.</p>
            <div className="list" role="radiogroup" aria-label="Saved outfits">
              {outfits.map((o) => (
                <label key={o.outfit_id} className={`selectable${selected === o.outfit_id ? ' selected' : ''}`}>
                  <input type="radio" name="outfit" value={o.outfit_id} checked={selected === o.outfit_id} onChange={() => { setSelected(o.outfit_id); setError(null); }} />
                  <OutfitCard outfit={o} />
                </label>
              ))}
            </div>
            {error && <p className="error" role="alert">{error}</p>}
            <div className="sticky-actions">
              <button type="button" className="btn" onClick={handleContinue}>Continue to Choose Date/Occasion</button>
            </div>
          </>
        )
      }
    </Async>
  );
}

export function ChooseDatePage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [values, setValues] = useState({ outfit_id: params.get('outfit') || '', planned_date: '', occasion: '' });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const state = useAsync(() => service.listOutfits());
  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validatePlan(values, todayISO());
    setErrors(found);
    if (hasErrors(found)) return;
    setSaving(true);
    try {
      await service.createPlan(values);
      navigate('/planner/plans', { state: { flash: 'Your outfit plan was saved.' } });
    } catch (err) {
      setErrors({ form: err.message });
      setSaving(false);
    }
  }

  return (
    <Async state={state}>
      {(outfits) => {
        const outfit = outfits.find((o) => o.outfit_id === values.outfit_id);
        return (
          <form className="form" onSubmit={handleSubmit} noValidate>
            <p className="muted">Step 2 of 2: choose a date, an occasion, or both.</p>
            <Field label="Outfit" htmlFor="plan-outfit" error={errors.outfit_id}>
              <select id="plan-outfit" value={values.outfit_id} onChange={set('outfit_id')}>
                <option value="">Select a saved outfit</option>
                {outfits.map((o) => <option key={o.outfit_id} value={o.outfit_id}>{o.name}</option>)}
              </select>
            </Field>
            {outfit && <OutfitCard outfit={outfit} />}
            <Field label="Date" htmlFor="plan-date" error={errors.planned_date}>
              <input id="plan-date" type="date" min={todayISO()} value={values.planned_date} onChange={set('planned_date')} />
            </Field>
            <Field label="Occasion" htmlFor="plan-occasion" error={errors.occasion}>
              <select id="plan-occasion" value={values.occasion} onChange={set('occasion')}>
                <option value="">No specific occasion</option>
                {OCCASIONS.map((o) => <option key={o} value={o}>{o}</option>)}
              </select>
            </Field>
            {errors.form && <p className="error" role="alert">{errors.form}</p>}
            <div className="form-actions">
              <Link className="btn btn-secondary" to="/planner/new">Back</Link>
              <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving…' : 'Save Plan'}</button>
            </div>
          </form>
        );
      }}
    </Async>
  );
}
