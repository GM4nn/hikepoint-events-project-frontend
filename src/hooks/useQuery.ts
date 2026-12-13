"use client";

import { useCallback, useEffect, useState } from "react";

type QueryState<T> = {
  key: string;
  data: T | null;
  error: string | null;
  loading: boolean;
};

export function useQuery<T>(key: string, query: () => Promise<T>) {
  const [state, setState] = useState<QueryState<T>>({
    key,
    data: null,
    error: null,
    loading: true,
  });
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let cancelled = false;

    query()
      .then((result) => {
        if (!cancelled) {
          setState({ key, data: result, error: null, loading: false });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setState((prev) => ({
            key,
            data: prev.key === key ? prev.data : null,
            error: err instanceof Error ? err.message : "No se pudo cargar",
            loading: false,
          }));
        }
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  const refetch = useCallback(() => {
    setState((prev) => ({ ...prev, error: null }));
    setTick((value) => value + 1);
  }, []);

  return {
    data: state.key === key ? state.data : null,
    error: state.key === key ? state.error : null,
    loading: state.key !== key || state.loading,
    refetch,
  };
}
