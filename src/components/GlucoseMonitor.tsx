import React, { useState } from 'react';
import { 
  Activity, 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertCircle, 
  CheckCircle2, 
  Clock, 
  Plus, 
  Trash2, 
  Sparkles,
  Zap,
  Info,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { GlucoseLog, UserProfile } from '../types';
import { evaluateGlucoseLevel, calculateTIRMetrics, TIMING_LABELS } from '../utils/calculations';

interface GlucoseMonitorProps {
  logs: GlucoseLog[];
  profile: UserProfile;
  onAddGlucoseClick: () => void;
  onDeleteLog: (id: string) => void;
  onSelectQuickAction: (actionText: string) => void;
  isSimulating: boolean;
  onToggleSimulation: () => void;
  onTriggerRealtimeSample: (value: number) => void;
}

export const GlucoseMonitor: React.FC<GlucoseMonitorProps> = ({
  logs,
  profile,
  onAddGlucoseClick,
  onDeleteLog,
  onSelectQuickAction,
  isSimulating,
  onToggleSimulation,
  onTriggerRealtimeSample,
}) => {
  const [timeFilter, setTimeFilter] = useState<'24h' | '3d' | '7d' | 'all'>('7d');
  const [selectedTimingFilter, setSelectedTimingFilter] = useState<string>('all');

  // Sort logs by time (newest first for table, oldest first for chart)
  const sortedLogs = [...logs].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
  const latestLog = sortedLogs[0] || null;
  const previousLog = sortedLogs[1] || null;

  // Filter logs by timeframe
  const now = new Date().getTime();
  const filteredLogs = sortedLogs.filter((log) => {
    const logTime = new Date(log.timestamp).getTime();
    if (timeFilter === '24h' && now - logTime > 24 * 3600 * 1000) return false;
    if (timeFilter === '3d' && now - logTime > 3 * 24 * 3600 * 1000) return false;
    if (timeFilter === '7d' && now - logTime > 7 * 24 * 3600 * 1000) return false;
    if (selectedTimingFilter !== 'all' && log.timing !== selectedTimingFilter) return false;
    return true;
  });

  const chartLogs = [...filteredLogs].reverse(); // Oldest to newest for graphing
  const metrics = calculateTIRMetrics(filteredLogs, profile.targetFastingMin, profile.targetPostMealMax);

  // Trend direction
  let trendIcon = <Minus className="w-5 h-5 text-slate-400" />;
  let trendText = 'Estable';
  if (latestLog && previousLog) {
    const diff = latestLog.value - previousLog.value;
    if (diff >= 15) {
      trendIcon = <TrendingUp className="w-6 h-6 text-amber-400 animate-pulse" />;
      trendText = `Subiendo (+${diff} mg/dL)`;
    } else if (diff <= -15) {
      trendIcon = <TrendingDown className="w-6 h-6 text-cyan-400 animate-pulse" />;
      trendText = `Bajando (${diff} mg/dL)`;
    }
  }

  const latestEval = latestLog ? evaluateGlucoseLevel(latestLog.value, latestLog.timing) : null;

  // Render SVG Glucose Trend Line
  const minVal = Math.min(...chartLogs.map((l) => l.value), 50);
  const maxVal = Math.max(...chartLogs.map((l) => l.value), 260);
  const svgWidth = 800;
  const svgHeight = 260;
  const paddingY = 30;
  const paddingX = 45;

  const getY = (val: number) => {
    const usableHeight = svgHeight - paddingY * 2;
    const ratio = (val - minVal) / (maxVal - minVal || 1);
    return svgHeight - paddingY - ratio * usableHeight;
  };

  const getX = (index: number) => {
    if (chartLogs.length <= 1) return svgWidth / 2;
    const usableWidth = svgWidth - paddingX * 2;
    return paddingX + (index / (chartLogs.length - 1)) * usableWidth;
  };

  const pointsString = chartLogs.map((log, i) => `${getX(i)},${getY(log.value)}`).join(' ');

  return (
    <div className="space-y-6">
      
      {/* Top Banner Alert if active */}
      {latestEval && (latestEval.severity !== 'normal') && (
        <div className={`p-4 rounded-2xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg ${latestEval.bgColor} ${latestEval.borderColor}`}>
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-xl mt-0.5 shrink-0 ${latestEval.badgeColor}`}>
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base text-white">
                  {latestEval.emergencyTitle || latestEval.label}
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-slate-900/60 font-mono text-slate-300">
                  {latestLog.value} mg/dL
                </span>
              </div>
              <p className="text-sm text-slate-200 mt-1 max-w-3xl leading-relaxed">
                {latestEval.emergencyAction}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto shrink-0">
            {latestEval.severity.includes('hypo') || latestEval.severity.includes('low') ? (
              <button
                onClick={() => onSelectQuickAction('¿Qué debo comer exactamente según la regla 15-15 para subir mi glucosa de forma segura?')}
                className="w-full md:w-auto px-3.5 py-2 text-xs font-bold rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 flex items-center justify-center gap-1.5 transition-all shadow"
              >
                <Sparkles className="w-4 h-4" />
                Consultar Rescate IA
              </button>
            ) : (
              <button
                onClick={() => onSelectQuickAction(`Mi glucosa está en ${latestLog.value} mg/dL. ¿Qué recomendaciones de hidratación, descanso y pautas de insulina debo considerar?`)}
                className="w-full md:w-auto px-3.5 py-2 text-xs font-bold rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 flex items-center justify-center gap-1.5 transition-all shadow"
              >
                <Sparkles className="w-4 h-4 text-cyan-400" />
                Guía de Hiperglucemia
              </button>
            )}
          </div>
        </div>
      )}

      {/* Hero Real-Time Monitoring Card & Key Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Latest Realtime Glucose Meter */}
        <div className="lg:col-span-4 bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 flex flex-col justify-between shadow-xl relative overflow-hidden">
          {/* Subtle glow background */}
          <div className={`absolute -right-12 -bottom-12 w-48 h-48 rounded-full blur-3xl opacity-20 pointer-events-none ${
            latestEval?.severity === 'normal' ? 'bg-emerald-500' :
            latestEval?.severity === 'warning_low' || latestEval?.severity === 'critical_hypo' ? 'bg-amber-500' : 'bg-rose-500'
          }`} />

          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-teal-400" />
                <h3 className="font-display font-bold text-white text-base">Nivel en Tiempo Real</h3>
              </div>

              {/* Simulation status pill */}
              <button
                onClick={onToggleSimulation}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                  isSimulating 
                    ? 'bg-teal-500/20 text-teal-300 border-teal-500/40 animate-pulse' 
                    : 'bg-slate-700/60 text-slate-400 border-slate-600 hover:text-slate-200'
                }`}
                title="Simula lecturas periódicas de un sensor continuo de glucosa (CGM)"
              >
                <Zap className="w-3 h-3" />
                <span>{isSimulating ? 'Sensor Activo' : 'Simular CGM'}</span>
              </button>
            </div>

            {/* Main Value Gauge Display */}
            {latestLog ? (
              <div className="my-6 text-center">
                <div className="inline-flex items-center justify-center p-1 rounded-full bg-gradient-to-b from-slate-700 to-slate-800 shadow-inner mb-2">
                  <div className="px-6 py-4 rounded-full bg-slate-900 border border-slate-700 flex flex-col items-center">
                    <div className="flex items-center justify-center gap-2">
                      <span className={`text-5xl sm:text-6xl font-display font-extrabold tracking-tight ${latestEval?.textColor || 'text-white'}`}>
                        {latestLog.value}
                      </span>
                      <div className="flex flex-col items-center">
                        {trendIcon}
                        <span className="text-[10px] uppercase font-bold text-slate-400 font-mono">mg/dL</span>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold ${latestEval?.badgeColor}`}>
                        {latestEval?.label}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-400 flex items-center justify-center gap-1.5 mt-2">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Registrado hace poco ({new Date(latestLog.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })})</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Momento: <strong className="text-slate-300">{TIMING_LABELS[latestLog.timing] || latestLog.timing}</strong>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-slate-400 text-sm">
                No hay mediciones registradas aún.
              </div>
            )}
          </div>

          {/* Quick simulator buttons for testing alerts */}
          <div className="pt-3 border-t border-slate-700/60">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Probar Alertas en Vivo:</span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-xs">
              <button
                onClick={() => onTriggerRealtimeSample(52)}
                className="py-1.5 px-1 text-center rounded-lg bg-red-950/60 hover:bg-red-900/60 text-red-300 border border-red-800/60 transition-colors font-medium text-[11px]"
                title="Simular Hipoglucemia Crítica 52 mg/dL"
              >
                52 mg/dL
              </button>
              <button
                onClick={() => onTriggerRealtimeSample(68)}
                className="py-1.5 px-1 text-center rounded-lg bg-amber-950/60 hover:bg-amber-900/60 text-amber-300 border border-amber-800/60 transition-colors font-medium text-[11px]"
                title="Simular Hipoglucemia Leve 68 mg/dL"
              >
                68 mg/dL
              </button>
              <button
                onClick={() => onTriggerRealtimeSample(115)}
                className="py-1.5 px-1 text-center rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 text-emerald-300 border border-emerald-800/60 transition-colors font-medium text-[11px]"
                title="Simular Glucosa Normal 115 mg/dL"
              >
                115 mg/dL
              </button>
              <button
                onClick={() => onTriggerRealtimeSample(265)}
                className="py-1.5 px-1 text-center rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-800/60 transition-colors font-medium text-[11px]"
                title="Simular Hiperglucemia 265 mg/dL"
              >
                265 mg/dL
              </button>
            </div>

            <button
              onClick={onAddGlucoseClick}
              className="mt-3 w-full py-2.5 rounded-xl bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-teal-900/40 transition-all"
            >
              <Plus className="w-4 h-4" />
              Nueva Medición Manual
            </button>
          </div>
        </div>

        {/* Right: Key Clinical Metrics (TIR, HbA1c, Average, Variability) */}
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          
          {/* Time In Range (TIR) Card */}
          <div className="col-span-2 bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-lg">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Tiempo en Rango (TIR)</span>
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-medium">Meta ADA: &gt;70%</span>
            </div>

            <div className="flex items-baseline gap-2 my-2">
              <span className="text-4xl sm:text-5xl font-display font-extrabold text-white">
                {metrics.timeInRange}%
              </span>
              <span className="text-xs text-slate-400">en objetivo ({profile.targetFastingMin} - {profile.targetPostMealMax} mg/dL)</span>
            </div>

            {/* Multi-segmented Progress Bar */}
            <div className="space-y-1.5 mt-2">
              <div className="h-3 w-full rounded-full bg-slate-900 overflow-hidden flex shadow-inner">
                <div 
                  style={{ width: `${metrics.timeBelow}%` }} 
                  className="bg-amber-500 h-full transition-all" 
                  title={`Por debajo (<70): ${metrics.timeBelow}%`} 
                />
                <div 
                  style={{ width: `${metrics.timeInRange}%` }} 
                  className="bg-emerald-500 h-full transition-all" 
                  title={`En rango (70-180): ${metrics.timeInRange}%`} 
                />
                <div 
                  style={{ width: `${metrics.timeAbove}%` }} 
                  className="bg-rose-500 h-full transition-all" 
                  title={`Por encima (>180): ${metrics.timeAbove}%`} 
                />
              </div>

              <div className="flex justify-between text-[11px] text-slate-400 font-mono">
                <span className="text-amber-400">Bajo: {metrics.timeBelow}%</span>
                <span className="text-emerald-400 font-bold">En Rango: {metrics.timeInRange}%</span>
                <span className="text-rose-400">Alto: {metrics.timeAbove}%</span>
              </div>
            </div>
          </div>

          {/* Estimated HbA1c */}
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-lg">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">HbA1c Estimada</span>
            <div className="my-2">
              <span className="text-3xl font-display font-extrabold text-cyan-400">
                {metrics.estimatedA1c || '--'}%
              </span>
              <p className="text-[11px] text-slate-400 mt-1">Fórmula clínica eA1c</p>
            </div>
            <div className="text-[10px] text-slate-500 border-t border-slate-700/50 pt-1">
              GMI: {metrics.gmi || '--'}%
            </div>
          </div>

          {/* Average Glucose */}
          <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between shadow-lg">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Promedio Glucosa</span>
            <div className="my-2">
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-display font-extrabold text-white">
                  {metrics.average || '--'}
                </span>
                <span className="text-[10px] text-slate-400 font-mono">mg/dL</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">± {metrics.standardDeviation} DE (Desviación)</p>
            </div>
            <div className="text-[10px] text-slate-500 border-t border-slate-700/50 pt-1">
              {metrics.totalReadings} registros analizados
            </div>
          </div>

          {/* Quick AI Advisor Recommendation Card */}
          <div className="col-span-2 sm:col-span-4 bg-gradient-to-r from-teal-950/40 via-slate-800 to-cyan-950/40 border border-teal-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0 border border-teal-500/30">
                <Sparkles className="w-5 h-5 text-teal-400" />
              </div>
              <div>
                <span className="text-xs font-bold text-teal-300 uppercase tracking-wider">Orientación IA Personalizada</span>
                <p className="text-xs text-slate-200 mt-0.5">
                  {metrics.timeInRange >= 70 
                    ? '¡Excelente control glucémico! Tu tiempo en rango cumple las metas clínicas de la ADA.'
                    : metrics.timeBelow > 10
                    ? 'Se detectan episodios de hipoglucemia frecuentes. Revisa el horario de comidas y ajuste de basales.'
                    : 'Puedes optimizar los picos postprandiales aumentando la fibra en tus comidas principales.'}
                </p>
              </div>
            </div>

            <button
              onClick={() => onSelectQuickAction(`Basado en mi promedio glucémico de ${metrics.average} mg/dL y ${metrics.timeInRange}% de tiempo en rango, ¿qué ajustes nutricionales y de bienestar me recomiendas?`)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-500/20 hover:bg-teal-500/30 text-teal-300 border border-teal-500/40 transition-colors flex items-center gap-1 shrink-0"
            >
              <span>Ver análisis completo</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Glucose Trend Graph Section */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 className="font-display font-bold text-white text-base sm:text-lg flex items-center gap-2">
              <Activity className="w-5 h-5 text-teal-400" />
              Curva de Tendencia y Variabilidad Glucémica
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Zona sombreada en verde = Rango objetivo ({profile.targetFastingMin} - {profile.targetPostMealMax} mg/dL)
            </p>
          </div>

          {/* Timefilter pills */}
          <div className="flex items-center bg-slate-900/80 p-1 rounded-xl border border-slate-700/70 text-xs">
            <button
              onClick={() => setTimeFilter('24h')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${timeFilter === '24h' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              24 Horas
            </button>
            <button
              onClick={() => setTimeFilter('3d')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${timeFilter === '3d' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              3 Días
            </button>
            <button
              onClick={() => setTimeFilter('7d')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${timeFilter === '7d' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              7 Días
            </button>
            <button
              onClick={() => setTimeFilter('all')}
              className={`px-3 py-1 rounded-lg font-medium transition-colors ${timeFilter === 'all' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              Todos
            </button>
          </div>
        </div>

        {/* SVG Chart Rendering */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[640px] h-[260px] relative bg-slate-900/70 rounded-xl border border-slate-800 p-2">
            
            <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-full overflow-visible">
              <defs>
                <linearGradient id="glucoseGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Target Zone Shaded Band (e.g. 70 to 180 mg/dL) */}
              <rect
                x={paddingX}
                y={getY(profile.targetPostMealMax)}
                width={svgWidth - paddingX * 2}
                height={Math.max(0, getY(profile.targetFastingMin) - getY(profile.targetPostMealMax))}
                fill="#10b981"
                fillOpacity="0.12"
                stroke="#10b981"
                strokeOpacity="0.25"
                strokeDasharray="4 4"
              />

              {/* Threshold Guides Lines */}
              <line 
                x1={paddingX} 
                y1={getY(180)} 
                x2={svgWidth - paddingX} 
                y2={getY(180)} 
                stroke="#f97316" 
                strokeOpacity="0.35" 
                strokeDasharray="3 3" 
              />
              <text x={paddingX - 5} y={getY(180) + 3} fill="#f97316" fontSize="10" textAnchor="end" className="font-mono">180</text>

              <line 
                x1={paddingX} 
                y1={getY(70)} 
                x2={svgWidth - paddingX} 
                y2={getY(70)} 
                stroke="#f59e0b" 
                strokeOpacity="0.35" 
                strokeDasharray="3 3" 
              />
              <text x={paddingX - 5} y={getY(70) + 3} fill="#f59e0b" fontSize="10" textAnchor="end" className="font-mono">70</text>

              {chartLogs.length > 1 && (
                <>
                  {/* Area fill */}
                  <polygon
                    points={`${pointsString} ${getX(chartLogs.length - 1)},${svgHeight - paddingY} ${getX(0)},${svgHeight - paddingY}`}
                    fill="url(#glucoseGradient)"
                  />

                  {/* Connecting Line */}
                  <polyline
                    fill="none"
                    stroke="#2dd4bf"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={pointsString}
                  />
                </>
              )}

              {/* Data Points */}
              {chartLogs.map((log, i) => {
                const cx = getX(i);
                const cy = getY(log.value);
                const isHypo = log.value < 70;
                const isHyper = log.value > 180;
                const pointColor = isHypo ? '#f59e0b' : isHyper ? '#f43f5e' : '#10b981';

                return (
                  <g key={log.id} className="cursor-pointer group">
                    <circle
                      cx={cx}
                      cy={cy}
                      r="5.5"
                      fill={pointColor}
                      stroke="#0f172a"
                      strokeWidth="2.5"
                      className="transition-transform group-hover:scale-150"
                    />

                    {/* Value label above point */}
                    <text
                      x={cx}
                      y={cy - 10}
                      fill="#e2e8f0"
                      fontSize="10"
                      fontWeight="bold"
                      textAnchor="middle"
                      className="opacity-0 group-hover:opacity-100 transition-opacity font-mono"
                    >
                      {log.value}
                    </text>

                    {/* Time label on x axis */}
                    <text
                      x={cx}
                      y={svgHeight - 10}
                      fill="#64748b"
                      fontSize="9"
                      textAnchor="middle"
                      className="font-mono"
                    >
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Glucose Log Table & Filters */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-display font-bold text-white text-base">Historial Reciente de Mediciones</h3>
            <p className="text-xs text-slate-400">Detalle de registros con momento y síntomas reportados</p>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={selectedTimingFilter}
              onChange={(e) => setSelectedTimingFilter(e.target.value)}
              className="bg-slate-900 text-slate-200 text-xs px-3 py-1.5 rounded-lg border border-slate-700 focus:outline-none focus:border-teal-500"
            >
              <option value="all">Todos los momentos</option>
              <option value="fasting">En ayunas</option>
              <option value="after_breakfast">Post-desayuno</option>
              <option value="after_lunch">Post-almuerzo</option>
              <option value="after_dinner">Post-cena</option>
              <option value="exercise_after">Post-ejercicio</option>
              <option value="bedtime">Antes de dormir</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-700/80 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                <th className="py-2.5 px-3">Fecha / Hora</th>
                <th className="py-2.5 px-3">Nivel (mg/dL)</th>
                <th className="py-2.5 px-3">Momento</th>
                <th className="py-2.5 px-3">Notas & Carbohidratos</th>
                <th className="py-2.5 px-3 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredLogs.slice(0, 10).map((log) => {
                const evalInfo = evaluateGlucoseLevel(log.value, log.timing);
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
                        <span className={`text-base font-display font-extrabold ${evalInfo.textColor}`}>
                          {log.value}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${evalInfo.badgeColor}`}>
                          {evalInfo.label}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                      <span className="px-2 py-1 rounded bg-slate-900/60 border border-slate-700/50 text-xs">
                        {TIMING_LABELS[log.timing] || log.timing}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-slate-400">
                      {log.notes && <div className="text-slate-200 text-xs">{log.notes}</div>}
                      {log.associatedMealCarbs && (
                        <div className="text-[11px] text-teal-400 font-mono">
                          Carbohidratos: {log.associatedMealCarbs}g
                        </div>
                      )}
                      {log.symptoms && log.symptoms.length > 0 && (
                        <div className="text-[11px] text-amber-300">
                          Síntomas: {log.symptoms.join(', ')}
                        </div>
                      )}
                      {!log.notes && !log.associatedMealCarbs && (!log.symptoms || log.symptoms.length === 0) && (
                        <span className="text-slate-600 text-xs">—</span>
                      )}
                    </td>

                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <button
                        onClick={() => onDeleteLog(log.id)}
                        className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-slate-700/60 transition-colors"
                        title="Eliminar medición"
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
