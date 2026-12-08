export type AppTab = 'home' | 'machines' | 'engineer' | 'calibrate' | 'docs';

export type MaintenanceStatus = 'stable' | 'warning' | 'urgent';

export type MachineIndustry =
  | 'all'
  | 'cashew'
  | 'coffee'
  | 'rice'
  | 'plastic'
  | 'mineral'
  | 'xray'
  | 'packing'
  | 'air';

export type MachineLineGroup =
  | 'Băng tải nhân trắng'
  | 'Băng tải nhân sống'
  | 'Máng trượt đứng'
  | 'Máy X-Ray'
  | 'Cân đóng gói chân không'
  | 'Hệ thống khí nén ACOMP';

export interface MachineSpecRow {
  label: string;
  value: string;
}

export interface MachineModel {
  id: string;
  code: string;
  name: string;
  lineGroup: MachineLineGroup;
  industries: Exclude<MachineIndustry, 'all'>[];
  summary: string;
  imageUrl: string;
  youtubeId: string;
  youtubeTitle: string;
  specs: MachineSpecRow[];
  maintenanceIntervalHours: string;
}

export interface RecentMachineRecord {
  id: string;
  machineCode: string;
  serialNo: string;
  customerName: string;
  location: string;
  status: MaintenanceStatus;
  statusNote: string;
  lastVisitDate: string;
  nextDueDate: string;
}

export type ReminderCategory = 'checkin' | 'maintenance' | 'hstt' | 'advance';

export interface ReminderItem {
  id: string;
  title: string;
  subtitle: string;
  dueLabel: string;
  dayOffset: 0 | 1 | 2;
  category: ReminderCategory;
  severity: MaintenanceStatus;
  completed: boolean;
  targetTab?: AppTab;
}

export type BaseDocTab = 'technical' | 'hrm' | 'hstt' | 'tracking30';

export interface BasePortal {
  id: string;
  order: number;
  name: string;
  group: 'technical' | 'hrm' | 'hstt';
  shortDesc: string;
  url: string;
  slaHint: string;
  templateBody: string;
}

export interface AdvanceTrackingRecord {
  id: string;
  code: string;
  projectTitle: string;
  advanceDate: string;
  amountVnd: number;
  invoiceAttached: boolean;
  daysElapsed: number;
  status: MaintenanceStatus;
}

export interface ConfirmSheetConfig {
  open: boolean;
  title: string;
  description: string;
  detailLines?: string[];
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
  onConfirm: () => void | Promise<void>;
}

export interface CheckInState {
  checkedIn: boolean;
  timestamp: string | null;
  siteLabel: string;
}

export interface ReminderSettings {
  checkin0745: boolean;
  maintenanceAlert: boolean;
  hsttThuCutoff: boolean;
  advance30Day: boolean;
}

export interface FieldDiagnosticGuide {
  id: string;
  machineGroup: string;
  symptom: string;
  severity: MaintenanceStatus;
  checks: string[];
  recommendedPortalId: string;
}

export interface WorkspaceUserProfile {
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}
