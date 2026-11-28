export async function api(action, body, params = {}) {
  const query = new URLSearchParams({ action, ...params });
  const res = await fetch(`/api?${query}`, body && {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({ error: 'Cannot reach the PHP server' }));
  if (!res.ok || data.error) throw new Error(data.error || 'Request failed');
  return data;
}
