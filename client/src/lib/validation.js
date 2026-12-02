import { CATEGORIES } from './constants.js';

const IMAGE_PATTERN = /^(https?:\/\/|\/|data:image\/)/i;

export function isImageSource(value) {
  return IMAGE_PATTERN.test(value?.trim() ?? '');
}

export function validateClothing(values) {
  const errors = {};
  if (!values.name?.trim()) errors.name = 'Name is required.';
  else if (values.name.trim().length > 80) errors.name = 'Name must be 80 characters or fewer.';
  if (!values.color?.trim()) errors.color = 'Color is required.';
  else if (values.color.trim().length > 30) errors.color = 'Color must be 30 characters or fewer.';
  if (!CATEGORIES.includes(values.category)) errors.category = 'Choose a category.';
  if (!values.size?.trim()) errors.size = 'Size is required.';
  else if (values.size.trim().length > 20) errors.size = 'Size must be 20 characters or fewer.';
  if (!values.image_url?.trim()) errors.image_url = 'Add a picture of the item.';
  else if (!IMAGE_PATTERN.test(values.image_url.trim()))
    errors.image_url = 'Picture must be an uploaded photo or a web address starting with http(s)://.';
  return errors;
}

export function validateOutfitName(name) {
  if (!name?.trim()) return 'Give your outfit a name.';
  if (name.trim().length > 60) return 'Outfit name must be 60 characters or fewer.';
  return null;
}

export function validatePlan({ outfit_id, planned_date, occasion }, today) {
  const errors = {};
  if (!outfit_id) errors.outfit_id = 'Choose an outfit to plan.';
  if (!planned_date && !occasion?.trim()) errors.planned_date = 'Choose a date or an occasion.';
  if (planned_date && planned_date < today) errors.planned_date = 'Planned date cannot be in the past.';
  if (occasion && occasion.trim().length > 60) errors.occasion = 'Occasion must be 60 characters or fewer.';
  return errors;
}

export function validateUsage({ clothing_id, worn_date, notes }, today) {
  const errors = {};
  if (!clothing_id) errors.clothing_id = 'Choose the clothing item you wore.';
  if (!worn_date) errors.worn_date = 'Choose the date you wore it.';
  else if (worn_date > today) errors.worn_date = 'Worn date cannot be in the future.';
  if (notes && notes.length > 200) errors.notes = 'Notes must be 200 characters or fewer.';
  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}
