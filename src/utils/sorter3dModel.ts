import type {
  AiChannelCode,
  AiChannelConfig,
  AirJetTimingEvaluation,
  BatchQualityId,
  CommodityId,
  CommodityProfile,
  DetectionEvaluation,
  HmiState,
  SorterKpiCounters,
  SorterKpiSnapshot,
  SorterMachinePreset,
  SorterModelId,
} from '../types/sorter3d';

export const BATCH_IMPURITY_RATES: Record<
  BatchQualityId,
  { id: BatchQualityId; label: string; rate: number }
> = {
  clean: { id: 'clean', label: 'Sạch 8%', rate: 0.08 },
  medium: { id: 'medium', label: 'Vừa 18%', rate: 0.18 },
  poor: { id: 'poor', label: 'Xấu 32%', rate: 0.32 },
};

export const RED_WAVE_MILESTONES = [64, 96, 128, 160, 192] as const;

export const AI_CHANNEL_CATALOG: Omit<AiChannelConfig, 'enabled' | 'sensitivity'>[] = [
  { code: 'DEN_TO', label: 'DEN TO', desc: 'Đen lớn / cháy sém', colorHex: 0x1e1b18 },
  { code: 'VO_LUA', label: 'VO LUA', desc: 'Vỏ lụa nâu bám nhân', colorHex: 0x8b4a2b },
  { code: 'LUA_NHO', label: 'LUA NHO', desc: 'Lụa nhỏ / vết xước vỏ', colorHex: 0xa6633c },
  { code: 'WS_LP', label: 'WS LP', desc: 'Hạt vỡ mảnh / tạp sáng', colorHex: 0xd9cdb8 },
  { code: 'DAU', label: 'DAU', desc: 'Hạt nhiễm dầu bóng sậm', colorHex: 0x6b4f2a },
  { code: 'TEO', label: 'TEO', desc: 'Hạt teo nhăn biến dạng', colorHex: 0x9e825a },
  { code: 'SK', label: 'sk', desc: 'Sâu kim / châm kim nhỏ', colorHex: 0x4b3b2c },
  { code: 'VANG_DAM', label: 'VANG DAM', desc: 'Vàng đậm quá nhiệt', colorHex: 0xc28a21 },
  { code: 'VANG_NHAT', label: 'VANG NHAT', desc: 'Vàng nhạt lệch màu', colorHex: 0xdcb450 },
  { code: 'DO_MAT', label: 'DO MAT', desc: 'Đốm mặt / vết thâm', colorHex: 0x5c3a21 },
  { code: 'NAM_TIM', label: 'NAM TIM', desc: 'Nấm tím / mốc ẩm', colorHex: 0x6b4768 },
];

export const COMMODITY_PROFILES: Record<CommodityId, CommodityProfile> = {
  cashew_white: {
    id: 'cashew_white',
    name: 'Điều nhân trắng W320',
    recipeCode: 'DO MAT',
    goodColorHex: 0xf4e8cf,
    goodVariationHex: 0xead8b5,
    defectPalette: {
      DEN_TO: 0x201c1a,
      VO_LUA: 0x8d4c2a,
      LUA_NHO: 0xa96a42,
      WS_LP: 0xc9b99b,
      DAU: 0x6f5126,
      TEO: 0xa38559,
      SK: 0x4b3a2c,
      VANG_DAM: 0xc88b1e,
      VANG_NHAT: 0xdeb959,
      DO_MAT: 0x613b22,
      NAM_TIM: 0x6e4770,
    },
    kernelScale: [1.15, 0.72, 0.62],
    isCurvedCashew: true,
  },
  coffee_fresh: {
    id: 'coffee_fresh',
    name: 'Cà phê nhân / tươi',
    recipeCode: 'BAN CAPHE TUOI',
    goodColorHex: 0xc9352b,
    goodVariationHex: 0xb12921,
    defectPalette: {
      DEN_TO: 0x1a1716,
      VO_LUA: 0x5d4732,
      LUA_NHO: 0x7a5c3c,
      WS_LP: 0xb99d73,
      DAU: 0x3b2d1f,
      TEO: 0x6c663a,
      SK: 0x352a20,
      VANG_DAM: 0xc8a431,
      VANG_NHAT: 0x7c9c43,
      DO_MAT: 0x4f3023,
      NAM_TIM: 0x7e8a7d,
    },
    kernelScale: [0.95, 0.72, 0.68],
    isCurvedCashew: false,
  },
  rice_white: {
    id: 'rice_white',
    name: 'Lúa gạo xuất khẩu',
    recipeCode: 'GAO TRANG AI',
    goodColorHex: 0xf5f5f0,
    goodVariationHex: 0xeaeae2,
    defectPalette: {
      DEN_TO: 0x1d1d1d,
      VO_LUA: 0xb9924b,
      LUA_NHO: 0xcba65d,
      WS_LP: 0xd9e0e6,
      DAU: 0xa18648,
      TEO: 0xd2c49e,
      SK: 0x3a3734,
      VANG_DAM: 0xd4a438,
      VANG_NHAT: 0xe5ca74,
      DO_MAT: 0x6d5841,
      NAM_TIM: 0x7d7180,
    },
    kernelScale: [0.46, 1.08, 0.42],
    isCurvedCashew: false,
  },
  cashew_premium: {
    id: 'cashew_premium',
    name: 'Điều W240/W320 chống vỡ',
    recipeCode: 'BS DIEU W240',
    goodColorHex: 0xf7ecd6,
    goodVariationHex: 0xeddcb9,
    defectPalette: {
      DEN_TO: 0x221d1a,
      VO_LUA: 0x8c4927,
      LUA_NHO: 0xa96942,
      WS_LP: 0xc5b79c,
      DAU: 0x6e4e24,
      TEO: 0x9f8154,
      SK: 0x483828,
      VANG_DAM: 0xc6881c,
      VANG_NHAT: 0xdfb958,
      DO_MAT: 0x5c381f,
      NAM_TIM: 0x6d476f,
    },
    kernelScale: [1.24, 0.76, 0.66],
    isCurvedCashew: true,
  },
  cashew_testa: {
    id: 'cashew_testa',
    name: 'Điều vỏ lụa / Phân loại thô',
    recipeCode: 'BF VO LUA THO',
    goodColorHex: 0xc58d58,
    goodVariationHex: 0xb67d49,
    defectPalette: {
      DEN_TO: 0x1b1715,
      VO_LUA: 0x633018,
      LUA_NHO: 0x7b4225,
      WS_LP: 0xf0e4ca,
      DAU: 0x4a3118,
      TEO: 0x6a5539,
      SK: 0x2d2219,
      VANG_DAM: 0x9a641b,
      VANG_NHAT: 0xba8b3d,
      DO_MAT: 0x402415,
      NAM_TIM: 0x5c3d5e,
    },
    kernelScale: [1.22, 0.78, 0.68],
    isCurvedCashew: true,
  },
  plastic_recycled: {
    id: 'plastic_recycled',
    name: 'Hạt nhựa tái chế đa màu',
    recipeCode: 'BF NHUA PET',
    goodColorHex: 0xdbeafe,
    goodVariationHex: 0xc7d2fe,
    defectPalette: {
      DEN_TO: 0x111827,
      VO_LUA: 0xd97706,
      LUA_NHO: 0xea580c,
      WS_LP: 0x10b981,
      DAU: 0x059669,
      TEO: 0x4b5563,
      SK: 0x374151,
      VANG_DAM: 0xeab308,
      VANG_NHAT: 0xfacc15,
      DO_MAT: 0xdc2626,
      NAM_TIM: 0x7c3aed,
    },
    kernelScale: [0.82, 0.82, 0.65],
    isCurvedCashew: false,
  },
  cashew_afi: {
    id: 'cashew_afi',
    name: 'Điều xuất khẩu chuẩn AFI',
    recipeCode: 'P-LQL5 AFI 2T',
    goodColorHex: 0xf6ebd4,
    goodVariationHex: 0xecdbb7,
    defectPalette: {
      DEN_TO: 0x1e1917,
      VO_LUA: 0x8b4927,
      LUA_NHO: 0xa76740,
      WS_LP: 0xcab999,
      DAU: 0x6d4f25,
      TEO: 0xa18357,
      SK: 0x463628,
      VANG_DAM: 0xc5881e,
      VANG_NHAT: 0xdeb856,
      DO_MAT: 0x5c381f,
      NAM_TIM: 0x6d4770,
    },
    kernelScale: [1.18, 0.74, 0.63],
    isCurvedCashew: true,
  },
  cashew_raw: {
    id: 'cashew_raw',
    name: 'Điều nhân sống (Raw Cashew)',
    recipeCode: 'LM2 NHAN SONG',
    goodColorHex: 0xe8d9b8,
    goodVariationHex: 0xdccaa4,
    defectPalette: {
      DEN_TO: 0x1e1a18,
      VO_LUA: 0x7c3f21,
      LUA_NHO: 0x995a36,
      WS_LP: 0xbfa987,
      DAU: 0x5e4321,
      TEO: 0x8f744c,
      SK: 0x3b2c20,
      VANG_DAM: 0xb67b1d,
      VANG_NHAT: 0xd2a94b,
      DO_MAT: 0x54311a,
      NAM_TIM: 0x674368,
    },
    kernelScale: [1.16, 0.75, 0.66],
    isCurvedCashew: true,
  },
};

export const SORTER_MACHINE_PRESETS: Record<SorterModelId, SorterMachinePreset> = {
  AMD_RC5: {
    id: 'AMD_RC5',
    code: 'AMD RC5',
    shortName: 'RC5',
    subtitle: '5 máng trượt · 320 kênh · 2.0–4.0 tấn/h',
    architecture: 'chute',
    chuteCount: 5,
    valveCount: 320,
    cameraSpec: 'Camera 2 mặt Trước/Sau · LED nền',
    capacityRange: [2.0, 4.0],
    capacityLabel: '2.0–4.0 tấn/h',
    defaultCommodity: 'cashew_white',
    supportedCommodities: ['cashew_white', 'cashew_raw', 'coffee_fresh'],
    defaultRecipe: 'DO MAT',
    hmiPlatformLabel: 'AMD Linux AI · 11 Kênh',
    defaultDelayMs: 2.2,
    defaultBlowTimeMs: 1.8,
    defaultPixelStart: 30,
    defaultPixelEnd: 994,
    isBfSplitEdge: false,
    hasHsvControl: false,
    hasBeltInverter: false,
    isDualStage: false,
    defaultHeavyMode: false,
    defaultSizeThreshold: 12,
    ledAccentHex: 0xe0f2fe,
  },
  AMD_NY3E: {
    id: 'AMD_NY3E',
    code: 'AMD NY3-E',
    shortName: 'NY3-E',
    subtitle: '3 máng AI thế hệ mới · 192 kênh · 2.0–3.5 tấn/h',
    architecture: 'chute',
    chuteCount: 3,
    valveCount: 192,
    cameraSpec: 'Buồng kính rộng · Dải LED Xanh/Trắng',
    capacityRange: [2.0, 3.5],
    capacityLabel: '2.0–3.5 tấn/h',
    defaultCommodity: 'coffee_fresh',
    supportedCommodities: ['coffee_fresh', 'rice_white'],
    defaultRecipe: 'BAN CAPHE TUOI',
    hmiPlatformLabel: 'Linux AI Thế hệ mới · HSV-A',
    defaultDelayMs: 2.2,
    defaultBlowTimeMs: 1.7,
    defaultPixelStart: 30,
    defaultPixelEnd: 994,
    isBfSplitEdge: false,
    hasHsvControl: true,
    hasBeltInverter: false,
    isDualStage: false,
    defaultHeavyMode: false,
    defaultSizeThreshold: 10,
    ledAccentHex: 0x38bdf8,
  },
  AMD_BS1200: {
    id: 'AMD_BS1200',
    code: 'AMD BS1200DY-FX',
    shortName: 'BS1200DY-FX',
    subtitle: 'Băng tải 1200mm · 8 camera · 192 van LD · 30 HP',
    architecture: 'belt',
    chuteCount: 1,
    valveCount: 192,
    cameraSpec: '8 Camera băng tải · Rơi tự do chống vỡ',
    capacityRange: [2.5, 4.5],
    capacityLabel: '2.5–4.5 tấn/h',
    compressorHp: 30,
    defaultCommodity: 'cashew_premium',
    supportedCommodities: ['cashew_premium', 'cashew_white'],
    defaultRecipe: 'BS DIEU W240',
    hmiPlatformLabel: 'HMI BS · Biến tần băng tải',
    defaultDelayMs: 2.2,
    defaultBlowTimeMs: 2.0,
    defaultPixelStart: 30,
    defaultPixelEnd: 994,
    isBfSplitEdge: false,
    hasHsvControl: false,
    hasBeltInverter: true,
    isDualStage: false,
    defaultHeavyMode: false,
    defaultSizeThreshold: 16,
    ledAccentHex: 0xf0f9ff,
  },
  AMD_BF1200: {
    id: 'AMD_BF1200',
    code: 'AMD BF1200CJ-FX',
    shortName: 'BF1200CJ-FX',
    subtitle: 'Băng tải tải nặng · Mép 512/513 · 256 van LD · 40 HP',
    architecture: 'belt',
    chuteCount: 1,
    valveCount: 256,
    cameraSpec: '8 Camera mép 512/513 · 256 béc lực mạnh',
    capacityRange: [3.0, 5.5],
    capacityLabel: '3.0–5.5 tấn/h',
    compressorHp: 40,
    defaultCommodity: 'cashew_testa',
    supportedCommodities: ['cashew_testa', 'plastic_recycled'],
    defaultRecipe: 'BF VO LUA THO',
    hmiPlatformLabel: 'HMI BF · Mép 512/513 · Heavy',
    defaultDelayMs: 2.2,
    defaultBlowTimeMs: 2.4,
    defaultPixelStart: 512,
    defaultPixelEnd: 513,
    isBfSplitEdge: true,
    hasHsvControl: false,
    hasBeltInverter: true,
    isDualStage: false,
    defaultHeavyMode: true,
    defaultSizeThreshold: 18,
    ledAccentHex: 0xe0e7ff,
  },
  AMD_PLQL5: {
    id: 'AMD_PLQL5',
    code: 'AMD P-LQL5',
    shortName: 'P-LQL5',
    subtitle: 'AI Deep Learning 2 tầng · Bắn chính + Bắn lại · 3.0–6.0 tấn/h',
    architecture: 'dual_stage',
    chuteCount: 5,
    valveCount: 320,
    cameraSpec: '44 Camera · 6 góc nhìn · 2 Tầng thu hồi',
    capacityRange: [3.0, 6.0],
    capacityLabel: '3.0–6.0 tấn/h',
    defaultCommodity: 'cashew_afi',
    supportedCommodities: ['cashew_afi', 'cashew_white'],
    defaultRecipe: 'P-LQL5 AFI 2T',
    hmiPlatformLabel: 'Linux AI 2 Tầng · Thu hồi AFI',
    defaultDelayMs: 2.2,
    defaultBlowTimeMs: 1.8,
    defaultPixelStart: 30,
    defaultPixelEnd: 994,
    isBfSplitEdge: false,
    hasHsvControl: false,
    hasBeltInverter: false,
    isDualStage: true,
    defaultHeavyMode: false,
    defaultSizeThreshold: 14,
    ledAccentHex: 0xbae6fd,
  },
  AMD_LM2: {
    id: 'AMD_LM2',
    code: 'AMD LM2',
    shortName: 'LM2',
    subtitle: '2 máng gọn cận cảnh · 128 kênh · 0.5–2.4 tấn/h',
    architecture: 'chute',
    chuteCount: 2,
    valveCount: 128,
    cameraSpec: 'Camera cận cảnh 2 máng · Điều nhân sống',
    capacityRange: [0.5, 2.4],
    capacityLabel: '0.5–2.4 tấn/h',
    defaultCommodity: 'cashew_raw',
    supportedCommodities: ['cashew_raw', 'cashew_white'],
    defaultRecipe: 'LM2 NHAN SONG',
    hmiPlatformLabel: 'AMD Compact AI · 2 Máng',
    defaultDelayMs: 2.2,
    defaultBlowTimeMs: 1.9,
    defaultPixelStart: 30,
    defaultPixelEnd: 994,
    isBfSplitEdge: false,
    hasHsvControl: false,
    hasBeltInverter: false,
    isDualStage: false,
    defaultHeavyMode: false,
    defaultSizeThreshold: 12,
    ledAccentHex: 0xe0f2fe,
  },
};

export const SORTER_MODEL_ORDER: SorterModelId[] = [
  'AMD_RC5',
  'AMD_NY3E',
  'AMD_BS1200',
  'AMD_BF1200',
  'AMD_PLQL5',
  'AMD_LM2',
];

export function createInitialHmiState(modelId: SorterModelId): HmiState {
  const preset = SORTER_MACHINE_PRESETS[modelId];
  const channels: AiChannelConfig[] = AI_CHANNEL_CATALOG.map((item) => {
    const isCore =
      item.code === 'DEN_TO' ||
      item.code === 'VO_LUA' ||
      item.code === 'DAU' ||
      item.code === 'DO_MAT' ||
      item.code === 'VANG_DAM' ||
      item.code === 'NAM_TIM' ||
      item.code === 'TEO';
    return {
      ...item,
      enabled: isCore || preset.isDualStage,
      sensitivity: preset.isDualStage ? 52 : isCore ? 48 : 36,
    };
  });

  const chuteVibrations = Array.from({ length: preset.chuteCount }, () =>
    preset.architecture === 'chute' ? 62 : 68,
  );

  return {
    modelId,
    commodityId: preset.defaultCommodity,
    recipeName: preset.defaultRecipe,
    activeScreen: 'home',
    running: true,
    feederOn: true,
    ejectorOn: true,
    reverseMode: false,
    cameraBank: 'main_front',
    channels,
    hsvHueShift: 0,
    hsvSaturation: 58,
    chuteVibrations,
    beltFrequencyHz: modelId === 'AMD_BF1200' ? 48 : 44,
    delayMs: preset.defaultDelayMs,
    blowTimeMs: preset.defaultBlowTimeMs,
    contamination: preset.defaultHeavyMode ? 4 : 2,
    heavyMode: preset.defaultHeavyMode,
    sizeThreshold: preset.defaultSizeThreshold,
    valveTestChute: 1,
    valveTestNumber: 1,
    valveTestMode: 'sweep',
    valveTestActive: false,
    wiperMode: 'two_way',
    wiperIntervalMin: 15,
    dustCleanTriggerId: 0,
    redWaveLevel: 128,
    pixelStart: preset.defaultPixelStart,
    pixelEnd: preset.defaultPixelEnd,
  };
}

/**
 * Evaluates whether a kernel passing the optical plane is detected as a reject target.
 * - Low sensitivity (< defectVisibility) misses defects -> defect slips to Good output.
 * - High sensitivity (> 65) increases false-positive probability on Good kernels -> carryover.
 * - Glass dust degrades detection accuracy & increases false triggers.
 * - Reverse mode inverts shooting (ejects good kernels, keeps defect kernels).
 */
export function evaluateParticleDetection(params: {
  isDefect: boolean;
  defectCode: AiChannelCode | null;
  defectIntensity: number; // 0..1 (higher = easier to spot)
  randomSample: number; // 0..1 deterministic or Math.random()
  hmi: HmiState;
  glassDustPct: number;
  stage: 1 | 2;
}): DetectionEvaluation {
  const { isDefect, defectCode, defectIntensity, randomSample, hmi, glassDustPct, stage } =
    params;

  const dustPenalty = (glassDustPct / 100) * 28; // heavy dust reduces effective sensitivity
  const opticalEdgeOk = hmi.modelId === 'AMD_BF1200'
    ? hmi.pixelStart === 512 && hmi.pixelEnd === 513
    : hmi.pixelStart + hmi.pixelEnd === 1024;
  const edgePenalty = opticalEdgeOk ? 0 : 12;

  const activeChannels = hmi.channels.filter((c) => c.enabled);
  const maxEnabledSens =
    activeChannels.length > 0
      ? Math.max(...activeChannels.map((c) => c.sensitivity))
      : 0;

  let matchedDefect = false;
  let falsePositiveGood = false;

  if (isDefect && defectCode) {
    const channel = hmi.channels.find((c) => c.code === defectCode);
    if (channel && channel.enabled) {
      // Threshold required to detect this defect (typically 22..44)
      const neededSensitivity = Math.max(14, 48 - defectIntensity * 26);
      const effectiveSensitivity = channel.sensitivity - dustPenalty - edgePenalty;
      const stageBonus = stage === 2 ? 8 : 0;
      const detectProb = Math.min(
        0.996,
        Math.max(0.05, (effectiveSensitivity + stageBonus - neededSensitivity + 26) / 36),
      );
      matchedDefect = randomSample <= detectProb;
    }
  } else {
    // Good kernel: sensitivity > 65 or dusty optical glass triggers false positive carryover
    const overSens = Math.max(0, maxEnabledSens - 65);
    const baseFalseProb =
      (overSens > 0 ? (overSens / 35) * 0.24 : 0.008) +
      (glassDustPct > 25 ? ((glassDustPct - 25) / 75) * 0.08 : 0);
    // Stage 2 resorting on P-LQL5 is specifically tuned to re-identify good kernels accurately
    const adjustedFalseProb = stage === 2 ? baseFalseProb * 0.18 : baseFalseProb;
    if (randomSample < adjustedFalseProb) {
      falsePositiveGood = true;
    }
  }

  const rawTarget = isDefect ? matchedDefect : falsePositiveGood;
  const shouldFire = hmi.reverseMode ? !rawTarget : rawTarget;

  return {
    matchedDefect,
    shouldFire,
    falsePositiveGood,
  };
}

/**
 * Evaluates air-jet nozzle timing against the ideal 2.2 ms flight delay.
 * - < 1.6 ms: fires too early (above kernel) -> miss
 * - > 2.8 ms: fires too late (below kernel) -> miss
 * - Larger blowTimeMs or contamination increases impulse & adjacent carryover risk.
 */
export function evaluateAirJetTiming(params: {
  delayMs: number;
  blowTimeMs: number;
  contamination: number;
  heavyMode: boolean;
}): AirJetTimingEvaluation {
  const { delayMs, blowTimeMs, contamination, heavyMode } = params;
  const idealDelay = 2.2;
  const delta = delayMs - idealDelay;

  let timingStatus: 'early' | 'optimal' | 'late' = 'optimal';
  if (delayMs < 1.6) timingStatus = 'early';
  else if (delayMs > 2.8) timingStatus = 'late';

  // Slightly wider hit window if blow duration is long
  const halfWindow = 0.58 + Math.max(0, blowTimeMs - 1.8) * 0.08;
  const willHit = Math.abs(delta) <= halfWindow;

  // Vertical offset in world units (+ = jet fires above kernel, - = jet fires below kernel)
  const verticalOffset = -delta * 0.42;

  const impulseStrength =
    (heavyMode ? 1.32 : 1.0) * (0.85 + Math.min(2.5, blowTimeMs) * 0.14);

  const adjacentCarryoverProb = Math.min(
    0.35,
    Math.max(0, (blowTimeMs - 1.8) * 0.055 + contamination * 0.012 + (heavyMode ? 0.025 : 0)),
  );

  return {
    willHit,
    timingStatus,
    verticalOffset,
    impulseStrength,
    adjacentCarryoverProb,
  };
}

export function computeDynamicPressureMpa(params: {
  fireRateHz: number;
  blowTimeMs: number;
  heavyMode: boolean;
  isDustCleaning: boolean;
  running: boolean;
}): number {
  const { fireRateHz, blowTimeMs, heavyMode, isDustCleaning, running } = params;
  const staticPressure = 0.705;
  if (!running && !isDustCleaning) return staticPressure;
  const airLoad =
    (fireRateHz / 65) * 0.048 * (blowTimeMs / 1.8) * (heavyMode ? 1.25 : 1.0);
  const dustDrop = isDustCleaning ? 0.042 : 0;
  return Number(Math.max(0.56, staticPressure - airLoad - dustDrop).toFixed(3));
}

export function computeThroughputTph(
  preset: SorterMachinePreset,
  hmi: HmiState,
): number {
  if (!hmi.running || !hmi.feederOn) return 0;
  const [minCap, maxCap] = preset.capacityRange;
  let loadRatio = 0.65;
  if (preset.hasBeltInverter) {
    loadRatio = Math.max(0.15, Math.min(1.1, (hmi.beltFrequencyHz - 20) / 40));
  } else {
    const avgVib =
      hmi.chuteVibrations.length > 0
        ? hmi.chuteVibrations.reduce((s, v) => s + v, 0) /
          hmi.chuteVibrations.length
        : 60;
    loadRatio = Math.max(0, Math.min(1.15, avgVib / 85));
  }
  const value = minCap * 0.35 + (maxCap - minCap * 0.35) * loadRatio;
  return Number(Math.max(0, value).toFixed(2));
}

export function computeKpiSnapshot(
  counters: SorterKpiCounters,
  live: {
    fireRateHz: number;
    pressureMpa: number;
    glassDustPct: number;
    throughputTph: number;
  },
): SorterKpiSnapshot {
  const totalGoodOutput = counters.goodToGood + counters.defectToGood;
  const totalGoodInput = counters.goodToGood + counters.goodToReject;
  const totalDefectsInput = counters.defectToGood + counters.defectToReject;
  const totalProcessed = totalGoodInput + totalDefectsInput;

  const purityPct =
    totalGoodOutput > 0
      ? Number(((counters.goodToGood / totalGoodOutput) * 100).toFixed(1))
      : 99.6;

  const carryoverPct =
    totalGoodInput > 0
      ? Number(((counters.goodToReject / totalGoodInput) * 100).toFixed(1))
      : 1.4;

  const defectRemovalPct =
    totalDefectsInput > 0
      ? Number(((counters.defectToReject / totalDefectsInput) * 100).toFixed(1))
      : 97.5;

  return {
    purityPct,
    carryoverPct,
    defectRemovalPct,
    fireRateHz: Math.round(live.fireRateHz),
    pressureMpa: Number(live.pressureMpa.toFixed(3)),
    glassDustPct: Math.round(live.glassDustPct),
    throughputTph: live.throughputTph,
    totalProcessed,
  };
}

export function getPurityTone(purityPct: number): 'stable' | 'warning' | 'urgent' {
  if (purityPct >= 98) return 'stable';
  if (purityPct >= 94) return 'warning';
  return 'urgent';
}
