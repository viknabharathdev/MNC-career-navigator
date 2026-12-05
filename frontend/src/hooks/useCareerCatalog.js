import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function useCareerCatalog(path) {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState({ path, loading: true });

  useEffect(() => {
    const controller = new AbortController();
    setState({ path, loading: true });
    api(path, { signal: controller.signal })
      .then(data => setState({ path, loading: false, data }))
      .catch(error => {
        if (!controller.signal.aborted) setState({ path, loading: false, error });
      });
    return () => controller.abort();
  }, [path, attempt]);

  return { ...(state.path === path ? state : { loading: true }), retry: () => setAttempt(value => value + 1) };
}
