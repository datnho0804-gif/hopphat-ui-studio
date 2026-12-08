import test from 'node:test';
import assert from 'node:assert/strict';
import { HOPPHAT_MACHINES, BASE_PORTALS } from '../data/hopphatData';
import {
  buildBaseClipboardText,
  calculateTravelAllowance,
  evaluateFieldInfrastructure,
  filterMachines,
  getAdvanceDaysRemaining,
  getAdvanceStatus,
} from './techopsRules';

test('003/TCKT travel allowance calculates daily allowance, hotel rates, and 5M transfer threshold', () => {
  const underThreshold = calculateTravelAllowance({
    workDays: 3,
    nightsWithInvoice: 2,
    nightsWithoutInvoice: 1,
    otherExpensesVnd: 200_000,
  });
  // 3 * 150k = 450k; 2 * 460k = 920k; 1 * 300k = 300k; + 200k = 1,870,000
  assert.equal(underThreshold.dailyAllowanceTotal, 450_000);
  assert.equal(underThreshold.hotelWithInvoiceTotal, 920_000);
  assert.equal(underThreshold.hotelNoInvoiceTotal, 300_000);
  assert.equal(underThreshold.grandTotalVnd, 1_870_000);
  assert.equal(underThreshold.requiresBankTransfer, false);

  const overThreshold = calculateTravelAllowance({
    workDays: 10,
    nightsWithInvoice: 8,
    nightsWithoutInvoice: 0,
    otherExpensesVnd: 0,
  });
  // 1,500,000 + 3,680,000 = 5,180,000 >= 5,000,000
  assert.equal(overThreshold.grandTotalVnd, 5_180_000);
  assert.equal(overThreshold.requiresBankTransfer, true);
});

test('30-day advance deadline computes remaining days and alert severity', () => {
  assert.equal(getAdvanceDaysRemaining(27), 3);
  assert.equal(getAdvanceStatus(27), 'urgent');
  assert.equal(getAdvanceDaysRemaining(20), 10);
  assert.equal(getAdvanceStatus(20), 'warning');
  assert.equal(getAdvanceDaysRemaining(6), 24);
  assert.equal(getAdvanceStatus(6), 'stable');
});

test('Hopphat machine catalog enforces real models only and strictly excludes RC4', () => {
  const codes = HOPPHAT_MACHINES.map((m) => m.code);
  assert.equal(codes.includes('RC4'), false);
  for (const requiredCode of [
    'P-LQL5',
    'P-LQS4',
    'LQ4',
    'LMS4',
    'BS300DY-FX',
    'BS600DY-FX',
    'BS1200DY-FX',
    'BS1200DY-2FX',
    'BF1200CJ-FX',
    'BF1200CJ-2FX',
    'LM1',
    'LM2',
    'LM4',
    'RC1',
    'RC2',
    'RC3',
    'RC5',
    'RC7',
    'RC10',
    'RC12',
    'NY3',
    'X4808-BS',
    'KIX640 Pro',
    'X400-P',
    'LZB-120-M3',
    'LZB-150-M3/S',
    'CS-AP3/S',
  ]) {
    assert.ok(codes.includes(requiredCode), `Missing required model: ${requiredCode}`);
  }
  assert.equal(BASE_PORTALS.length, 7);
});

test('Machine filtering by industry and query returns exact subset', () => {
  const xrayOnly = filterMachines(HOPPHAT_MACHINES, 'xray', '');
  assert.equal(xrayOnly.length, 3);
  assert.deepEqual(
    xrayOnly.map((m) => m.code),
    ['X4808-BS', 'KIX640 Pro', 'X400-P'],
  );

  const plql5 = filterMachines(HOPPHAT_MACHINES, 'all', 'P-LQL5');
  assert.equal(plql5.length, 1);
  assert.equal(plql5[0].code, 'P-LQL5');
});

test('Field infrastructure checks air pressure ranges and X-Ray leakage threshold', () => {
  const ok = evaluateFieldInfrastructure({
    supplyPressureMpa: 0.7,
    operatingPressureMpa: 0.32,
    xrayLeakageUSvPerHour: 0.22,
    sorterUnits: 1,
  });
  assert.equal(ok.supplyStatus, 'stable');
  assert.equal(ok.operatingStatus, 'stable');
  assert.equal(ok.xrayStatus, 'stable');

  const alert = evaluateFieldInfrastructure({
    supplyPressureMpa: 0.52,
    operatingPressureMpa: 0.45,
    xrayLeakageUSvPerHour: 0.55,
    sorterUnits: 2,
  });
  assert.equal(alert.supplyStatus, 'urgent');
  assert.equal(alert.operatingStatus, 'warning');
  assert.equal(alert.xrayStatus, 'urgent');
});

test('Base.vn clipboard builder substitutes customer and machine placeholders cleanly', () => {
  const portal = BASE_PORTALS[0];
  const text = buildBaseClipboardText(portal, {
    customer: 'Nhà máy Điều Minh Hưng',
    machine: 'P-LQL5',
  });
  assert.ok(text.includes('Nhà máy Điều Minh Hưng'));
  assert.ok(text.includes('P-LQL5'));
});
