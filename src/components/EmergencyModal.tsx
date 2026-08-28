import React from 'react';
import { 
  X, 
  ShieldAlert, 
  Phone, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  HeartHandshake, 
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { UserProfile, GlucoseLog } from '../types';

interface EmergencyModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  latestGlucose: GlucoseLog | null;
  onAskAi: (question: string) => void;
}

export const EmergencyModal: React.FC<EmergencyModalProps> = ({
  isOpen,
  onClose,
  profile,
  latestGlucose,
  onAskAi,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-red-500/50 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-red-950/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-500 text-white flex items-center justify-center font-bold shadow-lg shadow-red-500/30 animate-pulse">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-lg">Protocolos de Alerta & Emergencia</h3>
              <p className="text-xs text-red-200">Guías de acción inmediata de la Asociación Americana de Diabetes (ADA)</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 space-y-5 overflow-y-auto">
          
          {/* Emergency Contact Bar */}
          <div className="p-4 rounded-xl bg-slate-850 border border-slate-700 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-md">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Contacto de Emergencia Registrado:</span>
              <div className="text-sm font-bold text-white mt-0.5">{profile.emergencyContact.name}</div>
              <span className="text-xs text-slate-400">{profile.emergencyContact.relationship} • {profile.emergencyContact.phone}</span>
            </div>

            <a
              href={`tel:${profile.emergencyContact.phone}`}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-2 shadow transition-colors shrink-0"
            >
              <Phone className="w-4 h-4" />
              <span>Llamar Ahora</span>
            </a>
          </div>

          {/* Protocol 1: ADA 15-15 Rule for Hypoglycemia */}
          <div className="p-4 rounded-2xl bg-amber-950/40 border border-amber-500/50 space-y-3">
            <div className="flex items-center gap-2 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
              <h4 className="font-display font-bold text-white text-base">
                Hipoglucemia (&lt; 70 mg/dL) — Regla 15-15
              </h4>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-3 rounded-xl bg-slate-900/80 border border-amber-500/30">
                <strong className="text-amber-300 block mb-1">Paso 1: Consume 15g</strong>
                <p className="text-slate-300 leading-relaxed">
                  1/2 vaso de jugo o refresco regular, 3-4 caramelos masticables, o 1 cucharada de miel/azúcar disuelta.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-amber-500/30">
                <strong className="text-amber-300 block mb-1">Paso 2: Espera 15 min</strong>
                <p className="text-slate-300 leading-relaxed">
                  Permanece sentado y en reposo absoluto para permitir que la glucosa ingrese al torrente sanguíneo.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-amber-500/30">
                <strong className="text-amber-300 block mb-1">Paso 3: Mide de Nuevo</strong>
                <p className="text-slate-300 leading-relaxed">
                  Si sigue por debajo de 70 mg/dL, repite los 15g de carbohidratos. Una vez superado, consume un snack mixto (proteína + carbohidrato complejo).
                </p>
              </div>
            </div>
          </div>

          {/* Protocol 2: Severe Hypo (<54 mg/dL / Loss of Consciousness) */}
          <div className="p-4 rounded-2xl bg-red-950/50 border border-red-500/60 space-y-2">
            <h4 className="font-display font-bold text-red-300 text-sm flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span>Hipoglucemia Severa (&lt; 54 mg/dL) o Pérdida de Consciencia</span>
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              • <strong>NO</strong> introducir líquidos ni comida en la boca si la persona está inconsciente.<br />
              • Administrar <strong>Glucagón</strong> (spray nasal Baqsimi o inyección intramuscular).<br />
              • Colocar al paciente de lado (posición de seguridad) y llamar al número de emergencias médicas (112 / 911).
            </p>
          </div>

          {/* Protocol 3: Hyperglycemia (>250 mg/dL) */}
          <div className="p-4 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-2">
            <h4 className="font-display font-bold text-orange-300 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-orange-400" />
              <span>Hiperglucemia Marcada (≥ 250 mg/dL)</span>
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              • Bebe abundante agua pura (sin edulcorantes) para prevenir la deshidratación y facilitar la excreción renal de glucosa.<br />
              • Revisa presencia de cetonas en sangre/orina si eres Tipo 1.<br />
              • Aplica dosis de corrección según la fórmula médica si no hay insulina activa (IOB) acumulada.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-850 flex items-center justify-between gap-2">
          <button
            onClick={() => {
              onClose();
              onAskAi('Tengo una duda de emergencia sobre mis síntomas de glucosa actuales y qué hacer paso a paso.');
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-teal-400" />
            <span>Consultar al Asistente IA</span>
          </button>

          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold transition-colors"
          >
            Entendido / Cerrar
          </button>
        </div>

      </div>
    </div>
  );
};
