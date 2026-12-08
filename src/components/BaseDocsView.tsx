import { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  ExternalLink,
  FilePlus2,
  Send,
} from 'lucide-react';
import { POLICY_003_TCKT } from '../data/hopphatData';
import type {
  AdvanceTrackingRecord,
  BaseDocTab,
  BasePortal,
  WorkspaceUserProfile,
} from '../types/techops';
import {
  buildBaseClipboardText,
  calculateTravelAllowance,
  formatVnd,
  getAdvanceDaysRemaining,
  getAdvanceStatus,
} from '../utils/techopsRules';
import { GoogleSignInButton } from './GoogleSignInButton';

export interface BaseDocsViewProps {
  portals: BasePortal[];
  advances: AdvanceTrackingRecord[];
  defaultCustomer?: string;
  defaultMachine?: string;
  workspaceUser: WorkspaceUserProfile | null;
  isAuthBusy: boolean;
  isWorkspaceBusy: boolean;
  lastCreatedDoc: { title: string; url: string } | null;
  onCopyAndOpenBase: (portal: BasePortal, formattedText: string) => void;
  onQuickTelegram: (portal: BasePortal, formattedText: string) => void;
  onMarkAdvanceSettled: (record: AdvanceTrackingRecord) => void;
  onGoogleSignIn: () => void;
  onExportGoogleDoc: (title: string, bodyText: string) => void;
}

const TABS: { id: BaseDocTab; label: string }[] = [
  { id: 'technical', label: 'Kỹ thuật' },
  { id: 'hrm', label: 'Đơn từ HRM' },
  { id: 'hstt', label: 'Hồ sơ HSTT' },
  { id: 'tracking30', label: 'Theo dõi 30 ngày' },
];

export function BaseDocsView({
  portals,
  advances,
  defaultCustomer = 'Nhà máy Điều Minh Hưng',
  defaultMachine = 'P-LQL5',
  workspaceUser,
  isAuthBusy,
  isWorkspaceBusy,
  lastCreatedDoc,
  onCopyAndOpenBase,
  onQuickTelegram,
  onMarkAdvanceSettled,
  onGoogleSignIn,
  onExportGoogleDoc,
}: BaseDocsViewProps) {
  const [activeTab, setActiveTab] = useState<BaseDocTab>('technical');
  const [selectedPortalId, setSelectedPortalId] = useState<string>(
    portals[0]?.id ?? 'base-mo-may',
  );
  const [customerInput, setCustomerInput] = useState(defaultCustomer);
  const [machineInput, setMachineInput] = useState(defaultMachine);

  // 003/TCKT HSTT calculator state
  const [workDays, setWorkDays] = useState(3);
  const [nightsWithInvoice, setNightsWithInvoice] = useState(2);
  const [nightsWithoutInvoice, setNightsWithoutInvoice] = useState(0);
  const [otherExpensesVnd, setOtherExpensesVnd] = useState(350_000);

  const tabPortals = useMemo(() => {
    if (activeTab === 'technical') {
      return portals.filter((p) => p.group === 'technical');
    }
    if (activeTab === 'hrm') {
      return portals.filter((p) => p.group === 'hrm');
    }
    if (activeTab === 'hstt') {
      return portals.filter((p) => p.group === 'hstt');
    }
    return [];
  }, [activeTab, portals]);

  const activePortal = useMemo(() => {
    const found = tabPortals.find((p) => p.id === selectedPortalId);
    return found ?? tabPortals[0] ?? portals[0];
  }, [tabPortals, selectedPortalId, portals]);

  const allowance = useMemo(
    () =>
      calculateTravelAllowance({
        workDays,
        nightsWithInvoice,
        nightsWithoutInvoice,
        otherExpensesVnd,
      }),
    [workDays, nightsWithInvoice, nightsWithoutInvoice, otherExpensesVnd],
  );

  const formattedMessage = useMemo(() => {
    if (!activePortal) return '';
    const baseText = buildBaseClipboardText(activePortal, {
      customer: customerInput,
      machine: machineInput,
    });
    if (activeTab === 'hstt') {
      return [
        baseText,
        '',
        `Bảng kê dự tính (${POLICY_003_TCKT.code}):`,
        `- Công tác phí (${workDays} ngày × 150.000₫): ${formatVnd(allowance.dailyAllowanceTotal)}`,
        `- Lưu trú có HĐ (${nightsWithInvoice} đêm × 460.000₫): ${formatVnd(allowance.hotelWithInvoiceTotal)}`,
        `- Lưu trú không HĐ (${nightsWithoutInvoice} đêm × 300.000₫): ${formatVnd(allowance.hotelNoInvoiceTotal)}`,
        `- Chi phí phát sinh khác: ${formatVnd(allowance.otherExpensesVnd)}`,
        `Tổng đề nghị thanh toán: ${formatVnd(allowance.grandTotalVnd)} (${
          allowance.requiresBankTransfer
            ? 'Bắt buộc chuyển khoản >= 5.000.000₫'
            : 'Tiền mặt hoặc chuyển khoản'
        })`,
      ].join('\n');
    }
    return baseText;
  }, [
    activePortal,
    activeTab,
    allowance,
    customerInput,
    machineInput,
    nightsWithInvoice,
    nightsWithoutInvoice,
    workDays,
  ]);

  const handleSelectTab = (tab: BaseDocTab) => {
    setActiveTab(tab);
    const firstInGroup = portals.find((p) => p.group === tab);
    if (firstInGroup) {
      setSelectedPortalId(firstInGroup.id);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Title */}
      <div>
        <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
          7 cổng Base.vn nội bộ · {POLICY_003_TCKT.code}
        </p>
        <h1 className="mt-0.5 text-[22px] font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
          Hồ sơ & Giấy tờ Base.vn
        </h1>
      </div>

      {/* 4 Clean Tabs */}
      <div
        role="tablist"
        aria-label="Danh mục hồ sơ Base.vn"
        className="flex items-center gap-1 overflow-x-auto no-scrollbar p-1 rounded-xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047]"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectTab(tab.id)}
              className={`flex-1 min-h-[42px] px-3 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors ${
                isActive
                  ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                  : 'text-[#556378] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-[#f1f5f9]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'tracking30' ? (
        /* TAB 4: 30-Day Advance Tracking */
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] px-4 py-3.5 text-[13px] text-[#556378] dark:text-[#94a3b8] tabular-nums">
            <span className="font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
              Hạn hoàn ứng: {POLICY_003_TCKT.advanceDeadlineDays} ngày
            </span>{' '}
            kể từ ngày nhận tạm ứng · Khoản từ{' '}
            <span className="font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
              5.000.000₫
            </span>{' '}
            bắt buộc thanh toán chuyển khoản.
          </div>

          {advances.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-6 text-center">
              <p className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                Không còn khoản tạm ứng đang mở
              </p>
              <p className="mt-1 text-[13px] text-[#556378] dark:text-[#94a3b8]">
                Toàn bộ hồ sơ tạm ứng trong chu kỳ 30 ngày đã hoàn tất.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              {advances.map((adv) => {
                const daysRemaining = getAdvanceDaysRemaining(adv.daysElapsed);
                const severity = getAdvanceStatus(adv.daysElapsed);
                const colorText =
                  severity === 'urgent'
                    ? 'text-[#dc2626] dark:text-red-400'
                    : severity === 'warning'
                      ? 'text-[#d97706] dark:text-amber-400'
                      : 'text-[#059669] dark:text-emerald-400';
                const dotColor =
                  severity === 'urgent'
                    ? 'bg-[#dc2626]'
                    : severity === 'warning'
                      ? 'bg-[#d97706]'
                      : 'bg-[#059669]';
                const requiresTransfer =
                  adv.amountVnd >= POLICY_003_TCKT.bankTransferThresholdVnd;

                return (
                  <div
                    key={adv.id}
                    className="px-4 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] tabular-nums">
                        <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                        <span className="font-mono-tech font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                          {adv.code}
                        </span>
                        <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                          ·
                        </span>
                        <span className={`font-semibold ${colorText}`}>
                          Còn {daysRemaining} / 30 ngày
                        </span>
                        {requiresTransfer && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                              ·
                            </span>
                            <span className="font-medium text-[#556378] dark:text-[#94a3b8]">
                              Chuyển khoản
                            </span>
                          </>
                        )}
                      </div>
                      <p className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                        {adv.projectTitle}
                      </p>
                      <p className="text-[13px] text-[#556378] dark:text-[#94a3b8] tabular-nums">
                        Ngày ứng {adv.advanceDate} ·{' '}
                        <span className="font-semibold text-[#0f172a] dark:text-[#e2e8f0]">
                          {formatVnd(adv.amountVnd)}
                        </span>{' '}
                        · {adv.invoiceAttached ? 'Đã có HĐ GTGT' : 'Chưa bổ sung HĐ'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onMarkAdvanceSettled(adv)}
                      className="min-h-[48px] px-4 rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#19243a] text-[13px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] transition-all whitespace-nowrap flex items-center justify-center gap-2"
                    >
                      <Check size={16} strokeWidth={2} />
                      <span>Xác nhận hoàn ứng</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* TABS 1-3: Technical / HRM / HSTT */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left column: Portal list + HSTT calculator */}
          <div className="lg:col-span-6 space-y-4">
            {/* Grouped Inset List of Portals */}
            <div>
              <p className="px-1 pb-2 text-[12px] font-semibold text-[#556378] dark:text-[#94a3b8]">
                Chọn cổng Base.vn ({tabPortals.length} biểu mẫu)
              </p>
              <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                {tabPortals.map((portal) => {
                  const selected = activePortal?.id === portal.id;
                  return (
                    <button
                      key={portal.id}
                      type="button"
                      onClick={() => setSelectedPortalId(portal.id)}
                      className={`w-full min-h-[64px] px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                        selected
                          ? 'bg-[#0056b3]/[0.06] dark:bg-[#1d6fd1]/15'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono-tech text-[12px] font-semibold text-[#556378] dark:text-[#94a3b8]">
                            0{portal.order}.
                          </span>
                          <span
                            className={`text-[14px] font-semibold truncate ${
                              selected
                                ? 'text-[#0056b3] dark:text-blue-400'
                                : 'text-[#0f172a] dark:text-[#f1f5f9]'
                            }`}
                          >
                            {portal.name}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] text-[#556378] dark:text-[#94a3b8] line-clamp-2">
                          {portal.shortDesc}
                        </p>
                      </div>
                      <ChevronRight
                        size={18}
                        strokeWidth={1.75}
                        className={
                          selected
                            ? 'shrink-0 text-[#0056b3] dark:text-blue-400'
                            : 'shrink-0 text-slate-400'
                        }
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* HSTT Allowance Calculator (003/TCKT) */}
            {activeTab === 'hstt' && (
              <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-4 space-y-4">
                <div>
                  <h2 className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                    Tính nhanh định mức công tác (003/TCKT)
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#556378] dark:text-[#94a3b8]">
                    {POLICY_003_TCKT.hsttCutoffLabel} → {POLICY_003_TCKT.hsttPayoutLabel}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block">
                    <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                      Số ngày công tác (150k/ngày)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={workDays}
                      onChange={(e) => setWorkDays(Number(e.target.value) || 0)}
                      className="mt-1 w-full min-h-[44px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 text-[14px] font-semibold tabular-nums text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                      Đêm lưu trú có HĐ (460k)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={nightsWithInvoice}
                      onChange={(e) => setNightsWithInvoice(Number(e.target.value) || 0)}
                      className="mt-1 w-full min-h-[44px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 text-[14px] font-semibold tabular-nums text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                      Đêm không HĐ (tối đa 300k)
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      value={nightsWithoutInvoice}
                      onChange={(e) => setNightsWithoutInvoice(Number(e.target.value) || 0)}
                      className="mt-1 w-full min-h-[44px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 text-[14px] font-semibold tabular-nums text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                      Chi phí khác (VNĐ)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step={50000}
                      value={otherExpensesVnd}
                      onChange={(e) => setOtherExpensesVnd(Number(e.target.value) || 0)}
                      className="mt-1 w-full min-h-[44px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 text-[14px] font-semibold tabular-nums text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
                    />
                  </label>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
                      Tổng đề nghị thanh toán
                    </p>
                    <p className="text-[12px] font-medium text-[#059669] dark:text-emerald-400">
                      {allowance.requiresBankTransfer
                        ? 'Bắt buộc thanh toán chuyển khoản (>= 5.000.000₫)'
                        : 'Đủ điều kiện chi tiền mặt / chuyển khoản'}
                    </p>
                  </div>
                  <p className="font-mono-tech text-[20px] font-bold text-[#0f172a] dark:text-[#f1f5f9]">
                    {formatVnd(allowance.grandTotalVnd)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Right column: Live Template & Actions (Copy & Mở Base.vn + Gửi nhanh Telegram + Google Docs) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-4 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                    {activePortal?.name}
                  </h2>
                  <p className="mt-0.5 text-[12px] text-[#556378] dark:text-[#94a3b8]">
                    {activePortal?.slaHint}
                  </p>
                </div>
                <a
                  href={activePortal?.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[36px] items-center gap-1 text-[12px] font-semibold text-[#0056b3] dark:text-blue-400 whitespace-nowrap hover:underline"
                >
                  <span>Base.vn</span>
                  <ExternalLink size={14} strokeWidth={1.75} />
                </a>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                    Khách hàng / Xưởng
                  </span>
                  <input
                    type="text"
                    value={customerInput}
                    onChange={(e) => setCustomerInput(e.target.value)}
                    placeholder="Nhập tên xưởng khách hàng"
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 text-[14px] text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
                  />
                </label>
                <label className="block">
                  <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                    Model / Serial thiết bị
                  </span>
                  <input
                    type="text"
                    value={machineInput}
                    onChange={(e) => setMachineInput(e.target.value)}
                    placeholder="VD: P-LQL5 / KIX640 Pro"
                    className="mt-1 w-full min-h-[44px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 text-[14px] text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
                  />
                </label>
              </div>

              <div>
                <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8] mb-1.5">
                  Nội dung chuẩn hóa sẵn sàng dán lên Base.vn
                </p>
                <pre className="whitespace-pre-wrap break-words rounded-xl bg-[#f5f7fa] dark:bg-[#0b1120] border border-[#e5e9f0] dark:border-[#223047] p-3.5 text-[13px] leading-relaxed text-[#0f172a] dark:text-[#e2e8f0] font-sans tabular-nums">
                  {formattedMessage}
                </pre>
              </div>

              {/* Action Pair: Secondary "Gửi nhanh Telegram" alongside Primary "#0056b3" "Copy & Mở Base.vn" */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => activePortal && onQuickTelegram(activePortal, formattedMessage)}
                  className="min-h-[48px] px-4 rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-white dark:bg-[#19243a] text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Send size={17} strokeWidth={1.75} />
                  <span>Gửi nhanh Telegram</span>
                </button>

                <button
                  type="button"
                  onClick={() => activePortal && onCopyAndOpenBase(activePortal, formattedMessage)}
                  className="min-h-[48px] px-4 rounded-xl bg-[#0056b3] hover:bg-[#004494] dark:bg-[#1d6fd1] dark:hover:bg-[#2c7ee0] text-[14px] font-semibold text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <Copy size={17} strokeWidth={1.75} />
                  <span>Copy &amp; Mở Base.vn</span>
                </button>
              </div>
            </div>

            {/* Google Docs Integration Panel */}
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                    Lưu biên bản sang Google Docs
                  </h3>
                  <p className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
                    {workspaceUser
                      ? `Đã kết nối: ${workspaceUser.email}`
                      : 'Tạo tài liệu chuẩn Hợp Phát trực tiếp trên Google Docs'}
                  </p>
                </div>
                {workspaceUser && (
                  <CheckCircle2
                    size={18}
                    strokeWidth={1.75}
                    className="shrink-0 text-[#059669] dark:text-emerald-400"
                  />
                )}
              </div>

              {workspaceUser ? (
                <button
                  type="button"
                  disabled={isWorkspaceBusy}
                  onClick={() =>
                    onExportGoogleDoc(
                      `${activePortal?.name ?? 'Biên bản'} — ${customerInput} (${machineInput})`,
                      formattedMessage,
                    )
                  }
                  className="w-full min-h-[48px] px-4 rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#19243a] text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                >
                  <FilePlus2 size={18} strokeWidth={1.75} />
                  <span>
                    {isWorkspaceBusy
                      ? 'Đang tạo file Google Docs...'
                      : 'Tạo biên bản trên Google Docs'}
                  </span>
                </button>
              ) : (
                <GoogleSignInButton
                  onClick={onGoogleSignIn}
                  disabled={isAuthBusy}
                  label={isAuthBusy ? 'Đang kết nối Google...' : 'Sign in with Google'}
                />
              )}

              {lastCreatedDoc && (
                <div className="rounded-xl bg-[#f5f7fa] dark:bg-[#0b1120] border border-[#e5e9f0] dark:border-[#223047] px-3.5 py-2.5 flex items-center justify-between gap-3 text-[13px]">
                  <span className="truncate font-medium text-[#0f172a] dark:text-[#e2e8f0]">
                    {lastCreatedDoc.title}
                  </span>
                  <a
                    href={lastCreatedDoc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 font-semibold text-[#0056b3] dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    <span>Mở Docs</span>
                    <ExternalLink size={14} strokeWidth={1.75} />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
