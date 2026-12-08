import { useEffect } from 'react';
import {
  LogOut,
  Moon,
  Phone,
  Sun,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { HOPPHAT_COMPANY } from '../data/hopphatData';
import type { ReminderSettings, WorkspaceUserProfile } from '../types/techops';
import { GoogleSignInButton } from './GoogleSignInButton';

export interface SettingsSheetProps {
  open: boolean;
  darkMode: boolean;
  isOfflineMode: boolean;
  reminderSettings: ReminderSettings;
  workspaceUser: WorkspaceUserProfile | null;
  isAuthBusy: boolean;
  onClose: () => void;
  onToggleDarkMode: () => void;
  onToggleOfflineMode: () => void;
  onUpdateReminderSettings: (next: ReminderSettings) => void;
  onGoogleSignIn: () => void;
  onGoogleSignOut: () => void;
}

export function SettingsSheet({
  open,
  darkMode,
  isOfflineMode,
  reminderSettings,
  workspaceUser,
  isAuthBusy,
  onClose,
  onToggleDarkMode,
  onToggleOfflineMode,
  onUpdateReminderSettings,
  onGoogleSignIn,
  onGoogleSignOut,
}: SettingsSheetProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const toggleItem = (key: keyof ReminderSettings) => {
    onUpdateReminderSettings({
      ...reminderSettings,
      [key]: !reminderSettings[key],
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-sheet-title"
    >
      <div
        className="fixed inset-0 bg-slate-950/50 backdrop-blur-[2px] backdrop-enter"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-[480px] max-h-[88vh] flex flex-col rounded-t-[24px] sm:rounded-[24px] bg-[#f5f7fa] dark:bg-[#0b1120] border-t sm:border border-[#e5e9f0] dark:border-[#223047] shadow-2xl sheet-enter">
        <div className="px-5 pt-3 pb-3 bg-white dark:bg-[#131c2e] rounded-t-[24px] border-b border-[#e5e9f0] dark:border-[#223047]">
          <div className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-600 mx-auto mb-3 sm:hidden" />
          <div className="flex items-center justify-between">
            <div>
              <h2
                id="settings-sheet-title"
                className="text-[16px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]"
              >
                Cài đặt hiện trường & Nhắc việc
              </h2>
              <p className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
                {HOPPHAT_COMPANY.name}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng cài đặt"
              className="flex min-h-[44px] min-w-[44px] -mr-2 items-center justify-center rounded-xl text-[#556378] hover:bg-slate-100 dark:text-[#94a3b8] dark:hover:bg-slate-800"
            >
              <X size={19} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {/* Display & Offline */}
          <div>
            <p className="px-1 pb-2 text-[12px] font-semibold text-[#556378] dark:text-[#94a3b8]">
              Hiển thị & Kết nối
            </p>
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="w-full min-h-[56px] px-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {darkMode ? (
                    <Moon size={18} strokeWidth={1.75} className="text-[#0056b3] dark:text-blue-400" />
                  ) : (
                    <Sun size={18} strokeWidth={1.75} className="text-[#0056b3]" />
                  )}
                  <div>
                    <p className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                      Giao diện {darkMode ? 'Tối (Dark Mode)' : 'Sáng (Light Mode)'}
                    </p>
                    <p className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
                      Tối ưu đọc ngoài nhà xưởng và trong tủ điện tối
                    </p>
                  </div>
                </div>
                <span className="text-[13px] font-semibold text-[#0056b3] dark:text-blue-400">
                  Chuyển
                </span>
              </button>

              <button
                type="button"
                onClick={onToggleOfflineMode}
                className="w-full min-h-[56px] px-4 flex items-center justify-between text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
              >
                <div className="flex items-center gap-3">
                  {isOfflineMode ? (
                    <WifiOff size={18} strokeWidth={1.75} className="text-[#d97706]" />
                  ) : (
                    <Wifi size={18} strokeWidth={1.75} className="text-[#059669]" />
                  )}
                  <div>
                    <p className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                      Chế độ dữ liệu hiện trường
                    </p>
                    <p className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
                      {isOfflineMode
                        ? 'Đang lưu cục bộ (Offline Dexie.js)'
                        : 'Đang đồng bộ trực tuyến'}
                    </p>
                  </div>
                </div>
                <span className="text-[13px] font-semibold text-[#0056b3] dark:text-blue-400">
                  {isOfflineMode ? 'Offline' : 'Online'}
                </span>
              </button>
            </div>
          </div>

          {/* Reminder Toggles */}
          <div>
            <p className="px-1 pb-2 text-[12px] font-semibold text-[#556378] dark:text-[#94a3b8]">
              Lịch nhắc tự động (3 ngày tới)
            </p>
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              {(
                [
                  {
                    key: 'checkin0745',
                    title: 'Nhắc Check-in Base HRM (07:45)',
                    sub: 'Báo trước 15 phút khi công tác ngoài văn phòng',
                  },
                  {
                    key: 'maintenanceAlert',
                    title: 'Nhắc lịch bảo dưỡng & kiểm định X-Ray',
                    sub: 'Cảnh báo lọc khí ACOMP & đo rò rỉ < 0,5 µSv/h',
                  },
                  {
                    key: 'hsttThuCutoff',
                    title: 'Chốt HSTT trước 12h00 Thứ 5',
                    sub: 'Quy chế 003/TCKT · Chi Thứ 3 tuần sau',
                  },
                  {
                    key: 'advance30Day',
                    title: 'Cảnh báo hạn hoàn ứng 30 ngày',
                    sub: 'Thông báo khi khoản tạm ứng vượt ngày thứ 20',
                  },
                ] as const
              ).map((item) => {
                const active = reminderSettings[item.key];
                return (
                  <div
                    key={item.key}
                    className="min-h-[56px] px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                        {item.title}
                      </p>
                      <p className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
                        {item.sub}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={active}
                      aria-label={item.title}
                      onClick={() => toggleItem(item.key)}
                      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                        active
                          ? 'bg-[#0056b3] dark:bg-[#1d6fd1]'
                          : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                          active ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Google Workspace (Docs & Slides) Connection */}
          <div>
            <p className="px-1 pb-2 text-[12px] font-semibold text-[#556378] dark:text-[#94a3b8]">
              Kết nối Google Docs & Google Slides
            </p>
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-4">
              {workspaceUser ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] truncate">
                        {workspaceUser.displayName ?? 'Tài khoản Google'}
                      </p>
                      <p className="text-[12px] text-[#556378] dark:text-[#94a3b8] truncate">
                        {workspaceUser.email} · Đã sẵn sàng xuất Docs & Slides
                      </p>
                    </div>
                    <span className="text-[12px] font-semibold text-[#059669] dark:text-emerald-400 whitespace-nowrap">
                      Đã kết nối
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={onGoogleSignOut}
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl border border-[#e5e9f0] dark:border-[#223047] text-[13px] font-semibold text-[#dc2626] dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                  >
                    <LogOut size={16} strokeWidth={1.75} />
                    <span>Ngắt kết nối Google Workspace</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-[13px] text-[#556378] dark:text-[#94a3b8] leading-relaxed">
                    Đăng nhập tài khoản Google để xuất biên bản nghiệm thu, hồ sơ HSTT sang Google Docs và tạo slide thông số thiết bị trên Google Slides.
                  </p>
                  <GoogleSignInButton
                    onClick={onGoogleSignIn}
                    disabled={isAuthBusy}
                    label={isAuthBusy ? 'Đang kết nối...' : 'Sign in with Google'}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Company Hotline Footer Info */}
          <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] px-4 py-3.5 text-[12px] text-[#556378] dark:text-[#94a3b8] space-y-1">
            <p className="font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
              {HOPPHAT_COMPANY.name}
            </p>
            <p>{HOPPHAT_COMPANY.address}</p>
            <p className="tabular-nums flex items-center gap-1.5 pt-0.5">
              <span>MST: {HOPPHAT_COMPANY.taxCode}</span>
              <span aria-hidden="true">·</span>
              <Phone size={12} strokeWidth={1.75} />
              <span>Hotline 24/7: {HOPPHAT_COMPANY.hotline}</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
