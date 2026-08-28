import React, { useState } from 'react';
import { X, User, ShieldCheck, Check, Settings } from 'lucide-react';
import { UserProfile, DiabetesType } from '../types';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaveProfile: (profile: UserProfile) => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  onSaveProfile,
}) => {
  const [formData, setFormData] = useState<UserProfile>(profile);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center border border-teal-500/30">
              <Settings className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-bold text-white text-base">Perfil del Paciente & Parámetros Médicos</h3>
              <p className="text-xs text-slate-400">Personaliza tus rangos objetivos y factores de insulina</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto">
          
          {/* Personal Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Nombre Completo</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-slate-950 text-white text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Tipo de Diabetes</label>
              <select
                value={formData.diabetesType}
                onChange={(e) => setFormData({ ...formData, diabetesType: e.target.value as DiabetesType })}
                className="w-full bg-slate-950 text-white text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
              >
                <option value="type1">Diabetes Tipo 1</option>
                <option value="type2">Diabetes Tipo 2</option>
                <option value="gestational">Diabetes Gestacional</option>
                <option value="lada">Diabetes LADA (1.5)</option>
                <option value="prediabetes">Prediabetes</option>
              </select>
            </div>
          </div>

          {/* Glucose Targets */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-teal-400 uppercase tracking-wider block">
              Rangos Objetivo de Glucosa (mg/dL)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Mínimo en Ayunas</label>
                <input
                  type="number"
                  value={formData.targetFastingMin}
                  onChange={(e) => setFormData({ ...formData, targetFastingMin: Number(e.target.value) })}
                  className="w-full bg-slate-900 text-white font-mono text-xs px-3 py-2 rounded-lg border border-slate-700 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Máximo en Ayunas</label>
                <input
                  type="number"
                  value={formData.targetFastingMax}
                  onChange={(e) => setFormData({ ...formData, targetFastingMax: Number(e.target.value) })}
                  className="w-full bg-slate-900 text-white font-mono text-xs px-3 py-2 rounded-lg border border-slate-700 focus:border-teal-500 focus:outline-none"
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label className="block text-[11px] text-slate-400 mb-1">Máx. Postprandial (2h)</label>
                <input
                  type="number"
                  value={formData.targetPostMealMax}
                  onChange={(e) => setFormData({ ...formData, targetPostMealMax: Number(e.target.value) })}
                  className="w-full bg-slate-900 text-white font-mono text-xs px-3 py-2 rounded-lg border border-slate-700 focus:border-teal-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Insulin Ratios */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
              Parámetros de Dosis & Sensibilidad
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Ratio ICR (g/U)</label>
                <input
                  type="number"
                  value={formData.icr}
                  onChange={(e) => setFormData({ ...formData, icr: Number(e.target.value) })}
                  className="w-full bg-slate-900 text-white font-mono text-xs px-3 py-2 rounded-lg border border-slate-700 focus:border-teal-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-500">1U por cada X gramos</span>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Factor ISF (mg/dL/U)</label>
                <input
                  type="number"
                  value={formData.isf}
                  onChange={(e) => setFormData({ ...formData, isf: Number(e.target.value) })}
                  className="w-full bg-slate-900 text-white font-mono text-xs px-3 py-2 rounded-lg border border-slate-700 focus:border-teal-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-500">1U baja X mg/dL</span>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Duración IOB (Horas)</label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.activeInsulinDurationHours}
                  onChange={(e) => setFormData({ ...formData, activeInsulinDurationHours: Number(e.target.value) })}
                  className="w-full bg-slate-900 text-white font-mono text-xs px-3 py-2 rounded-lg border border-slate-700 focus:border-teal-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-500">Curva activa (3.5 - 5h)</span>
              </div>
            </div>
          </div>

          {/* Insulin Brands */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Marca Insulina Rápida</label>
              <input
                type="text"
                value={formData.rapidInsulinBrand}
                onChange={(e) => setFormData({ ...formData, rapidInsulinBrand: e.target.value })}
                placeholder="Ej. Novorapid, Humalog, Fiasp..."
                className="w-full bg-slate-950 text-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Marca Insulina Basal</label>
              <input
                type="text"
                value={formData.basalInsulinBrand}
                onChange={(e) => setFormData({ ...formData, basalInsulinBrand: e.target.value })}
                placeholder="Ej. Tresiba, Lantus, Toujeo..."
                className="w-full bg-slate-950 text-white text-xs px-3.5 py-2.5 rounded-xl border border-slate-700 focus:border-teal-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
            <span className="text-xs font-bold text-red-400 uppercase tracking-wider block">
              Contacto de Emergencia
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Nombre</label>
                <input
                  type="text"
                  value={formData.emergencyContact.name}
                  onChange={(e) => setFormData({
                    ...formData,
                    emergencyContact: { ...formData.emergencyContact, name: e.target.value }
                  })}
                  className="w-full bg-slate-900 text-white text-xs px-3 py-2 rounded-lg border border-slate-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Teléfono</label>
                <input
                  type="text"
                  value={formData.emergencyContact.phone}
                  onChange={(e) => setFormData({
                    ...formData,
                    emergencyContact: { ...formData.emergencyContact, phone: e.target.value }
                  })}
                  className="w-full bg-slate-900 text-white text-xs px-3 py-2 rounded-lg border border-slate-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Parentesco</label>
                <input
                  type="text"
                  value={formData.emergencyContact.relationship}
                  onChange={(e) => setFormData({
                    ...formData,
                    emergencyContact: { ...formData.emergencyContact, relationship: e.target.value }
                  })}
                  className="w-full bg-slate-900 text-white text-xs px-3 py-2 rounded-lg border border-slate-700 focus:outline-none"
                />
              </div>
            </div>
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
              className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold shadow-md transition-colors"
            >
              Guardar Configuración
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
