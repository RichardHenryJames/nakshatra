import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State { failed: boolean }

/** Keeps a rendering bug from leaving a blank screen. Text is bilingual because settings may be unavailable. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="boot-error card" role="alert">
        <h1>Something went wrong</h1>
        <p>कुछ गड़बड़ हो गई।</p>
        <button type="button" className="btn btn-primary" onClick={() => { location.hash = '#/'; location.reload(); }}>
          Reload · दोबारा खोलें
        </button>
      </div>
    );
  }
}
