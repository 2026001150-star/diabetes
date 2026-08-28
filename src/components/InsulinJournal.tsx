import React, { useState } from 'react';
import { 
  Syringe, 
  Clock, 
  Plus, 
  Trash2, 
  Calculator, 
  ShieldCheck, 
  RotateCw, 
  MapPin, 
  Sparkles,
  Info,
  Calendar,
  Layers,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { InsulinLog, UserProfile, InjectionSite, GlucoseLog } from '../types';
import { calculateIOB, calculateSmartBolus, SITE_LABELS } from '../utils/calculations';

interface InsulinJournalProps {
  logs: InsulinLog[];
  latestGlucose: GlucoseLog | null;
  profile: UserProfile;
  onAddInsulinClick: () => void;
  onDeleteLog: (id: string) => void;
  onApplyCalculatedBolus: (units: number, carbs: number, site: InjectionSite, mealTag: any) => void;
}

export const InsulinJournal: React.FC<InsulinJournalProps> = ({
  logs,
  latestGlucose,
  profile,
  onAddInsulinClick,
  onDeleteLog,
  onApplyCalculatedBolus,
}) => {
  const [filterType, setFilterType] = useState<'all' | 'rapid' | 'basal'>('all');
  
  // Bolus calculator states
  const [calcCarbs, setCalcCarbs] = useState<number>(45);
  const [calcGlucose, setCalcGlucose] = useState<number>(latestGlucose ? latestGlucose.value : 120);
  const [calcSite, setCalcSite] = useState<InjectionSite>('abdomen_left_lower');
  const [calcMeal, setCalcMeal] = useState<'breakfast' | 'lunch' | 'dinner' | 'correction'>('lunch');
  const [showCalculatorDetails, setShowCalculatorDetails] = useState(false);

  // Active Insulin on board
  const { totalIOB, recentRapidLogs } = calculateIOB(logs, profile.activeInsulinDurationHours || 4);

  // Suggested Bolus Calculation
  const bolusResult = calculateSmartBolus(calcCarbs, calcGlucose, profile, totalIOB);

  // Last injection site
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  const lastLog = sortedLogs[0] || null;

  // Filter logs for list
  const filteredLogs = sortedLogs.filter((log) => {
    if (filterType === 'rapid' && log.type !== 'rapid') return false;
    if (filterType === 'basal' && log.type !== 'basal') return false;
    return true;
  });

  // Calculate daily totals for today
  const todayStr = new Date().toDateString();
  const todayLogs = logs.filter((l) => new Date(l.timestamp).toDateString() === todayStr);
  const todayRapidUnits = todayLogs.filter((l) => l.type === 'rapid').reduce((sum, l) => sum + l.units, 0);
  const todayBasalUnits = todayLogs.filter((l) => l.type === 'basal').reduce((sum, l) => sum + l.units, 0);
  const todayTotalUnits = Number((todayRapidUnits + todayBasalUnits).toFixed(1));

  const handleApplyBolus = () => {
    onApplyCalculatedBolus(bolusResult.totalSuggestedUnits, calcCarbs, calcSite, calcMeal);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Grid: Insulin On Board & Daily Totals */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Active Insulin on Board (IOB) Card */}
        <div className="md:col-span-6 lg:col-span-5 bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-display font-bold text-white text-base">Insulina Activa (IOB)</h3>
                <p className="text-[11px] text-slate-400">Curva de acción restante en tu organismo</p>
              </div>
            </div>

            <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-teal-500/10 text-teal-300 border border-teal-500/30">
              Ventana: {profile.activeInsulinDurationHours}h
            </span>
          </div>

          <div className="my-5 flex items-baseline gap-3">
            <span className="text-5xl font-display font-extrabold text-teal-400">
              {totalIOB}
            </span>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-white uppercase font-mono">Unidades (U)</span>
              <span className="text-xs text-slate-400">
                {totalIOB > 0 ? 'Dosis en absorción activa' : 'Sin acumulación de insulina'}
              </span>
            </div>
          </div>

          {/* Stacking warning if IOB is high */}
          {totalIOB >= 3 && (
            <div className="p-2.5 rounded-xl bg-amber-950/60 border border-amber-500/40 text-amber-300 text-xs flex items-start gap-2 mb-3">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Atención a sobredosis (Stacking):</strong> Tienes {totalIOB}U activas. Cualquier corrección adicional debe descontar este valor para prevenir hipoglucemia.
              </span>
            </div>
          )}

          {/* Breakdown of active injections */}
          <div className="space-y-1.5 border-t border-slate-800 pt-3 text-xs">
            <span className="text-[11px] uppercase font-semibold text-slate-400 tracking-wider">Inyecciones recientes en absorción:</span>
            {recentRapidLogs.length === 0 ? (
              <p className="text-slate-500 text-xs italic">No hay bolos rápidos activos en las últimas {profile.activeInsulinDurationHours} horas.</p>
            ) : (
              recentRapidLogs.map(({ log, remainingUnits, percentRemaining }) => (
                <div key={log.id} className="flex items-center justify-between text-slate-300 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-teal-400">{log.units}U</span>
                    <span className="text-slate-400 text-[11px]">({new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px]">
                    <span>Quedan <strong>{remainingUnits}U</strong></span>
                    <span className="text-slate-500">({percentRemaining}%)</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Daily Insulin Breakdown & Injection Rotation Tracker */}
        <div className="md:col-span-6 lg:col-span-7 bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
                  <RotateCw className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white text-base">Rotación de Zonas de Inyección</h3>
                  <p className="text-[11px] text-slate-400">Previene lipodistrofia y asegura absorción uniforme</p>
                </div>
              </div>

              {lastLog && (
                <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-slate-300">
                  Última zona: <strong className="text-cyan-400">{SITE_LABELS[lastLog.site]?.label || lastLog.site}</strong>
                </span>
              )}
            </div>

            {/* Daily Totals Widget */}
            <div className="grid grid-cols-3 gap-3 p-3 rounded-xl bg-slate-900/80 border border-slate-800 mb-4 text-center">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Rápida Hoy</span>
                <div className="text-lg font-display font-bold text-teal-400">{todayRapidUnits} U</div>
                <span className="text-[10px] text-slate-500">{profile.rapidInsulinBrand}</span>
              </div>
              <div className="border-x border-slate-800">
                <span className="text-[10px] uppercase font-bold text-slate-400">Basal Hoy</span>
                <div className="text-lg font-display font-bold text-cyan-400">{todayBasalUnits} U</div>
                <span className="text-[10px] text-slate-500">{profile.basalInsulinBrand}</span>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Total Día</span>
                <div className="text-lg font-display font-bold text-white">{todayTotalUnits} U</div>
                <span className="text-[10px] text-slate-500">Dosis Total Diaria (TDD)</span>
              </div>
            </div>

            {/* Quick Site Visual Map / Rotation helper */}
            <div className="text-xs text-slate-300">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Zonas Recomendadas para Próxima Dosis:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {Object.entries(SITE_LABELS).slice(0, 4).map(([key, item]) => {
                  const isLastUsed = lastLog?.site === key;
                  return (
                    <div
                      key={key}
                      className={`p-2 rounded-xl border text-center transition-all ${
                        isLastUsed 
                          ? 'bg-cyan-950/60 border-cyan-500 text-cyan-300 ring-1 ring-cyan-500/50' 
                          : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-[10px] uppercase font-bold text-slate-500">{item.group}</div>
                      <div className="text-xs font-semibold text-slate-200 mt-0.5 truncate">{item.label}</div>
                      <div className="text-[10px] mt-1">
                        {isLastUsed ? <span className="text-cyan-400 font-bold">● Usado</span> : <span className="text-emerald-400">✓ Libre</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-700/60 flex items-center justify-between">
            <span className="text-xs text-slate-400">¿Registraste una dosis manual?</span>
            <button
              onClick={onAddInsulinClick}
              className="px-4 py-2 rounded-xl bg-cyan-700 hover:bg-cyan-600 text-white font-semibold text-xs flex items-center gap-1.5 shadow-md transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar Dosis Manual</span>
            </button>
          </div>
        </div>

      </div>

      {/* Smart Bolus Calculator Card */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base sm:text-lg">Calculadora de Bolo Inteligente</h3>
              <p className="text-xs text-slate-400">
                Calcula dosis prandial y corrección descontando Insulina Activa (IOB)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-xl border border-slate-700 font-mono">
            <span>Ratio ICR: <strong>1U : {profile.icr}g</strong></span>
            <span>•</span>
            <span>Sensibilidad ISF: <strong>1U : {profile.isf} mg/dL</strong></span>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-5">
          
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Carbohidratos de la Comida (g)
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="250"
                value={calcCarbs}
                onChange={(e) => setCalcCarbs(Number(e.target.value))}
                className="w-full bg-slate-900 text-white font-mono text-base px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-bold">gramos</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Glucosa Actual (mg/dL)
            </label>
            <div className="relative">
              <input
                type="number"
                min="30"
                max="500"
                value={calcGlucose}
                onChange={(e) => setCalcGlucose(Number(e.target.value))}
                className="w-full bg-slate-900 text-white font-mono text-base px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-bold">mg/dL</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Momento / Comida
            </label>
            <select
              value={calcMeal}
              onChange={(e) => setCalcMeal(e.target.value as any)}
              className="w-full bg-slate-900 text-white text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
            >
              <option value="breakfast">Desayuno</option>
              <option value="lunch">Almuerzo / Comida</option>
              <option value="dinner">Cena</option>
              <option value="snack">Merienda / Snack</option>
              <option value="correction">Solo Corrección</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Zona de Inyección Sugerida
            </label>
            <select
              value={calcSite}
              onChange={(e) => setCalcSite(e.target.value as InjectionSite)}
              className="w-full bg-slate-900 text-white text-xs sm:text-sm px-3 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
            >
              {Object.entries(SITE_LABELS).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

        </div>

        {/* Suggested Output Banner */}
        <div className="bg-gradient-to-r from-teal-950/70 via-slate-900 to-cyan-950/70 border border-teal-500/40 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-4">
            <div className="text-center sm:text-left">
              <span className="text-xs font-bold text-teal-400 uppercase tracking-wider block">Dosis Sugerida</span>
              <div className="flex items-baseline gap-1.5 justify-center sm:justify-start">
                <span className="text-4xl sm:text-5xl font-display font-extrabold text-white">
                  {bolusResult.totalSuggestedUnits}
                </span>
                <span className="text-sm font-mono font-bold text-teal-300">Unidades (U)</span>
              </div>
            </div>

            <div className="hidden sm:block h-10 w-[1px] bg-slate-700 mx-2" />

            <div className="text-xs text-slate-300 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Bolo por comida:</span>
                <strong className="text-white font-mono">{bolusResult.foodBolus} U</strong>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Corrección glucémica:</span>
                <strong className="text-white font-mono">{bolusResult.correctionBolus > 0 ? `+${bolusResult.correctionBolus}` : bolusResult.correctionBolus} U</strong>
              </div>
              {bolusResult.iobSubtracted > 0 && (
                <div className="flex items-center gap-2 text-amber-300">
                  <span>Descuento por IOB:</span>
                  <strong className="font-mono">-{bolusResult.iobSubtracted} U</strong>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleApplyBolus}
              disabled={bolusResult.totalSuggestedUnits <= 0}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-teal-900/50 transition-all disabled:opacity-40"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Registrar {bolusResult.totalSuggestedUnits} U en Diario</span>
            </button>
          </div>

        </div>

      </div>

      {/* Insulin Logs History Table */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display font-bold text-white text-base">Diario Histórico de Dosis</h3>
            <p className="text-xs text-slate-400">Registro cronológico de insulina rápida y basal administradas</p>
          </div>

          <div className="flex items-center bg-slate-900 p-1 rounded-xl border border-slate-700 text-xs">
            <button
              onClick={() => setFilterType('all')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${filterType === 'all' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Todas ({logs.length})
            </button>
            <button
              onClick={() => setFilterType('rapid')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${filterType === 'rapid' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Rápidas
            </button>
            <button
              onClick={() => setFilterType('basal')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${filterType === 'basal' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Basales
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-700/80 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-2.5 px-3">Fecha / Hora</th>
                <th className="py-2.5 px-3">Dosis & Tipo</th>
                <th className="py-2.5 px-3">Zona de Inyección</th>
                <th className="py-2.5 px-3">Momento & Carbos</th>
                <th className="py-2.5 px-3">Glucosa Previa</th>
                <th className="py-2.5 px-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredLogs.map((log) => {
                const isRapid = log.type === 'rapid';
                return (
                  <tr key={log.id} className="hover:bg-slate-750/50 transition-colors">
                    <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                      <div className="font-medium text-white">
                        {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </div>
                    </td>

                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-display font-extrabold text-white">
                          {log.units} <span className="text-xs font-mono font-normal text-slate-400">U</span>
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                          isRapid ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30' : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        }`}>
                          {isRapid ? 'Rápida' : 'Basal'}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-500 block">{log.brandName}</span>
                    </td>

                    <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="text-xs font-medium">{SITE_LABELS[log.site]?.label || log.site}</span>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                      <span className="text-slate-200 capitalize font-medium">{log.mealTag.replace('_', ' ')}</span>
                      {log.carbsGrams && (
                        <div className="text-[11px] text-teal-400 font-mono">
                          {log.carbsGrams}g carbohidratos
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-3 text-slate-300 whitespace-nowrap font-mono">
                      {log.glucoseAtInjection ? (
                        <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-xs">
                          {log.glucoseAtInjection} mg/dL
                        </span>
                      ) : (
                        <span className="text-slate-600 text-xs">—</span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => onDeleteLog(log.id)}
                        className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-700/60 transition-colors"
                        title="Eliminar registro"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
