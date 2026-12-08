import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Gauge,
  QrCode,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import type { RecentMachineRecord } from '../types/techops';
import { evaluateFieldInfrastructure } from '../utils/techopsRules';

export interface CalibrationToolsViewProps {
  recentMachines: RecentMachineRecord[];
  initialFocus?: 'infrastructure' | 'qr';
  onOpenMachinePassport: (record: RecentMachineRecord) => void;
  onSaveCalibrationLog: (summaryText: string) => void;
}

export function CalibrationToolsView({
  recentMachines,
  initialFocus = 'infrastructure',
  onOpenMachinePassport,
  onSaveCalibrationLog,
}: CalibrationToolsViewProps) {
  const [mode, setMode] = useState<'infrastructure' | 'qr'>(initialFocus);
  const [supplyPressure, setSupplyPressure] = useState(0.7);
  const [operatingPressure, setOperatingPressure] = useState(0.32);
  const [xrayLeakage, setXrayLeakage] = useState(0.24);
  const [sorterUnits, setSorterUnits] = useState(1);

  const evaluation = useMemo(
    () =>
      evaluateFieldInfrastructure({
        supplyPressureMpa: supplyPressure,
        operatingPressureMpa: operatingPressure,
        xrayLeakageUSvPerHour: xrayLeakage,
        sorterUnits,
      }),
    [supplyPressure, operatingPressure, xrayLeakage, sorterUnits],
  );

  const badgeTone = (status: 'stable' | 'warning' | 'urgent') => {
    if (status === 'urgent') return 'text-[#dc2626] dark:text-red-400';
    if (status === 'warning') return 'text-[#d97706] dark:text-amber-400';
    return 'text-[#059669] dark:text-emerald-400';
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
          Công cụ hiện trường · ACOMP &amp; X-Ray
        </p>
        <h1 className="mt-0.5 text-[22px] font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
          Canh chỉnh &amp; Tính Hạ Tầng
        </h1>
      </div>

      {/* Mode Switch */}
      <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047]">
        <button
          type="button"
          onClick={() => setMode('infrastructure')}
          className={`min-h-[42px] rounded-lg text-[13px] font-semibold transition-colors ${
            mode === 'infrastructure'
              ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
              : 'text-[#556378] dark:text-[#94a3b8]'
          }`}
        >
          Tính Hạ Tầng &amp; Áp suất
        </button>
        <button
          type="button"
          onClick={() => setMode('qr')}
          className={`min-h-[42px] rounded-lg text-[13px] font-semibold transition-colors ${
            mode === 'qr'
              ? 'bg-[#0f172a] text-white dark:bg-[#f1f5f9] dark:text-[#0f172a]'
              : 'text-[#556378] dark:text-[#94a3b8]'
          }`}
        >
          Quét QR Hộ chiếu Máy
        </button>
      </div>

      {mode === 'qr' ? (
        <div className="space-y-4">
          <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-5 text-center space-y-3">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0056b3]/10 text-[#0056b3] dark:bg-[#1d6fd1]/20 dark:text-blue-400">
              <QrCode size={28} strokeWidth={1.75} />
            </div>
            <div>
              <h2 className="text-[16px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                Hộ chiếu thiết bị Hợp Phát
              </h2>
              <p className="mt-1 text-[13px] text-[#556378] dark:text-[#94a3b8] max-w-md mx-auto">
                Trên bản Android Capacitor APK, camera sẽ quét trực tiếp tem QR dán trên tủ điện. Chọn nhanh một serial bên dưới để mở hồ sơ máy.
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {recentMachines.map((record) => (
              <button
                key={record.id}
                type="button"
                onClick={() => onOpenMachinePassport(record)}
                className="w-full min-h-[64px] px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="font-mono-tech text-[13px] font-semibold text-[#0056b3] dark:text-blue-400">
                    {record.serialNo}
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] truncate">
                    {record.machineCode} · {record.customerName}
                  </p>
                  <p className="text-[12px] text-[#556378] dark:text-[#94a3b8] truncate">
                    {record.location} · Bảo trì kế tiếp {record.nextDueDate}
                  </p>
                </div>
                <ChevronRight size={18} strokeWidth={1.75} className="shrink-0 text-slate-400" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Measurement Inputs */}
          <div className="lg:col-span-6 rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-4 space-y-4">
            <h2 className="text-[15px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
              Thông số đo tại hiện trường
            </h2>

            <div className="space-y-3.5">
              <label className="block">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-[#0f172a] dark:text-[#f1f5f9]">
                    Áp suất khí nguồn ACOMP (MPa)
                  </span>
                  <span className="font-mono-tech font-semibold text-[#0056b3] dark:text-blue-400">
                    {supplyPressure.toFixed(2)} MPa
                  </span>
                </div>
                <input
                  type="range"
                  min={0.4}
                  max={1.0}
                  step={0.02}
                  value={supplyPressure}
                  onChange={(e) => setSupplyPressure(Number(e.target.value))}
                  className="mt-2 w-full accent-[#0056b3]"
                />
                <p className={`mt-1 text-[12px] font-medium ${badgeTone(evaluation.supplyStatus)}`}>
                  {evaluation.supplyMessage}
                </p>
              </label>

              <label className="block pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-[#0f172a] dark:text-[#f1f5f9]">
                    Áp suất vận hành tách màu (MPa)
                  </span>
                  <span className="font-mono-tech font-semibold text-[#0056b3] dark:text-blue-400">
                    {operatingPressure.toFixed(2)} MPa
                  </span>
                </div>
                <input
                  type="range"
                  min={0.15}
                  max={0.55}
                  step={0.01}
                  value={operatingPressure}
                  onChange={(e) => setOperatingPressure(Number(e.target.value))}
                  className="mt-2 w-full accent-[#0056b3]"
                />
                <p className={`mt-1 text-[12px] font-medium ${badgeTone(evaluation.operatingStatus)}`}>
                  {evaluation.operatingMessage}
                </p>
              </label>

              <label className="block pt-2 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between text-[13px]">
                  <span className="font-medium text-[#0f172a] dark:text-[#f1f5f9]">
                    Đo rò rỉ bức xạ X-Ray (µSv/h)
                  </span>
                  <span className="font-mono-tech font-semibold text-[#0056b3] dark:text-blue-400">
                    {xrayLeakage.toFixed(2)} µSv/h
                  </span>
                </div>
                <input
                  type="range"
                  min={0.05}
                  max={0.75}
                  step={0.01}
                  value={xrayLeakage}
                  onChange={(e) => setXrayLeakage(Number(e.target.value))}
                  className="mt-2 w-full accent-[#0056b3]"
                />
                <p className={`mt-1 text-[12px] font-medium ${badgeTone(evaluation.xrayStatus)}`}>
                  {evaluation.xrayMessage}
                </p>
              </label>

              <label className="block pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[13px] font-medium text-[#0f172a] dark:text-[#f1f5f9]">
                  Số máy tách màu chạy đồng thời trên cùng tuyến khí
                </span>
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {[1, 2, 3, 4].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setSorterUnits(count)}
                      className={`min-h-[44px] rounded-xl font-mono-tech text-[14px] font-semibold border transition-colors ${
                        sorterUnits === count
                          ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-[#f1f5f9] dark:text-[#0f172a] dark:border-[#f1f5f9]'
                          : 'bg-[#f5f7fa] dark:bg-[#0b1120] border-[#e5e9f0] dark:border-[#223047] text-[#0f172a] dark:text-[#f1f5f9]'
                      }`}
                    >
                      {count} máy
                    </button>
                  ))}
                </div>
              </label>
            </div>
          </div>

          {/* Recommendations & Save Log */}
          <div className="lg:col-span-6 space-y-4">
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
              <div className="px-4 py-3.5 flex items-start gap-3">
                <Gauge size={19} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[#0056b3] dark:text-blue-400" />
                <div>
                  <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                    Đề xuất hệ thống khí nén ACOMP
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                    {evaluation.recommendedCompressor}
                  </p>
                </div>
              </div>

              <div className="px-4 py-3.5 flex items-start gap-3">
                <Zap size={19} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[#0056b3] dark:text-blue-400" />
                <div>
                  <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                    Đề xuất ổn áp &amp; tiếp địa nguồn
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                    {evaluation.recommendedStabilizer}
                  </p>
                </div>
              </div>

              <div className="px-4 py-3.5 flex items-start gap-3">
                {evaluation.xrayStatus === 'urgent' ? (
                  <ShieldAlert size={19} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[#dc2626]" />
                ) : (
                  <CheckCircle2 size={19} strokeWidth={1.75} className="mt-0.5 shrink-0 text-[#059669]" />
                )}
                <div>
                  <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                    Kiểm định an toàn bức xạ X-Ray
                  </p>
                  <p className="mt-0.5 text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] tabular-nums">
                    Giá trị đo: {xrayLeakage.toFixed(2)} µSv/h · Ngưỡng chuẩn &lt; 0,5 µSv/h
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onSaveCalibrationLog(
                  `Áp nguồn ${supplyPressure.toFixed(2)} MPa · Áp vận hành ${operatingPressure.toFixed(2)} MPa · X-Ray ${xrayLeakage.toFixed(2)} µSv/h (${sorterUnits} máy)`,
                )
              }
              className="w-full min-h-[48px] px-4 rounded-xl bg-[#0056b3] hover:bg-[#004494] dark:bg-[#1d6fd1] dark:hover:bg-[#2c7ee0] text-[14px] font-semibold text-white active:scale-[0.98] transition-all"
            >
              Lưu biên bản kiểm tra thông số
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
