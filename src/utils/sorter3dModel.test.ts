import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDynamicPressureMpa,
  computeKpiSnapshot,
  computeThroughputTph,
  createInitialHmiState,
  evaluateAirJetTiming,
  evaluateParticleDetection,
  getPurityTone,
  SORTER_MACHINE_PRESETS,
  SORTER_MODEL_ORDER,
} from './sorter3dModel';

test('All 6 representative AMD machine presets match Hopphat specs', () => {
  assert.equal(SORTER_MODEL_ORDER.length, 6);
  assert.equal(SORTER_MACHINE_PRESETS.AMD_RC5.chuteCount, 5);
  assert.equal(SORTER_MACHINE_PRESETS.AMD_RC5.valveCount, 320);
  assert.equal(SORTER_MACHINE_PRESETS.AMD_NY3E.chuteCount, 3);
  assert.equal(SORTER_MACHINE_PRESETS.AMD_NY3E.hasHsvControl, true);
  assert.equal(SORTER_MACHINE_PRESETS.AMD_BS1200.architecture, 'belt');
  assert.equal(SORTER_MACHINE_PRESETS.AMD_BS1200.defaultSizeThreshold, 16);
  assert.equal(SORTER_MACHINE_PRESETS.AMD_BF1200.defaultPixelStart, 512);
  assert.equal(SORTER_MACHINE_PRESETS.AMD_BF1200.defaultPixelEnd, 513);
  assert.equal(SORTER_MACHINE_PRESETS.AMD_BF1200.defaultHeavyMode, true);
  assert.equal(SORTER_MACHINE_PRESETS.AMD_PLQL5.isDualStage, true);
  assert.equal(SORTER_MACHINE_PRESETS.AMD_LM2.chuteCount, 2);
});

test('Optical detection responds to sensitivity, glass dust, and reverse mode', () => {
  const hmi = createInitialHmiState('AMD_RC5');
  // Defect with matching enabled channel at normal sensitivity
  const normalHit = evaluateParticleDetection({
    isDefect: true,
    defectCode: 'DEN_TO',
    defectIntensity: 0.9,
    randomSample: 0.4,
    hmi,
    glassDustPct: 0,
    stage: 1,
  });
  assert.equal(normalHit.matchedDefect, true);
  assert.equal(normalHit.shouldFire, true);

  // Sensitivity too high (> 65) triggers false-positive rejection on good kernel
  const overSensHmi = {
    ...hmi,
    channels: hmi.channels.map((c) => ({ ...c, sensitivity: 95 })),
  };
  const falsePos = evaluateParticleDetection({
    isDefect: false,
    defectCode: null,
    defectIntensity: 0,
    randomSample: 0.05,
    hmi: overSensHmi,
    glassDustPct: 0,
    stage: 1,
  });
  assert.equal(falsePos.falsePositiveGood, true);
  assert.equal(falsePos.shouldFire, true);

  // Reverse mode inverts shooting: fires on good, keeps defect
  const reverseHmi = { ...hmi, reverseMode: true };
  const revGood = evaluateParticleDetection({
    isDefect: false,
    defectCode: null,
    defectIntensity: 0,
    randomSample: 0.5,
    hmi: reverseHmi,
    glassDustPct: 0,
    stage: 1,
  });
  const revDefect = evaluateParticleDetection({
    isDefect: true,
    defectCode: 'DEN_TO',
    defectIntensity: 0.95,
    randomSample: 0.2,
    hmi: reverseHmi,
    glassDustPct: 0,
    stage: 1,
  });
  assert.equal(revGood.shouldFire, true);
  assert.equal(revDefect.shouldFire, false);
});

test('Air-jet timing hits near 2.2ms and misses when too early (<1.6ms) or too late (>2.8ms)', () => {
  const optimal = evaluateAirJetTiming({
    delayMs: 2.2,
    blowTimeMs: 1.8,
    contamination: 2,
    heavyMode: false,
  });
  assert.equal(optimal.willHit, true);
  assert.equal(optimal.timingStatus, 'optimal');

  const early = evaluateAirJetTiming({
    delayMs: 1.2,
    blowTimeMs: 1.8,
    contamination: 2,
    heavyMode: false,
  });
  assert.equal(early.willHit, false);
  assert.equal(early.timingStatus, 'early');
  assert.ok(early.verticalOffset > 0);

  const late = evaluateAirJetTiming({
    delayMs: 3.3,
    blowTimeMs: 1.8,
    contamination: 2,
    heavyMode: false,
  });
  assert.equal(late.willHit, false);
  assert.equal(late.timingStatus, 'late');
  assert.ok(late.verticalOffset < 0);
});

test('Dynamic pneumatic pressure drops under high fire rate and dust cleaning', () => {
  const idle = computeDynamicPressureMpa({
    fireRateHz: 0,
    blowTimeMs: 1.8,
    heavyMode: false,
    isDustCleaning: false,
    running: false,
  });
  const heavy = computeDynamicPressureMpa({
    fireRateHz: 55,
    blowTimeMs: 3.2,
    heavyMode: true,
    isDustCleaning: true,
    running: true,
  });
  assert.equal(idle, 0.705);
  assert.ok(heavy < 0.65 && heavy >= 0.56);
});

test('Throughput & KPI snapshot compute accurate purity, carryover, and tone thresholds', () => {
  const hmi = createInitialHmiState('AMD_PLQL5');
  const tph = computeThroughputTph(SORTER_MACHINE_PRESETS.AMD_PLQL5, hmi);
  assert.ok(tph >= 3.0 && tph <= 6.2);

  const stoppedTph = computeThroughputTph(SORTER_MACHINE_PRESETS.AMD_PLQL5, {
    ...hmi,
    feederOn: false,
  });
  assert.equal(stoppedTph, 0);

  const kpi = computeKpiSnapshot(
    {
      goodToGood: 985,
      defectToGood: 5,
      goodToReject: 15,
      defectToReject: 195,
      stage2RecoveredGood: 12,
    },
    {
      fireRateHz: 34,
      pressureMpa: 0.684,
      glassDustPct: 6,
      throughputTph: tph,
    },
  );
  assert.equal(kpi.purityPct, 99.5);
  assert.equal(kpi.carryoverPct, 1.5);
  assert.equal(kpi.defectRemovalPct, 97.5);
  assert.equal(getPurityTone(kpi.purityPct), 'stable');
  assert.equal(getPurityTone(96.0), 'warning');
  assert.equal(getPurityTone(91.2), 'urgent');
});
