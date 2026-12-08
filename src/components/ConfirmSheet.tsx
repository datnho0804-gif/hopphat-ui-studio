import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import type { ConfirmSheetConfig } from '../types/techops';

export interface ConfirmSheetProps {
  config: ConfirmSheetConfig | null;
  isLoading?: boolean;
  onClose: () => void;
}

export function ConfirmSheet({ config, isLoading = false, onClose }: ConfirmSheetProps) {
  const open = Boolean(config?.open);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isLoading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, isLoading, onClose]);

  if (!config || !config.open) return null;

  const isDanger = config.tone === 'danger';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-sheet-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] backdrop-enter"
        onClick={() => {
          if (!isLoading) onClose();
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[460px] rounded-t-[24px] sm:rounded-[24px] bg-white dark:bg-[#131c2e] border-t sm:border border-[#e5e9f0] dark:border-[#223047] shadow-2xl sheet-enter px-5 pt-3 pb-6 sm:pb-6">
        <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mb-4 sm:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDanger
                  ? 'bg-red-50 text-[#dc2626] dark:bg-red-950/50 dark:text-red-400'
                  : 'bg-[#0056b3]/10 text-[#0056b3] dark:bg-[#1d6fd1]/20 dark:text-blue-300'
              }`}
            >
              {isDanger ? (
                <AlertTriangle size={20} strokeWidth={1.75} aria-hidden="true" />
              ) : (
                <CheckCircle2 size={20} strokeWidth={1.75} aria-hidden="true" />
              )}
            </div>
            <div>
              <h2
                id="confirm-sheet-title"
                className="text-[17px] font-semibold leading-snug text-[#0f172a] dark:text-[#f1f5f9]"
              >
                {config.title}
              </h2>
              <p className="mt-1 text-[14px] leading-relaxed text-[#556378] dark:text-[#94a3b8]">
                {config.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            aria-label="Đóng hộp thoại xác nhận"
            className="flex min-h-[44px] min-w-[44px] -mr-2 -mt-2 items-center justify-center rounded-xl text-[#556378] hover:bg-slate-100 dark:text-[#94a3b8] dark:hover:bg-slate-800 transition-colors"
          >
            <X size={19} strokeWidth={1.75} />
          </button>
        </div>

        {config.detailLines && config.detailLines.length > 0 && (
          <div className="mt-4 rounded-xl bg-[#f5f7fa] dark:bg-[#0b1120] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-200/70 dark:divide-slate-800">
            {config.detailLines.map((line, index) => (
              <div
                key={index}
                className="px-3.5 py-2.5 text-[13px] text-[#0f172a] dark:text-[#e2e8f0] tabular-nums"
              >
                {line}
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="min-h-[48px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-white dark:bg-[#19243a] px-4 text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            {config.cancelLabel ?? 'Hủy bỏ'}
          </button>
          <button
            type="button"
            onClick={() => void config.onConfirm()}
            disabled={isLoading}
            className={`min-h-[48px] rounded-xl px-4 text-[14px] font-semibold text-white active:scale-[0.98] transition-all whitespace-nowrap disabled:opacity-60 ${
              isDanger
                ? 'bg-[#dc2626] hover:bg-red-700'
                : 'bg-[#0056b3] hover:bg-[#004494] dark:bg-[#1d6fd1] dark:hover:bg-[#2c7ee0]'
            }`}
          >
            {isLoading ? 'Đang xử lý...' : config.confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
