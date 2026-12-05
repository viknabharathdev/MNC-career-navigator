import { useEffect, useState } from 'react';
import { api } from '../../services/api';

export function useCatalog(path, refresh = 0) {
  const [result, setResult] = useState({ path: null, data: null, error: null });
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api(path, { signal: controller.signal }).then(
      data => { if (!controller.signal.aborted) setResult({ path, data, error: null }); },
      error => { if (!controller.signal.aborted) setResult({ path, data: null, error: error.message || 'The catalog could not be reached.' }); },
    );
    return () => controller.abort();
  }, [path, refresh]);
  if (!path) return { data: null, error: null, loading: false };
  return result.path === path ? { ...result, loading: false } : { data: null, error: null, loading: true };
}
