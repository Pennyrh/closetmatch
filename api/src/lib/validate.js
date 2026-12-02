export const CATEGORIES = ['Shirts', 'Pants', 'Shoes', 'Jackets', 'Accessories'];

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const IMAGE = /^(https?:\/\/|\/|data:image\/)/i;
const MAX_IMAGE_LENGTH = 1_500_000;

export const isUuid = (v) => typeof v === 'string' && UUID.test(v);

export function isDate(v) {
  if (typeof v !== 'string' || !DATE.test(v)) return false;
  const d = new Date(`${v}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

const isText = (v) => typeof v === 'string' && v.trim().length > 0;

function text(errors, body, field, label, max) {
  if (!isText(body[field])) errors[field] = `${label} is required`;
  else if (body[field].trim().length > max) errors[field] = `${label} must be ${max} characters or fewer`;
}

const CLOTHING_FIELDS = ['name', 'image_url', 'color', 'category', 'size'];

// partial=true is used for PATCH: only supplied fields are checked, at least one is required.
export function validateClothing(body, { partial = false } = {}) {
  const errors = {};
  if (!body || typeof body !== 'object' || Array.isArray(body)) return { errors: { body: 'JSON object required' } };
  const unknown = Object.keys(body).filter((k) => !CLOTHING_FIELDS.includes(k));
  if (unknown.length) errors.body = `Unknown field(s): ${unknown.join(', ')}`;
  const has = (f) => !partial || body[f] !== undefined;
  if (partial && !CLOTHING_FIELDS.some((f) => body[f] !== undefined)) errors.body = 'Provide at least one field to update';
  if (has('name')) text(errors, body, 'name', 'name', 80);
  if (has('color')) text(errors, body, 'color', 'color', 30);
  if (has('size')) text(errors, body, 'size', 'size', 20);
  if (has('category') && !CATEGORIES.includes(body.category))
    errors.category = `category must be one of ${CATEGORIES.join(', ')}`;
  if (has('image_url')) {
    if (!isText(body.image_url)) errors.image_url = 'image_url is required';
    else if (!IMAGE.test(body.image_url.trim())) errors.image_url = 'image_url must be an http(s) URL, a site path, or a data:image URL';
    else if (body.image_url.length > MAX_IMAGE_LENGTH) errors.image_url = 'image is too large';
  }
  const values = {};
  for (const f of CLOTHING_FIELDS) if (body[f] !== undefined && typeof body[f] === 'string') values[f] = body[f].trim();
  return { errors, values };
}

export function validateOutfit(body) {
  const errors = {};
  text(errors, body ?? {}, 'name', 'name', 60);
  const ids = body?.clothing_ids;
  if (!Array.isArray(ids) || ids.length < 2) errors.clothing_ids = 'clothing_ids must list at least 2 clothing items';
  else if (!ids.every(isUuid)) errors.clothing_ids = 'clothing_ids must contain valid ids';
  else if (new Set(ids).size !== ids.length) errors.clothing_ids = 'clothing_ids must not contain duplicates';
  return { errors, values: { name: body?.name?.trim?.(), clothing_ids: ids } };
}

export function validatePlan(body) {
  const errors = {};
  const { outfit_id, planned_date, occasion } = body ?? {};
  if (!isUuid(outfit_id)) errors.outfit_id = 'outfit_id must be a valid id';
  const hasDate = planned_date !== undefined && planned_date !== null && planned_date !== '';
  const hasOccasion = isText(occasion);
  if (!hasDate && !hasOccasion) errors.planned_date = 'Provide planned_date, occasion, or both';
  if (hasDate && !isDate(planned_date)) errors.planned_date = 'planned_date must be YYYY-MM-DD';
  else if (hasDate && planned_date < todayISO()) errors.planned_date = 'planned_date cannot be in the past';
  if (occasion !== undefined && occasion !== null && typeof occasion !== 'string') errors.occasion = 'occasion must be text';
  else if (hasOccasion && occasion.trim().length > 60) errors.occasion = 'occasion must be 60 characters or fewer';
  return { errors, values: { outfit_id, planned_date: hasDate ? planned_date : null, occasion: hasOccasion ? occasion.trim() : null } };
}

export function validateUsage(body) {
  const errors = {};
  const { clothing_id, worn_date, notes } = body ?? {};
  if (!isUuid(clothing_id)) errors.clothing_id = 'clothing_id must be a valid id';
  if (!isDate(worn_date)) errors.worn_date = 'worn_date must be YYYY-MM-DD';
  else if (worn_date > todayISO()) errors.worn_date = 'worn_date cannot be in the future';
  if (notes !== undefined && notes !== null && typeof notes !== 'string') errors.notes = 'notes must be text';
  else if (notes && notes.length > 200) errors.notes = 'notes must be 200 characters or fewer';
  return { errors, values: { clothing_id, worn_date, notes: notes?.trim() || null } };
}

export const hasErrors = (errors) => Object.keys(errors).length > 0;
