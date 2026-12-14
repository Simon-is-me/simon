import React from 'react';
import { MaterialIcon } from './MaterialIcon';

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
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.message;
      try {
        const parsed = JSON.parse(this.state.message) as { error?: string; path?: string };
        if (parsed.error) {
          friendlyMessage = `${parsed.error}${parsed.path ? ` (${parsed.path})` : ''}`;
        }
      } catch {
        // Keep plain message
      }

      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-surface-container-lowest border border-outline-variant rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-3 text-error">
              <MaterialIcon name="error" filled className="text-[28px]" />
              <h1 className="text-[20px] font-bold">
                सेवामा समस्या आयो • Something went wrong
              </h1>
            </div>
            <p className="text-[15px] text-on-surface-variant break-words">{friendlyMessage}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="w-full min-h-[48px] bg-primary hover:bg-primary-container text-on-primary font-semibold rounded-lg px-4 py-2.5 cursor-pointer"
            >
              पुनः प्रयास गर्नुहोस् • Reload App
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
