import { useCallback, useEffect, useState } from 'react';
import { api, ApiError, type MarketingWorkspace } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

export type RunResult = { data: MarketingWorkspace } | { error: string };

export function useWorkspace() {
  const { token } = useAuth();
  const [data, setData] = useState<MarketingWorkspace | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setData(await api.getMarketingWorkspace(token));
      setError('');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load the workflow');
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!data?.tasks.some((task) => task.status === 'in_production')) return;
    const timer = window.setInterval(load, 8000);
    return () => window.clearInterval(timer);
  }, [data, load]);

  async function run(label: string, action: () => Promise<MarketingWorkspace>): Promise<RunResult> {
    if (!token) return { error: 'Sign in again to run this.' };
    setBusy(label);
    setError('');
    try {
      const next = await action();
      setData(next);
      return { data: next };
    } catch (err) {
      const message = err instanceof ApiError ? err.message : 'Request failed';
      setError(message);
      return { error: message };
    } finally {
      setBusy('');
    }
  }

  return { token, data, error, busy, run };
}
