import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  FilePlus2,
  Play,
  Presentation,
  Search,
  Wrench,
} from 'lucide-react';
import { INDUSTRY_FILTERS } from '../data/hopphatData';
import type {
  MachineIndustry,
  MachineModel,
  WorkspaceUserProfile,
} from '../types/techops';
import { filterMachines } from '../utils/techopsRules';
import { GoogleSignInButton } from './GoogleSignInButton';

export interface MachineCatalogViewProps {
  machines: MachineModel[];
  selectedMachineId: string | null;
  workspaceUser: WorkspaceUserProfile | null;
  isAuthBusy: boolean;
  isWorkspaceBusy: boolean;
  lastCreatedSlide: { title: string; url: string } | null;
  onSelectMachine: (machineId: string | null) => void;
  onOpenCalibrationForMachine: (machine: MachineModel) => void;
  onGoogleSignIn: () => void;
  onExportMachineSlides: (machine: MachineModel) => void;
  onExportMachineDoc: (machine: MachineModel) => void;
}

function MachinePhotoStage({
  src,
  alt,
  code,
}: {
  src: string;
  alt: string;
  code: string;
}) {
  const [errored, setErrored] = useState(false);

  return (
    <div className="aspect-[4/3] w-full bg-white flex items-center justify-center p-4 overflow-hidden">
      {errored ? (
        <div className="flex flex-col items-center justify-center text-center text-[#556378] gap-2">
          <Cpu size={28} strokeWidth={1.75} />
          <span className="font-mono-tech text-[13px] font-semibold text-[#0f172a]">
            {code}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setErrored(true)}
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
}

export function MachineCatalogView({
  machines,
  selectedMachineId,
  workspaceUser,
  isAuthBusy,
  isWorkspaceBusy,
  lastCreatedSlide,
  onSelectMachine,
  onOpenCalibrationForMachine,
  onGoogleSignIn,
  onExportMachineSlides,
  onExportMachineDoc,
}: MachineCatalogViewProps) {
  const [activeIndustry, setActiveIndustry] = useState<MachineIndustry>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showYoutubeEmbed, setShowYoutubeEmbed] = useState(false);

  const selectedMachine = useMemo(
    () => machines.find((m) => m.id === selectedMachineId) ?? null,
    [machines, selectedMachineId],
  );

  const filteredMachines = useMemo(() => {
    const base = filterMachines(machines, activeIndustry, searchQuery);
    if (activeIndustry === 'all' && !searchQuery.trim()) {
      const flagshipOrder = [
        'p-lql5',
        'rc5',
        'x4808-bs',
        'cs-ap3-s',
        'acomp-4in1',
        'kix640-pro',
      ];
      return [...base].sort((a, b) => {
        const idxA = flagshipOrder.indexOf(a.id);
        const idxB = flagshipOrder.indexOf(b.id);
        if (idxA !== -1 && idxB !== -1) return idxA - idxB;
        if (idxA !== -1) return -1;
        if (idxB !== -1) return 1;
        return 0;
      });
    }
    return base;
  }, [machines, activeIndustry, searchQuery]);

  if (selectedMachine) {
    return (
      <div className="space-y-5">
        {/* Back Header */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setShowYoutubeEmbed(false);
              onSelectMachine(null);
            }}
            className="min-h-[44px] -ml-2 px-2 flex items-center gap-1.5 text-[14px] font-semibold text-[#0056b3] dark:text-blue-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft size={18} strokeWidth={1.75} />
            <span>Danh mục thiết bị</span>
          </button>
          <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
            {selectedMachine.lineGroup}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Pure White 4:3 Image Frame + Embedded YouTube Player */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] overflow-hidden">
              <MachinePhotoStage
                src={selectedMachine.imageUrl}
                alt={selectedMachine.name}
                code={selectedMachine.code}
              />
              <div className="px-4 py-4 border-t border-[#e5e9f0] dark:border-[#223047]">
                <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                  {selectedMachine.lineGroup} · {selectedMachine.maintenanceIntervalHours}
                </p>
                <h1 className="mt-1 text-[20px] font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
                  {selectedMachine.code} — {selectedMachine.name}
                </h1>
                <p className="mt-1 text-[13px] text-[#556378] dark:text-[#94a3b8] leading-relaxed">
                  {selectedMachine.summary}
                </p>
              </div>
            </div>

            {/* Embedded YouTube Video Section right inside detail view */}
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] overflow-hidden">
              <div className="px-4 py-3.5 flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-800">
                <div className="min-w-0">
                  <h2 className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                    Video vận hành thực tế (YouTube)
                  </h2>
                  <p className="text-[12px] text-[#556378] dark:text-[#94a3b8] truncate">
                    {selectedMachine.youtubeTitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowYoutubeEmbed((prev) => !prev)}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#0056b3] hover:bg-[#004494] dark:bg-[#1d6fd1] dark:hover:bg-[#2c7ee0] text-[13px] font-semibold text-white active:scale-[0.98] transition-all flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Play size={15} strokeWidth={2} />
                  <span>{showYoutubeEmbed ? 'Thu gọn video' : 'Xem Video YouTube'}</span>
                </button>
              </div>

              {showYoutubeEmbed ? (
                <div className="aspect-video w-full bg-slate-950">
                  <iframe
                    className="h-full w-full"
                    src={`https://www.youtube-nocookie.com/embed/${selectedMachine.youtubeId}?rel=0`}
                    title={selectedMachine.youtubeTitle}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <div className="px-4 py-3.5 text-[13px] text-[#556378] dark:text-[#94a3b8]">
                  Nhấn &ldquo;Xem Video YouTube&rdquo; để phát trực tiếp video hướng dẫn vận hành &amp; canh chỉnh ngay trong màn hình này.
                </div>
              )}
            </div>
          </div>

          {/* Right: Technical Specs Inset List + Field Calibration + Google Slides/Docs Export */}
          <div className="lg:col-span-6 space-y-4">
            <div>
              <h2 className="px-1 pb-2 text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                Thông số kỹ thuật chuẩn Hợp Phát
              </h2>
              <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
                {selectedMachine.specs.map((spec) => (
                  <div
                    key={spec.label}
                    className="px-4 py-3.5 flex items-baseline justify-between gap-4 text-[13px]"
                  >
                    <span className="text-[#556378] dark:text-[#94a3b8]">
                      {spec.label}
                    </span>
                    <span className="font-semibold text-right text-[#0f172a] dark:text-[#f1f5f9] tabular-nums">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Field Action */}
            <button
              type="button"
              onClick={() => onOpenCalibrationForMachine(selectedMachine)}
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-white dark:bg-[#131c2e] text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Wrench size={18} strokeWidth={1.75} className="text-[#0056b3] dark:text-blue-400" />
              <span>Mở bảng Canh chỉnh &amp; Tính hạ tầng cho {selectedMachine.code}</span>
            </button>

            {/* Google Slides & Docs Export Card */}
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-4 space-y-3">
              <div>
                <h3 className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                  Xuất hồ sơ thiết bị (Google Slides &amp; Docs)
                </h3>
                <p className="mt-0.5 text-[12px] text-[#556378] dark:text-[#94a3b8]">
                  Tạo nhanh bộ slide giới thiệu thông số {selectedMachine.code} hoặc biên bản bàn giao cho khách hàng.
                </p>
              </div>

              {workspaceUser ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    disabled={isWorkspaceBusy}
                    onClick={() => onExportMachineSlides(selectedMachine)}
                    className="min-h-[48px] px-3.5 rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#19243a] text-[13px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <Presentation size={17} strokeWidth={1.75} />
                    <span>Tạo Google Slides</span>
                  </button>
                  <button
                    type="button"
                    disabled={isWorkspaceBusy}
                    onClick={() => onExportMachineDoc(selectedMachine)}
                    className="min-h-[48px] px-3.5 rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#19243a] text-[13px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    <FilePlus2 size={17} strokeWidth={1.75} />
                    <span>Xuất Google Docs</span>
                  </button>
                </div>
              ) : (
                <GoogleSignInButton
                  onClick={onGoogleSignIn}
                  disabled={isAuthBusy}
                  label={isAuthBusy ? 'Đang kết nối Google...' : 'Sign in with Google'}
                />
              )}

              {lastCreatedSlide && (
                <div className="rounded-xl bg-[#f5f7fa] dark:bg-[#0b1120] border border-[#e5e9f0] dark:border-[#223047] px-3.5 py-2.5 flex items-center justify-between gap-3 text-[13px]">
                  <span className="truncate font-medium text-[#0f172a] dark:text-[#e2e8f0]">
                    {lastCreatedSlide.title}
                  </span>
                  <a
                    href={lastCreatedSlide.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="shrink-0 font-semibold text-[#0056b3] dark:text-blue-400 hover:underline flex items-center gap-1"
                  >
                    <span>Mở ngay</span>
                    <ExternalLink size={14} strokeWidth={1.75} />
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Page Heading */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
            Danh mục thiết bị chính hãng Hợp Phát
          </p>
          <h1 className="mt-0.5 text-[22px] font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
            Thiết bị &amp; Thông số
          </h1>
        </div>
        <span className="text-[12px] font-semibold text-[#556378] dark:text-[#94a3b8] tabular-nums">
          {filteredMachines.length} model
        </span>
      </div>

      {/* Search Field */}
      <div className="relative">
        <Search
          size={18}
          strokeWidth={1.75}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#556378] dark:text-[#94a3b8]"
          aria-hidden="true"
        />
        <input
          type="search"
          aria-label="Tìm theo mã thiết bị"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Tìm nhanh: P-LQL5, RC5, KIX640 Pro, CS-AP3/S, ACOMP..."
          className="w-full min-h-[48px] rounded-xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] pl-10 pr-4 text-[14px] text-[#0f172a] dark:text-[#f1f5f9] placeholder:text-[#556378]/70 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#0056b3]"
        />
      </div>

      {/* Multi-Industry Interactive Filter Bar */}
      <div
        role="group"
        aria-label="Lọc thiết bị theo ngành"
        className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
      >
        {INDUSTRY_FILTERS.map((industry) => {
          const active = activeIndustry === industry.id;
          return (
            <button
              key={industry.id}
              type="button"
              onClick={() => setActiveIndustry(industry.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors active:scale-[0.98] ${
                active
                  ? 'bg-[#0056b3] text-white dark:bg-[#1d6fd1]'
                  : 'bg-white dark:bg-[#131c2e] text-[#556378] dark:text-[#94a3b8] border border-[#e5e9f0] dark:border-[#223047] hover:text-[#0f172a] dark:hover:text-[#f1f5f9]'
              }`}
            >
              {industry.label}
            </button>
          );
        })}
      </div>

      {/* Machine Grid (1 col mobile / 2-3 cols desktop) with crisp 4:3 pure white photos */}
      {filteredMachines.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-8 text-center">
          <p className="text-[15px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
            Không tìm thấy thiết bị phù hợp
          </p>
          <p className="mt-1 text-[13px] text-[#556378] dark:text-[#94a3b8]">
            Thử đổi bộ lọc ngành hoặc nhập mã model chuẩn Hợp Phát (ví dụ: P-LQL5, RC7, X4808-BS).
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveIndustry('all');
              setSearchQuery('');
            }}
            className="mt-4 min-h-[44px] px-4 rounded-xl border border-[#e5e9f0] dark:border-[#223047] text-[13px] font-semibold text-[#0056b3] dark:text-blue-400"
          >
            Xem toàn bộ danh mục
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredMachines.map((machine) => (
            <button
              key={machine.id}
              type="button"
              onClick={() => {
                setShowYoutubeEmbed(false);
                onSelectMachine(machine.id);
              }}
              className="group flex flex-col rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] overflow-hidden text-left hover:border-[#0056b3]/50 dark:hover:border-blue-400/50 active:scale-[0.99] transition-all"
            >
              <MachinePhotoStage
                src={machine.imageUrl}
                alt={machine.name}
                code={machine.code}
              />
              <div className="flex-1 px-4 py-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-col justify-between gap-2">
                <div>
                  <p className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
                    {machine.lineGroup}
                  </p>
                  <h2 className="mt-0.5 text-[15px] font-bold text-[#0f172a] dark:text-[#f1f5f9] group-hover:text-[#0056b3] dark:group-hover:text-blue-400 transition-colors">
                    {machine.code}
                  </h2>
                  <p className="mt-1 text-[13px] text-[#556378] dark:text-[#94a3b8] line-clamp-2 leading-snug">
                    {machine.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[12px] font-semibold text-[#0056b3] dark:text-blue-400">
                  <span>Thông số &amp; Video</span>
                  <ChevronRight size={16} strokeWidth={1.75} />
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
