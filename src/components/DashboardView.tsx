import {
  Calculator,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  FolderKanban,
  QrCode,
} from 'lucide-react';
import type {
  CheckInState,
  MaintenanceStatus,
  RecentMachineRecord,
} from '../types/techops';

export interface DashboardKpiSummary {
  todaySchedules: number;
  maintenanceDue: number;
  advanceDueDays: number;
}

export interface DashboardViewProps {
  technicianName: string;
  kpi: DashboardKpiSummary;
  checkInState: CheckInState;
  recentMachines: RecentMachineRecord[];
  basePortalCount: number;
  onTriggerCheckIn: () => void;
  onOpenInfrastructureCalc: () => void;
  onOpenQrScanner: () => void;
  onOpenBaseDocs: () => void;
  onSelectRecentMachine: (record: RecentMachineRecord) => void;
  onOpenNotifications: () => void;
}

function getStatusVisual(status: MaintenanceStatus) {
  switch (status) {
    case 'urgent':
      return {
        dotClass: 'bg-[#dc2626]',
        textClass: 'text-[#dc2626] dark:text-red-400',
        label: 'Khẩn cấp',
      };
    case 'warning':
      return {
        dotClass: 'bg-[#d97706]',
        textClass: 'text-[#d97706] dark:text-amber-400',
        label: 'Cần kiểm tra',
      };
    case 'stable':
      return {
        dotClass: 'bg-[#059669]',
        textClass: 'text-[#059669] dark:text-emerald-400',
        label: 'Ổn định',
      };
  }
}

export function DashboardView({
  technicianName,
  kpi,
  checkInState,
  recentMachines,
  basePortalCount,
  onTriggerCheckIn,
  onOpenInfrastructureCalc,
  onOpenQrScanner,
  onOpenBaseDocs,
  onSelectRecentMachine,
  onOpenNotifications,
}: DashboardViewProps) {
  return (
    <div className="space-y-5">
      {/* Greeting & Field Context */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
            Kỹ thuật viên dịch vụ · Hiện trường
          </p>
          <h1 className="mt-0.5 text-[22px] font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
            {technicianName}
          </h1>
        </div>
        <div className="text-right text-[12px] text-[#556378] dark:text-[#94a3b8] tabular-nums">
          <p className="font-medium text-[#0f172a] dark:text-[#e2e8f0]">
            {checkInState.checkedIn ? 'Đã chấm công' : 'Chưa chấm công'}
          </p>
          <p>{checkInState.timestamp ?? 'Trước 07:45 · Base HRM'}</p>
        </div>
      </div>

      {/* 3-Column Connected KPI Bar (Single Clean Block) */}
      <section aria-label="Chỉ số công việc hôm nay">
        <div className="grid grid-cols-3 rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-x divide-[#e5e9f0] dark:divide-[#223047] overflow-hidden">
          <button
            type="button"
            onClick={onOpenNotifications}
            className="min-h-[76px] px-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.98] transition-all"
          >
            <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8] truncate">
              Lịch hôm nay
            </p>
            <p className="mt-1 font-mono-tech text-[22px] font-bold text-[#0f172a] dark:text-[#f1f5f9] leading-none">
              {kpi.todaySchedules}
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="min-h-[76px] px-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.98] transition-all"
          >
            <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8] truncate">
              Cần bảo trì
            </p>
            <p className="mt-1 font-mono-tech text-[22px] font-bold text-[#d97706] dark:text-amber-400 leading-none">
              {kpi.maintenanceDue}
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenBaseDocs}
            className="min-h-[76px] px-3 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.98] transition-all"
          >
            <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8] truncate">
              Hạn hoàn ứng
            </p>
            <p className="mt-1 flex items-baseline gap-1 leading-none">
              <span className="font-mono-tech text-[22px] font-bold text-[#dc2626] dark:text-red-400">
                {kpi.advanceDueDays}
              </span>
              <span className="text-[13px] font-semibold text-[#dc2626] dark:text-red-400">
                ngày
              </span>
            </p>
          </button>
        </div>
      </section>

      {/* Asymmetric Quick Actions: 1 Dominant Brand Blue Block Left + 2 Stacked White Cards Right */}
      <section aria-label="Tác vụ nhanh">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
            Tác vụ nhanh
          </h2>
          <span className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
            Thao tác 1 chạm
          </span>
        </div>

        <div className="grid grid-cols-12 gap-3 items-stretch">
          {/* Primary CTA (The ONLY #0056b3 Dominant Focal Action on Dashboard) */}
          <button
            type="button"
            onClick={onTriggerCheckIn}
            className="col-span-6 sm:col-span-7 min-h-[168px] flex flex-col justify-between rounded-2xl bg-[#0056b3] hover:bg-[#004494] dark:bg-[#1d6fd1] dark:hover:bg-[#2c7ee0] p-4 text-left text-white active:scale-[0.98] transition-all shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
                {checkInState.checkedIn ? (
                  <CheckCircle2 size={20} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <ClipboardCheck size={20} strokeWidth={1.75} aria-hidden="true" />
                )}
              </span>
              <ChevronRight size={18} strokeWidth={1.75} className="text-white/80" />
            </div>

            <div className="mt-4">
              <p className="text-[16px] font-bold leading-snug text-balance">
                Check-in &amp; Hồ sơ Base.vn
              </p>
              <p className="mt-1 text-[12px] text-white/85 leading-snug">
                {checkInState.checkedIn
                  ? `Đã ghi nhận lúc ${checkInState.timestamp} · Mở Hồ sơ Base.vn`
                  : 'Chấm công ngoài VP hoặc lập phiếu Base nhanh'}
              </p>
            </div>
          </button>

          {/* 2 Stacked Neutral White Cards on the Right */}
          <div className="col-span-6 sm:col-span-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={onOpenInfrastructureCalc}
              className="flex-1 min-h-[78px] flex flex-col justify-between rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] px-3.5 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 active:scale-[0.98] transition-all"
            >
              <div className="flex items-center justify-between text-[#0f172a] dark:text-[#f1f5f9]">
                <Calculator size={19} strokeWidth={1.75} className="text-[#0056b3] dark:text-blue-400" />
                <ChevronRight size={16} strokeWidth={1.75} className="text-slate-400" />
              </div>
              <div className="mt-2">
                <p className="text-[13.5px] sm:text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] leading-snug text-balance">
                  Tính Hạ Tầng
                </p>
                <p className="mt-0.5 text-[12px] text-[#556378] dark:text-[#94a3b8]">
                  Máy nén · Ổn áp
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenQrScanner}
              className="flex-1 min-h-[78px] flex flex-col justify-between rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] px-3.5 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/60 active:scale-[0.98] transition-all"
            >
              <div className="flex items-center justify-between text-[#0f172a] dark:text-[#f1f5f9]">
                <QrCode size={19} strokeWidth={1.75} className="text-[#0056b3] dark:text-blue-400" />
                <ChevronRight size={16} strokeWidth={1.75} className="text-slate-400" />
              </div>
              <div className="mt-2">
                <p className="text-[13.5px] sm:text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] leading-snug text-balance">
                  Quét QR Hộ chiếu Máy
                </p>
                <p className="mt-0.5 text-[12px] text-[#556378] dark:text-[#94a3b8]">
                  Tra lịch sử · Canh chỉnh
                </p>
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* Desktop 2-column split below fold; Mobile single stack */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Recent Machines · Maintenance Reminders (Grouped Inset List) */}
        <section
          aria-label="Máy gần đây và nhắc bảo trì"
          className="lg:col-span-8"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
              Máy gần đây · Nhắc bảo trì
            </h2>
            <span className="text-[12px] text-[#556378] dark:text-[#94a3b8] tabular-nums">
              {recentMachines.length} thiết bị
            </span>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {recentMachines.map((item) => {
              const statusMeta = getStatusVisual(item.status);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectRecentMachine(item)}
                  className="w-full min-h-[68px] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.99] transition-all"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${statusMeta.dotClass}`}
                        aria-hidden="true"
                      />
                      <span className="text-[15px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] truncate">
                        {item.machineCode}
                      </span>
                      <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                        ·
                      </span>
                      <span className={`text-[12px] font-semibold whitespace-nowrap ${statusMeta.textClass}`}>
                        {statusMeta.label}
                      </span>
                    </div>

                    <p className="mt-1 text-[13px] text-[#0f172a]/90 dark:text-slate-300 truncate">
                      {item.customerName} · {item.location}
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#556378] dark:text-[#94a3b8] truncate tabular-nums">
                      {item.statusNote} · Hạn {item.nextDueDate}
                    </p>
                  </div>

                  <ChevronRight
                    size={18}
                    strokeWidth={1.75}
                    className="shrink-0 text-slate-400"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Compact Base.vn 7-Portals Link + Policy Reminder Summary */}
        <section aria-label="Quy trình Base.vn" className="lg:col-span-4 space-y-3">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
              Hồ sơ nội bộ
            </h2>
            <span className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
              003/TCKT
            </span>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            <button
              type="button"
              onClick={onOpenBaseDocs}
              className="w-full min-h-[60px] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 active:scale-[0.98] transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <FolderKanban
                  size={19}
                  strokeWidth={1.75}
                  className="shrink-0 text-[#0056b3] dark:text-blue-400"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                    Quy trình Base.vn
                  </p>
                  <p className="text-[12px] text-[#556378] dark:text-[#94a3b8] truncate">
                    Mở máy, Giao máy, Bảo dưỡng, HSTT, HRM
                  </p>
                </div>
              </div>
              <span className="flex items-center gap-1 text-[13px] font-semibold text-[#0056b3] dark:text-blue-400 whitespace-nowrap tabular-nums">
                <span>{basePortalCount} cổng</span>
                <ChevronRight size={17} strokeWidth={1.75} />
              </span>
            </button>

            <div className="px-4 py-3.5 text-[12px] text-[#556378] dark:text-[#94a3b8] space-y-1.5 tabular-nums">
              <div className="flex items-center justify-between">
                <span>Chốt HSTT hàng tuần</span>
                <span className="font-semibold text-[#0f172a] dark:text-[#e2e8f0]">
                  Trước 12h00 Thứ 5
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Định mức công tác phí</span>
                <span className="font-semibold text-[#0f172a] dark:text-[#e2e8f0]">
                  150.000₫/ngày
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Ngưỡng chuyển khoản</span>
                <span className="font-semibold text-[#0f172a] dark:text-[#e2e8f0]">
                  &gt;= 5.000.000₫
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
