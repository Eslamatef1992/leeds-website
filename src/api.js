export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
export const fileUrl = (u) => (!u ? '' : /^https?:\/\//.test(u) ? u : `${API_URL}${u}`);

export async function api(path, opts = {}) {
  const res = await fetch(`${API_URL}/api${path}`, {
    ...opts,
    headers: opts.body ? { 'Content-Type': 'application/json' } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}
