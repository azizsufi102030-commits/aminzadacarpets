/**
 * AMINZADA CARPETS — React Error Boundary
 */

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('UI ErrorBoundary caught:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF8F3] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FFFFFF] border-2 border-[#5E0006] p-8 text-center space-y-4 rounded-xs shadow-lg">
            <AlertCircle className="w-10 h-10 text-[#D53E0F] mx-auto" />
            <h1 className="font-editorial text-2xl text-[#252321] font-medium">
              Something Went Wrong
            </h1>
            <p className="text-xs text-[#77716B] leading-relaxed">
              We encountered an unexpected display error. Reloading the page usually resolves it right away.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center bg-[#5E0006] hover:bg-[#9B0F06] text-[#FAF8F3] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest rounded-xs transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-2" />
              <span>Reload Page</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
