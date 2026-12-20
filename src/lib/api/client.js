// All HTTP requests go through this small client. Browser calls same-origin /backend.
export class ApiError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function request(path, { method = 'GET', body, csrfToken, signal, idempotencyKey } = {}) {
  if (!path.startsWith('/') || path.startsWith('//')) throw new Error('Invalid API path');
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (csrfToken) headers['X-CSRF-Token'] = csrfToken;
  if (idempotencyKey) headers['Idempotency-Key'] = idempotencyKey;
  let response;
  try {
    response = await fetch('/backend' + path, {
      method, headers, credentials: 'same-origin', cache: 'no-store', signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Unable to reach the backend. Check your connection.');
  }
  if (!response.ok) {
    let serverMessage = '';
    try {
      const payload = await response.json();
      if (typeof payload?.error === 'string') serverMessage = payload.error;
    } catch {}
    const messages = {
      400: 'Please check your input.', 401: 'Your session has expired. Sign in again.',
      403: 'You do not have permission for this action.',
      404: 'The requested workspace service is not available. Connect the backend and try again.',
      409: 'This record has changed. Refresh and try again.',
      429: 'Too many requests. Please try again shortly.',
    };
    throw new ApiError(serverMessage || messages[response.status] || (response.status >= 500 ? 'The service is temporarily unavailable. Please try again shortly.' : 'The server could not complete the request.'), response.status);
  }
  if (response.status === 204) return null;
  try { return await response.json(); }
  catch { throw new ApiError('The server returned an unexpected response.', response.status); }
}

