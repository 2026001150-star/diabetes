export type DiabetesType = 'type1' | 'type2' | 'gestational' | 'lada' | 'prediabetes';

export type GlucoseTiming = 
  | 'fasting'           // En ayunas
  | 'before_breakfast'  // Antes del desayuno
  | 'after_breakfast'   // 2h después del desayuno
  | 'before_lunch'      // Antes de la comida
  | 'after_lunch'       // 2h después de la comida
  | 'before_dinner'     // Antes de la cena
  | 'after_dinner'      // 2h después de la cena
  | 'bedtime'           // Antes de dormir
  | 'night'             // Madrugada (3 AM)
  | 'exercise_before'   // Pre-ejercicio
  | 'exercise_after';   // Post-ejercicio

export type GlucoseAlertSeverity = 
  | 'critical_hypo'   // < 54 mg/dL
  | 'warning_low'     // 54 - 69 mg/dL
  | 'normal'          // 70 - 130 / < 180
  | 'warning_high'    // 181 - 249 mg/dL
  | 'critical_hyper'; // >= 250 mg/dL

export interface GlucoseLog {
  id: string;
  value: number; // mg/dL
  timestamp: string; // ISO string
  timing: GlucoseTiming;
  symptoms?: string[];
  notes?: string;
  alertLevel: GlucoseAlertSeverity;
  associatedMealCarbs?: number;
}

export type InsulinType = 
  | 'rapid'         // Rápida / Ultrarrápida (Aspart, Lispro, Glulisina)
  | 'basal'         // Lenta / Basal (Glargina, Degludec, Detemir)
  | 'intermediate'  // NPH
  | 'mix';          // Mezclas (70/30, etc.)

export type InjectionSite = 
  | 'abdomen_left_upper'
  | 'abdomen_left_lower'
  | 'abdomen_right_upper'
  | 'abdomen_right_lower'
  | 'thigh_left'
  | 'thigh_right'
  | 'arm_left'
  | 'arm_right'
  | 'buttock_left'
  | 'buttock_right';

export type InsulinMealTag = 
  | 'breakfast'
  | 'lunch'
  | 'dinner'
  | 'snack'
  | 'correction'
  | 'bedtime_basal'
  | 'morning_basal';

export interface InsulinLog {
  id: string;
  units: number;
  type: InsulinType;
  brandName: string;
  timestamp: string;
  site: InjectionSite;
  mealTag: InsulinMealTag;
  carbsGrams?: number;
  glucoseAtInjection?: number;
  notes?: string;
}

export interface UserProfile {
  name: string;
  diabetesType: DiabetesType;
  diagnosedYear: number;
  targetFastingMin: number; // e.g. 70 or 80 mg/dL
  targetFastingMax: number; // e.g. 130 mg/dL
  targetPostMealMax: number; // e.g. 180 mg/dL
  targetBedtimeMin: number; // e.g. 100 mg/dL
  targetBedtimeMax: number; // e.g. 140 mg/dL
  weightKg?: number;
  heightCm?: number;
  icr: number; // Insulin-to-Carb Ratio: 1 unit per X grams of carb
  isf: number; // Insulin Sensitivity Factor: 1 unit lowers X mg/dL
  targetCorrectionGlucose: number; // Target glucose for correction (e.g. 100 or 110)
  activeInsulinDurationHours: number; // Duration of active insulin curve (e.g. 3.5 - 4 hours)
  rapidInsulinBrand: string;
  basalInsulinBrand: string;
  emergencyContact: {
    name: string;
    phone: string;
    relationship: string;
  };
  doctorName?: string;
  doctorPhone?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
  category?: 'nutrition' | 'exercise' | 'diet_alt' | 'wellness' | 'glucose_analysis';
}

export interface MealAnalysisResult {
  foodName: string;
  estimatedCarbsGrams: number;
  glycemicIndex: 'Alto' | 'Medio' | 'Bajo';
  safetyRating: 'Precaución' | 'Moderado' | 'Excelente' | 'Evitar';
  glycemicImpactExplanation: string;
  recommendedPortion: string;
  smartTips: string[];
  alternatives: {
    name: string;
    carbs: number;
    glycemicIndex: string;
    whyBetter: string;
    prepTip?: string;
  }[];
}

export interface TrendAnalysisResult {
  summary: string;
  timeInRangeEstimate: number;
  identifiedPatterns: string[];
  actionableAdvice: string[];
  alerts: string[];
}
