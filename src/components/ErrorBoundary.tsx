import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Keep error handling calm and silent in production UI
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <main className="flex min-h-screen items-center justify-center bg-white px-6 text-center text-[#141414]">
          <div className="max-w-md space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-neutral-500">
              Recovery view
            </p>
            <h1 className="font-serif text-[2rem] leading-[1.1] tracking-[-0.02em] text-[#141414]">
              Something paused unexpectedly.
            </h1>
            <p className="text-[15px] leading-[1.6] text-neutral-600">
              The page hit a temporary glitch and stopped before showing a broken screen. Reload to
              pick up right where you left off.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex h-11 cursor-pointer items-center justify-center rounded-full bg-[#141414] px-6 text-[14px] font-medium text-white transition hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-[#141414]/25 focus:ring-offset-2"
              >
                Reload page
              </button>
            </div>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
