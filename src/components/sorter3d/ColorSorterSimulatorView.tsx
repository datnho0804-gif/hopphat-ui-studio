import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CloudFog,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  BatchQualityId,
  CameraPresetId,
  HmiState,
  SlowMoRate,
  SorterKpiSnapshot,
  SorterModelId,
} from '../../types/sorter3d';
import {
  BATCH_IMPURITY_RATES,
  COMMODITY_PROFILES,
  createInitialHmiState,
  getPurityTone,
  SORTER_MACHINE_PRESETS,
  SORTER_MODEL_ORDER,
} from '../../utils/sorter3dModel';
import { SorterAudioEngine } from '../../services/sorterAudioEngine';
import { Sorter3DViewport } from './Sorter3DViewport';
import { HmiTouchscreen } from './HmiTouchscreen';

export interface ColorSorterSimulatorViewProps {
  initialModelId?: SorterModelId;
}

export function ColorSorterSimulatorView({
  initialModelId = 'AMD_RC5',
}: ColorSorterSimulatorViewProps) {
  const [hmi, setHmi] = useState<HmiState>(() =>
    createInitialHmiState(initialModelId),
  );
  const [batchQuality, setBatchQuality] = useState<BatchQualityId>('medium');
  const [xrayMode, setXrayMode] = useState(false);
  const [slowMo, setSlowMo] = useState<SlowMoRate>(1);
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>('overview');
  const [glassDustPct, setGlassDustPct] = useState(4);
  const [resetCounterToken, setResetCounterToken] = useState(0);

  // Web Audio API State
  const audioRef = useRef<SorterAudioEngine | null>(null);
  if (!audioRef.current) {
    audioRef.current = new SorterAudioEngine();
  }
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioVolume, setAudioVolume] = useState(0.55);

  const [kpi, setKpi] = useState<SorterKpiSnapshot>({
    purityPct: 99.4,
    carryoverPct: 1.6,
    defectRemovalPct: 97.2,
    fireRateHz: 24,
    pressureMpa: 0.692,
    glassDustPct: 4,
    throughputTph: 3.1,
    totalProcessed: 0,
  });

  useEffect(() => {
    const engine = audioRef.current;
    return () => {
      engine?.dispose();
    };
  }, []);

  const handleToggleAudio = () => {
    const next = !audioEnabled;
    setAudioEnabled(next);
    audioRef.current?.setEnabled(next);
    if (next) {
      audioRef.current?.playHmiBeep('confirm');
    }
  };

  const handleVolumeChange = (val: number) => {
    setAudioVolume(val);
    audioRef.current?.setVolume(val);
  };

  const handleSelectModel = (modelId: SorterModelId) => {
    audioRef.current?.playHmiBeep('confirm');
    setHmi(createInitialHmiState(modelId));
    setCameraPreset('overview');
    setGlassDustPct(4);
    setResetCounterToken((t) => t + 1);
  };

  const handleKpiUpdate = useCallback((snap: SorterKpiSnapshot) => {
    setKpi(snap);
    setGlassDustPct(snap.glassDustPct);
  }, []);

  const handleAddGlassDust = () => {
    audioRef.current?.playHmiBeep('alert');
    setGlassDustPct((prev) => Math.min(85, prev + 28));
  };

  const handleResetKpi = () => {
    audioRef.current?.playHmiBeep('tap');
    setResetCounterToken((t) => t + 1);
  };

  const activePreset = SORTER_MACHINE_PRESETS[hmi.modelId];
  const purityTone = getPurityTone(kpi.purityPct);

  const purityValueClass = useMemo(() => {
    if (purityTone === 'stable') return 'text-[#059669] dark:text-emerald-400';
    if (purityTone === 'warning') return 'text-[#d97706] dark:text-amber-400';
    return 'text-[#dc2626] dark:text-red-400';
  }, [purityTone]);

  return (
    <div className="space-y-4">
      {/* Top Model Selector Bar + Audio Controls */}
      <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] p-3 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <p className="text-[11.5px] font-medium text-[#556378] dark:text-[#94a3b8]">
              Mô phỏng 3D thời gian thực · Đồng bộ 2 chiều với HMI AMD 安美达
            </p>
            <h1 className="text-[18px] sm:text-[20px] font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
              Hệ thống Máy Tách Màu Công Nghiệp 3D &amp; HMI
            </h1>
          </div>

          {/* Procedural Web Audio Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleAudio}
              aria-pressed={audioEnabled}
              className={`min-h-[40px] px-3 rounded-xl text-[12.5px] font-semibold flex items-center gap-1.5 border whitespace-nowrap active:scale-[0.98] transition-colors ${
                audioEnabled
                  ? 'bg-[#0056B3] border-[#0056B3] text-white'
                  : 'bg-[#f5f7fa] dark:bg-[#0b1120] border-[#e5e9f0] dark:border-[#223047] text-[#0f172a] dark:text-[#f1f5f9]'
              }`}
            >
              {audioEnabled ? (
                <Volume2 size={16} strokeWidth={1.75} />
              ) : (
                <VolumeX size={16} strokeWidth={1.75} />
              )}
              <span>{audioEnabled ? 'Âm thanh: Bật' : 'Bật âm khí nén'}</span>
            </button>

            <input
              type="range"
              aria-label="Âm lượng hệ thống khí nén"
              min={0}
              max={1}
              step={0.05}
              value={audioVolume}
              disabled={!audioEnabled}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="w-20 sm:w-24 accent-[#0056B3] disabled:opacity-40"
            />
          </div>
        </div>

        {/* 6 Representative AMD Models Quick Switcher */}
        <div
          role="tablist"
          aria-label="Chọn 6 dòng máy tách màu AMD đại diện"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1.5"
        >
          {SORTER_MODEL_ORDER.map((mid) => {
            const m = SORTER_MACHINE_PRESETS[mid];
            const active = hmi.modelId === mid;
            return (
              <button
                key={mid}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectModel(mid)}
                className={`min-h-[48px] px-2.5 py-2 rounded-xl border text-left transition-all active:scale-[0.98] ${
                  active
                    ? 'bg-[#0B3B75] border-[#0B3B75] text-white'
                    : 'bg-[#f5f7fa] dark:bg-[#0b1120] border-[#e5e9f0] dark:border-[#223047] text-[#0f172a] dark:text-[#f1f5f9] hover:border-[#0056B3]'
                }`}
              >
                <p className="text-[12.5px] font-bold leading-tight truncate">
                  {m.code}
                </p>
                <p
                  className={`mt-0.5 text-[10.5px] leading-tight truncate ${
                    active ? 'text-blue-200' : 'text-[#556378] dark:text-[#94a3b8]'
                  }`}
                >
                  {m.architecture === 'belt'
                    ? 'Băng tải · ' + m.valveCount + ' van'
                    : m.isDualStage
                      ? '2 Tầng · ' + m.capacityLabel
                      : `${m.chuteCount} máng · ${m.capacityLabel}`}
                </p>
              </button>
            );
          })}
        </div>

        {/* Quick Commodity Strip for current model (e.g., Coffee <-> Rice on NY3-E, Testa <-> Plastic on BF1200) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800 text-[12px]">
          <span className="text-[#556378] dark:text-[#94a3b8]">
            {activePreset.subtitle}
          </span>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-[#556378] dark:text-[#94a3b8] font-medium">
              Nguyên liệu:
            </span>
            {activePreset.supportedCommodities.map((cid) => {
              const prof = COMMODITY_PROFILES[cid];
              const active = hmi.commodityId === cid;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => {
                    audioRef.current?.playHmiBeep('tap');
                    setHmi((prev) => ({
                      ...prev,
                      commodityId: cid,
                      recipeName: prof.recipeCode,
                    }));
                  }}
                  className={`min-h-[30px] px-2.5 rounded-lg text-[11.5px] font-semibold border transition-colors ${
                    active
                      ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                      : 'bg-white dark:bg-[#0b1120] border-[#e5e9f0] dark:border-[#223047] text-[#556378] dark:text-[#94a3b8]'
                  }`}
                >
                  {prof.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split-Screen Workspace: Left 60% (3D + KPI) | Right 40% (HMI Touchscreen) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* LEFT COLUMN (60% -> 7/12): 3D Viewport + Real-Time KPI & Test Bar */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <Sorter3DViewport
            hmi={hmi}
            batchQuality={batchQuality}
            xrayMode={xrayMode}
            slowMo={slowMo}
            cameraPreset={cameraPreset}
            glassDustPct={glassDustPct}
            resetCounterToken={resetCounterToken}
            audioEngine={audioRef.current}
            onSelectCameraPreset={(p) => {
              audioRef.current?.playHmiBeep('tap');
              setCameraPreset(p);
            }}
            onToggleXray={() => {
              audioRef.current?.playHmiBeep('tap');
              setXrayMode((x) => !x);
            }}
            onSelectSlowMo={(r) => {
              audioRef.current?.playHmiBeep('tap');
              setSlowMo(r);
            }}
            onKpiUpdate={handleKpiUpdate}
            onGlassDustChange={setGlassDustPct}
          />

          {/* Real-Time KPI Bar (Balanced 4 + 3 grid so every label & unit sits on 1 clean line) */}
          <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] overflow-hidden">
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-slate-800">
              <div className="px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#556378] dark:text-[#94a3b8] whitespace-nowrap">
                  Độ sạch Thành phẩm
                </p>
                <p className={`mt-0.5 font-mono-tech text-[17px] font-bold whitespace-nowrap ${purityValueClass}`}>
                  {kpi.purityPct.toFixed(1)}%
                </p>
              </div>
              <div className="px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#556378] dark:text-[#94a3b8] whitespace-nowrap">
                  Hao hụt hạt tốt
                </p>
                <p
                  className={`mt-0.5 font-mono-tech text-[17px] font-bold whitespace-nowrap ${
                    kpi.carryoverPct > 5
                      ? 'text-[#d97706] dark:text-amber-400'
                      : 'text-[#0f172a] dark:text-[#f1f5f9]'
                  }`}
                >
                  {kpi.carryoverPct.toFixed(1)}%
                </p>
              </div>
              <div className="px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#556378] dark:text-[#94a3b8] whitespace-nowrap">
                  Loại bỏ hạt lỗi
                </p>
                <p className="mt-0.5 font-mono-tech text-[17px] font-bold text-[#0056B3] dark:text-blue-400 whitespace-nowrap">
                  {kpi.defectRemovalPct.toFixed(1)}%
                </p>
              </div>
              <div className="px-3.5 py-2.5">
                <p className="text-[11px] font-medium text-[#556378] dark:text-[#94a3b8] whitespace-nowrap">
                  Năng suất chạy máy
                </p>
                <p className="mt-0.5 font-mono-tech text-[17px] font-bold text-[#0f172a] dark:text-[#f1f5f9] whitespace-nowrap">
                  {kpi.throughputTph.toFixed(2)} tấn/h
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 divide-x divide-slate-100 dark:divide-slate-800 border-t border-slate-100 dark:border-slate-800">
              <div className="px-3.5 py-2">
                <p className="text-[11px] font-medium text-[#556378] dark:text-[#94a3b8] whitespace-nowrap">
                  Tần suất bắn
                </p>
                <p className="mt-0.5 font-mono-tech text-[15px] font-bold text-[#0f172a] dark:text-[#f1f5f9] whitespace-nowrap">
                  {kpi.fireRateHz} Hz
                </p>
              </div>
              <div className="px-3.5 py-2">
                <p className="text-[11px] font-medium text-[#556378] dark:text-[#94a3b8] whitespace-nowrap">
                  Áp suất khí động
                </p>
                <p className="mt-0.5 font-mono-tech text-[15px] font-bold text-[#0f172a] dark:text-[#f1f5f9] whitespace-nowrap">
                  {kpi.pressureMpa.toFixed(3)} MPa
                </p>
              </div>
              <div className="px-3.5 py-2">
                <p className="text-[11px] font-medium text-[#556378] dark:text-[#94a3b8] whitespace-nowrap">
                  Độ bụi kính
                </p>
                <p
                  className={`mt-0.5 font-mono-tech text-[15px] font-bold whitespace-nowrap ${
                    glassDustPct >= 30
                      ? 'text-[#d97706] dark:text-amber-400'
                      : 'text-[#0f172a] dark:text-[#f1f5f9]'
                  }`}
                >
                  {Math.round(glassDustPct)}%
                </p>
              </div>
            </div>

            {/* Quick Test Controls Row */}
            <div className="px-3 py-2.5 bg-[#f8fafc] dark:bg-[#0b1120] border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
              <div
                role="group"
                aria-label="Chọn chất lượng lô nguyên liệu đầu vào"
                className="flex items-center gap-1.5 flex-wrap"
              >
                <span className="text-[11.5px] font-semibold text-[#556378] dark:text-[#94a3b8] mr-0.5">
                  Lô đầu vào:
                </span>
                {(['clean', 'medium', 'poor'] as BatchQualityId[]).map((bid) => {
                  const item = BATCH_IMPURITY_RATES[bid];
                  const active = batchQuality === bid;
                  return (
                    <button
                      key={bid}
                      type="button"
                      onClick={() => {
                        audioRef.current?.playHmiBeep('tap');
                        setBatchQuality(bid);
                      }}
                      className={`min-h-[34px] px-2.5 rounded-lg text-[11.5px] font-semibold border whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#0f172a] text-white border-[#0f172a] dark:bg-[#f1f5f9] dark:text-[#0f172a]'
                          : 'bg-white dark:bg-[#131c2e] border-[#e5e9f0] dark:border-[#223047] text-[#556378] dark:text-[#94a3b8]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAddGlassDust}
                  className="min-h-[34px] px-2.5 rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-[11.5px] font-semibold text-[#b45309] dark:text-amber-300 flex items-center gap-1.5 whitespace-nowrap active:scale-[0.98]"
                >
                  <CloudFog size={14} strokeWidth={1.75} />
                  <span>+ Bụi kính</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetKpi}
                  className="min-h-[34px] px-2.5 rounded-lg border border-[#e5e9f0] dark:border-[#223047] bg-white dark:bg-[#131c2e] text-[11.5px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] flex items-center gap-1.5 whitespace-nowrap active:scale-[0.98]"
                >
                  <RotateCcw size={13} strokeWidth={1.75} />
                  <span>Reset KPI</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (40% -> 5/12): Synchronized AMD HMI Touchscreen */}
        <div className="lg:col-span-5">
          <HmiTouchscreen
            hmi={hmi}
            pressureMpa={kpi.pressureMpa}
            glassDustPct={glassDustPct}
            fireRateHz={kpi.fireRateHz}
            purityPct={kpi.purityPct}
            onUpdateHmi={setHmi}
            onBeep={(variant) => audioRef.current?.playHmiBeep(variant)}
          />
        </div>
      </div>
    </div>
  );
}
