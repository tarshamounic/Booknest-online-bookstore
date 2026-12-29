import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FBF8F1] px-6 text-[#2A1F18]">
          <div className="max-w-md border border-[#E0D6C5] bg-[#F3EDE0] p-8 text-center">
            <h1 className="font-serif text-2xl font-semibold text-[#1B3B2B]">
              Something interrupted the shelf
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#6C574A]">
              We ran into an unexpected error while displaying this page. Reloading usually restores everything.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 bg-[#1B3B2B] px-5 py-2.5 text-sm font-medium text-[#FBF8F1] transition-colors hover:bg-[#142D21]"
            >
              Reload BookNest
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
