import { useEffect, useState } from 'react';
import { recordDiagnostic } from '../lib/diagnostics';
import { fetchDataset } from '../data/load';
export type DatasetState<T> =
  { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: T };
export function useDataset<T>(
  path: string,
  decode: (value: unknown) => T,
  attempt: number,
  enabled = true,
): DatasetState<T> {
  const [state, setState] = useState<DatasetState<T>>({ status: 'loading' });
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    setState({ status: 'loading' });
    fetchDataset(path, controller.signal)
      .then(decode)
      .then((data) => {
        if (!controller.signal.aborted) setState({ status: 'ready', data });
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          recordDiagnostic('dataset-unavailable');
          setState({ status: 'error' });
        }
      });
    return () => controller.abort();
  }, [path, decode, attempt, enabled]);
  return state;
}
