'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { getSession, getDashboard } from '../lib/api/dashboard.js';

export function useDashboard(period) {
  const [session, setSession] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  const refresh = useCallback(() => setRevision(x => x + 1), []);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true); setError('');
      try {
        const identity = await getSession(controller.signal);
        const snapshot = await getDashboard(identity.workspace.id, period, controller.signal);
        if (!controller.signal.aborted) { setSession(identity); setData(snapshot); }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
          // Do not display cached private business data after an auth/permission failure.
          setData(null); setSession(null);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, [period, revision]);

  // A single mutation at a time; backend still enforces permissions and idempotency.
  const mutate = async (action) => {
    if (lock.current) return false;
    lock.current = true;
    setBusy(true);
    try {
      await action();
      refresh();
      return true;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return { session, data, loading, error, busy, refresh, mutate };
}

