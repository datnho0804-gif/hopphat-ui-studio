import {
  BookOpen,
  Cpu,
  FileText,
  Home,
  SlidersHorizontal,
} from 'lucide-react';
import type { AppTab } from '../types/techops';

export interface BottomNavBarProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  urgentDocsCount?: number;
}

const NAV_ITEMS: {
  id: AppTab;
  label: string;
  icon: typeof Home;
}[] = [
  { id: 'home', label: 'Trang chủ', icon: Home },
  { id: 'machines', label: 'Thiết bị', icon: Cpu },
  { id: 'engineer', label: 'AI Kỹ sư', icon: BookOpen },
  { id: 'calibrate', label: 'Canh chỉnh', icon: SlidersHorizontal },
  { id: 'docs', label: 'Hồ sơ', icon: FileText },
];

export function BottomNavBar({
  activeTab,
  onSelectTab,
  urgentDocsCount = 0,
}: BottomNavBarProps) {
  return (
    <>
      {/* Mobile fixed bottom navigation bar (<= 62px height, adheres to 15% sticky budget) */}
      <nav
        aria-label="Điều hướng chính"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-[62px] bg-white/95 dark:bg-[#131c2e]/95 backdrop-blur-md border-t border-[#e5e9f0] dark:border-[#223047]"
      >
        <div className="mx-auto grid h-full max-w-xl grid-cols-5 items-center px-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-colors active:scale-[0.96] ${
                  active
                    ? 'text-[#0056b3] dark:text-blue-400'
                    : 'text-[#556378] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-slate-200'
                }`}
              >
                <span className="relative">
                  <Icon
                    size={20}
                    strokeWidth={active ? 2.15 : 1.75}
                    aria-hidden="true"
                  />
                  {item.id === 'docs' && urgentDocsCount > 0 && (
                    <span
                      aria-label={`${urgentDocsCount} hồ sơ cần chú ý`}
                      className="absolute -top-1 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#dc2626] px-1 text-[10px] font-bold text-white tabular-nums"
                    >
                      {urgentDocsCount}
                    </span>
                  )}
                </span>
                <span
                  className={`mt-1 text-[11px] leading-none whitespace-nowrap ${
                    active ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Desktop clean side navigation rail so 1440px viewports stay balanced and native */}
      <aside
        aria-label="Điều hướng chính máy tính"
        className="hidden lg:flex lg:flex-col lg:w-60 lg:shrink-0 lg:sticky lg:top-[56px] lg:h-[calc(100vh-56px)] bg-white dark:bg-[#131c2e] border-r border-[#e5e9f0] dark:border-[#223047] px-3 py-4 justify-between"
      >
        <div className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`w-full min-h-[48px] px-3.5 rounded-xl flex items-center justify-between text-[14px] transition-colors active:scale-[0.98] ${
                  active
                    ? 'bg-[#0056b3]/10 text-[#0056b3] dark:bg-[#1d6fd1]/20 dark:text-blue-300 font-semibold'
                    : 'text-[#556378] dark:text-[#94a3b8] hover:bg-[#f5f7fa] dark:hover:bg-slate-800/60 hover:text-[#0f172a] dark:hover:text-[#f1f5f9] font-medium'
                }`}
              >
                <span className="flex items-center gap-3 whitespace-nowrap">
                  <Icon size={19} strokeWidth={active ? 2 : 1.75} aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
                {item.id === 'docs' && urgentDocsCount > 0 && (
                  <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#dc2626] px-1.5 text-[11px] font-bold text-white tabular-nums">
                    {urgentDocsCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-[#f5f7fa] dark:bg-[#0b1120] border border-[#e5e9f0] dark:border-[#223047] p-3 text-[12px] text-[#556378] dark:text-[#94a3b8] space-y-1">
          <p className="font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
            Hotline Kỹ thuật 24/7
          </p>
          <p className="font-mono-tech text-[13px] font-semibold text-[#0056b3] dark:text-blue-400">
            0832 093 093
          </p>
          <p className="text-[11px]">Quy chế 003/TCKT · MST 0314484873</p>
        </div>
      </aside>
    </>
  );
}
