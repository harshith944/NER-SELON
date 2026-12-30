import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    let readable = 'Something went wrong while loading this section. Please refresh the page.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed.error) readable = parsed.error;
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error) {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0C1311] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-[#15201C] border border-[#D8BC82]/40 rounded-[16px] p-8 text-center">
            <div className="mb-4">
              <span className="block font-display text-3xl font-extrabold uppercase tracking-[0.18em] text-[#F7F3EA] leading-none">
                NER
              </span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.34em] text-[#D8BC82] mt-1.5">
                UNISEX SELON
              </span>
            </div>
            <p className="text-sm text-[#F7F3EA]/65 mb-6 leading-relaxed">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="pill-gold px-6 py-2.5 rounded-full text-sm font-semibold cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
