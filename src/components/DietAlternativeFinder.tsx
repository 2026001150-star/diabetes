import React, { useState } from 'react';
import { 
  UtensilsCrossed, 
  Search, 
  Sparkles, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  Flame, 
  Apple, 
  Leaf, 
  RefreshCw,
  Lightbulb,
  ChevronRight
} from 'lucide-react';
import { MealAnalysisResult, UserProfile } from '../types';

interface DietAlternativeFinderProps {
  profile: UserProfile;
  onAskAi: (question: string) => void;
}

const CURATED_SWAPS = [
  {
    category: 'Granos y Harinas',
    original: 'Arroz Blanco Tradicional',
    origCarbs: '45g por taza (IG Alto: 73)',
    replacement: 'Arroz de Coliflor o Arroz Salvaje Integral',
    newCarbs: '5g por taza (IG Bajo: 15)',
    benefit: 'Reduce el impacto glucémico en un 85% y aporta fibra y antioxidantes.',
    tag: 'Bajo en Carbohidratos',
  },
  {
    category: 'Pastas y Fideos',
    original: 'Pasta de Trigo Refinado',
    origCarbs: '40g por porción (IG Alto: 60-70)',
    replacement: 'Fideos Shirataki (Konjac) o Espaguetis de Calabacín',
    newCarbs: '2g - 4g por porción (IG Bajo: <10)',
    benefit: 'Permite disfrutar salsas boloñesa o pesto sin alterar la glucemia postprandial.',
    tag: 'Keto / Diabetic-Friendly',
  },
  {
    category: 'Panes y Desayunos',
    original: 'Pan Blanco de Molde o Bollería',
    origCarbs: '25g por rebanada (IG Alto: 75)',
    replacement: 'Pan 100% de Harina de Almendras o Lino / Pan de Centeno Puro',
    newCarbs: '3g netos por rebanada (IG Bajo: 25)',
    benefit: 'Grasas monoinsaturadas y proteínas que ralentizan la absorción de glucosa.',
    tag: 'Rico en Fibra',
  },
  {
    category: 'Postres y Dulces',
    original: 'Helado Tradicional con Azúcar',
    origCarbs: '35g azúcares rápidos',
    replacement: 'Mousse de Aguacate con Cacao 100% y Eritritol / Stevia pura',
    newCarbs: '4g carbohidratos netos',
    benefit: 'Sacia el deseo de chocolate sin disparar la insulina ni generar picos tardíos.',
    tag: 'Cero Azúcar Añadido',
  },
  {
    category: 'Bebidas y Refrescos',
    original: 'Refrescos Azucarados y Jugos de Frutas',
    origCarbs: '35-40g azúcar líquido de absorción inmediata',
    replacement: 'Agua Gasificada con Rodajas de Limón, Menta Fresca y Jengibre',
    newCarbs: '0g carbohidratos',
    benefit: 'Evita el pico glucémico más peligroso para personas con diabetes.',
    tag: '100% Hidratante',
  },
  {
    category: 'Snacks y Picoteo',
    original: 'Papas Fritas y Galletas Saladas',
    origCarbs: '28g carbohidratos ultraprocesados',
    replacement: 'Nueces, Almendras Tostadas y Chips Horneados de Kale/Calabacín',
    newCarbs: '3g por puñado',
    benefit: 'Magnesio y ácidos grasos Omega-3 que mejoran la sensibilidad celular a la insulina.',
    tag: 'Grasas Cardiosaludables',
  },
];

export const DietAlternativeFinder: React.FC<DietAlternativeFinderProps> = ({
  profile,
  onAskAi,
}) => {
  const [searchMeal, setSearchMeal] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<MealAnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchMeal.trim() || isAnalyzing) return;

    setIsAnalyzing(true);
    setErrorMessage(null);
    setAnalysisResult(null);

    try {
      const res = await fetch('/api/analyze-meal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mealDescription: searchMeal.trim(),
          diabetesType: profile.diabetesType,
        }),
      });

      if (!res.ok) {
        throw new Error('No se pudo analizar el alimento');
      }

      const data = await res.json();
      setAnalysisResult(data);
    } catch (err: any) {
      console.error(err);
      setErrorMessage('Ocurrió un error al contactar al analizador nutricional. Intenta de nuevo.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSampleClick = (sample: string) => {
    setSearchMeal(sample);
  };

  return (
    <div className="space-y-6">
      
      {/* Hero Search & AI Food Analyzer */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-400 flex items-center justify-center text-slate-950 font-bold shadow-md">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-white text-base sm:text-lg">
              Analizador de Alimentos & Buscador de Alternativas Saludables
            </h3>
            <p className="text-xs text-slate-400">
              Escribe cualquier comida o antojo para conocer su impacto glucémico y recibir sustitutos deliciosos de bajo impacto.
            </p>
          </div>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleAnalyze} className="mt-4 flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-5 h-5 text-slate-500 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchMeal}
              onChange={(e) => setSearchMeal(e.target.value)}
              placeholder="Ej: Pizza de pepperoni, Arroz frito, Helado de vainilla, Tacos de bistec con tortilla de maíz..."
              className="w-full bg-slate-900 text-white placeholder-slate-500 text-xs sm:text-sm pl-11 pr-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={!searchMeal.trim() || isAnalyzing}
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all disabled:opacity-40"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Analizando...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analizar Impacto</span>
              </>
            )}
          </button>
        </form>

        {/* Quick Sample Search Buttons */}
        <div className="flex items-center gap-2 mt-3 overflow-x-auto pb-1 text-xs">
          <span className="text-slate-500 text-[11px] shrink-0">Prueba con:</span>
          {['Plato de espaguetis con queso', 'Arroz chaufa con plátano', 'Hamburguesa con papas fritas', 'Tostada con mermelada y café', 'Pastel de tres leches'].map((sample, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSampleClick(sample)}
              className="px-2.5 py-1 rounded-lg bg-slate-900/60 hover:bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 text-[11px] whitespace-nowrap transition-colors"
            >
              {sample}
            </button>
          ))}
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}
      </div>

      {/* Analysis Result Display */}
      {analysisResult && (
        <div className="bg-slate-800/90 border border-amber-500/40 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5 animate-in fade-in duration-300">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/80 pb-4">
            <div>
              <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Evaluación Nutricional</span>
              <h4 className="font-display font-bold text-white text-xl mt-0.5">{analysisResult.foodName}</h4>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">Carbohidratos Est.</span>
                <span className="text-lg font-mono font-extrabold text-white">~{analysisResult.estimatedCarbsGrams}g</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 uppercase block font-semibold">Índice Glucémico</span>
                <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                  analysisResult.glycemicIndex === 'Alto' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                  analysisResult.glycemicIndex === 'Medio' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                  'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                }`}>
                  {analysisResult.glycemicIndex}
                </span>
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs sm:text-sm text-slate-300 leading-relaxed">
            <strong className="text-amber-300 block mb-1">Impacto en la Glucemia:</strong>
            {analysisResult.glycemicImpactExplanation}
          </div>

          {/* Smart mitigation tips */}
          {analysisResult.smartTips && analysisResult.smartTips.length > 0 && (
            <div>
              <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                <span>Consejos para mitigar el pico si decides consumirlo:</span>
              </h5>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
                {analysisResult.smartTips.map((tip, idx) => (
                  <li key={idx} className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-teal-400 shrink-0 mt-0.5" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Generated Low-Glycemic Alternatives */}
          <div>
            <h5 className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Leaf className="w-4 h-4 text-emerald-400" />
              <span>Alternativas Inteligentes de Sustitución:</span>
            </h5>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {analysisResult.alternatives.map((alt, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-xl bg-slate-900 border border-emerald-500/30 hover:border-emerald-500/60 transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="font-display font-bold text-white text-sm">{alt.name}</span>
                      <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800">
                        {alt.carbs}g Carbos
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 mb-2 leading-relaxed">
                      {alt.whyBetter}
                    </p>

                    {alt.prepTip && (
                      <div className="text-[11px] text-teal-300/90 bg-teal-950/40 p-2 rounded-lg border border-teal-900">
                        <strong>Preparación:</strong> {alt.prepTip}
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => onAskAi(`¿Cómo preparo paso a paso la receta de "${alt.name}" como sustituto saludable para controlar mi glucosa?`)}
                    className="mt-3 text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 self-start"
                  >
                    <span>Pedir receta completa a la IA</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Curated Diabetic Swaps Guide */}
      <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-5 sm:p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-display font-bold text-white text-base">
              Guía Esencial de Reemplazos Diabéticos de Bajo Índice Glucémico
            </h3>
            <p className="text-xs text-slate-400">
              Sustituciones cotidianas recomendadas por educadores en diabetes
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CURATED_SWAPS.map((item, idx) => (
            <div
              key={idx}
              className="bg-slate-900/80 border border-slate-700/70 rounded-xl p-4 flex flex-col justify-between hover:border-slate-600 transition-all shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] uppercase font-bold text-amber-400 tracking-wider">
                    {item.category}
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                    {item.tag}
                  </span>
                </div>

                {/* Original vs Replacement */}
                <div className="space-y-2 my-2">
                  <div className="p-2 rounded-lg bg-rose-950/30 border border-rose-900/40 text-xs">
                    <span className="text-[10px] text-rose-400 uppercase font-bold block">Alimento Tradicional (Evitar/Reducir):</span>
                    <strong className="text-white text-xs">{item.original}</strong>
                    <div className="text-[11px] text-slate-400">{item.origCarbs}</div>
                  </div>

                  <div className="p-2 rounded-lg bg-emerald-950/30 border border-emerald-900/40 text-xs">
                    <span className="text-[10px] text-emerald-400 uppercase font-bold block">Sustituto Saludable Recomendado:</span>
                    <strong className="text-emerald-300 text-xs">{item.replacement}</strong>
                    <div className="text-[11px] text-slate-300">{item.newCarbs}</div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
                  {item.benefit}
                </p>
              </div>

              <button
                onClick={() => onAskAi(`Dame 3 ideas de platos y recetas fáciles utilizando "${item.replacement}" en mi dieta diaria.`)}
                className="mt-3 text-xs text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-1 self-start"
              >
                <span>Consultar recetas</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
