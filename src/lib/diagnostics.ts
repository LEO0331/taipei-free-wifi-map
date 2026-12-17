/** Local, bounded, non-identifying diagnostics. No telemetry/network destination. */
type DiagnosticCode =
  'dataset-unavailable' | 'feature-render-failed' | 'worker-registration-failed';
const reported = new Set<DiagnosticCode>();
export function recordDiagnostic(code: DiagnosticCode): void {
  if (reported.has(code)) return;
  reported.add(code);
  console.warn('[taipei-wifi]', code);
}
