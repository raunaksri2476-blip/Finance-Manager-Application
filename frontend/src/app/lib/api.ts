import { localToday } from './format';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    /** Messages for single form fields, by field name. */
    public fields: Record<string, string> = {}
  ) {
    super(message);
  }
}

const TIMEOUT_MS = 20000;

let onSignedOut: () => void = () => undefined;
/** Called when the server says that the session has ended. */
export const setSignedOutHandler = (handler: () => void) => {
  onSignedOut = handler;
};

const request = async (method: string, path: string, body?: unknown, signal?: AbortSignal, submission?: string): Promise<Response> => {
  const timeout = new AbortController();
  const timer = window.setTimeout(() => timeout.abort(), TIMEOUT_MS);
  const cancel = () => timeout.abort();
  signal?.addEventListener('abort', cancel);

  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: {
        'X-Client-Date': localToday(),
        ...(submission && { 'Idempotency-Key': submission }),
        ...(body !== undefined && { 'Content-Type': 'application/json' })
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: timeout.signal
    });
  } catch (err) {
    if (signal?.aborted) throw err;
    throw new ApiError(0, 'We could not reach VYNQRO. Check your connection and try again.');
  } finally {
    window.clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    if (response.status === 401 && data?.code === 'SIGNED_OUT') onSignedOut();
    throw new ApiError(
      response.status,
      data?.message || 'VYNQRO is not available right now. Please try again in a moment.',
      data?.fields
    );
  }
  return response;
};

const json = async <T>(method: string, path: string, body?: unknown, signal?: AbortSignal, submission?: string): Promise<T> =>
  (await request(method, path, body, signal, submission)).json();

/** Names one submission of a form. Sent again after a lost connection, the server saves it only once. */
export const newSubmission = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');

export const api = {
  get: <T>(path: string, signal?: AbortSignal) => json<T>('GET', path, undefined, signal),
  post: <T>(path: string, body: unknown = {}, submission?: string) => json<T>('POST', path, body, undefined, submission),
  put: <T>(path: string, body: unknown = {}) => json<T>('PUT', path, body),
  delete: <T>(path: string, body?: unknown) => json<T>('DELETE', path, body),

  /** Downloads a file with the name that the server gives it. */
  download: async (path: string) => {
    const response = await request('GET', path);
    const name = /filename="([^"]+)"/.exec(response.headers.get('content-disposition') || '')?.[1] || 'vynqro.csv';
    saveBlob(await response.blob(), name);
  }
};

export const saveBlob = (blob: Blob, name: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
};
