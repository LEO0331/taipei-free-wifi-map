import { Component, type ReactNode } from 'react';
import { recordDiagnostic } from '../lib/diagnostics';
import type { Language } from '../types';
export class FeatureBoundary extends Component<
  { language: Language; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    recordDiagnostic('feature-render-failed');
  }
  render() {
    if (this.state.failed)
      return (
        <section role="alert" className="error-message">
          <p>
            {this.props.language === 'zh'
              ? '此功能暫時無法使用。其他功能仍可使用。'
              : 'This feature is unavailable. Other features remain accessible.'}
          </p>
          <button onClick={() => window.location.reload()}>
            {this.props.language === 'zh' ? '重新載入' : 'Reload'}
          </button>
        </section>
      );
    return this.props.children;
  }
}
