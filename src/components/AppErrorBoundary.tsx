import React from 'react';

interface AppErrorBoundaryState {
  hasError: boolean;
}

/**
 * Catches render errors so a bad piece of menu data never leaves customers
 * with a blank page. The fallback is intentionally dependency-free.
 */
export class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  AppErrorBoundaryState
> {
  state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error('[wa7ed] Unhandled UI error:', error, info);
  }

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#003F2D] text-[#FFF4E5] flex items-center justify-center px-6"
      >
        <div className="w-full max-w-md text-center rounded-3xl border border-[#FFF4E5]/15 bg-[#002D20] p-7 shadow-2xl">
          <img
            src="/assets/brand/wa7ed-logo.png"
            alt="WA7ED SHAWERMA"
            className="h-14 w-auto mx-auto object-contain"
          />
          <h1 className="font-display text-2xl font-extrabold mt-4">
            حصل خطأ غير متوقع
          </h1>
          <p className="font-sans text-sm text-[#FFF4E5]/75 leading-relaxed mt-2">
            من فضلك أعد تحميل الصفحة. لو استمرت المشكلة، تواصل مع المطعم مباشرة
            عبر واتساب.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 min-h-[48px] px-6 rounded-full bg-[#D04200] hover:bg-[#B83A00] text-white font-display font-bold text-sm transition-colors cursor-pointer"
          >
            إعادة تحميل المنيو
          </button>
        </div>
      </div>
    );
  }
}
