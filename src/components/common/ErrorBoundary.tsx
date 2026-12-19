import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let message = 'Something went wrong while loading this view.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string; operationType?: string; path?: string };
      if (parsed && parsed.operationType && parsed.error) {
        message = `Database ${parsed.operationType} error${parsed.path ? ` on ${parsed.path}` : ''}: ${parsed.error}`;
      } else if (error.message) {
        message = error.message;
      }
    } catch {
      if (error.message) message = error.message;
    }
    return { hasError: true, message };
  }

  componentDidCatch(error: Error): void {
    console.error('ErrorBoundary caught error:', error);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-error-container text-on-error-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined" aria-hidden="true">
                  error
                </span>
              </div>
              <div>
                <h1 className="font-headline text-lg font-semibold text-primary">
                  CivicTrack encountered an error
                </h1>
                <p className="text-xs text-on-surface-variant">
                  Please refresh or try again in a moment.
                </p>
              </div>
            </div>
            <p className="text-xs text-on-surface-variant bg-surface-container-low border border-outline-variant rounded-lg p-3 break-words font-mono">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="self-start px-4 py-2 rounded-lg bg-primary text-on-primary hover:bg-secondary transition-colors font-label text-xs font-semibold"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
