import { useEffect, useMemo, useState } from 'react';
import { Bell, CheckCircle2, Settings, Wifi, WifiOff, X } from 'lucide-react';
import {
  BASE_PORTALS,
  DEMO_ADVANCES_30D,
  DEMO_RECENT_MACHINES,
  DEMO_REMINDERS,
  FIELD_DIAGNOSTIC_GUIDES,
  HOPPHAT_MACHINES,
} from './data/hopphatData';
import type {
  AdvanceTrackingRecord,
  AppTab,
  BasePortal,
  CheckInState,
  ConfirmSheetConfig,
  MachineModel,
  RecentMachineRecord,
  ReminderItem,
  ReminderSettings,
  WorkspaceUserProfile,
} from './types/techops';
import {
  createMachineSpecSlides,
  createTechOpsGoogleDoc,
  getWorkspaceAccessToken,
  initWorkspaceAuth,
  signInWorkspaceGoogle,
  signOutWorkspace,
} from './services/googleWorkspace';
import { getAdvanceDaysRemaining } from './utils/techopsRules';
import { BottomNavBar } from './components/BottomNavBar';
import { DashboardView } from './components/DashboardView';
import { NotificationBellSheet } from './components/NotificationBellSheet';
import { ConfirmSheet } from './components/ConfirmSheet';
import { BaseDocsView } from './components/BaseDocsView';
import { MachineCatalogView } from './components/MachineCatalogView';
import { CalibrationToolsView } from './components/CalibrationToolsView';
import { FieldLabView, type EjectorPartsLogEntry } from './components/FieldLabView';
import { ColorSorterSimulatorView } from './components/sorter3d/ColorSorterSimulatorView';
import { FieldGuideView } from './components/FieldGuideView';
import { SettingsSheet } from './components/SettingsSheet';

function HopphatLogoMark() {
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="8" fill="#0056b3" />
        <path
          d="M8.5 9.5H12.2V14.4H19.8V9.5H23.5V22.5H19.8V17.6H12.2V22.5H8.5V9.5Z"
          fill="white"
        />
      </svg>
      <span className="text-[15px] font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9] whitespace-nowrap">
        Hợp Phát TechOps
      </span>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('calibrate');
  const [darkMode, setDarkMode] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(true);

  // Interactive operational state (ready to wire to Dexie.js in Next.js)
  const [reminders, setReminders] = useState<ReminderItem[]>(DEMO_REMINDERS);
  const [recentMachines] = useState<RecentMachineRecord[]>(DEMO_RECENT_MACHINES);
  const [advances, setAdvances] = useState<AdvanceTrackingRecord[]>(DEMO_ADVANCES_30D);
  const [checkInState, setCheckInState] = useState<CheckInState>({
    checkedIn: false,
    timestamp: null,
    siteLabel: 'Nhà máy Điều Minh Hưng · Đồng Phú, Bình Phước',
  });
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>({
    checkin0745: true,
    maintenanceAlert: true,
    hsttThuCutoff: true,
    advance30Day: true,
  });

  // Navigation context
  const [selectedMachineId, setSelectedMachineId] = useState<string | null>(null);
  const [calibrateSubView, setCalibrateSubView] = useState<
    'sim3d' | 'field_lab' | 'infra_qr'
  >('sim3d');
  const [calibrationInitialFocus, setCalibrationInitialFocus] = useState<
    'infrastructure' | 'qr'
  >('infrastructure');
  const [ejectorPartsLogs, setEjectorPartsLogs] = useState<EjectorPartsLogEntry[]>([
    {
      id: 'ej-demo-1',
      timestamp: '08/12 · 08:20',
      layoutMode: 'linear',
      machineCode: 'P-LQL5',
      cloggedNozzles: [3],
      note: 'Bụi vỏ lụa bám nhẹ lỗ súng #3 — đã vệ sinh khí sạch 0,32 MPa.',
    },
  ]);
  const [baseDocsDefaultCustomer, setBaseDocsDefaultCustomer] = useState(
    'Nhà máy Điều Minh Hưng',
  );
  const [baseDocsDefaultMachine, setBaseDocsDefaultMachine] = useState('P-LQL5');

  // Sheets & Feedback Banner (Zero window.alert / window.confirm)
  const [notificationSheetOpen, setNotificationSheetOpen] = useState(false);
  const [settingsSheetOpen, setSettingsSheetOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState<ConfirmSheetConfig | null>(
    null,
  );
  const [confirmLoading, setConfirmLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Google Workspace (Docs & Slides) Auth & Export State
  const [workspaceUser, setWorkspaceUser] =
    useState<WorkspaceUserProfile | null>(null);
  const [isAuthBusy, setIsAuthBusy] = useState(false);
  const [isWorkspaceBusy, setIsWorkspaceBusy] = useState(false);
  const [lastCreatedDoc, setLastCreatedDoc] = useState<{
    title: string;
    url: string;
  } | null>(null);
  const [lastCreatedSlide, setLastCreatedSlide] = useState<{
    title: string;
    url: string;
  } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const unsubscribe = initWorkspaceAuth(
      (profile) => setWorkspaceUser(profile),
      () => setWorkspaceUser(null),
    );
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const showFeedback = (message: string) => {
    setToastMessage(message);
  };

  const unreadReminderCount = useMemo(
    () => reminders.filter((r) => !r.completed).length,
    [reminders],
  );

  const dashboardKpi = useMemo(() => {
    const todaySchedules = reminders.filter(
      (r) => !r.completed && r.dayOffset === 0,
    ).length;
    const maintenanceDue = recentMachines.filter(
      (m) => m.status !== 'stable',
    ).length;
    const nearestAdvanceDays = advances.reduce((min, item) => {
      const rem = getAdvanceDaysRemaining(item.daysElapsed);
      return Math.min(min, rem);
    }, 30);
    return {
      todaySchedules,
      maintenanceDue,
      advanceDueDays: advances.length === 0 ? 0 : Math.max(0, nearestAdvanceDays),
    };
  }, [reminders, recentMachines, advances]);

  const urgentAdvancesCount = useMemo(
    () => advances.filter((a) => getAdvanceDaysRemaining(a.daysElapsed) <= 5).length,
    [advances],
  );

  const handleToggleReminderComplete = (id: string) => {
    setReminders((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  };

  const handleTriggerCheckIn = () => {
    if (checkInState.checkedIn) {
      setActiveTab('docs');
      return;
    }

    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    setConfirmConfig({
      open: true,
      title: 'Xác nhận Check-in ngoài văn phòng',
      description:
        'Ghi nhận chấm công hiện trường vào bộ nhớ ngoại tuyến và mở nhanh hồ sơ Base.vn.',
      detailLines: [
        `Địa điểm: ${checkInState.siteLabel}`,
        `Thời gian ghi nhận: ${hh}:${mm} · Base HRM`,
        `Chế độ lưu: ${isOfflineMode ? 'Offline (Dexie.js cục bộ)' : 'Đồng bộ trực tuyến'}`,
      ],
      confirmLabel: 'Xác nhận Check-in',
      cancelLabel: 'Để sau',
      tone: 'primary',
      onConfirm: () => {
        setCheckInState((prev) => ({
          ...prev,
          checkedIn: true,
          timestamp: `${hh}:${mm}`,
        }));
        setReminders((prev) =>
          prev.map((r) => (r.category === 'checkin' ? { ...r, completed: true } : r)),
        );
        setConfirmConfig(null);
        showFeedback(`Đã chấm công ngoài VP lúc ${hh}:${mm}.`);
      },
    });
  };

  const copyTextSafe = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      // Clipboard may be restricted in sandboxed iframes; still confirm flow cleanly
    }
  };

  const handleCopyAndOpenBase = (portal: BasePortal, formattedText: string) => {
    setConfirmConfig({
      open: true,
      title: `Copy & Mở ${portal.name}`,
      description:
        'Nội dung chuẩn Hợp Phát sẽ được sao chép vào bộ nhớ tạm để dán nhanh vào cổng Base.vn.',
      detailLines: [
        `Cổng đích: ${portal.name} (${portal.url.replace('https://', '')})`,
        portal.slaHint,
      ],
      confirmLabel: 'Sao chép ngay',
      cancelLabel: 'Quay lại',
      tone: 'primary',
      onConfirm: async () => {
        await copyTextSafe(formattedText);
        setConfirmConfig(null);
        showFeedback(`Đã sao chép mẫu "${portal.name}" — sẵn sàng dán lên Base.vn.`);
      },
    });
  };

  const handleQuickTelegram = (portal: BasePortal, formattedText: string) => {
    setConfirmConfig({
      open: true,
      title: 'Gửi nhanh báo cáo qua Telegram',
      description:
        'Sao chép báo cáo rút gọn định dạng Telegram cho nhóm Điều phối Kỹ thuật Hợp Phát.',
      detailLines: [
        `Biểu mẫu: ${portal.name}`,
        'Đích nhận: Nhóm Kỹ thuật Dịch vụ Hợp Phát',
      ],
      confirmLabel: 'Sao chép gửi Telegram',
      cancelLabel: 'Hủy bỏ',
      tone: 'primary',
      onConfirm: async () => {
        await copyTextSafe(formattedText);
        setConfirmConfig(null);
        showFeedback(`Đã chuẩn bị tin nhắn Telegram cho "${portal.name}".`);
      },
    });
  };

  const handleMarkAdvanceSettled = (record: AdvanceTrackingRecord) => {
    setConfirmConfig({
      open: true,
      title: `Xác nhận hoàn ứng ${record.code}`,
      description:
        'Khoản tạm ứng này sẽ được chuyển sang trạng thái đã hoàn tất hồ sơ HSTT 30 ngày.',
      detailLines: [
        record.projectTitle,
        `Số tiền: ${record.amountVnd.toLocaleString('vi-VN')}₫ · Ngày ứng: ${record.advanceDate}`,
      ],
      confirmLabel: 'Đã hoàn ứng',
      cancelLabel: 'Hủy bỏ',
      tone: 'danger',
      onConfirm: () => {
        setAdvances((prev) => prev.filter((item) => item.id !== record.id));
        setReminders((prev) =>
          prev.map((r) => (r.category === 'advance' ? { ...r, completed: true } : r)),
        );
        setConfirmConfig(null);
        showFeedback(`Đã cập nhật hoàn ứng ${record.code}.`);
      },
    });
  };

  const handleGoogleSignIn = async () => {
    setIsAuthBusy(true);
    try {
      const result = await signInWorkspaceGoogle();
      setWorkspaceUser(result.profile);
      showFeedback(`Đã kết nối Google Workspace (${result.profile.email ?? 'Google'}).`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Đăng nhập Google chưa hoàn tất.';
      showFeedback(message);
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleGoogleSignOut = () => {
    setConfirmConfig({
      open: true,
      title: 'Ngắt kết nối Google Workspace?',
      description:
        'Phiên truy cập Google Docs và Google Slides sẽ bị xóa khỏi bộ nhớ tạm trên thiết bị này.',
      confirmLabel: 'Ngắt kết nối',
      cancelLabel: 'Giữ kết nối',
      tone: 'danger',
      onConfirm: async () => {
        await signOutWorkspace();
        setWorkspaceUser(null);
        setConfirmConfig(null);
        showFeedback('Đã ngắt kết nối Google Workspace.');
      },
    });
  };

  const handleExportGoogleDoc = (title: string, bodyText: string) => {
    const token = getWorkspaceAccessToken();
    if (!token) {
      showFeedback('Vui lòng đăng nhập Google trước khi tạo file Google Docs.');
      return;
    }

    setConfirmConfig({
      open: true,
      title: 'Tạo tài liệu trên Google Docs?',
      description:
        'Ứng dụng sẽ tạo một file Google Docs mới trong tài khoản Google của bạn chứa đầy đủ nội dung biên bản này.',
      detailLines: [
        `Tiêu đề file: ${title}`,
        `Tài khoản: ${workspaceUser?.email ?? 'Google Workspace'}`,
      ],
      confirmLabel: 'Tạo Google Docs',
      cancelLabel: 'Hủy bỏ',
      tone: 'primary',
      onConfirm: async () => {
        setConfirmLoading(true);
        setIsWorkspaceBusy(true);
        try {
          const created = await createTechOpsGoogleDoc(token, { title, bodyText });
          setLastCreatedDoc({ title: created.title, url: created.url });
          setConfirmConfig(null);
          showFeedback(`Đã tạo Google Docs: ${created.title}`);
        } catch (error) {
          setConfirmConfig(null);
          showFeedback(
            error instanceof Error ? error.message : 'Không thể tạo Google Docs.',
          );
        } finally {
          setConfirmLoading(false);
          setIsWorkspaceBusy(false);
        }
      },
    });
  };

  const handleExportMachineSlides = (machine: MachineModel) => {
    const token = getWorkspaceAccessToken();
    if (!token) {
      showFeedback('Vui lòng đăng nhập Google trước khi tạo Google Slides.');
      return;
    }

    setConfirmConfig({
      open: true,
      title: `Tạo Google Slides cho ${machine.code}?`,
      description:
        'Ứng dụng sẽ tạo một bản trình chiếu Google Slides mới gồm thông số kỹ thuật chuẩn Hợp Phát và lịch bảo dưỡng của thiết bị này.',
      detailLines: [
        `Thiết bị: ${machine.name}`,
        `Tài khoản: ${workspaceUser?.email ?? 'Google Workspace'}`,
      ],
      confirmLabel: 'Tạo Google Slides',
      cancelLabel: 'Hủy bỏ',
      tone: 'primary',
      onConfirm: async () => {
        setConfirmLoading(true);
        setIsWorkspaceBusy(true);
        try {
          const created = await createMachineSpecSlides(token, machine);
          setLastCreatedSlide({ title: created.title, url: created.url });
          setConfirmConfig(null);
          showFeedback(`Đã tạo Google Slides: ${created.title}`);
        } catch (error) {
          setConfirmConfig(null);
          showFeedback(
            error instanceof Error ? error.message : 'Không thể tạo Google Slides.',
          );
        } finally {
          setConfirmLoading(false);
          setIsWorkspaceBusy(false);
        }
      },
    });
  };

  const handleExportMachineDoc = (machine: MachineModel) => {
    const bodyText = [
      `Thiết bị: ${machine.name} (${machine.code})`,
      `Nhóm dòng máy: ${machine.lineGroup}`,
      `Tóm tắt: ${machine.summary}`,
      '',
      'THÔNG SỐ KỸ THUẬT:',
      ...machine.specs.map((s) => `- ${s.label}: ${s.value}`),
      '',
      `Chu kỳ bảo dưỡng khuyến nghị: ${machine.maintenanceIntervalHours}`,
    ].join('\n');
    handleExportGoogleDoc(`Thông số kỹ thuật ${machine.code} — Hợp Phát`, bodyText);
  };

  const handleSelectRecentMachine = (record: RecentMachineRecord) => {
    const match = HOPPHAT_MACHINES.find(
      (m) => m.code.toLowerCase() === record.machineCode.toLowerCase(),
    );
    setBaseDocsDefaultCustomer(record.customerName);
    setBaseDocsDefaultMachine(record.machineCode);
    setSelectedMachineId(match?.id ?? HOPPHAT_MACHINES[0].id);
    setActiveTab('machines');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7fa] dark:bg-[#0b1120] text-[#0f172a] dark:text-[#f1f5f9]">
      {/* Sticky Compact Native Header (56px height; Logo left + Offline pill + Bell with red badge + Settings; NO duplicate QR button) */}
      <header className="sticky top-0 z-30 h-[56px] bg-white/95 dark:bg-[#131c2e]/95 backdrop-blur-md border-b border-[#e5e9f0] dark:border-[#223047]">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 lg:px-6">
          <button
            type="button"
            onClick={() => {
              setSelectedMachineId(null);
              setActiveTab('home');
            }}
            aria-label="Về trang chủ Hợp Phát TechOps"
            className="flex items-center min-h-[44px] focus:outline-none"
          >
            <HopphatLogoMark />
          </button>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Offline Telemetry Status Indicator (Explicitly requested by user brief) */}
            <button
              type="button"
              onClick={() => setIsOfflineMode((prev) => !prev)}
              aria-label={
                isOfflineMode
                  ? 'Đang ở chế độ Offline — nhấn để chuyển Online'
                  : 'Đang ở chế độ Online — nhấn để chuyển Offline'
              }
              className={`min-h-[34px] px-2.5 rounded-full border text-[12px] font-semibold flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                isOfflineMode
                  ? 'border-amber-200 bg-amber-50 text-[#b45309] dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-300'
                  : 'border-emerald-200 bg-emerald-50 text-[#047857] dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300'
              }`}
            >
              {isOfflineMode ? (
                <WifiOff size={13} strokeWidth={2} aria-hidden="true" />
              ) : (
                <Wifi size={13} strokeWidth={2} aria-hidden="true" />
              )}
              <span>{isOfflineMode ? 'Offline' : 'Online'}</span>
            </button>

            {/* Notification Bell with Red Numeric Badge */}
            <button
              type="button"
              onClick={() => setNotificationSheetOpen(true)}
              aria-label={`Thông báo lịch nhắc 3 ngày tới (${unreadReminderCount} chưa xử lý)`}
              className="relative flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.96] transition-all"
            >
              <Bell size={20} strokeWidth={1.75} />
              {unreadReminderCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#dc2626] px-1 text-[10px] font-bold text-white tabular-nums leading-none">
                  {unreadReminderCount}
                </span>
              )}
            </button>

            {/* Settings Gear Button */}
            <button
              type="button"
              onClick={() => setSettingsSheetOpen(true)}
              aria-label="Mở cài đặt nhắc việc và giao diện"
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.96] transition-all"
            >
              <Settings size={20} strokeWidth={1.75} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Responsive Workspace (Desktop side rail + Fluid content; Mobile thumb-friendly canvas) */}
      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <BottomNavBar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            if (tab !== 'machines') setSelectedMachineId(null);
            if (tab === 'calibrate') setCalibrateSubView('sim3d');
            setActiveTab(tab);
          }}
          urgentDocsCount={urgentAdvancesCount}
        />

        <main className="flex-1 min-w-0 px-3 sm:px-4 pt-4 pb-[86px] lg:px-6 lg:py-5">
          <div
            className={`mx-auto ${
              activeTab === 'calibrate' && calibrateSubView === 'sim3d'
                ? 'max-w-[1600px]'
                : 'max-w-5xl'
            }`}
          >
            {activeTab === 'home' && (
              <DashboardView
                technicianName="Nguyễn Minh Tuấn"
                kpi={dashboardKpi}
                checkInState={checkInState}
                recentMachines={recentMachines}
                basePortalCount={BASE_PORTALS.length}
                onTriggerCheckIn={handleTriggerCheckIn}
                onOpenInfrastructureCalc={() => {
                  setCalibrationInitialFocus('infrastructure');
                  setCalibrateSubView('infra_qr');
                  setActiveTab('calibrate');
                }}
                onOpenQrScanner={() => {
                  setCalibrationInitialFocus('qr');
                  setCalibrateSubView('infra_qr');
                  setActiveTab('calibrate');
                }}
                onOpenBaseDocs={() => setActiveTab('docs')}
                onSelectRecentMachine={handleSelectRecentMachine}
                onOpenNotifications={() => setNotificationSheetOpen(true)}
              />
            )}

            {activeTab === 'machines' && (
              <MachineCatalogView
                machines={HOPPHAT_MACHINES}
                selectedMachineId={selectedMachineId}
                workspaceUser={workspaceUser}
                isAuthBusy={isAuthBusy}
                isWorkspaceBusy={isWorkspaceBusy}
                lastCreatedSlide={lastCreatedSlide}
                onSelectMachine={setSelectedMachineId}
                onOpenCalibrationForMachine={(machine) => {
                  setBaseDocsDefaultMachine(machine.code);
                  setCalibrateSubView('field_lab');
                  setActiveTab('calibrate');
                }}
                onGoogleSignIn={() => void handleGoogleSignIn()}
                onExportMachineSlides={handleExportMachineSlides}
                onExportMachineDoc={handleExportMachineDoc}
              />
            )}

            {activeTab === 'engineer' && (
              <FieldGuideView
                guides={FIELD_DIAGNOSTIC_GUIDES}
                onOpenBaseIncidentPortal={(guide) => {
                  setBaseDocsDefaultMachine(guide.machineGroup);
                  setActiveTab('docs');
                }}
              />
            )}

            {activeTab === 'calibrate' && (
              <div className="space-y-4">
                <div
                  role="group"
                  aria-label="Chuyển đổi Mô phỏng 3D HMI, Field Lab và Tính hạ tầng"
                  className="inline-flex flex-wrap p-1 rounded-xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] gap-1"
                >
                  <button
                    type="button"
                    onClick={() => setCalibrateSubView('sim3d')}
                    className={`min-h-[40px] px-3.5 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors ${
                      calibrateSubView === 'sim3d'
                        ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                        : 'text-[#556378] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-[#f1f5f9]'
                    }`}
                  >
                    Mô phỏng 3D + HMI
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalibrateSubView('field_lab')}
                    className={`min-h-[40px] px-3.5 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors ${
                      calibrateSubView === 'field_lab'
                        ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                        : 'text-[#556378] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-[#f1f5f9]'
                    }`}
                  >
                    Field Lab
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalibrateSubView('infra_qr')}
                    className={`min-h-[40px] px-3.5 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors ${
                      calibrateSubView === 'infra_qr'
                        ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                        : 'text-[#556378] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-[#f1f5f9]'
                    }`}
                  >
                    Tính Hạ Tầng &amp; QR
                  </button>
                </div>

                {calibrateSubView === 'sim3d' ? (
                  <ColorSorterSimulatorView />
                ) : calibrateSubView === 'field_lab' ? (
                  <FieldLabView
                    defaultMachineCode={baseDocsDefaultMachine}
                    partsLogs={ejectorPartsLogs}
                    onSendOpticalToBase={(summaryText, machineLabel) => {
                      setConfirmConfig({
                        open: true,
                        title: 'Gửi kết quả Canh Sóng sang Base.vn',
                        description:
                          'Thông số sóng chữ W và Pixel sẽ được sao chép vào bộ nhớ tạm và chuyển sang trang Hồ sơ Base.vn.',
                        detailLines: summaryText.split('\n').slice(1),
                        confirmLabel: 'Sao chép & Mở Base.vn',
                        cancelLabel: 'Chỉnh tiếp',
                        tone: 'primary',
                        onConfirm: async () => {
                          await copyTextSafe(summaryText);
                          setBaseDocsDefaultMachine(machineLabel);
                          setConfirmConfig(null);
                          setActiveTab('docs');
                          showFeedback('Đã sao chép kết quả Canh Sóng & mở Hồ sơ Base.vn.');
                        },
                      });
                    }}
                    onLogEjectorParts={(entry) => {
                      setConfirmConfig({
                        open: true,
                        title: `Ghi nhật ký linh kiện (${entry.machineCode})`,
                        description:
                          'Lưu danh sách lỗ súng bị kẹt/nghẹt vào nhật ký linh kiện hiện trường (Offline).',
                        detailLines: [
                          `Kiểu bố trí: ${entry.layoutMode === 'linear' ? '1–8 Dạng Thẳng' : '1–8 Dạng Chữ U'}`,
                          `Lỗ đánh dấu kẹt: Súng #${entry.cloggedNozzles.join(', #')}`,
                          `Ghi chú: ${entry.note}`,
                        ],
                        confirmLabel: 'Lưu nhật ký',
                        cancelLabel: 'Quay lại',
                        tone: 'primary',
                        onConfirm: () => {
                          const now = new Date();
                          const hh = String(now.getHours()).padStart(2, '0');
                          const mm = String(now.getMinutes()).padStart(2, '0');
                          setEjectorPartsLogs((prev) => [
                            {
                              id: `ej-${Date.now()}`,
                              timestamp: `Hôm nay · ${hh}:${mm}`,
                              ...entry,
                            },
                            ...prev,
                          ]);
                          setConfirmConfig(null);
                          showFeedback(
                            `Đã ghi nhật ký súng #${entry.cloggedNozzles.join(', #')} (${entry.machineCode}).`,
                          );
                        },
                      });
                    }}
                    onOpenElectricalIncidentBase={(block) => {
                      setBaseDocsDefaultMachine(`${baseDocsDefaultMachine} — ${block.shortLabel}`);
                      setActiveTab('docs');
                      showFeedback(`Đã nạp thông tin khối "${block.shortLabel}" sang Base.vn.`);
                    }}
                  />
                ) : (
                  <CalibrationToolsView
                    recentMachines={recentMachines}
                    initialFocus={calibrationInitialFocus}
                    onOpenMachinePassport={handleSelectRecentMachine}
                    onSaveCalibrationLog={(summary) => {
                      setConfirmConfig({
                        open: true,
                        title: 'Lưu biên bản đo kiểm hiện trường',
                        description:
                          'Thông số đo sẽ được lưu cục bộ (Offline) và sẵn sàng đính kèm vào phiếu Kiểm tra/Bảo dưỡng Base.vn.',
                        detailLines: [summary],
                        confirmLabel: 'Lưu biên bản',
                        cancelLabel: 'Chỉnh lại',
                        tone: 'primary',
                        onConfirm: () => {
                          setConfirmConfig(null);
                          showFeedback('Đã lưu biên bản đo kiểm hiện trường.');
                        },
                      });
                    }}
                  />
                )}
              </div>
            )}

            {activeTab === 'docs' && (
              <BaseDocsView
                portals={BASE_PORTALS}
                advances={advances}
                defaultCustomer={baseDocsDefaultCustomer}
                defaultMachine={baseDocsDefaultMachine}
                workspaceUser={workspaceUser}
                isAuthBusy={isAuthBusy}
                isWorkspaceBusy={isWorkspaceBusy}
                lastCreatedDoc={lastCreatedDoc}
                onCopyAndOpenBase={handleCopyAndOpenBase}
                onQuickTelegram={handleQuickTelegram}
                onMarkAdvanceSettled={handleMarkAdvanceSettled}
                onGoogleSignIn={() => void handleGoogleSignIn()}
                onExportGoogleDoc={handleExportGoogleDoc}
              />
            )}
          </div>
        </main>
      </div>

      {/* Inline Feedback Toast Banner (Non-blocking, replaces window.alert) */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[74px] lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:w-auto sm:max-w-md z-40 rounded-xl bg-[#0f172a] dark:bg-[#f1f5f9] text-white dark:text-[#0f172a] px-4 py-3 shadow-lg flex items-center justify-between gap-3 sheet-enter"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2
              size={18}
              strokeWidth={2}
              className="shrink-0 text-[#10b981] dark:text-[#059669]"
            />
            <span className="text-[13px] font-medium leading-snug">
              {toastMessage}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Đóng thông báo"
            className="shrink-0 opacity-75 hover:opacity-100"
          >
            <X size={16} strokeWidth={2} />
          </button>
        </div>
      )}

      {/* Bottom Sheets */}
      <NotificationBellSheet
        open={notificationSheetOpen}
        reminders={reminders}
        onClose={() => setNotificationSheetOpen(false)}
        onToggleComplete={handleToggleReminderComplete}
        onOpenSettings={() => setSettingsSheetOpen(true)}
        onNavigateTab={(tab) => setActiveTab(tab)}
      />

      <SettingsSheet
        open={settingsSheetOpen}
        darkMode={darkMode}
        isOfflineMode={isOfflineMode}
        reminderSettings={reminderSettings}
        workspaceUser={workspaceUser}
        isAuthBusy={isAuthBusy}
        onClose={() => setSettingsSheetOpen(false)}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        onToggleOfflineMode={() => setIsOfflineMode((prev) => !prev)}
        onUpdateReminderSettings={setReminderSettings}
        onGoogleSignIn={() => void handleGoogleSignIn()}
        onGoogleSignOut={handleGoogleSignOut}
      />

      <ConfirmSheet
        config={confirmConfig}
        isLoading={confirmLoading}
        onClose={() => setConfirmConfig(null)}
      />
    </div>
  );
}
