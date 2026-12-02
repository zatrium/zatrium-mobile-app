import { useCallback, useEffect, useRef, useState } from 'react';

// Small data-fetch hook: { data, loading, error, reload, refreshing, refresh }
export default function useAsync(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const alive = useRef(true);

  const run = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError(null);
    try {
      const res = await fn();
      if (alive.current) setData(res);
    } catch (e) {
      if (alive.current) setError(e);
    } finally {
      if (alive.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, deps);

  useEffect(() => {
    alive.current = true;
    run();
    return () => {
      alive.current = false;
    };
  }, [run]);

  return {
    data,
    loading,
    error,
    refreshing,
    reload: () => run(false),
    refresh: () => run(true),
  };
}
