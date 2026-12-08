import { POLICY_003_TCKT } from '../data/hopphatData';
import type {
  BasePortal,
  MachineIndustry,
  MachineModel,
  MaintenanceStatus,
} from '../types/techops';

export interface TravelAllowanceInput {
  workDays: number;
  nightsWithInvoice: number;
  nightsWithoutInvoice: number;
  otherExpensesVnd?: number;
}

export interface TravelAllowanceBreakdown {
  dailyAllowanceTotal: number;
  hotelWithInvoiceTotal: number;
  hotelNoInvoiceTotal: number;
  otherExpensesVnd: number;
  grandTotalVnd: number;
  requiresBankTransfer: boolean;
}

export function calculateTravelAllowance(
  input: TravelAllowanceInput,
): TravelAllowanceBreakdown {
  const safeDays = Math.max(0, Math.floor(input.workDays));
  const safeNightsInv = Math.max(0, Math.floor(input.nightsWithInvoice));
  const safeNightsNoInv = Math.max(0, Math.floor(input.nightsWithoutInvoice));
  const safeOther = Math.max(0, Math.round(input.otherExpensesVnd ?? 0));

  const dailyAllowanceTotal = safeDays * POLICY_003_TCKT.dailyAllowanceVnd;
  const hotelWithInvoiceTotal =
    safeNightsInv * POLICY_003_TCKT.hotelWithInvoiceVnd;
  const hotelNoInvoiceTotal =
    safeNightsNoInv * POLICY_003_TCKT.hotelNoInvoiceMaxVnd;

  const grandTotalVnd =
    dailyAllowanceTotal +
    hotelWithInvoiceTotal +
    hotelNoInvoiceTotal +
    safeOther;

  return {
    dailyAllowanceTotal,
    hotelWithInvoiceTotal,
    hotelNoInvoiceTotal,
    otherExpensesVnd: safeOther,
    grandTotalVnd,
    requiresBankTransfer:
      grandTotalVnd >= POLICY_003_TCKT.bankTransferThresholdVnd,
  };
}

export function formatVnd(amount: number): string {
  const safe = Math.round(amount);
  return `${safe.toLocaleString('vi-VN')}₫`;
}

export function getAdvanceDaysRemaining(daysElapsed: number): number {
  return POLICY_003_TCKT.advanceDeadlineDays - Math.max(0, Math.floor(daysElapsed));
}

export function getAdvanceStatus(daysElapsed: number): MaintenanceStatus {
  const remaining = getAdvanceDaysRemaining(daysElapsed);
  if (remaining <= 5) return 'urgent';
  if (remaining <= 12) return 'warning';
  return 'stable';
}

export function filterMachines(
  machines: MachineModel[],
  industry: MachineIndustry,
  searchQuery: string,
): MachineModel[] {
  const normalized = searchQuery.trim().toLowerCase();
  return machines.filter((machine) => {
    const matchesIndustry =
      industry === 'all' || machine.industries.includes(industry);
    if (!matchesIndustry) return false;
    if (!normalized) return true;
    return (
      machine.code.toLowerCase().includes(normalized) ||
      machine.name.toLowerCase().includes(normalized) ||
      machine.lineGroup.toLowerCase().includes(normalized) ||
      machine.summary.toLowerCase().includes(normalized)
    );
  });
}

export interface AirPressureEvaluation {
  supplyStatus: MaintenanceStatus;
  supplyMessage: string;
  operatingStatus: MaintenanceStatus;
  operatingMessage: string;
  xrayStatus: MaintenanceStatus;
  xrayMessage: string;
  recommendedCompressor: string;
  recommendedStabilizer: string;
}

export function evaluateFieldInfrastructure(params: {
  supplyPressureMpa: number;
  operatingPressureMpa: number;
  xrayLeakageUSvPerHour: number;
  sorterUnits: number;
}): AirPressureEvaluation {
  const {
    supplyPressureMpa,
    operatingPressureMpa,
    xrayLeakageUSvPerHour,
    sorterUnits,
  } = params;

  let supplyStatus: MaintenanceStatus = 'stable';
  let supplyMessage = 'Đạt chuẩn khí nguồn ACOMP (0,6–0,8 MPa)';
  if (supplyPressureMpa < 0.6) {
    supplyStatus = 'urgent';
    supplyMessage = 'Áp nguồn thấp (< 0,6 MPa) — Nguy cơ tụt lực van bắn';
  } else if (supplyPressureMpa > 0.8) {
    supplyStatus = 'warning';
    supplyMessage = 'Áp nguồn cao (> 0,8 MPa) — Cần chỉnh lại van điều áp tổng';
  }

  let operatingStatus: MaintenanceStatus = 'stable';
  let operatingMessage = 'Đạt chuẩn áp vận hành (0,25–0,4 MPa)';
  if (operatingPressureMpa < 0.25) {
    operatingStatus = 'urgent';
    operatingMessage = 'Áp vận hành dưới 0,25 MPa — Hạt lỗi sẽ bị bắn sót';
  } else if (operatingPressureMpa > 0.4) {
    operatingStatus = 'warning';
    operatingMessage = 'Áp vận hành vượt 0,4 MPa — Dễ bắn kèm hạt đạt & hao khí';
  }

  let xrayStatus: MaintenanceStatus = 'stable';
  let xrayMessage = 'An toàn bức xạ (< 0,5 µSv/h)';
  if (xrayLeakageUSvPerHour >= 0.5) {
    xrayStatus = 'urgent';
    xrayMessage = 'Vượt ngưỡng 0,5 µSv/h — Dừng máy & kiểm tra rèm chì ngay';
  } else if (xrayLeakageUSvPerHour >= 0.35) {
    xrayStatus = 'warning';
    xrayMessage = 'Tiệm cận ngưỡng 0,5 µSv/h — Cần kiểm tra lại độ kín rèm chì';
  }

  const units = Math.max(1, Math.floor(sorterUnits));
  const recommendedCompressor =
    units === 1
      ? 'ACOMP 4-trong-1 trục vít tích hợp máy sấy khí (1 cụm tiêu chuẩn)'
      : `ACOMP biến tần + Máy sấy khí ACOMP + Bình tích áp cho cụm ${units} máy`;

  const recommendedStabilizer =
    units === 1
      ? 'Ổn áp 3 pha 30 kVA (kiểm tra tiếp địa độc lập < 4 Ohm)'
      : `Ổn áp 3 pha ${units * 25 + 15} kVA (dự phòng khởi động dòng nén khí)`;

  return {
    supplyStatus,
    supplyMessage,
    operatingStatus,
    operatingMessage,
    xrayStatus,
    xrayMessage,
    recommendedCompressor,
    recommendedStabilizer,
  };
}

export function buildBaseClipboardText(
  portal: BasePortal,
  context: { customer: string; machine: string },
): string {
  const customer = context.customer.trim() || 'Khách hàng Hợp Phát';
  const machine = context.machine.trim() || 'P-LQL5';
  return portal.templateBody
    .replaceAll('{customer}', customer)
    .replaceAll('{machine}', machine);
}
