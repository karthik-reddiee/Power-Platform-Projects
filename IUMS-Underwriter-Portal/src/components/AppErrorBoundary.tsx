import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props { children: ReactNode; }
interface State { hasError: boolean; }

export default class AppErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Unexpected application error:', error, errorInfo.componentStack);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return <main className="dashboard-content state-panel" role="alert"><h1>IUMS could not display this page</h1><p>Reload the application and try again. If the problem continues, contact your administrator.</p><button className="primary-button" type="button" onClick={() => window.location.reload()}>Reload application</button></main>;
    }
    return this.props.children;
  }
}
