import { useEffect, useState } from 'react';
import {
  Bell,
  CalendarClock,
  Check,
  ChevronRight,
  Clock,
  FileCheck2,
  Settings,
  Wrench,
  X,
} from 'lucide-react';
import type { AppTab, ReminderCategory, ReminderItem } from '../types/techops';

export interface NotificationBellSheetProps {
  open: boolean;
  reminders: ReminderItem[];
  onClose: () => void;
  onToggleComplete: (id: string) => void;
  onOpenSettings: () => void;
  onNavigateTab?: (tab: AppTab) => void;
}

function getCategoryIcon(category: ReminderCategory) {
  switch (category) {
    case 'checkin':
      return Clock;
    case 'maintenance':
      return Wrench;
    case 'hstt':
      return FileCheck2;
    case 'advance':
      return CalendarClock;
  }
}

function getSeverityMeta(severity: ReminderItem['severity']) {
  switch (severity) {
    case 'urgent':
      return {
        dot: 'bg-[#dc2626]',
        text: 'text-[#dc2626] dark:text-red-400',
        label: 'Khẩn cấp',
      };
    case 'warning':
      return {
        dot: 'bg-[#d97706]',
        text: 'text-[#d97706] dark:text-amber-400',
        label: 'Sắp đến hạn',
      };
    case 'stable':
      return {
        dot: 'bg-[#059669]',
        text: 'text-[#059669] dark:text-emerald-400',
        label: 'Đúng hạn',
      };
  }
}

export function NotificationBellSheet({
  open,
  reminders,
  onClose,
  onToggleComplete,
  onOpenSettings,
  onNavigateTab,
}: NotificationBellSheetProps) {
  const [filterMode, setFilterMode] = useState<'pending' | 'all'>('pending');

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const pendingCount = reminders.filter((r) => !r.completed).length;
  const visibleItems =
    filterMode === 'pending'
      ? reminders.filter((r) => !r.completed)
      : reminders;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notification-sheet-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] backdrop-enter"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[480px] max-h-[85vh] flex flex-col rounded-t-[24px] sm:rounded-[24px] bg-[#f5f7fa] dark:bg-[#0b1120] border-t sm:border border-[#e5e9f0] dark:border-[#223047] shadow-2xl sheet-enter">
        <div className="px-5 pt-3 pb-3 bg-white dark:bg-[#131c2e] rounded-t-[24px] border-b border-[#e5e9f0] dark:border-[#223047]">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mb-3 sm:hidden" />

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Bell size={19} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[#0056b3] dark:text-blue-400" />
              <div>
                <h2
                  id="notification-sheet-title"
                  className="text-[16px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]"
                >
                  Lịch nhắc 3 ngày tới
                </h2>
                <p className="text-[12px] text-[#556378] dark:text-[#94a3b8] tabular-nums">
                  {pendingCount} việc chưa xử lý · Check-in, Bảo dưỡng, HSTT &amp; Hoàn ứng
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng lịch nhắc việc"
              className="flex min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-xl text-[#556378] hover:bg-slate-100 dark:text-[#94a3b8] dark:hover:bg-slate-800 transition-colors"
            >
              <X size={19} strokeWidth={1.75} />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#f5f7fa] dark:bg-[#0b1120] border border-[#e5e9f0] dark:border-[#223047]">
            <button
              type="button"
              onClick={() => setFilterMode('pending')}
              className={`min-h-[38px] rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                filterMode === 'pending'
                  ? 'bg-white dark:bg-[#19243a] text-[#0f172a] dark:text-[#f1f5f9] shadow-xs'
                  : 'text-[#556378] dark:text-[#94a3b8]'
              }`}
            >
              Cần xử lý ({pendingCount})
            </button>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className={`min-h-[38px] rounded-lg text-[13px] font-semibold transition-colors whitespace-nowrap tabular-nums ${
                filterMode === 'all'
                  ? 'bg-white dark:bg-[#19243a] text-[#0f172a] dark:text-[#f1f5f9] shadow-xs'
                  : 'text-[#556378] dark:text-[#94a3b8]'
              }`}
            >
              Tất cả ({reminders.length})
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4">
          {visibleItems.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] px-5 py-8 text-center">
              <p className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                Đã hoàn tất tất cả nhắc việc
              </p>
              <p className="mt-1 text-[13px] text-[#556378] dark:text-[#94a3b8]">
                Không còn mốc Check-in, Bảo dưỡng hoặc HSTT nào chưa xử lý trong 3 ngày tới.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              {visibleItems.map((item) => {
                const Icon = getCategoryIcon(item.category);
                const meta = getSeverityMeta(item.severity);
                return (
                  <div key={item.id} className="flex items-start gap-3 px-4 py-3.5">
                    <button
                      type="button"
                      onClick={() => onToggleComplete(item.id)}
                      aria-label={
                        item.completed
                          ? `Bỏ đánh dấu hoàn thành: ${item.title}`
                          : `Đánh dấu hoàn thành: ${item.title}`
                      }
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                        item.completed
                          ? 'bg-[#059669] border-[#059669] text-white'
                          : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-[#0b1120] hover:border-[#0056b3]'
                      }`}
                    >
                      {item.completed && <Check size={14} strokeWidth={2.5} />}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[12px] text-[#556378] dark:text-[#94a3b8] tabular-nums">
                        <Icon size={14} strokeWidth={1.75} aria-hidden="true" />
                        <span>{item.dueLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                          <span className={meta.text}>{meta.label}</span>
                        </span>
                      </div>

                      <p
                        className={`mt-1 text-[14px] font-semibold leading-snug ${
                          item.completed
                            ? 'line-through text-[#556378] dark:text-slate-500'
                            : 'text-[#0f172a] dark:text-[#f1f5f9]'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="mt-0.5 text-[13px] text-[#556378] dark:text-[#94a3b8] leading-snug">
                        {item.subtitle}
                      </p>
                    </div>

                    {item.targetTab && onNavigateTab && (
                      <button
                        type="button"
                        onClick={() => {
                          onNavigateTab(item.targetTab!);
                          onClose();
                        }}
                        aria-label={`Đi tới màn hình xử lý ${item.title}`}
                        className="flex min-h-[44px] min-w-[36px] -mr-2 items-center justify-center text-slate-400 hover:text-[#0056b3] dark:hover:text-blue-400"
                      >
                        <ChevronRight size={18} strokeWidth={1.75} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-4 py-3.5 bg-white dark:bg-[#131c2e] border-t border-[#e5e9f0] dark:border-[#223047] rounded-b-none sm:rounded-b-[24px]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenSettings();
            }}
            className="w-full min-h-[48px] flex items-center justify-center gap-2 rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#19243a] text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] transition-all"
          >
            <Settings size={18} strokeWidth={1.75} />
            <span>Cài đặt nhắc việc</span>
          </button>
        </div>
      </div>
    </div>
  );
}
