import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Send, 
  Sparkles, 
  Apple, 
  Dumbbell, 
  Heart, 
  RefreshCw, 
  Copy, 
  Check, 
  Flame, 
  ShieldCheck,
  AlertCircle,
  HelpCircle,
  Lightbulb
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage, GlucoseLog, UserProfile, InsulinLog } from '../types';

interface AiConsultantProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, category?: string) => Promise<void>;
  isLoading: boolean;
  latestGlucose: GlucoseLog | null;
  profile: UserProfile;
  glucoseLogs: GlucoseLog[];
  insulinLogs: InsulinLog[];
  initialPromptPreset?: string | null;
  onClearInitialPreset?: () => void;
}

const CATEGORY_PROMPTS = {
  nutrition: [
    { title: 'Conteo de Carbohidratos', prompt: '¿Cómo calculo las raciones de carbohidratos en un plato de arroz con verduras y pollo para ajustar mi insulina?' },
    { title: 'Desayuno Anti-Picos', prompt: '¿Qué opciones de desayuno saciante y de bajo índice glucémico me recomiendas para evitar picos por la mañana?' },
    { title: 'Etiquetado Nutricional', prompt: '¿Cómo identificar los azúcares ocultos e hidratos netos al leer etiquetas de alimentos en el supermercado?' },
    { title: 'Índice vs Carga Glucémica', prompt: 'Explícame de forma sencilla la diferencia entre índice glucémico y carga glucémica con ejemplos prácticos.' },
  ],
  exercise: [
    { title: 'Ejercicio con Glucosa Alta', prompt: 'Mi glucosa está en 220 mg/dL antes de entrenar. ¿Puedo hacer ejercicio o qué precauciones debo tomar?' },
    { title: 'Prevención de Hipos Nocturnas', prompt: 'Hice entrenamiento de pesas/cardio por la tarde. ¿Cómo evitar una hipoglucemia tardía durante la madrugada?' },
    { title: 'Cardio vs Pesas', prompt: '¿Qué diferencia hay en cómo el cardio y el levantamiento de pesas afectan la sensibilidad a la insulina?' },
    { title: 'Snacks Pre-Entreno', prompt: '¿Qué snack saludable debo consumir antes de salir a caminar o correr si mi glucosa está en 95 mg/dL?' },
  ],
  diet_alt: [
    { title: 'Alternativas al Arroz y Pasta', prompt: '¿Qué sustitutos de bajo impacto glucémico existen para la pasta tradicional y el arroz blanco?' },
    { title: 'Antojos Dulces Seguros', prompt: 'Tengo antojo de postre o chocolate. ¿Qué alternativas seguras y caseras no dispararán mi glucosa?' },
    { title: 'Harinas Bajas en Carbohidratos', prompt: '¿Cuáles son las mejores harinas (almendra, coco, lino) para repostería apta para personas con diabetes?' },
    { title: 'Bebidas e Hidratación', prompt: '¿Qué bebidas refrescantes y naturales son seguras aparte del agua simple y los refrescos artificiales?' },
  ],
  wellness: [
    { title: 'Estrés y Cortisol', prompt: '¿Cómo afecta el estrés laboral y la ansiedad a mis niveles de glucosa en sangre aunque no coma carbohidratos?' },
    { title: 'Calidad del Sueño', prompt: '¿Por qué dormir menos de 7 horas aumenta mi resistencia a la insulina y cómo mejorar mi descanso?' },
    { title: 'Fenómeno del Amanecer', prompt: 'Me acuesto con 110 mg/dL pero amanezco en 150 mg/dL sin haber comido nada. ¿A qué se debe y qué puedo hacer?' },
    { title: 'Cuidado de Pies e Hidratación', prompt: '¿Cuáles son los hábitos diarios esenciales para el cuidado preventivo de la piel y los pies en la diabetes?' },
  ],
};

export const AiConsultant: React.FC<AiConsultantProps> = ({
  messages,
  onSendMessage,
  isLoading,
  latestGlucose,
  profile,
  glucoseLogs,
  insulinLogs,
  initialPromptPreset,
  onClearInitialPreset,
}) => {
  const [inputText, setInputText] = useState('');
  const [activeCategory, setActiveCategory] = useState<'nutrition' | 'exercise' | 'diet_alt' | 'wellness'>('nutrition');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialPromptPreset) {
      setInputText(initialPromptPreset);
      if (onClearInitialPreset) onClearInitialPreset();
    }
  }, [initialPromptPreset, onClearInitialPreset]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    const text = inputText.trim();
    setInputText('');
    await onSendMessage(text, activeCategory);
  };

  const handlePromptClick = async (promptText: string) => {
    if (isLoading) return;
    await onSendMessage(promptText, activeCategory);
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      
      {/* Left Column: Topics, Quick Questions, Patient Context */}
      <div className="lg:col-span-4 space-y-4 flex flex-col">
        
        {/* Category Tabs */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 shadow-xl">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-teal-400" />
            <h3 className="font-display font-bold text-white text-sm">Temas de Consulta</h3>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => setActiveCategory('nutrition')}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                activeCategory === 'nutrition'
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/50 shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Apple className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Nutrición</span>
            </button>

            <button
              onClick={() => setActiveCategory('exercise')}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                activeCategory === 'exercise'
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/50 shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Dumbbell className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Actividad Física</span>
            </button>

            <button
              onClick={() => setActiveCategory('diet_alt')}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                activeCategory === 'diet_alt'
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/50 shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Flame className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Dietas & Sustitutos</span>
            </button>

            <button
              onClick={() => setActiveCategory('wellness')}
              className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                activeCategory === 'wellness'
                  ? 'bg-teal-500/20 text-teal-300 border-teal-500/50 shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 border-slate-700/60 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              <Heart className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Bienestar & Sueño</span>
            </button>
          </div>
        </div>

        {/* Suggested Quick Prompts */}
        <div className="bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 shadow-xl flex-1">
          <div className="flex items-center gap-2 mb-3">
            <Lightbulb className="w-4 h-4 text-amber-400" />
            <h4 className="font-display font-bold text-white text-xs uppercase tracking-wider">Preguntas Frecuentes</h4>
          </div>

          <div className="space-y-2">
            {CATEGORY_PROMPTS[activeCategory].map((item, idx) => (
              <button
                key={idx}
                onClick={() => handlePromptClick(item.prompt)}
                disabled={isLoading}
                className="w-full text-left p-2.5 rounded-xl bg-slate-900/70 hover:bg-slate-900 border border-slate-700/70 hover:border-teal-500/50 text-slate-300 hover:text-white transition-all group shadow-sm disabled:opacity-50"
              >
                <div className="text-xs font-semibold text-teal-400 group-hover:text-teal-300 flex items-center justify-between">
                  <span>{item.title}</span>
                  <span className="text-[10px] text-slate-500 group-hover:text-teal-400">Preguntar →</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {item.prompt}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Live Patient Context Indicator */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3 text-xs text-slate-400">
          <div className="flex items-center gap-2 text-teal-400 font-semibold text-[11px] mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Contexto Activo del Paciente:</span>
          </div>
          <p className="text-[11px]">
            {profile.name} ({profile.diabetesType.toUpperCase()}) • Última glucosa: <strong className="text-white">{latestGlucose ? `${latestGlucose.value} mg/dL` : 'No registrada'}</strong> • ISF: 1:{profile.isf} • ICR: 1:{profile.icr}g
          </p>
        </div>

      </div>

      {/* Right Column: Chat Window & Input */}
      <div className="lg:col-span-8 bg-slate-800/80 border border-slate-700/80 rounded-2xl flex flex-col shadow-xl overflow-hidden h-[640px]">
        
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-700/80 bg-slate-850 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-500 to-cyan-400 flex items-center justify-center text-slate-950 font-bold shadow-md">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display font-bold text-white text-sm">GlucoGuía AI - Consultor Clínico</h3>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                </span>
              </div>
              <p className="text-[11px] text-slate-400">Basado en estándares ADA de endocrinología y nutrición</p>
            </div>
          </div>

          <div className="text-[10px] px-2.5 py-1 rounded-full bg-slate-900 text-slate-400 border border-slate-700 hidden sm:block">
            Gemini 3.7 Flash
          </div>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0 border border-teal-500/30 mt-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[88%] sm:max-w-[80%] rounded-2xl p-4 text-xs sm:text-sm shadow-md ${
                    isUser
                      ? 'bg-teal-600 text-white rounded-tr-none'
                      : 'bg-slate-900/90 text-slate-200 border border-slate-700/80 rounded-tl-none'
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap leading-relaxed">{msg.text}</p>
                  ) : (
                    <div>
                      <div className="markdown-content text-slate-200 leading-relaxed">
                        <ReactMarkdown>{msg.text}</ReactMarkdown>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="flex items-center gap-1">
                          <Check className="w-3 h-3 text-teal-400" />
                          Orientación personalizada
                        </span>

                        <button
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="flex items-center gap-1 text-slate-400 hover:text-white px-2 py-0.5 rounded hover:bg-slate-800 transition-colors"
                          title="Copiar respuesta"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-400" />
                              <span className="text-emerald-400">Copiado</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copiar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  <div className={`text-[10px] mt-1.5 ${isUser ? 'text-teal-200 text-right' : 'text-slate-500'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-700 text-slate-200 flex items-center justify-center shrink-0 border border-slate-600 mt-1">
                    <span className="font-bold text-xs">{profile.name.charAt(0)}</span>
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-300 flex items-center justify-center shrink-0 border border-teal-500/30">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-slate-900/90 border border-slate-700/80 rounded-2xl rounded-tl-none p-4 text-xs text-slate-300 flex items-center gap-3">
                <RefreshCw className="w-4 h-4 text-teal-400 animate-spin" />
                <span>Analizando pautas clínicas y preparando respuesta personalizada...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="p-3 sm:p-4 bg-slate-850 border-t border-slate-700/80">
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Pregunta sobre nutrición, ejercicio, recetas o síntomas (${profile.diabetesType.toUpperCase()})...`}
              disabled={isLoading}
              className="flex-1 bg-slate-900 text-white placeholder-slate-500 text-xs sm:text-sm px-4 py-3 rounded-xl border border-slate-700 focus:outline-none focus:border-teal-500 transition-colors disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="px-4 py-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm flex items-center gap-2 transition-all shadow-md disabled:opacity-40 disabled:hover:bg-teal-600 shrink-0"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Enviar</span>
            </button>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 text-center">
            Nota médica: GlucoGuía AI brinda soporte educativo y recomendaciones. Consulte siempre a su endocrinólogo o médico tratante para cambios de medicación.
          </p>
        </form>

      </div>

    </div>
  );
};
