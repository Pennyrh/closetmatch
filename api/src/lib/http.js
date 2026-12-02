export class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export const badRequest = (details) => new HttpError(400, 'Validation failed', details);
export const notFound = (what) => new HttpError(404, `${what} not found`);

export const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

// Translate PostgREST / Postgres errors into HTTP errors without leaking internals.
export function dbError(error) {
  if (error.code === '23505') return new HttpError(409, 'This record already exists');
  if (error.code === '23503') return new HttpError(400, 'A referenced record does not exist');
  if (error.code === '23514' || error.code === '22P02' || error.code === '22007')
    return new HttpError(400, 'Invalid value');
  const err = new HttpError(502, 'Database request failed');
  err.cause = error;
  return err;
}

export function unwrap({ data, error }) {
  if (error) throw dbError(error);
  return data;
}
