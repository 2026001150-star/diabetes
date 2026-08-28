import React, { useState } from 'react';
import { X, Syringe, MapPin, Check } from 'lucide-react';
import { InsulinLog, InsulinType, InjectionSite, InsulinMealTag, UserProfile, GlucoseLog } from '../types';
import { SITE_LABELS } from '../utils/calculations';

interface AddInsulinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (log: Omit<InsulinLog, 'id'>) => void;
  profile: UserProfile;
  latestGlucose: GlucoseLog | null;
}

export const AddInsulinModal: React.FC<AddInsulinModalProps> = ({
  isOpen,
  onClose,
  onSave,
  profile,
  latestGlucose,
}) => {
  const [units, setUnits] = useState<number>(4.0);
  const [type, setType] = useState<InsulinType>('rapid');
  const [brandName, setBrandName] = useState<string>(profile.rapidInsulinBrand || 'Novorapid');
  const [site, setSite] = useState<InjectionSite>('abdomen_left_lower');
  const [mealTag, setMealTag] = useState<InsulinMealTag>('lunch');
  const [carbsGrams, setCarbsGrams] = useState<string>('');
  const [glucoseAtInjection, setGlucoseAtInjection] = useState<string>(
    latestGlucose ? String(latestGlucose.value) : '120'
  );
  const [notes, setNotes] = useState<string>('');

  if (!isOpen) return null;

  const handleTypeChange = (newType: InsulinType) => {
    setType(newType);
    if (newType === 'rapid') {
      setBrandName(profile.rapidInsulinBrand || 'Novorapid');
    } else if (newType === 'basal') {
      setBrandName(profile.basalInsulinBrand || 'Tresiba');
      setMealTag('bedtime_basal');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (units <= 0 || units > 150) return;

    onSave({
      units,
      type,
      brandName: brandName.trim() || (type === 'rapid' ? 'Insulina Rápida' : 'Insulina Basal'),
      timestamp: new Date().toISOString(),
      site,
      mealTag,
      carbsGrams: carbsGrams ? Number(carbsGrams) : undefined,
      glucoseAtInjection: glucoseAtInjection ? Number(glucoseAtInjection) : undefined,
      notes: notes.trim() || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 flex items-center justify-between bg-slate-850">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Syringe className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base">Registrar Dosis de Insulina</h3>
              <p className="text-xs text-slate-400">Diario de insulina administrada y zona de aplicación</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto max-h-[80vh]">
          
          {/* Type Selector Tabs */}
          <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800">
            <button
              type="button"
              onClick={() => handleTypeChange('rapid')}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                type === 'rapid'
                  ? 'bg-teal-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Insulina Rápida / Prandial
            </button>

            <button
              type="button"
              onClick={() => handleTypeChange('basal')}
              className={`py-2 rounded-lg text-xs font-bold transition-all ${
                type === 'basal'
                  ? 'bg-cyan-700 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Insulina Lenta / Basal
            </button>
          </div>

          {/* Units Input */}
          <div className="text-center p-4 rounded-2xl bg-slate-950/80 border border-slate-800">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
              Dosis Administrada (Unidades)
            </label>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setUnits((u) => Math.max(0.5, Number((u - 0.5).toFixed(1))))}
                className="w-10 h-10 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold text-sm border border-slate-700"
              >
                -0.5
              </button>

              <input
                type="number"
                step="0.5"
                min="0.5"
                max="150"
                required
                value={units}
                onChange={(e) => setUnits(Number(e.target.value))}
                className="w-32 text-center text-4xl font-display font-extrabold py-2 px-2 rounded-xl bg-slate-900 border-2 border-cyan-500/60 text-white focus:outline-none"
              />

              <button
                type="button"
                onClick={() => setUnits((u) => Math.min(100, Number((u + 0.5).toFixed(1))))}
                className="w-10 h-10 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 font-bold text-sm border border-slate-700"
              >
                +0.5
              </button>
            </div>

            <span className="text-[11px] text-slate-400 mt-2 block font-mono">
              Unidades (U) de {brandName}
            </span>
          </div>

          {/* Injection Site Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-cyan-400" />
              <span>Zona Anatómica de Inyección (Rotación)</span>
            </label>
            <select
              value={site}
              onChange={(e) => setSite(e.target.value as InjectionSite)}
              className="w-full bg-slate-950 text-white text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-cyan-500 focus:outline-none"
            >
              {Object.entries(SITE_LABELS).map(([key, item]) => (
                <option key={key} value={key}>
                  {item.label} ({item.group})
                </option>
              ))}
            </select>
          </div>

          {/* Meal Tag & Carbs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Momento / Razón
              </label>
              <select
                value={mealTag}
                onChange={(e) => setMealTag(e.target.value as InsulinMealTag)}
                className="w-full bg-slate-950 text-white text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-cyan-500 focus:outline-none"
              >
                <option value="breakfast">Desayuno</option>
                <option value="lunch">Almuerzo / Comida</option>
                <option value="dinner">Cena</option>
                <option value="snack">Merienda / Snack</option>
                <option value="correction">Corrección aislada</option>
                <option value="bedtime_basal">Basal Nocturna</option>
                <option value="morning_basal">Basal Matutina</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Carbohidratos Ingeridos
              </label>
              <input
                type="number"
                min="0"
                max="250"
                placeholder="Ej. 45 g"
                value={carbsGrams}
                onChange={(e) => setCarbsGrams(e.target.value)}
                className="w-full bg-slate-950 text-white text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-cyan-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Glucose prior to injection */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Glucosa Previa al Inyectar (mg/dL)
            </label>
            <input
              type="number"
              min="30"
              max="500"
              placeholder="Ej. 125"
              value={glucoseAtInjection}
              onChange={(e) => setGlucoseAtInjection(e.target.value)}
              className="w-full bg-slate-950 text-white text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5">
              Notas (Opcional)
            </label>
            <input
              type="text"
              placeholder="Ej: Inyección 15 min antes de comer..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-slate-950 text-white text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          {/* Actions */}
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
              className="px-5 py-2.5 rounded-xl bg-cyan-700 hover:bg-cyan-600 text-white text-xs font-bold shadow-md transition-colors"
            >
              Guardar en Diario
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
