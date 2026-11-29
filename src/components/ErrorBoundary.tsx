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
    return {
      hasError: true,
      message: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      let friendlyDetail = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as {
          error?: string;
          operationType?: string;
          path?: string;
        };
        if (parsed.error) {
          friendlyDetail = `Database operation (${parsed.operationType ?? 'access'}) failed: ${parsed.error}`;
        }
      } catch {
        // Keep raw error message
      }

      return (
        <div className="min-h-screen bg-light-surface-container-low flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-light-surface-container-lowest rounded-xl p-8 shadow-md border border-light-outline-variant/60 text-center flex flex-col gap-4">
            <span
              className="material-symbols-outlined text-4xl text-light-error mx-auto"
              aria-hidden="true"
            >
              error_outline
            </span>
            <h1 className="font-headline text-headline-md text-light-primary">
              Something went wrong
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant break-words">
              {friendlyDetail}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-secondary transition-colors"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={() => {
                  window.location.hash = '';
                  this.setState({ hasError: false, message: '' });
                }}
                className="px-5 py-2.5 rounded border border-light-outline-variant font-label text-label-lg text-light-primary hover:bg-light-surface-container-low"
              >
                Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
