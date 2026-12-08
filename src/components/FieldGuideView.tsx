import { useState } from 'react';
import { Check, ChevronRight, Phone, Wrench } from 'lucide-react';
import { HOPPHAT_COMPANY } from '../data/hopphatData';
import type { FieldDiagnosticGuide } from '../types/techops';

export interface FieldGuideViewProps {
  guides: FieldDiagnosticGuide[];
  onOpenBaseIncidentPortal: (guide: FieldDiagnosticGuide) => void;
}

export function FieldGuideView({
  guides,
  onOpenBaseIncidentPortal,
}: FieldGuideViewProps) {
  const [selectedGuideId, setSelectedGuideId] = useState<string>(
    guides[0]?.id ?? '',
  );
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const activeGuide =
    guides.find((g) => g.id === selectedGuideId) ?? guides[0];

  const toggleStep = (key: string) => {
    setCheckedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
          Sổ tay kỹ thuật ngoại tuyến · Chuẩn Hợp Phát
        </p>
        <h1 className="mt-0.5 text-[22px] font-bold tracking-tight text-[#0f172a] dark:text-[#f1f5f9]">
          Trợ lý Chẩn đoán Hiện trường
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Diagnostic Issue Selector */}
        <div className="lg:col-span-5">
          <p className="px-1 pb-2 text-[12px] font-semibold text-[#556378] dark:text-[#94a3b8]">
            Chọn tình huống sự cố thường gặp
          </p>
          <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
            {guides.map((guide) => {
              const active = guide.id === activeGuide?.id;
              const dotColor =
                guide.severity === 'urgent' ? 'bg-[#dc2626]' : 'bg-[#d97706]';
              return (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setSelectedGuideId(guide.id)}
                  className={`w-full min-h-[64px] px-4 py-3.5 flex items-center justify-between gap-3 text-left transition-colors ${
                    active
                      ? 'bg-[#0056b3]/[0.06] dark:bg-[#1d6fd1]/15'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[12px] text-[#556378] dark:text-[#94a3b8]">
                      <span className={`h-2 w-2 rounded-full ${dotColor}`} />
                      <span className="truncate font-medium">{guide.machineGroup}</span>
                    </div>
                    <p
                      className={`mt-1 text-[14px] font-semibold leading-snug ${
                        active
                          ? 'text-[#0056b3] dark:text-blue-400'
                          : 'text-[#0f172a] dark:text-[#f1f5f9]'
                      }`}
                    >
                      {guide.symptom}
                    </p>
                  </div>
                  <ChevronRight size={18} strokeWidth={1.75} className="shrink-0 text-slate-400" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Step-by-Step Checklist */}
        {activeGuide && (
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-2xl bg-white dark:bg-[#131c2e] border border-[#e5e9f0] dark:border-[#223047] overflow-hidden">
              <div className="px-4 py-4 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2 text-[12px] font-medium text-[#556378] dark:text-[#94a3b8]">
                  <Wrench size={14} strokeWidth={1.75} />
                  <span>{activeGuide.machineGroup}</span>
                </div>
                <h2 className="mt-1 text-[16px] font-semibold text-[#0f172a] dark:text-[#f1f5f9]">
                  {activeGuide.symptom}
                </h2>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {activeGuide.checks.map((step, index) => {
                  const key = `${activeGuide.id}-${index}`;
                  const done = Boolean(checkedSteps[key]);
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleStep(key)}
                      className="w-full min-h-[56px] px-4 py-3.5 flex items-start gap-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          done
                            ? 'bg-[#059669] border-[#059669] text-white'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                      >
                        {done && <Check size={13} strokeWidth={2.5} />}
                      </span>
                      <span
                        className={`text-[14px] leading-relaxed ${
                          done
                            ? 'line-through text-[#556378] dark:text-slate-500'
                            : 'text-[#0f172a] dark:text-[#e2e8f0]'
                        }`}
                      >
                        {step}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={`tel:${HOPPHAT_COMPANY.hotline.replace(/\s+/g, '')}`}
                className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#e5e9f0] dark:border-[#223047] bg-white dark:bg-[#131c2e] text-[14px] font-semibold text-[#0f172a] dark:text-[#f1f5f9] hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] transition-all flex items-center justify-center gap-2 tabular-nums"
              >
                <Phone size={17} strokeWidth={1.75} />
                <span>Gọi Kỹ sư trưởng {HOPPHAT_COMPANY.hotline}</span>
              </a>

              <button
                type="button"
                onClick={() => onOpenBaseIncidentPortal(activeGuide)}
                className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#0056b3] hover:bg-[#004494] dark:bg-[#1d6fd1] dark:hover:bg-[#2c7ee0] text-[14px] font-semibold text-white active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <span>Lập phiếu Khắc phục sự cố</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
