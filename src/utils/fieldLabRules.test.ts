import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildOpticalBaseSummary,
  buildOpticalWaveformPaths,
  ELECTRICAL_BLOCKS,
  evaluateOpticalCalibration,
  getEjectorNumberOrder,
  RED_WAVE_PRESETS,
} from './fieldLabRules';

test('RC / BS optical calibration validates 25-35 start, 989-999 end, and exact sum 1024', () => {
  const ok = evaluateOpticalCalibration({
    mode: 'RC_BS',
    redWave: 128,
    startPixel: 30,
    endPixel: 994,
    bfLeft: 512,
    bfRight: 513,
  });
  assert.equal(ok.pixelSum, 1024);
  assert.equal(ok.sumDelta, 0);
  assert.equal(ok.startInRange, true);
  assert.equal(ok.endInRange, true);
  assert.equal(ok.status, 'stable');

  const slightDrift = evaluateOpticalCalibration({
    mode: 'RC_BS',
    redWave: 128,
    startPixel: 32,
    endPixel: 994,
    bfLeft: 512,
    bfRight: 513,
  });
  assert.equal(slightDrift.pixelSum, 1026);
  assert.equal(slightDrift.sumDelta, 2);
  assert.equal(slightDrift.status, 'warning');

  const outOfRange = evaluateOpticalCalibration({
    mode: 'RC_BS',
    redWave: 128,
    startPixel: 20,
    endPixel: 980,
    bfLeft: 512,
    bfRight: 513,
  });
  assert.equal(outOfRange.pixelSum, 1000);
  assert.equal(outOfRange.status, 'urgent');
});

test('BF optical calibration enforces L=512 and R=513 alignment', () => {
  const aligned = evaluateOpticalCalibration({
    mode: 'BF',
    redWave: 160,
    startPixel: 30,
    endPixel: 994,
    bfLeft: 512,
    bfRight: 513,
  });
  assert.equal(aligned.bfAligned, true);
  assert.equal(aligned.status, 'stable');

  const drifted = evaluateOpticalCalibration({
    mode: 'BF',
    redWave: 160,
    startPixel: 30,
    endPixel: 994,
    bfLeft: 510,
    bfRight: 515,
  });
  assert.equal(drifted.bfAligned, false);
  assert.equal(drifted.status, 'warning');
});

test('Optical W-waveform path rises higher when calibrated than when drifted', () => {
  const calibrated = buildOpticalWaveformPaths({
    mode: 'RC_BS',
    redWave: 128,
    startPixel: 30,
    endPixel: 994,
    bfLeft: 512,
    bfRight: 513,
  });
  const drifted = buildOpticalWaveformPaths({
    mode: 'RC_BS',
    redWave: 128,
    startPixel: 20,
    endPixel: 980,
    bfLeft: 512,
    bfRight: 513,
  });
  // Lower SVG Y means higher peak visually
  assert.ok(calibrated.centerY < drifted.centerY);
  assert.ok(calibrated.bluePath.startsWith('M '));
  assert.deepEqual([...RED_WAVE_PRESETS], [64, 96, 128, 160, 192]);
});

test('Ejector map returns exact 1-8 linear and U-shape numbering', () => {
  const linear = getEjectorNumberOrder('linear');
  assert.deepEqual(linear.topRow, [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(linear.bottomRow, []);

  const uShape = getEjectorNumberOrder('u_shape');
  assert.deepEqual(uShape.topRow, [1, 2, 3, 4]);
  assert.deepEqual(uShape.bottomRow, [8, 7, 6, 5]);
});

test('Electrical schematic includes all 5 required Hopphat cabinet blocks and Base summary builds cleanly', () => {
  assert.equal(ELECTRICAL_BLOCKS.length, 5);
  const labels = ELECTRICAL_BLOCKS.map((b) => b.shortLabel).join(' | ');
  assert.ok(labels.includes('+24V / +48V'));
  assert.ok(labels.includes('JZDCF64QDB-01A'));
  assert.ok(labels.includes('Relay K4'));
  assert.ok(labels.includes('Inovance'));
  assert.ok(labels.includes('0,4 MPa'));

  const summary = buildOpticalBaseSummary({
    mode: 'RC_BS',
    redWave: 128,
    startPixel: 30,
    endPixel: 994,
    bfLeft: 512,
    bfRight: 513,
  });
  assert.ok(summary.includes('Tổng: 1024'));
});
