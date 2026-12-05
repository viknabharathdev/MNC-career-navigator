const originKey = 'mnc.explorer.origin';

export function readOrigin() {
  try {
    const value = JSON.parse(sessionStorage.getItem(originKey));
    if (value && typeof value.label === 'string' && Number.isFinite(value.lat) && Math.abs(value.lat) <= 90 && Number.isFinite(value.lng) && Math.abs(value.lng) <= 180) return value;
  } catch { /* Session storage may be unavailable in private browsing. */ }
  return null;
}

export function rememberOrigin(origin) {
  try {
    if (origin) sessionStorage.setItem(originKey, JSON.stringify(origin));
    else sessionStorage.removeItem(originKey);
  } catch { /* The location still works for the current view. */ }
}

export function formatDistance(value) {
  if (!Number.isFinite(Number(value)) || value == null) return '';
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: Number(value) < 10 ? 1 : 0 }).format(value) + ' km';
}

export function unique(items) {
  return [...new Set(items.filter(Boolean))];
}
