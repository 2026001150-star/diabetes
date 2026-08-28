import React, { useState } from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  Syringe, 
  User, 
  Calendar,
  Layers
} from 'lucide-react';
import { GlucoseLog, InsulinLog, UserProfile, TrendAnalysisResult } from '../types';
import { calculateTIRMetrics, TIMING_LABELS } from '../utils/calculations';

interface ClinicalReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  glucoseLogs: GlucoseLog[];
  insulinLogs: InsulinLog[];
  profile: UserProfile;
}

export const ClinicalReportModal: React.FC<ClinicalReportModalProps> = ({
  isOpen,
  onClose,
  glucoseLogs,
  insulinLogs,
  profile,
}) => {
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiReport, setAiReport] = useState<TrendAnalysisResult | null>(null);

  const metrics = calculateTIRMetrics(glucoseLogs, profile.targetFastingMin, profile.targetPostMealMax);

  // Group readings
  const hypoCount = glucoseLogs.filter((l) => l.value < 70).length;
  const hyperCount = glucoseLogs.filter((l) => l.value >= 180).length;

  const totalInsulinUnits = insulinLogs.reduce((sum, l) => sum + l.units, 0);
  const avgDailyInsulin = (totalInsulinUnits / (Math.max(1, Math.ceil(glucoseLogs.length / 4)))).toFixed(1);

  const handleGenerateAiReport = async () => {
    setIsGeneratingAi(true);
    try {
      const res = await fetch('/api/analyze-glucose-trend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          glucoseLogs,
          insulinLogs,
          userProfile: profile,
        }),
      });

      if (!res.ok) throw new Error('Error al generar reporte');
      const data = await res.json();
      setAiReport(data);
    } catch (err) {
      console.error(err);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportCsv = () => {
    const headers = 'Tipo,Fecha,Hora,Glucosa_mgdL,Momento,Insulina_U,Tipo_Insulina,Zona_Inyeccion,Carbohidratos_g,Notas\n';
    const rows = glucoseLogs.map((g) => {
      const d = new Date(g.timestamp);
      return `Glucosa,${d.toLocaleDateString()},${d.toLocaleTimeString()},${g.value},"${TIMING_LABELS[g.timing] || g.timing}",,,,,${g.associatedMealCarbs || ''},"${g.notes || ''}"`;
    });

    const insulinRows = insulinLogs.map((i) => {
      const d = new Date(i.timestamp);
      return `Insulina,${d.toLocaleDateString()},${d.toLocaleTimeString()},,,${i.units},"${i.type} (${i.brandName})","${i.site}",${i.carbsGrams || ''},"${i.notes || ''}"`;
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + encodeURIComponent(headers + rows.join('\n') + '\n' + insulinRows.join('\n'));
    const link = document.createElement('a');
    link.setAttribute('href', csvContent);
    link.setAttribute('download', `GlucoGuia_Reporte_${profile.name.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Action Bar */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-display font-bold text-white text-lg flex items-center gap-2">
            <FileText className="w-5 h-5 text-teal-400" />
            Informe Clínico & Resumen para Endocrinología
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Documento estructurado con métricas de consenso internacional (ADA / ATTD)
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleGenerateAiReport}
            disabled={isGeneratingAi}
            className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 shadow transition-all disabled:opacity-50"
          >
            {isGeneratingAi ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Analizando Patrones...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-cyan-200" />
                <span>Generar Dictamen IA</span>
              </>
            )}
          </button>

          <button
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar CSV</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {/* Printable Clinical Sheet */}
      <div id="clinical-report-sheet" className="bg-slate-850 border border-slate-700 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6">
        
        {/* Sheet Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-700 pb-5 gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-extrabold text-2xl text-white">GlucoGuía</span>
              <span className="text-xs px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 font-semibold border border-teal-500/40">
                Reporte de Seguimiento Ambulatorio
              </span>
            </div>
            <div className="text-xs text-slate-400 mt-1">
              Fecha de emisión: {new Date().toLocaleDateString('es-ES', { dateStyle: 'full' })}
            </div>
          </div>

          <div className="text-right text-xs text-slate-300">
            <div>Médico Tratante: <strong className="text-white">{profile.doctorName || 'No especificado'}</strong></div>
            <div className="text-slate-400">{profile.doctorPhone}</div>
          </div>
        </div>

        {/* Patient Profile Card */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-900 border border-slate-800 text-xs">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500">Paciente</span>
            <div className="text-sm font-bold text-white mt-0.5">{profile.name}</div>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500">Diagnóstico</span>
            <div className="text-sm font-semibold text-teal-400 mt-0.5 uppercase">{profile.diabetesType}</div>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500">Insulinas en Uso</span>
            <div className="text-xs text-slate-200 mt-0.5">{profile.rapidInsulinBrand} / {profile.basalInsulinBrand}</div>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-500">Ratios Terapéuticos</span>
            <div className="text-xs text-slate-200 mt-0.5 font-mono">ICR 1:{profile.icr}g • ISF 1:{profile.isf}</div>
          </div>
        </div>

        {/* Primary Metrics Grid (ADA Consensus) */}
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Indicadores Glucémicos de Consenso Internacional (ATTD / ADA)
          </h4>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            
            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] uppercase font-semibold text-slate-400">Tiempo en Rango (TIR)</span>
              <div className="text-3xl font-display font-extrabold text-emerald-400 mt-1">{metrics.timeInRange}%</div>
              <span className="text-[11px] text-slate-400 mt-1 block">Meta ADA: &gt;70% (70-180 mg/dL)</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] uppercase font-semibold text-slate-400">HbA1c Estimada (eA1c)</span>
              <div className="text-3xl font-display font-extrabold text-cyan-400 mt-1">{metrics.estimatedA1c || '--'}%</div>
              <span className="text-[11px] text-slate-400 mt-1 block">GMI: {metrics.gmi}%</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] uppercase font-semibold text-slate-400">Glucosa Promedio</span>
              <div className="text-3xl font-display font-extrabold text-white mt-1">{metrics.average || '--'} <span className="text-xs text-slate-500">mg/dL</span></div>
              <span className="text-[11px] text-slate-400 mt-1 block">±{metrics.standardDeviation} DE (Desviación)</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
              <span className="text-[10px] uppercase font-semibold text-slate-400">Eventos de Hipoglucemia</span>
              <div className="text-3xl font-display font-extrabold text-amber-400 mt-1">{hypoCount}</div>
              <span className="text-[11px] text-slate-400 mt-1 block">Bajo meta (&lt;4% del tiempo)</span>
            </div>

          </div>
        </div>

        {/* AI Clinical Insights section */}
        {aiReport && (
          <div className="p-5 rounded-2xl bg-gradient-to-br from-teal-950/40 to-slate-900 border border-teal-500/40 space-y-4">
            <div className="flex items-center gap-2 text-teal-400">
              <Sparkles className="w-5 h-5" />
              <h4 className="font-display font-bold text-white text-base">
                Dictamen Analítico de Patrones Glucémicos (IA)
              </h4>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed italic">
              "{aiReport.summary}"
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <span className="text-xs font-bold text-teal-300 uppercase tracking-wider block mb-2">
                  Patrones Identificados:
                </span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {aiReport.identifiedPatterns.map((pat, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                      <span>{pat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider block mb-2">
                  Recomendaciones Terapéuticas:
                </span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {aiReport.actionableAdvice.map((adv, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0 mt-1.5" />
                      <span>{adv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Summary Table of recent logs */}
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Últimas Lecturas y Dosis Registradas
          </h4>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-700 text-slate-400 uppercase text-[10px] tracking-wider font-semibold">
                  <th className="py-2 px-3">Momento</th>
                  <th className="py-2 px-3">Glucemia</th>
                  <th className="py-2 px-3">Insulina Administrada</th>
                  <th className="py-2 px-3">Carbohidratos</th>
                  <th className="py-2 px-3">Notas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {glucoseLogs.slice(0, 8).map((log) => {
                  // Find associated insulin if any
                  const matchedInsulin = insulinLogs.find((i) => Math.abs(new Date(i.timestamp).getTime() - new Date(log.timestamp).getTime()) < 30 * 60 * 1000);
                  return (
                    <tr key={log.id} className="text-slate-300">
                      <td className="py-2 px-3">
                        {new Date(log.timestamp).toLocaleDateString([], { month: 'short', day: 'numeric' })} - {TIMING_LABELS[log.timing] || log.timing}
                      </td>
                      <td className="py-2 px-3 font-bold font-mono">
                        {log.value} mg/dL
                      </td>
                      <td className="py-2 px-3 font-mono">
                        {matchedInsulin ? `${matchedInsulin.units}U (${matchedInsulin.type})` : '—'}
                      </td>
                      <td className="py-2 px-3">
                        {log.associatedMealCarbs ? `${log.associatedMealCarbs}g` : '—'}
                      </td>
                      <td className="py-2 px-3 text-slate-400">
                        {log.notes || '—'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>

    </div>
  );
};
