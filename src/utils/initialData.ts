import { GlucoseLog, InsulinLog, UserProfile, ChatMessage } from '../types';

export const initialProfile: UserProfile = {
  name: 'Carlos Mendoza',
  diabetesType: 'type1',
  diagnosedYear: 2019,
  targetFastingMin: 80,
  targetFastingMax: 130,
  targetPostMealMax: 180,
  targetBedtimeMin: 100,
  targetBedtimeMax: 140,
  weightKg: 74,
  heightCm: 176,
  icr: 10, // 1U por cada 10g de carbohidratos
  isf: 45, // 1U reduce 45 mg/dL
  targetCorrectionGlucose: 100,
  activeInsulinDurationHours: 4,
  rapidInsulinBrand: 'Novorapid (Aspart)',
  basalInsulinBrand: 'Tresiba (Degludec)',
  emergencyContact: {
    name: 'Elena Mendoza (Esposa)',
    phone: '+34 612 345 678',
    relationship: 'Familiar directo',
  },
  doctorName: 'Dra. María V. Gómez (Endocrinología)',
  doctorPhone: '+34 911 223 344',
};

// Generate relative timestamps based on today
const now = new Date();
const getPastDate = (hoursAgo: number) => {
  const d = new Date(now.getTime() - hoursAgo * 3600 * 1000);
  return d.toISOString();
};

export const initialGlucoseLogs: GlucoseLog[] = [
  {
    id: 'g-1',
    value: 108,
    timestamp: getPastDate(72),
    timing: 'fasting',
    notes: 'Desperté descansado',
    alertLevel: 'normal',
  },
  {
    id: 'g-2',
    value: 152,
    timestamp: getPastDate(70),
    timing: 'after_breakfast',
    notes: 'Avena con nueces y café',
    alertLevel: 'normal',
    associatedMealCarbs: 45,
  },
  {
    id: 'g-3',
    value: 114,
    timestamp: getPastDate(65),
    timing: 'before_lunch',
    alertLevel: 'normal',
  },
  {
    id: 'g-4',
    value: 198,
    timestamp: getPastDate(63),
    timing: 'after_lunch',
    notes: 'Pasta con salsa de tomate',
    symptoms: ['Ligera sed'],
    alertLevel: 'warning_high',
    associatedMealCarbs: 70,
  },
  {
    id: 'g-5',
    value: 122,
    timestamp: getPastDate(58),
    timing: 'before_dinner',
    alertLevel: 'normal',
  },
  {
    id: 'g-6',
    value: 135,
    timestamp: getPastDate(56),
    timing: 'after_dinner',
    notes: 'Pechuga a la plancha con ensalada verde',
    alertLevel: 'normal',
    associatedMealCarbs: 20,
  },
  {
    id: 'g-7',
    value: 118,
    timestamp: getPastDate(50),
    timing: 'bedtime',
    alertLevel: 'normal',
  },
  {
    id: 'g-8',
    value: 94,
    timestamp: getPastDate(48),
    timing: 'fasting',
    notes: 'Excelente mañana',
    alertLevel: 'normal',
  },
  {
    id: 'g-9',
    value: 142,
    timestamp: getPastDate(46),
    timing: 'after_breakfast',
    associatedMealCarbs: 40,
    alertLevel: 'normal',
  },
  {
    id: 'g-10',
    value: 64,
    timestamp: getPastDate(42),
    timing: 'exercise_after',
    notes: 'Caminata rápida de 45 min',
    symptoms: ['Sudoración leve', 'Temblores'],
    alertLevel: 'warning_low',
  },
  {
    id: 'g-11',
    value: 105,
    timestamp: getPastDate(41.7),
    timing: 'before_lunch',
    notes: 'Recuperado tras regla 15-15 con 150ml jugo',
    alertLevel: 'normal',
  },
  {
    id: 'g-12',
    value: 168,
    timestamp: getPastDate(39),
    timing: 'after_lunch',
    associatedMealCarbs: 55,
    alertLevel: 'normal',
  },
  {
    id: 'g-13',
    value: 115,
    timestamp: getPastDate(26),
    timing: 'fasting',
    alertLevel: 'normal',
  },
  {
    id: 'g-14',
    value: 138,
    timestamp: getPastDate(24),
    timing: 'after_breakfast',
    associatedMealCarbs: 35,
    alertLevel: 'normal',
  },
  {
    id: 'g-15',
    value: 188,
    timestamp: getPastDate(18),
    timing: 'after_lunch',
    notes: 'Arroz con frijoles',
    alertLevel: 'warning_high',
    associatedMealCarbs: 65,
  },
  {
    id: 'g-16',
    value: 112,
    timestamp: getPastDate(12),
    timing: 'before_dinner',
    alertLevel: 'normal',
  },
  {
    id: 'g-17',
    value: 128,
    timestamp: getPastDate(3),
    timing: 'fasting',
    notes: 'Glucosa basal matutina en rango',
    alertLevel: 'normal',
  },
  {
    id: 'g-18',
    value: 146,
    timestamp: getPastDate(1),
    timing: 'after_breakfast',
    notes: 'Tostada integral con aguacate y huevo',
    associatedMealCarbs: 30,
    alertLevel: 'normal',
  },
];

export const initialInsulinLogs: InsulinLog[] = [
  {
    id: 'i-1',
    units: 4.5,
    type: 'rapid',
    brandName: 'Novorapid',
    timestamp: getPastDate(72),
    site: 'abdomen_right_lower',
    mealTag: 'breakfast',
    carbsGrams: 45,
    glucoseAtInjection: 108,
  },
  {
    id: 'i-2',
    units: 7.0,
    type: 'rapid',
    brandName: 'Novorapid',
    timestamp: getPastDate(65),
    site: 'abdomen_left_lower',
    mealTag: 'lunch',
    carbsGrams: 70,
    glucoseAtInjection: 114,
  },
  {
    id: 'i-3',
    units: 18,
    type: 'basal',
    brandName: 'Tresiba',
    timestamp: getPastDate(50),
    site: 'thigh_left',
    mealTag: 'bedtime_basal',
    notes: 'Dosis basal fija nocturna',
  },
  {
    id: 'i-4',
    units: 4.0,
    type: 'rapid',
    brandName: 'Novorapid',
    timestamp: getPastDate(48),
    site: 'abdomen_left_upper',
    mealTag: 'breakfast',
    carbsGrams: 40,
    glucoseAtInjection: 94,
  },
  {
    id: 'i-5',
    units: 5.5,
    type: 'rapid',
    brandName: 'Novorapid',
    timestamp: getPastDate(41.5),
    site: 'abdomen_right_upper',
    mealTag: 'lunch',
    carbsGrams: 55,
    glucoseAtInjection: 105,
  },
  {
    id: 'i-6',
    units: 18,
    type: 'basal',
    brandName: 'Tresiba',
    timestamp: getPastDate(26),
    site: 'thigh_right',
    mealTag: 'bedtime_basal',
  },
  {
    id: 'i-7',
    units: 3.5,
    type: 'rapid',
    brandName: 'Novorapid',
    timestamp: getPastDate(2),
    site: 'abdomen_left_lower',
    mealTag: 'breakfast',
    carbsGrams: 35,
    glucoseAtInjection: 128,
  },
];

export const initialChatMessages: ChatMessage[] = [
  {
    id: 'msg-welcome',
    role: 'model',
    text: `¡Hola, **Carlos**! Soy tu asistente **GlucoGuía AI**. Estoy aquí para acompañarte en tu cuidado diario:

• **Nutrición & Carbohidratos:** Resolver dudas sobre el impacto glucémico de tus comidas y cálculo de raciones.
• **Actividad Física:** Asesorarte sobre ejercicio seguro según tus niveles actuales.
• **Alternativas de Dietas:** Sugerirte sustitutos saludables de bajo índice glucémico para tus platos favoritos.
• **Bienestar & Hábitos:** Manejo del estrés, calidad del sueño y prevención de hipo/hiperglucemias.

¿En qué puedo ayudarte hoy? Puedes hacerme una pregunta o seleccionar uno de los temas sugeridos abajo.`,
    timestamp: new Date().toISOString(),
  },
];
