import { GlucoseLog, GlucoseAlertSeverity, InsulinLog, UserProfile, InjectionSite } from '../types';

/**
 * Categorize glucose reading according to clinical ADA thresholds
 */
export function evaluateGlucoseLevel(value: number, timing: string = 'fasting'): {
  severity: GlucoseAlertSeverity;
  label: string;
  badgeColor: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
  emergencyTitle?: string;
  emergencyAction?: string;
} {
  if (value < 54) {
    return {
      severity: 'critical_hypo',
      label: 'Hipoglucemia Severa',
      badgeColor: 'bg-red-500 text-white animate-pulse',
      textColor: 'text-red-400',
      bgColor: 'bg-red-950/60',
      borderColor: 'border-red-500',
      emergencyTitle: '¡ALERTA CRÍTICA: Hipoglucemia Nivel 2/3 (<54 mg/dL)!',
      emergencyAction: 'Actúa de inmediato: Consume 15-20g de azúcar simple (1/2 vaso de jugo o 4 tabletas de glucosa). Siéntate. Repite la medición en 15 minutos. Si hay confusión o pérdida de consciencia, usar Glucagón y llamar a emergencias.',
    };
  }

  if (value < 70) {
    return {
      severity: 'warning_low',
      label: 'Hipoglucemia Leve',
      badgeColor: 'bg-amber-500 text-slate-950 font-bold',
      textColor: 'text-amber-400',
      bgColor: 'bg-amber-950/50',
      borderColor: 'border-amber-500',
      emergencyTitle: 'Atención: Nivel de glucosa bajo (<70 mg/dL)',
      emergencyAction: 'Aplica la regla 15-15: Consume 15g de carbohidratos rápidos (medio vaso de refresco no light, 3 caramelos masticables o 1 cucharada de miel). Espera 15 min y vuelve a medir.',
    };
  }

  // Normal range depends on timing
  const isPostMeal = timing.includes('after');
  const upperNormal = isPostMeal ? 180 : 130;

  if (value <= upperNormal) {
    return {
      severity: 'normal',
      label: isPostMeal ? 'En Rango Postprandial' : 'En Rango Óptimo',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
      textColor: 'text-emerald-400',
      bgColor: 'bg-emerald-950/30',
      borderColor: 'border-emerald-500/40',
    };
  }

  if (value < 250) {
    return {
      severity: 'warning_high',
      label: 'Hiperglucemia Moderada',
      badgeColor: 'bg-orange-500/20 text-orange-300 border border-orange-500/40',
      textColor: 'text-orange-400',
      bgColor: 'bg-orange-950/40',
      borderColor: 'border-orange-500/50',
      emergencyTitle: 'Nivel Elevado de Glucosa',
      emergencyAction: 'Hidrátate con abundante agua. Considera si necesitas una dosis de corrección según tu pauta médica. Evita alimentos con carbohidratos hasta estabilizarte.',
    };
  }

  return {
    severity: 'critical_hyper',
    label: 'Hiperglucemia Severa',
    badgeColor: 'bg-rose-600 text-white animate-pulse',
    textColor: 'text-rose-400',
    bgColor: 'bg-rose-950/70',
    borderColor: 'border-rose-500',
    emergencyTitle: '¡ALERTA: Glucosa muy elevada (≥250 mg/dL)!',
    emergencyAction: 'Riesgo de Cetoacidosis / Deshidratación. Bebe mucha agua sin azúcar. Revisa cetonas en sangre/orina si eres Tipo 1. Si presentas náuseas, vómitos, dolor abdominal o respiración agitada, acude a urgencias.',
  };
}

/**
 * Calculate Time In Range (TIR) metrics from glucose logs
 */
export function calculateTIRMetrics(logs: GlucoseLog[], targetMin = 70, targetMax = 180) {
  if (!logs.length) {
    return {
      timeInRange: 0,
      timeBelow: 0,
      timeAbove: 0,
      average: 0,
      estimatedA1c: 0,
      standardDeviation: 0,
      gmi: 0,
      totalReadings: 0,
      highest: 0,
      lowest: 0,
    };
  }

  let inRangeCount = 0;
  let belowCount = 0;
  let aboveCount = 0;
  let sum = 0;
  let highest = logs[0].value;
  let lowest = logs[0].value;

  logs.forEach((log) => {
    sum += log.value;
    if (log.value > highest) highest = log.value;
    if (log.value < lowest) lowest = log.value;

    if (log.value < targetMin) {
      belowCount++;
    } else if (log.value > targetMax) {
      aboveCount++;
    } else {
      inRangeCount++;
    }
  });

  const total = logs.length;
  const average = Math.round(sum / total);

  // Variance & Standard Deviation
  const variance = logs.reduce((acc, log) => acc + Math.pow(log.value - average, 2), 0) / total;
  const standardDeviation = Math.round(Math.sqrt(variance));

  // Estimated HbA1c formula from ADA: eA1c (%) = (Average Glucose + 46.7) / 28.7
  const estimatedA1c = Number(((average + 46.7) / 28.7).toFixed(1));

  // GMI (Glucose Management Indicator): 3.31 + (0.02392 * mean glucose mg/dL)
  const gmi = Number((3.31 + 0.02392 * average).toFixed(1));

  return {
    timeInRange: Math.round((inRangeCount / total) * 100),
    timeBelow: Math.round((belowCount / total) * 100),
    timeAbove: Math.round((aboveCount / total) * 100),
    average,
    estimatedA1c,
    standardDeviation,
    gmi,
    totalReadings: total,
    highest,
    lowest,
  };
}

/**
 * Calculate Insulin On Board (IOB)
 * Uses a linear/bilinear decay curve over profile.activeInsulinDurationHours (typically 3.5 - 4h) for rapid insulin.
 */
export function calculateIOB(insulinLogs: InsulinLog[], durationHours = 4): {
  totalIOB: number;
  recentRapidLogs: { log: InsulinLog; remainingUnits: number; percentRemaining: number }[];
} {
  const now = new Date().getTime();
  const durationMs = durationHours * 3600 * 1000;
  let totalIOB = 0;
  const recentRapidLogs: { log: InsulinLog; remainingUnits: number; percentRemaining: number }[] = [];

  insulinLogs
    .filter((l) => l.type === 'rapid')
    .forEach((log) => {
      const logTime = new Date(log.timestamp).getTime();
      const elapsedMs = now - logTime;

      if (elapsedMs >= 0 && elapsedMs < durationMs) {
        // Linear decay approximation
        const fractionRemaining = 1 - elapsedMs / durationMs;
        const remainingUnits = Number((log.units * fractionRemaining).toFixed(1));
        const percentRemaining = Math.round(fractionRemaining * 100);

        if (remainingUnits > 0) {
          totalIOB += remainingUnits;
          recentRapidLogs.push({
            log,
            remainingUnits,
            percentRemaining,
          });
        }
      }
    });

  return {
    totalIOB: Number(totalIOB.toFixed(1)),
    recentRapidLogs,
  };
}

/**
 * Calculate Recommended Bolus
 * Food bolus = Carbs (g) / ICR
 * Correction bolus = (Current Glucose - Target Glucose) / ISF
 * Total bolus = Food Bolus + Max(0, Correction Bolus - IOB)
 */
export function calculateSmartBolus(
  carbsGrams: number,
  currentGlucose: number,
  profile: UserProfile,
  currentIOB: number = 0
): {
  foodBolus: number;
  correctionBolus: number;
  iobSubtracted: number;
  totalSuggestedUnits: number;
  explanation: string[];
} {
  const icr = profile.icr || 10;
  const isf = profile.isf || 40;
  const target = profile.targetCorrectionGlucose || 100;

  const foodBolus = carbsGrams > 0 ? Number((carbsGrams / icr).toFixed(1)) : 0;
  
  let rawCorrection = 0;
  if (currentGlucose > target) {
    rawCorrection = (currentGlucose - target) / isf;
  } else if (currentGlucose < 70) {
    // If hypo, reduce bolus
    rawCorrection = (currentGlucose - target) / isf;
  }
  const correctionBolus = Number(rawCorrection.toFixed(1));

  // Subtract IOB from positive correction only (to prevent stacking)
  let iobSubtracted = 0;
  let netCorrection = correctionBolus;
  if (correctionBolus > 0 && currentIOB > 0) {
    iobSubtracted = Math.min(correctionBolus, currentIOB);
    netCorrection = Math.max(0, correctionBolus - currentIOB);
  }

  const rawTotal = foodBolus + netCorrection;
  const totalSuggestedUnits = Math.max(0, Number(rawTotal.toFixed(1)));

  const explanation: string[] = [];
  if (carbsGrams > 0) {
    explanation.push(`Bolo por alimentos: ${carbsGrams}g carbohidratos ÷ ICR (${icr}g/U) = ${foodBolus} U`);
  }
  if (currentGlucose > target) {
    explanation.push(`Bolo de corrección: (${currentGlucose} - ${target} mg/dL) ÷ ISF (${isf} mg/dL/U) = +${correctionBolus} U`);
    if (iobSubtracted > 0) {
      explanation.push(`Ajuste por Insulina Activa (IOB): -${iobSubtracted.toFixed(1)} U ya en tu cuerpo para evitar acumulación.`);
    }
  } else if (currentGlucose < 80 && currentGlucose > 0) {
    explanation.push(`Glucosa actual (${currentGlucose} mg/dL) en límite bajo. Se aconseja consumir carbohidratos antes de aplicar insulina.`);
  }

  return {
    foodBolus,
    correctionBolus,
    iobSubtracted,
    totalSuggestedUnits,
    explanation,
  };
}

export const SITE_LABELS: Record<InjectionSite, { label: string; group: string }> = {
  abdomen_left_upper: { label: 'Abdomen Superior Izquierdo', group: 'Abdomen' },
  abdomen_left_lower: { label: 'Abdomen Inferior Izquierdo', group: 'Abdomen' },
  abdomen_right_upper: { label: 'Abdomen Superior Derecho', group: 'Abdomen' },
  abdomen_right_lower: { label: 'Abdomen Inferior Derecho', group: 'Abdomen' },
  thigh_left: { label: 'Muslo Izquierdo', group: 'Muslos' },
  thigh_right: { label: 'Muslo Derecho', group: 'Muslos' },
  arm_left: { label: 'Brazo Izquierdo (Tríceps)', group: 'Brazos' },
  arm_right: { label: 'Brazo Derecho (Tríceps)', group: 'Brazos' },
  buttock_left: { label: 'Glúteo Izquierdo', group: 'Glúteos' },
  buttock_right: { label: 'Glúteo Derecho', group: 'Glúteos' },
};

export const TIMING_LABELS: Record<string, string> = {
  fasting: 'En ayunas (despertar)',
  before_breakfast: 'Antes del desayuno',
  after_breakfast: '2h después del desayuno',
  before_lunch: 'Antes del almuerzo/comida',
  after_lunch: '2h después del almuerzo/comida',
  before_dinner: 'Antes de la cena',
  after_dinner: '2h después de la cena',
  bedtime: 'Antes de acostarse',
  night: 'Madrugada (3:00 AM)',
  exercise_before: 'Antes de hacer ejercicio',
  exercise_after: 'Después de hacer ejercicio',
};
