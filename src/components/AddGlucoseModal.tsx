import React, { useState } from 'react';
import { X, Activity, Check, Plus, AlertCircle } from 'lucide-react';
import { GlucoseTiming, GlucoseLog } from '../types';
import { evaluateGlucoseLevel, TIMING_LABELS } from '../utils/calculations';
import confetti from 'canvas-confetti';

interface AddGlucoseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (log: Omit<GlucoseLog, 'id' | 'alertLevel'>) => void;
}

export const AddGlucoseModal: React.FC<AddGlucoseModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [value, setValue] = useState<number>(115);
  const [timing, setTiming] = useState<GlucoseTiming>('fasting');
  const [notes, setNotes] = useState<string>('');
  const [associatedMealCarbs, setAssociatedMealCarbs] = useState<string>('');
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);

  if (!isOpen) return null;

  const evalInfo = evaluateGlucoseLevel(value, timing);

  const toggleSymptom = (sym: string) => {
    if (selectedSymptoms.includes(sym)) {
      setSelectedSymptoms(selectedSymptoms.filter((s) => s !== sym));
    } else {
      setSelectedSymptoms([...selectedSymptoms, sym]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value < 20 || value > 600) return;

    onSave({
      value,
      timestamp: new Date().toISOString(),
      timing,
      notes: notes.trim() || undefined,
      associatedMealCarbs: associatedMealCarbs ? Number(associatedMealCarbs) : undefined,
      symptoms: selectedSymptoms.length > 0 ? selectedSymptoms : undefined,
    });

    if (value >= 70 && value <= 140) {
      try {
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch (err) {
        // ignore
      }
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
        
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <Activity className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base">Registrar Medición de Glucosa</h3>
              <p className="text-xs text-slate-400">Captura tu nivel actual con glucómetro o sensor</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto max-h-[80vh]">
          
          {/* Main Glucose Value Input */}
          <div className="text-center p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Nivel de Glucemia (mg/dL)
            </label>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setValue((v) => Math.max(30, v - 5))}
                className="w-10 h-10 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold text-lg border border-slate-700"
              >
                -5
              </button>

              <input
                type="number"
                min="20"
                max="600"
                required
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                className={`w-32 text-center text-4xl font-display font-extrabold py-2 px-2 rounded-xl bg-slate-900 border-2 focus:outline-none transition-colors ${evalInfo.borderColor} ${evalInfo.textColor}`}
              />

              <button
                type="button"
                onClick={() => setValue((v) => Math.min(500, v + 5))}
                className="w-10 h-10 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold text-lg border border-slate-700"
              >
                +5
              </button>
            </div>

            <div className="mt-3">
              <span className={`text-xs px-3 py-1 rounded-full font-semibold ${evalInfo.badgeColor}`}>
                {evalInfo.label}
              </span>
            </div>
          </div>

          {/* Timing Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Momento de la Medición
            </label>
            <select
              value={timing}
              onChange={(e) => setTiming(e.target.value as GlucoseTiming)}
              className="w-full bg-slate-950 text-white text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
            >
              {Object.entries(TIMING_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Carbs Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Carbohidratos de la Comida Relacionada (Opcional)
            </label>
            <div className="relative">
              <input
                type="number"
                min="0"
                max="250"
                placeholder="Ej. 45"
                value={associatedMealCarbs}
                onChange={(e) => setAssociatedMealCarbs(e.target.value)}
                className="w-full bg-slate-950 text-white text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-500">gramos</span>
            </div>
          </div>

          {/* Symptoms Checklist */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Síntomas Presentes
            </label>
            <div className="flex flex-wrap gap-1.5 text-xs">
              {['Sin síntomas (Normal)', 'Sudor frío', 'Temblores', 'Hambre extrema', 'Visión borrosa', 'Sed excesiva', 'Cansancio/Mareo'].map((sym) => {
                const isSelected = selectedSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    className={`px-2.5 py-1 rounded-lg border text-xs transition-colors ${
                      isSelected
                        ? 'bg-teal-500/20 text-teal-300 border-teal-500/50'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {sym}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Notas Adicionales
            </label>
            <input
              type="text"
              placeholder="Ej: Caminé 30 min, comida rica en grasas, noche de insomnio..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 text-white text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md shadow-teal-900/40 transition-colors"
            >
              Guardar Medición
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
