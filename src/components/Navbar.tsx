import React from 'react';
import { 
  Activity, 
  Bot, 
  Syringe, 
  UtensilsCrossed, 
  FileText, 
  AlertTriangle, 
  PlusCircle, 
  ShieldAlert,
  User,
  HeartPulse
} from 'lucide-react';
import { GlucoseLog, UserProfile } from '../types';
import { evaluateGlucoseLevel } from '../utils/calculations';

interface NavbarProps {
  activeTab: 'monitor' | 'ai_chat' | 'insulin' | 'diet_finder' | 'report';
  setActiveTab: (tab: 'monitor' | 'ai_chat' | 'insulin' | 'diet_finder' | 'report') => void;
  latestGlucose: GlucoseLog | null;
  profile: UserProfile;
  onOpenGlucoseModal: () => void;
  onOpenInsulinModal: () => void;
  onOpenEmergencyModal: () => void;
  onOpenProfileModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  latestGlucose,
  profile,
  onOpenGlucoseModal,
  onOpenInsulinModal,
  onOpenEmergencyModal,
  onOpenProfileModal,
}) => {
  const evalResult = latestGlucose ? evaluateGlucoseLevel(latestGlucose.value, latestGlucose.timing) : null;
  const isEmergency = evalResult?.severity === 'critical_hypo' || evalResult?.severity === 'critical_hyper' || evalResult?.severity === 'warning_low';

  return (
    <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
      {/* Top emergency warning bar if critical */}
      {isEmergency && evalResult?.emergencyTitle && (
        <div className={`px-4 py-2 text-xs md:text-sm font-semibold flex items-center justify-between transition-colors ${
          evalResult.severity.includes('hypo') || evalResult.severity.includes('low') 
            ? 'bg-amber-500 text-slate-950' 
            : 'bg-rose-600 text-white'
        }`}>
          <div className="flex items-center gap-2 max-w-4xl mx-auto w-full">
            <AlertTriangle className="w-4 h-4 shrink-0 animate-bounce" />
            <span className="truncate">{evalResult.emergencyTitle} — {evalResult.emergencyAction}</span>
            <button
              onClick={onOpenEmergencyModal}
              className="ml-auto underline font-bold hover:opacity-80 shrink-0 uppercase tracking-wider text-xs"
            >
              Protocolo SOS
            </button>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-teal-500/20 ring-2 ring-teal-400/30">
              <HeartPulse className="w-6 h-6 text-slate-950 font-bold" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-lg sm:text-xl text-white tracking-tight">GlucoGuía</span>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/30 rounded-full">
                  IA Médica
                </span>
              </div>
              <p className="text-[11px] text-slate-400 hidden sm:block">Control diabético, nutrición & diario de insulina</p>
            </div>
          </div>

          {/* Real-time status badge */}
          {latestGlucose && evalResult && (
            <div 
              onClick={() => setActiveTab('monitor')}
              className={`cursor-pointer hidden md:flex items-center gap-2.5 px-3 py-1.5 rounded-xl border transition-all hover:scale-[1.02] ${evalResult.bgColor} ${evalResult.borderColor}`}
              title="Última lectura de glucosa registrada"
            >
              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Glucosa Actual</span>
                <span className={`text-base font-display font-extrabold leading-none ${evalResult.textColor}`}>
                  {latestGlucose.value} <span className="text-[10px] font-normal text-slate-400 font-sans">mg/dL</span>
                </span>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${evalResult.badgeColor}`}>
                {evalResult.label}
              </span>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onOpenEmergencyModal}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-colors"
              title="Protocolo de Hipoglucemia / Cero Emergencias"
            >
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span className="hidden sm:inline">SOS</span>
            </button>

            <button
              onClick={onOpenGlucoseModal}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white shadow-sm transition-colors"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">+ Glucosa</span>
            </button>

            <button
              onClick={onOpenInsulinModal}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-cyan-700 hover:bg-cyan-600 text-white shadow-sm transition-colors"
            >
              <Syringe className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">+ Insulina</span>
            </button>

            <button
              onClick={onOpenProfileModal}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
              title="Perfil del paciente y rangos objetivos"
            >
              <User className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Tab Navigation */}
        <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-2 scrollbar-none border-t border-slate-800/60 text-xs sm:text-sm">
          <button
            onClick={() => setActiveTab('monitor')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-colors shrink-0 ${
              activeTab === 'monitor'
                ? 'bg-teal-500/15 text-teal-300 border border-teal-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Monitoreo & Alertas</span>
          </button>

          <button
            onClick={() => setActiveTab('ai_chat')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-colors shrink-0 ${
              activeTab === 'ai_chat'
                ? 'bg-teal-500/15 text-teal-300 border border-teal-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Bot className="w-4 h-4 text-cyan-400" />
            <span>Consultas IA (Nutrición & Hábitos)</span>
          </button>

          <button
            onClick={() => setActiveTab('insulin')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-colors shrink-0 ${
              activeTab === 'insulin'
                ? 'bg-teal-500/15 text-teal-300 border border-teal-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <Syringe className="w-4 h-4 text-emerald-400" />
            <span>Diario de Insulina & Bolo</span>
          </button>

          <button
            onClick={() => setActiveTab('diet_finder')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-colors shrink-0 ${
              activeTab === 'diet_finder'
                ? 'bg-teal-500/15 text-teal-300 border border-teal-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4 text-amber-400" />
            <span>Alternativas de Dieta</span>
          </button>

          <button
            onClick={() => setActiveTab('report')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg font-medium transition-colors shrink-0 ${
              activeTab === 'report'
                ? 'bg-teal-500/15 text-teal-300 border border-teal-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Informe Médico & A1c</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
