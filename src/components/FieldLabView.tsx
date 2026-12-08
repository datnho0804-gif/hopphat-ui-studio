import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Cpu,
  Gauge,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  Wind,
  Wrench,
  Zap,
} from 'lucide-react';
import {
  buildOpticalBaseSummary,
  buildOpticalWaveformPaths,
  ELECTRICAL_BLOCKS,
  evaluateOpticalCalibration,
  getEjectorNumberOrder,
  OPTICAL_SPECS,
  RED_WAVE_PRESETS,
  type ElectricalBlockId,
  type ElectricalBlockSpec,
  type EjectorLayoutMode,
  type OpticalSeriesMode,
} from '../utils/fieldLabRules';

export type FieldLabTabId = 'optical' | 'ejector' | 'electrical';

export interface EjectorPartsLogEntry {
  id: string;
  timestamp: string;
  layoutMode: EjectorLayoutMode;
  machineCode: string;
  cloggedNozzles: number[];
  note: string;
}

export interface FieldLabViewProps {
  defaultMachineCode?: string;
  initialTab?: FieldLabTabId;
  partsLogs: EjectorPartsLogEntry[];
  onSendOpticalToBase: (summaryText: string, machineLabel: string) => void;
  onLogEjectorParts: (entry: Omit<EjectorPartsLogEntry, 'id' | 'timestamp'>) => void;
  onOpenElectricalIncidentBase: (block: ElectricalBlockSpec) => void;
}

const LAB_TABS: { id: FieldLabTabId; label: string; shortLabel: string }[] = [
  { id: 'optical', label: 'Canh Sóng & Pixel', shortLabel: 'Canh Sóng' },
  { id: 'ejector', label: 'Bản đồ Súng hơi', shortLabel: 'Súng hơi' },
  { id: 'electrical', label: 'Sơ đồ điện', shortLabel: 'Sơ đồ điện' },
];

const OPTICAL_FIVE_STEPS = [
  'Vào màn hình kỹ thuật → chọn mục Sóng đầu để quan sát biểu đồ sóng chữ W thời gian thực.',
  'Đặt Sóng đỏ về mốc chuẩn (64 / 96 / 128 / 160 / 192) theo độ sáng nền nguyên liệu hiện tại.',
  'Nhấn Sửa đổi → chỉnh Điểm đầu nằm trong dải 25–35 và Điểm cuối nằm trong dải 989–999.',
  'Kiểm tra Tổng = Điểm đầu + Điểm cuối đạt đúng 1024 (dòng BF căn đều 2 nhánh L=512, R=513).',
  'Xác nhận đỉnh sóng Xanh dương nhô cao cân đối ở chính giữa, lưu cấu hình và gửi kết quả sang Base.vn.',
];

/* ============================================================================
 * TAB 1: OpticalLabTab (Canh Sóng & Pixel)
 * ========================================================================== */
export interface OpticalLabTabProps {
  defaultMachineCode: string;
  onSendToBase: (summaryText: string, machineLabel: string) => void;
}

export function OpticalLabTab({
  defaultMachineCode,
  onSendToBase,
}: OpticalLabTabProps) {
  const [seriesMode, setSeriesMode] = useState<OpticalSeriesMode>('RC_BS');
  const [redWave, setRedWave] = useState<number>(128);
  const [startPixel, setStartPixel] = useState<number>(30);
  const [endPixel, setEndPixel] = useState<number>(994);
  const [bfLeft, setBfLeft] = useState<number>(OPTICAL_SPECS.bfLeftTarget);
  const [bfRight, setBfRight] = useState<number>(OPTICAL_SPECS.bfRightTarget);

  const evalInput = useMemo(
    () => ({
      mode: seriesMode,
      redWave,
      startPixel,
      endPixel,
      bfLeft,
      bfRight,
    }),
    [seriesMode, redWave, startPixel, endPixel, bfLeft, bfRight],
  );

  const evaluation = useMemo(
    () => evaluateOpticalCalibration(evalInput),
    [evalInput],
  );

  const waveform = useMemo(
    () => buildOpticalWaveformPaths(evalInput),
    [evalInput],
  );

  const strokeColor =
    evaluation.status === 'stable'
      ? '#0056b3'
      : evaluation.status === 'warning'
        ? '#d97706'
        : '#dc2626';

  const statusTextClass =
    evaluation.status === 'stable'
      ? 'text-[#059669] dark:text-emerald-400'
      : evaluation.status === 'warning'
        ? 'text-[#d97706] dark:text-amber-400'
        : 'text-[#dc2626] dark:text-red-400';

  const statusDotClass =
    evaluation.status === 'stable'
      ? 'bg-[#059669]'
      : evaluation.status === 'warning'
        ? 'bg-[#d97706]'
        : 'bg-[#dc2626]';

  const handleResetStandard = () => {
    setRedWave(128);
    if (seriesMode === 'RC_BS') {
      setStartPixel(30);
      setEndPixel(994);
    } else {
      setBfLeft(512);
      setBfRight(513);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Live W-Waveform SVG Chart + Series Switch + Inputs */}
      <div className="lg:col-span-7 space-y-4">
        {/* Live SVG W-Waveform Card */}
        <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className={`h-2 w-2 rounded-full shrink-0 ${statusDotClass}`} />
              <span className={`text-[13px] font-semibold truncate ${statusTextClass}`}>
                {evaluation.headline}
              </span>
            </div>

            <button
              type="button"
              onClick={handleResetStandard}
              className="min-h-[34px] px-2.5 rounded-lg border border-[#e5e9f0] dark:border-[#223047] text-[11.5px] sm:text-[12px] font-semibold text-[#556378] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-[#f1f5f9] flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <RotateCcw size={13} strokeWidth={1.75} />
              <span>Về chuẩn</span>
            </button>
          </div>

          <div className="p-4 bg-[#f8fafc] dark:bg-[#0b1120]">
            <svg
              viewBox="0 0 320 148"
              role="img"
              aria-label={`Biểu đồ sóng chữ W: ${evaluation.headline}`}
              className="w-full h-auto block"
            >
              {/* Horizontal reference grid for red wave levels */}
              {[28, 56, 84, 112, 134].map((y, idx) => (
                <g key={y}>
                  <line
                    x1="16"
                    y1={y}
                    x2="304"
                    y2={y}
                    className="stroke-slate-200 dark:stroke-slate-800"
                    strokeWidth="1"
                    strokeDasharray={idx === 2 ? '3 3' : undefined}
                  />
                </g>
              ))}

              {/* Center target guide */}
              <line
                x1="160"
                y1="14"
                x2="160"
                y2="136"
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="1"
                strokeDasharray="4 4"
              />

              {/* Red wave curve */}
              <path
                d={waveform.redPath}
                fill="none"
                stroke="#dc2626"
                strokeWidth="1.75"
                strokeOpacity="0.7"
                strokeDasharray="5 3"
              />

              {/* Blue W-shape primary wave (switches to amber/red when out of spec) */}
              <path
                d={waveform.bluePath}
                fill="none"
                stroke={strokeColor}
                strokeWidth="2.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Peak center indicator dot */}
              <circle
                cx={waveform.centerX}
                cy={waveform.centerY}
                r="4.5"
                fill={strokeColor}
              />

              {/* Axis labels */}
              <text
                x="16"
                y="144"
                className="fill-[#556378] dark:fill-[#94a3b8] text-[9px] font-mono-tech"
              >
                {seriesMode === 'BF' ? `L=${bfLeft}` : `Đầu ${startPixel}`}
              </text>
              <text
                x="160"
                y="12"
                textAnchor="middle"
                className="fill-[#556378] dark:fill-[#94a3b8] text-[9px] font-mono-tech"
              >
                {seriesMode === 'BF' ? 'Tâm 2 nhánh BF' : `Tổng ${evaluation.pixelSum}/1024`}
              </text>
              <text
                x="304"
                y="144"
                textAnchor="end"
                className="fill-[#556378] dark:fill-[#94a3b8] text-[9px] font-mono-tech"
              >
                {seriesMode === 'BF' ? `R=${bfRight}` : `Cuối ${endPixel}`}
              </text>
            </svg>

            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#556378] dark:text-[#94a3b8] tabular-nums">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: strokeColor }}
                  />
                  <span>Sóng Xanh (W)</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#dc2626]" />
                  <span>Sóng Đỏ: {redWave}</span>
                </span>
              </div>
              <span>{evaluation.status === 'stable' ? 'Đỉnh giữa đạt chuẩn' : 'Cần cân lại tâm'}</span>
            </div>
          </div>

          <div className="px-4 py-3 border-t border-slate-100 dark:border-slate-800 text-[12.5px] text-[#556378] dark:text-[#94a3b8] leading-relaxed">
            {evaluation.guidance}
          </div>
        </div>

        {/* Series Switch + Parameter Controls */}
        <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-4 space-y-4">
          {/* Toggle RC / BS <-> BF */}
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[13px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                Chế độ dòng máy quang học
              </p>
              <p className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
                {seriesMode === 'RC_BS'
                  ? 'RC / BS · Điểm đầu (25–35) + Điểm cuối (989–999) = 1024'
                  : 'BF · Cân tâm 2 nhánh độc lập L=512 · R=513'}
              </p>
            </div>
            <div
              role="group"
              aria-label="Chọn dòng máy RC BS hoặc BF"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#f5f7fa] dark:bg-[#0b1120] border border-[#e5e9f0] dark:border-[#223047] shrink-0"
            >
              <button
                type="button"
                onClick={() => setSeriesMode('RC_BS')}
                className={`min-h-[36px] px-3 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors ${
                  seriesMode === 'RC_BS'
                    ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                    : 'text-[#556378] dark:text-[#94a3b8]'
                }`}
              >
                RC / BS
              </button>
              <button
                type="button"
                onClick={() => setSeriesMode('BF')}
                className={`min-h-[36px] px-3 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors ${
                  seriesMode === 'BF'
                    ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                    : 'text-[#556378] dark:text-[#94a3b8]'
                }`}
              >
                BF (L/R)
              </button>
            </div>
          </div>

          {/* Red Wave Slider & Preset Milestones (64, 96, 128, 160, 192) */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="optical-red-wave"
                className="text-[13px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]"
              >
                Sóng đỏ (mốc chuẩn)
              </label>
              <input
                id="optical-red-wave"
                type="number"
                min={32}
                max={224}
                value={redWave}
                onChange={(e) => setRedWave(Number(e.target.value) || 64)}
                className="w-20 min-h-[36px] rounded-lg border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-2.5 text-right font-mono-tech text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]"
              />
            </div>

            <input
              type="range"
              aria-label="Thanh kéo Sóng đỏ"
              min={64}
              max={192}
              step={1}
              value={Math.max(64, Math.min(192, redWave))}
              onChange={(e) => setRedWave(Number(e.target.value))}
              className="w-full accent-[#0056b3]"
            />

            <div className="grid grid-cols-5 gap-1.5">
              {RED_WAVE_PRESETS.map((preset) => {
                const active = redWave === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setRedWave(preset)}
                    className={`min-h-[40px] rounded-xl font-mono-tech text-[13px] font-semibold border transition-colors active:scale-[0.98] ${
                      active
                        ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-[#f1f5f9] dark:text-[#0f172a] dark:border-[#f1f5f9]'
                        : 'bg-[#f5f7fa] dark:bg-[#0b1120] border-[#e5e9f0] dark:border-[#223047] text-[#0f172a] dark:text-[#f1f5f9]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pixel Inputs: RC/BS vs BF */}
          {seriesMode === 'RC_BS' ? (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                <label className="block">
                  <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                    Điểm đầu (25–35)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={startPixel}
                    onChange={(e) => setStartPixel(Number(e.target.value) || 0)}
                    className="mt-1 w-full min-h-[48px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 font-mono-tech text-[15px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
                  />
                </label>

                <label className="block">
                  <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                    Điểm cuối (989–999)
                  </span>
                  <input
                    type="number"
                    min={900}
                    max={1024}
                    value={endPixel}
                    onChange={(e) => setEndPixel(Number(e.target.value) || 0)}
                    className="mt-1 w-full min-h-[48px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 font-mono-tech text-[15px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
                  />
                </label>

                <div className="block">
                  <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                    Tổng (= 1024)
                  </span>
                  <div
                    className={`mt-1 min-h-[48px] rounded-xl border px-3 flex items-center justify-between font-mono-tech text-[15px] font-bold ${
                      evaluation.pixelSum === OPTICAL_SPECS.targetSum
                        ? 'border-emerald-200 bg-emerald-50 text-[#059669] dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-400'
                        : 'border-amber-200 bg-amber-50 text-[#d97706] dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-400'
                    }`}
                  >
                    <span>{evaluation.pixelSum}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-3">
              <label className="block">
                <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                  Kênh Trái L (chuẩn 512)
                </span>
                <input
                  type="number"
                  min={480}
                  max={540}
                  value={bfLeft}
                  onChange={(e) => setBfLeft(Number(e.target.value) || 0)}
                  className="mt-1 w-full min-h-[48px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 font-mono-tech text-[15px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
                />
              </label>

              <label className="block">
                <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                  Kênh Phải R (chuẩn 513)
                </span>
                <input
                  type="number"
                  min={480}
                  max={540}
                  value={bfRight}
                  onChange={(e) => setBfRight(Number(e.target.value) || 0)}
                  className="mt-1 w-full min-h-[48px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 font-mono-tech text-[15px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
                />
              </label>
            </div>
          )}
        </div>
      </div>

      {/* Right: 5-step Sóng đầu -> Sửa đổi Guide + Single Primary CTA */}
      <div className="lg:col-span-5 space-y-4">
        <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
              5 bước chỉnh Sóng đầu → Sửa đổi
            </h2>
            <p className="mt-0.5 text-[12px] text-[#556378] dark:text-[#94a3b8]">
              Quy trình nhanh cho kỹ thuật viên tại xưởng
            </p>
          </div>
          <ol className="divide-y divide-slate-100 dark:divide-slate-800">
            {OPTICAL_FIVE_STEPS.map((step, index) => (
              <li
                key={index}
                className="px-4 py-3 flex items-start gap-3 text-[13px] leading-relaxed text-[#0f172a] dark:text-[#e2e8f0]"
              >
                <span className="font-mono-tech text-[12px] font-semibold text-[#0056b3] dark:text-blue-400 mt-0.5 shrink-0">
                  0{index + 1}.
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Single Dominant Brand Blue CTA */}
        <button
          type="button"
          onClick={() =>
            onSendToBase(
              buildOpticalBaseSummary(evalInput),
              seriesMode === 'BF' ? 'BF1200CJ-2FX' : defaultMachineCode,
            )
          }
          className="w-full min-h-[48px] px-4 rounded-xl bg-[#0056b3] hover:bg-[#004494] dark:bg-[#1d6fd1] dark:hover:bg-[#2c7ee0] text-[14px] font-semibold text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          <Send size={17} strokeWidth={1.75} />
          <span>Gửi kết quả sang Base.vn</span>
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * TAB 2: EjectorMapTab (Bản đồ Súng hơi)
 * ========================================================================== */
export interface EjectorMapTabProps {
  defaultMachineCode: string;
  partsLogs: EjectorPartsLogEntry[];
  onLogEjectorParts: (entry: Omit<EjectorPartsLogEntry, 'id' | 'timestamp'>) => void;
}

export function EjectorMapTab({
  defaultMachineCode,
  partsLogs,
  onLogEjectorParts,
}: EjectorMapTabProps) {
  const [layoutMode, setLayoutMode] = useState<EjectorLayoutMode>('linear');
  const [cloggedSet, setCloggedSet] = useState<number[]>([3]);
  const [machineCode, setMachineCode] = useState(defaultMachineCode);
  const [note, setNote] = useState('');

  const { topRow, bottomRow } = useMemo(
    () => getEjectorNumberOrder(layoutMode),
    [layoutMode],
  );

  const toggleNozzle = (num: number) => {
    setCloggedSet((prev) =>
      prev.includes(num)
        ? prev.filter((item) => item !== num)
        : [...prev, num].sort((a, b) => a - b),
    );
  };

  const handleSaveLog = () => {
    if (cloggedSet.length === 0) return;
    onLogEjectorParts({
      layoutMode,
      machineCode: machineCode.trim() || defaultMachineCode,
      cloggedNozzles: cloggedSet,
      note:
        note.trim() ||
        'Kẹt/nghẹt lỗ súng, cần vệ sinh khí sạch hoặc thay cuộn van.',
    });
    setNote('');
  };

  const renderNozzleButton = (num: number) => {
    const isClogged = cloggedSet.includes(num);
    return (
      <button
        key={num}
        type="button"
        onClick={() => toggleNozzle(num)}
        aria-pressed={isClogged}
        aria-label={`Súng số ${num} — ${isClogged ? 'Đang đánh dấu kẹt/nghẹt' : 'Bình thường'}`}
        className={`min-h-[60px] rounded-xl border flex flex-col items-center justify-center gap-1 active:scale-[0.97] transition-all ${
          isClogged
            ? 'border-[#dc2626] bg-red-50 text-[#dc2626] dark:border-red-500/70 dark:bg-red-950/40 dark:text-red-300'
            : 'border-[#e5e9f0] bg-[#f8fafc] text-[#0f172a] hover:border-slate-300 dark:border-[#223047] dark:bg-[#0b1120] dark:text-[#f1f5f9]'
        }`}
      >
        <span className="font-mono-tech text-[16px] font-bold leading-none">
          {num}
        </span>
        <span className="text-[11px] font-semibold leading-none">
          {isClogged ? 'Kẹt' : 'Đạt'}
        </span>
      </button>
    );
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Interactive 1-8 Manifold Map */}
      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[15px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                Sơ đồ đánh số súng hơi (1–8)
              </h2>
              <p className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
                Chạm trực tiếp vào số súng để đánh dấu lỗ bị kẹt hoặc nghẹt khí
              </p>
            </div>

            <div
              role="group"
              aria-label="Chuyển kiểu đánh số súng thẳng hoặc chữ U"
              className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#f5f7fa] dark:bg-[#0b1120] border border-[#e5e9f0] dark:border-[#223047]"
            >
              <button
                type="button"
                onClick={() => setLayoutMode('linear')}
                className={`min-h-[36px] px-3 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors ${
                  layoutMode === 'linear'
                    ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                    : 'text-[#556378] dark:text-[#94a3b8]'
                }`}
              >
                Dạng Thẳng
              </button>
              <button
                type="button"
                onClick={() => setLayoutMode('u_shape')}
                className={`min-h-[36px] px-3 rounded-lg text-[12px] font-semibold whitespace-nowrap transition-colors ${
                  layoutMode === 'u_shape'
                    ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                    : 'text-[#556378] dark:text-[#94a3b8]'
                }`}
              >
                Dạng Chữ U
              </button>
            </div>
          </div>

          {/* Interactive Nozzle Board */}
          <div className="rounded-xl bg-[#f5f7fa] dark:bg-[#0b1120] border border-[#e5e9f0] dark:border-[#223047] p-3.5 space-y-3">
            <div className="flex items-start sm:items-center justify-between gap-2.5 text-[12px] text-[#556378] dark:text-[#94a3b8]">
              <span className="inline-flex items-start sm:items-center gap-1.5 font-medium min-w-0">
                <Wind size={14} strokeWidth={1.75} className="mt-0.5 sm:mt-0 shrink-0" />
                <span>
                  {layoutMode === 'linear'
                    ? 'Trình tự thẳng: 1 → 8 (Trái sang Phải)'
                    : 'Trình tự chữ U: Hàng trên 1 → 4 · Vòng dưới 5 → 8'}
                </span>
              </span>
              <span className="font-mono-tech font-semibold text-[#dc2626] dark:text-red-400 whitespace-nowrap shrink-0">
                {cloggedSet.length}/8 kẹt
              </span>
            </div>

            {layoutMode === 'linear' ? (
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {topRow.map((num) => renderNozzleButton(num))}
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-4 gap-2">
                  {topRow.map((num) => renderNozzleButton(num))}
                </div>
                <div className="flex items-center justify-end pr-4 text-[11px] font-mono-tech text-[#556378] dark:text-[#94a3b8]">
                  <span>4 ↓ 5 (vòng chữ U)</span>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {bottomRow.map((num) => renderNozzleButton(num))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Log Form */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <label className="block">
              <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                Model máy hiện trường
              </span>
              <input
                type="text"
                value={machineCode}
                onChange={(e) => setMachineCode(e.target.value)}
                placeholder="VD: P-LQL5 / RC5"
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 text-[14px] text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
              />
            </label>
            <label className="block">
              <span className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                Ghi chú tình trạng lỗ súng
              </span>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Xì khí liên tục, cần thay van"
                className="mt-1 w-full min-h-[44px] rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-[#f5f7fa] dark:bg-[#0b1120] px-3 text-[14px] text-[#0f172a] dark:text-[#f1f5f9] focus:outline-none focus:border-[#0056b3]"
              />
            </label>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setCloggedSet([])}
              disabled={cloggedSet.length === 0}
              className="min-h-[48px] px-4 rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-white dark:bg-[#19243a] text-[13px] font-semibold text-[#556378] dark:text-[#94a3b8] disabled:opacity-50 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              Bỏ chọn
            </button>

            <button
              type="button"
              onClick={handleSaveLog}
              disabled={cloggedSet.length === 0}
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#0056b3] hover:bg-[#004494] dark:bg-[#1d6fd1] dark:hover:bg-[#2c7ee0] text-[14px] font-semibold text-white disabled:opacity-50 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Plus size={17} strokeWidth={2} />
              <span>
                {cloggedSet.length > 0
                  ? `Ghi nhật ký linh kiện (Súng ${cloggedSet.join(', ')})`
                  : 'Chọn ít nhất 1 lỗ súng bị kẹt'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Right: Grouped Inset List of Parts Logs */}
      <div className="lg:col-span-5">
        <div className="mb-2 flex items-center justify-between px-1">
          <h2 className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
            Nhật ký linh kiện súng hơi
          </h2>
          <span className="text-[12px] text-[#556378] dark:text-[#94a3b8] tabular-nums">
            {partsLogs.length} ghi nhận
          </span>
        </div>

        {partsLogs.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-6 text-center text-[13px] text-[#556378] dark:text-[#94a3b8]">
            Chưa có ghi nhận lỗ súng kẹt nào trong ca làm việc này.
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {partsLogs.map((log) => (
              <div key={log.id} className="px-4 py-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2 text-[12px] tabular-nums">
                  <span className="font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                    {log.machineCode} ·{' '}
                    {log.layoutMode === 'linear' ? 'Dạng Thẳng' : 'Dạng Chữ U'}
                  </span>
                  <span className="text-[#556378] dark:text-[#94a3b8]">
                    {log.timestamp}
                  </span>
                </div>
                <p className="font-mono-tech text-[13px] font-semibold text-[#dc2626] dark:text-red-400">
                  Lỗ kẹt/nghẹt: Súng #{log.cloggedNozzles.join(', #')}
                </p>
                <p className="text-[13px] text-[#556378] dark:text-[#94a3b8] leading-snug">
                  {log.note}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * TAB 3: ElectricalTroubleshootTab (Sơ đồ điện & Cây bắt bệnh)
 * ========================================================================== */
export interface ElectricalTroubleshootTabProps {
  onOpenBaseIncident: (block: ElectricalBlockSpec) => void;
}

export function ElectricalTroubleshootTab({
  onOpenBaseIncident,
}: ElectricalTroubleshootTabProps) {
  const [selectedId, setSelectedId] = useState<ElectricalBlockId>('psu_24_48');

  const activeBlock = useMemo(
    () =>
      ELECTRICAL_BLOCKS.find((b) => b.id === selectedId) ?? ELECTRICAL_BLOCKS[0],
    [selectedId],
  );

  const svgNodeStyle = (id: ElectricalBlockId) => {
    const active = selectedId === id;
    return {
      rectClass: active
        ? 'fill-[#0056b3] dark:fill-[#1d6fd1] stroke-[#0056b3] dark:stroke-[#60a5fa]'
        : 'fill-white dark:fill-[#131c2e] stroke-[#cbd5e1] dark:stroke-[#334155]',
      titleClass: active
        ? 'fill-white font-semibold'
        : 'fill-[#0f172a] dark:fill-[#f1f5f9] font-semibold',
      subClass: active
        ? 'fill-white/85'
        : 'fill-[#556378] dark:fill-[#94a3b8]',
    };
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Interactive SVG Electrical Block Schematic + Touch List */}
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                Sơ đồ khối tủ điện tương tác
              </h2>
              <p className="text-[12px] text-[#556378] dark:text-[#94a3b8]">
                Chạm trực tiếp từng khối để xem điện áp &amp; cây bắt bệnh
              </p>
            </div>
            <Zap size={18} strokeWidth={1.75} className="text-[#0056b3] dark:text-blue-400 shrink-0" />
          </div>

          <div className="p-3.5 bg-[#f8fafc] dark:bg-[#0b1120]">
            <svg
              viewBox="0 0 340 246"
              role="img"
              aria-label="Sơ đồ khối tủ điện máy tách màu Hợp Phát"
              className="w-full h-auto block"
            >
              {/* Bus lines */}
              <path
                d="M 170 54 L 170 78 M 88 78 L 252 78 M 88 78 L 88 94 M 252 78 L 252 94 M 88 152 L 88 176 M 252 152 L 252 176"
                fill="none"
                className="stroke-slate-300 dark:stroke-slate-700"
                strokeWidth="2"
              />
              {/* Bus voltage callouts */}
              <text
                x="128"
                y="72"
                textAnchor="middle"
                className="fill-[#556378] dark:fill-[#94a3b8] text-[9px] font-mono-tech"
              >
                +48V DC
              </text>
              <text
                x="212"
                y="72"
                textAnchor="middle"
                className="fill-[#556378] dark:fill-[#94a3b8] text-[9px] font-mono-tech"
              >
                +24V DC
              </text>

              {/* Node 1: PSU +24V / +48V */}
              <g
                onClick={() => setSelectedId('psu_24_48')}
                className="cursor-pointer"
              >
                <rect
                  x="75"
                  y="10"
                  width="190"
                  height="44"
                  rx="10"
                  strokeWidth="1.5"
                  className={svgNodeStyle('psu_24_48').rectClass}
                />
                <text
                  x="170"
                  y="29"
                  textAnchor="middle"
                  className={`text-[11px] ${svgNodeStyle('psu_24_48').titleClass}`}
                >
                  Nguồn +24V / +48V
                </text>
                <text
                  x="170"
                  y="44"
                  textAnchor="middle"
                  className={`text-[9px] font-mono-tech ${svgNodeStyle('psu_24_48').subClass}`}
                >
                  Cấp nguồn tổng &amp; tiếp địa
                </text>
              </g>

              {/* Node 2: Ejector Board JZDCF64QDB-01A */}
              <g
                onClick={() => setSelectedId('ejector_board')}
                className="cursor-pointer"
              >
                <rect
                  x="12"
                  y="94"
                  width="152"
                  height="58"
                  rx="10"
                  strokeWidth="1.5"
                  className={svgNodeStyle('ejector_board').rectClass}
                />
                <text
                  x="88"
                  y="118"
                  textAnchor="middle"
                  className={`text-[10.5px] ${svgNodeStyle('ejector_board').titleClass}`}
                >
                  Mạch súng hơi
                </text>
                <text
                  x="88"
                  y="135"
                  textAnchor="middle"
                  className={`text-[9px] font-mono-tech ${svgNodeStyle('ejector_board').subClass}`}
                >
                  JZDCF64QDB-01A
                </text>
              </g>

              {/* Node 3: Relay K4 Wiper */}
              <g
                onClick={() => setSelectedId('relay_k4_wiper')}
                className="cursor-pointer"
              >
                <rect
                  x="176"
                  y="94"
                  width="152"
                  height="58"
                  rx="10"
                  strokeWidth="1.5"
                  className={svgNodeStyle('relay_k4_wiper').rectClass}
                />
                <text
                  x="252"
                  y="118"
                  textAnchor="middle"
                  className={`text-[10.5px] ${svgNodeStyle('relay_k4_wiper').titleClass}`}
                >
                  Relay K4 Lau kính
                </text>
                <text
                  x="252"
                  y="135"
                  textAnchor="middle"
                  className={`text-[9px] font-mono-tech ${svgNodeStyle('relay_k4_wiper').subClass}`}
                >
                  Cuộn hút 24V DC
                </text>
              </g>

              {/* Node 4: Inovance Inverter */}
              <g
                onClick={() => setSelectedId('inverter_inovance')}
                className="cursor-pointer"
              >
                <rect
                  x="12"
                  y="176"
                  width="152"
                  height="58"
                  rx="10"
                  strokeWidth="1.5"
                  className={svgNodeStyle('inverter_inovance').rectClass}
                />
                <text
                  x="88"
                  y="200"
                  textAnchor="middle"
                  className={`text-[10.5px] ${svgNodeStyle('inverter_inovance').titleClass}`}
                >
                  Biến tần Inovance
                </text>
                <text
                  x="88"
                  y="217"
                  textAnchor="middle"
                  className={`text-[9px] font-mono-tech ${svgNodeStyle('inverter_inovance').subClass}`}
                >
                  Điều tốc băng tải / rung
                </text>
              </g>

              {/* Node 5: Pressure Sensor >= 0.4 MPa */}
              <g
                onClick={() => setSelectedId('pressure_sensor')}
                className="cursor-pointer"
              >
                <rect
                  x="176"
                  y="176"
                  width="152"
                  height="58"
                  rx="10"
                  strokeWidth="1.5"
                  className={svgNodeStyle('pressure_sensor').rectClass}
                />
                <text
                  x="252"
                  y="200"
                  textAnchor="middle"
                  className={`text-[10.5px] ${svgNodeStyle('pressure_sensor').titleClass}`}
                >
                  Cảm biến áp suất
                </text>
                <text
                  x="252"
                  y="217"
                  textAnchor="middle"
                  className={`text-[9px] font-mono-tech ${svgNodeStyle('pressure_sensor').subClass}`}
                >
                  Ngưỡng &gt;= 0,4 MPa
                </text>
              </g>
            </svg>
          </div>

          {/* Accessible 48px Touch Selector List for One-Handed Operation */}
          <div className="border-t border-slate-100 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800">
            {ELECTRICAL_BLOCKS.map((block) => {
              const active = block.id === selectedId;
              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => setSelectedId(block.id)}
                  aria-current={active ? 'true' : undefined}
                  className={`w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-2 text-left transition-colors ${
                    active
                      ? 'bg-[#0056b3]/[0.07] text-[#0056b3] dark:bg-[#1d6fd1]/15 dark:text-blue-300 font-semibold'
                      : 'text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-50 dark:hover:bg-slate-800/50 font-medium'
                  }`}
                >
                  <span className="text-[13.5px] truncate">{block.shortLabel}</span>
                  <ChevronRight size={16} strokeWidth={1.75} className="shrink-0 opacity-70" />
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right: Selected Block Specs, Fault Tree & Grounding/Pneumatic Safety Warning */}
      <div className="lg:col-span-6 space-y-4">
        <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] overflow-hidden">
          <div className="px-4 py-4 border-b border-slate-100 dark:border-slate-800 space-y-1.5">
            <div className="flex items-center gap-2 text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
              {activeBlock.id === 'pressure_sensor' ? (
                <Gauge size={14} strokeWidth={1.75} />
              ) : activeBlock.id === 'ejector_board' ? (
                <Cpu size={14} strokeWidth={1.75} />
              ) : (
                <Activity size={14} strokeWidth={1.75} />
              )}
              <span>Thông số khối tủ điện</span>
            </div>
            <h3 className="text-[16px] font-bold text-[#0f172a] dark:text-[#f1f5f9]">
              {activeBlock.title}
            </h3>
            <p className="font-mono-tech text-[13px] font-semibold text-[#0056b3] dark:text-blue-400">
              {activeBlock.nominalRating}
            </p>
            <p className="text-[12.5px] text-[#556378] dark:text-[#94a3b8]">
              {activeBlock.statusNote}
            </p>
          </div>

          <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 space-y-2.5">
            <p className="text-[13px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] flex items-center gap-2">
              <Wrench size={15} strokeWidth={1.75} className="text-[#556378] dark:text-[#94a3b8]" />
              <span>Lỗi thường gặp &amp; điểm kiểm tra</span>
            </p>
            <ul className="space-y-2">
              {activeBlock.commonFaults.map((fault, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[#0f172a] dark:text-[#e2e8f0]"
                >
                  <CheckCircle2
                    size={15}
                    strokeWidth={1.75}
                    className="mt-1 shrink-0 text-[#059669] dark:text-emerald-400"
                  />
                  <span>{fault}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Grounding & Pneumatic Safety Warning */}
          <div className="px-4 py-3.5 bg-red-50/70 dark:bg-red-950/25 flex items-start gap-3">
            <ShieldAlert
              size={19}
              strokeWidth={1.75}
              className="mt-0.5 shrink-0 text-[#dc2626] dark:text-red-400"
            />
            <div className="space-y-0.5">
              <p className="text-[13px] font-semibold text-[#dc2626] dark:text-red-400 flex items-center gap-1.5">
                <AlertTriangle size={14} strokeWidth={2} />
                <span>Cảnh báo an toàn tiếp địa &amp; khí nén</span>
              </p>
              <p className="text-[12.5px] leading-relaxed text-[#0f172a] dark:text-slate-200">
                {activeBlock.safetyWarning}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenBaseIncident(activeBlock)}
          className="w-full min-h-[48px] px-4 rounded-xl bg-[#0056b3] hover:bg-[#004494] dark:bg-[#1d6fd1] dark:hover:bg-[#2c7ee0] text-[14px] font-semibold text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2"
        >
          <Send size={17} strokeWidth={1.75} />
          <span>Mở phiếu Khắc phục sự cố Base.vn</span>
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * MAIN CONTAINER: FieldLabView
 * ========================================================================== */
export function FieldLabView({
  defaultMachineCode = 'P-LQL5',
  initialTab = 'optical',
  partsLogs,
  onSendOpticalToBase,
  onLogEjectorParts,
  onOpenElectricalIncidentBase,
}: FieldLabViewProps) {
  const [activeTab, setActiveTab] = useState<FieldLabTabId>(initialTab);

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
          Phòng thực hành hiện trường · Quang học, Súng hơi &amp; Tủ điện
        </p>
        <h1 className="mt-0.5 text-[22px] font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
          Field Lab — Canh chỉnh Chuyên sâu
        </h1>
      </div>

      {/* 3-Tab Segmented Switch */}
      <div
        role="tablist"
        aria-label="Các công cụ Field Lab"
        className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047]"
      >
        {LAB_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[42px] px-2 rounded-lg text-[12.5px] sm:text-[13px] font-semibold whitespace-nowrap truncate transition-colors ${
                active
                  ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                  : 'text-[#556378] dark:text-[#94a3b8] hover:text-[#0f172a] dark:hover:text-[#f1f5f9]'
              }`}
            >
              <span className="sm:hidden">{tab.shortLabel}</span>
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'optical' && (
        <OpticalLabTab
          defaultMachineCode={defaultMachineCode}
          onSendToBase={onSendOpticalToBase}
        />
      )}

      {activeTab === 'ejector' && (
        <EjectorMapTab
          defaultMachineCode={defaultMachineCode}
          partsLogs={partsLogs}
          onLogEjectorParts={onLogEjectorParts}
        />
      )}

      {activeTab === 'electrical' && (
        <ElectricalTroubleshootTab
          onOpenBaseIncident={onOpenElectricalIncidentBase}
        />
      )}
    </div>
  );
}
