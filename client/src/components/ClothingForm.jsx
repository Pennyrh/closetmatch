import { useState } from 'react';
import { CATEGORIES } from '../lib/constants.js';
import { validateClothing, hasErrors, isImageSource } from '../lib/validation.js';
import { Field } from './ui.jsx';

const EMPTY = { name: '', color: '', category: '', size: '', image_url: '' };

function resizeImage(file, maxSize = 480) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const img = new Image();
      img.onerror = reject;
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function ClothingForm({ initial = EMPTY, submitLabel, onSubmit, onCancel }) {
  const [values, setValues] = useState({ ...EMPTY, ...initial });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  const set = (field) => (e) => setValues((v) => ({ ...v, [field]: e.target.value }));

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((er) => ({ ...er, image_url: 'Choose an image file.' }));
      return;
    }
    const dataUrl = await resizeImage(file);
    setValues((v) => ({ ...v, image_url: dataUrl }));
    setErrors((er) => ({ ...er, image_url: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateClothing(values);
    setErrors(found);
    if (hasErrors(found)) return;
    setSubmitting(true);
    setServerError(null);
    try {
      await onSubmit({
        name: values.name.trim(),
        color: values.color.trim(),
        category: values.category,
        size: values.size.trim(),
        image_url: values.image_url.trim(),
      });
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <Field label="Picture" htmlFor="picture" error={errors.image_url} hint="Take a photo, choose one from your gallery, or paste an image web address.">
        <div className="picture-row">
          {isImageSource(values.image_url) ? (
            <img className="thumb thumb-lg" src={values.image_url} alt="Selected clothing" />
          ) : (
            <div className="thumb thumb-lg thumb-empty">No picture</div>
          )}
          <div className="picture-inputs">
            <input id="picture" type="file" accept="image/*" capture="environment" onChange={handleFile} />
            <input
              type="text"
              placeholder="https://… image address"
              value={values.image_url.startsWith('data:') ? '' : values.image_url}
              onChange={set('image_url')}
              aria-label="Picture web address"
            />
          </div>
        </div>
      </Field>
      <Field label="Name" htmlFor="name" error={errors.name}>
        <input id="name" value={values.name} onChange={set('name')} placeholder="e.g. Striped Linen Shirt" />
      </Field>
      <Field label="Color" htmlFor="color" error={errors.color}>
        <input id="color" value={values.color} onChange={set('color')} placeholder="e.g. Navy" />
      </Field>
      <Field label="Category" htmlFor="category" error={errors.category}>
        <select id="category" value={values.category} onChange={set('category')}>
          <option value="">Choose a category</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </Field>
      <Field label="Size" htmlFor="size" error={errors.size}>
        <input id="size" value={values.size} onChange={set('size')} placeholder="e.g. M, 32, 8.5" />
      </Field>
      {serverError && <p className="error" role="alert">{serverError}</p>}
      <div className="form-actions">
        {onCancel && <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>}
        <button type="submit" className="btn" disabled={submitting}>{submitting ? 'Saving…' : submitLabel}</button>
      </div>
    </form>
  );
}
