const base = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');
export async function api(path, options = {}) {
  const response = await fetch(base + path, options);
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    throw new Error(typeof problem.error === 'string' ? problem.error : 'The catalogue could not complete this request.');
  }
  return response.json();
}
