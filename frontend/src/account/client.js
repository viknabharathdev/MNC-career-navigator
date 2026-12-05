export async function privateApi(path, method = 'GET', data) {
  const response = await fetch('/api' + path, {
    method, credentials: 'same-origin',
    ...(method !== 'GET' && {
      headers: { 'Content-Type': 'application/json', 'X-Career-Request': '1' },
      body: JSON.stringify(data ?? {})
    })
  });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(result.error || 'The request could not be completed.'), { status: response.status });
  return result;
}
