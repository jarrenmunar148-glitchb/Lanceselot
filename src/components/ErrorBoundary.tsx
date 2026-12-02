import { Component, ErrorInfo, ReactNode } from 'react';
import { FIREBASE_PROJECT_ID, FIRESTORE_DATABASE_ID } from '../firebase';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
  isQuotaError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = {
    hasError: false,
    message: '',
    isQuotaError: false,
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const raw = error.message || 'An unexpected application error occurred.';
    let readable = raw;
    try {
      const parsed = JSON.parse(raw) as { error?: string; path?: string };
      if (parsed.error) {
        readable = parsed.path
          ? `${parsed.error} (${parsed.path})`
          : parsed.error;
      }
    } catch {
      // Non-JSON error message
    }
    const isQuotaError = readable.toLowerCase().includes('quota exceeded');
    return {
      hasError: true,
      message: readable,
      isQuotaError,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Archive ErrorBoundary caught error:', error, errorInfo);
  }

  public render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const upgradeUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore/databases/${FIRESTORE_DATABASE_ID}/data?openUpgradeDialog=true`;

    return (
      <div className="min-h-screen bg-[#4A0B14] text-[#FAF5EE] flex items-center justify-center p-6">
        <div className="max-w-lg w-full bg-[#5D121E] border border-[#7C2230] rounded-xl p-6 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#F2C98A]">
            Cloud Archive Notice
          </p>
          <h1 className="font-serif text-2xl font-semibold text-[#FAF5EE]">
            Unable to complete archive request
          </h1>
          <p className="text-sm text-[#F3E3E5] leading-relaxed break-words">
            {this.state.message}
          </p>
          {this.state.isQuotaError && (
            <p className="text-xs text-[#E6CFD3] leading-relaxed">
              The daily free-tier Firestore quota resets tomorrow. You can inspect or upgrade limits in the{' '}
              <a
                href={upgradeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F2C98A] underline underline-offset-4"
              >
                Firebase Console
              </a>
              .
            </p>
          )}
          <div className="pt-2">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-xs font-semibold hover:bg-[#EFE4D6]"
            >
              Reload Archive
            </button>
          </div>
        </div>
      </div>
    );
  }
}
