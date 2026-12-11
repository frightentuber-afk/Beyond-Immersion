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
      message: error.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#09090B] px-6 text-[#F2F4F8]">
          <div className="max-w-md rounded-sm border border-[#C8CCD4]/20 bg-[#141417] p-8 text-center">
            <h1 className="font-display text-xl font-bold text-[#F2F4F8]">
              Something went wrong
            </h1>
            <p className="mt-2 text-sm text-[#B4BAC4]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-6 rounded-sm bg-[#FF1E2D] px-5 py-2.5 text-xs font-bold text-[#09090B] hover:bg-[#FF424F] cursor-pointer"
            >
              Reload Storefront
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
