import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { GlucoseMonitor } from './components/GlucoseMonitor';
import { AiConsultant } from './components/AiConsultant';
import { InsulinJournal } from './components/InsulinJournal';
import { DietAlternativeFinder } from './components/DietAlternativeFinder';
import { ClinicalReportModal } from './components/ClinicalReportModal';
import { AddGlucoseModal } from './components/AddGlucoseModal';
import { AddInsulinModal } from './components/AddInsulinModal';
import { EmergencyModal } from './components/EmergencyModal';
import { ProfileModal } from './components/ProfileModal';
import { 
  initialProfile, 
  initialGlucoseLogs, 
  initialInsulinLogs, 
  initialChatMessages 
} from './utils/initialData';
import { GlucoseLog, InsulinLog, UserProfile, ChatMessage, InjectionSite } from './types';
import { evaluateGlucoseLevel } from './utils/calculations';

export default function App() {
  const [activeTab, setActiveTab] = useState<'monitor' | 'ai_chat' | 'insulin' | 'diet_finder' | 'report'>('monitor');
  
  // Persistent local states
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('glucoguia_profile');
    return saved ? JSON.parse(saved) : initialProfile;
  });

  const [glucoseLogs, setGlucoseLogs] = useState<GlucoseLog[]>(() => {
    const saved = localStorage.getItem('glucoguia_glucose_logs');
    return saved ? JSON.parse(saved) : initialGlucoseLogs;
  });

  const [insulinLogs, setInsulinLogs] = useState<InsulinLog[]>(() => {
    const saved = localStorage.getItem('glucoguia_insulin_logs');
    return saved ? JSON.parse(saved) : initialInsulinLogs;
  });

  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('glucoguia_chat_messages');
    return saved ? JSON.parse(saved) : initialChatMessages;
  });

  const [isAiLoading, setIsAiLoading] = useState(false);
  const [initialPromptPreset, setInitialPromptPreset] = useState<string | null>(null);

  // Modals
  const [isGlucoseModalOpen, setIsGlucoseModalOpen] = useState(false);
  const [isInsulinModalOpen, setIsInsulinModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  // Simulation of Continuous Glucose Monitor (CGM)
  const [isSimulating, setIsSimulating] = useState(false);
  const simulationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('glucoguia_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem('glucoguia_glucose_logs', JSON.stringify(glucoseLogs));
  }, [glucoseLogs]);

  useEffect(() => {
    localStorage.setItem('glucoguia_insulin_logs', JSON.stringify(insulinLogs));
  }, [insulinLogs]);

  useEffect(() => {
    localStorage.setItem('glucoguia_chat_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  // CGM Simulation loop
  useEffect(() => {
    if (isSimulating) {
      simulationIntervalRef.current = setInterval(() => {
        setGlucoseLogs((prev) => {
          const lastVal = prev[0]?.value || 110;
          // Random slight drift (+- 4 to 8 mg/dL)
          const drift = Math.floor(Math.random() * 17) - 8;
          const nextVal = Math.max(55, Math.min(280, lastVal + drift));
          const newLog: GlucoseLog = {
            id: 'g-sim-' + Date.now(),
            value: nextVal,
            timestamp: new Date().toISOString(),
            timing: 'fasting',
            notes: 'Lectura automática de sensor CGM',
            alertLevel: evaluateGlucoseLevel(nextVal, 'fasting').severity,
          };
          return [newLog, ...prev];
        });
      }, 15000); // Every 15 seconds
    } else {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
      }
    }

    return () => {
      if (simulationIntervalRef.current) {
        clearInterval(simulationIntervalRef.current);
      }
    };
  }, [isSimulating]);

  const latestGlucose = glucoseLogs[0] || null;

  // Handlers for Adding Data
  const handleAddGlucose = (newLogData: Omit<GlucoseLog, 'id' | 'alertLevel'>) => {
    const evalResult = evaluateGlucoseLevel(newLogData.value, newLogData.timing);
    const newLog: GlucoseLog = {
      ...newLogData,
      id: 'g-' + Date.now(),
      alertLevel: evalResult.severity,
    };
    setGlucoseLogs((prev) => [newLog, ...prev]);
  };

  const handleDeleteGlucose = (id: string) => {
    setGlucoseLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const handleAddInsulin = (newLogData: Omit<InsulinLog, 'id'>) => {
    const newLog: InsulinLog = {
      ...newLogData,
      id: 'i-' + Date.now(),
    };
    setInsulinLogs((prev) => [newLog, ...prev]);
  };

  const handleDeleteInsulin = (id: string) => {
    setInsulinLogs((prev) => prev.filter((l) => l.id !== id));
  };

  const handleApplyCalculatedBolus = (units: number, carbs: number, site: InjectionSite, mealTag: any) => {
    handleAddInsulin({
      units,
      type: 'rapid',
      brandName: profile.rapidInsulinBrand || 'Insulina Rápida',
      timestamp: new Date().toISOString(),
      site,
      mealTag,
      carbsGrams: carbs,
      glucoseAtInjection: latestGlucose?.value,
      notes: `Bolo calculado (${carbs}g carbos)`,
    });
  };

  const handleTriggerRealtimeSample = (val: number) => {
    const evalResult = evaluateGlucoseLevel(val, 'fasting');
    const newLog: GlucoseLog = {
      id: 'g-sample-' + Date.now(),
      value: val,
      timestamp: new Date().toISOString(),
      timing: 'fasting',
      notes: 'Muestra de simulación en vivo',
      alertLevel: evalResult.severity,
    };
    setGlucoseLogs((prev) => [newLog, ...prev]);
  };

  // AI Chat Handler
  const handleSendMessage = async (text: string, category?: string) => {
    const userMsg: ChatMessage = {
      id: 'msg-' + Date.now(),
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
      category: category as any,
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setIsAiLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history: chatMessages.slice(-6),
          contextData: {
            profile,
            latestGlucose: latestGlucose ? { value: latestGlucose.value, timing: latestGlucose.timing } : null,
          },
          category,
        }),
      });

      if (!res.ok) {
        throw new Error('Error al consultar el servicio');
      }

      const data = await res.json();
      const modelMsg: ChatMessage = {
        id: 'msg-' + (Date.now() + 1),
        role: 'model',
        text: data.reply || 'No fue posible obtener respuesta del asistente.',
        timestamp: new Date().toISOString(),
        category: category as any,
      };

      setChatMessages((prev) => [...prev, modelMsg]);
    } catch (err: any) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: 'msg-' + (Date.now() + 1),
        role: 'model',
        text: 'Lo siento, hubo un problema al conectar con el asistente médico. Por favor verifica tu conexión y vuelve a intentar.',
        timestamp: new Date().toISOString(),
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAskAiFromAnywhere = (promptText: string) => {
    setInitialPromptPreset(promptText);
    setActiveTab('ai_chat');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col antialiased">
      
      {/* Navigation Header */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        latestGlucose={latestGlucose}
        profile={profile}
        onOpenGlucoseModal={() => setIsGlucoseModalOpen(true)}
        onOpenInsulinModal={() => setIsInsulinModalOpen(true)}
        onOpenEmergencyModal={() => setIsEmergencyModalOpen(true)}
        onOpenProfileModal={() => setIsProfileModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'monitor' && (
          <GlucoseMonitor
            logs={glucoseLogs}
            profile={profile}
            onAddGlucoseClick={() => setIsGlucoseModalOpen(true)}
            onDeleteLog={handleDeleteGlucose}
            onSelectQuickAction={handleAskAiFromAnywhere}
            isSimulating={isSimulating}
            onToggleSimulation={() => setIsSimulating(!isSimulating)}
            onTriggerRealtimeSample={handleTriggerRealtimeSample}
          />
        )}

        {activeTab === 'ai_chat' && (
          <AiConsultant
            messages={chatMessages}
            onSendMessage={handleSendMessage}
            isLoading={isAiLoading}
            latestGlucose={latestGlucose}
            profile={profile}
            glucoseLogs={glucoseLogs}
            insulinLogs={insulinLogs}
            initialPromptPreset={initialPromptPreset}
            onClearInitialPreset={() => setInitialPromptPreset(null)}
          />
        )}

        {activeTab === 'insulin' && (
          <InsulinJournal
            logs={insulinLogs}
            latestGlucose={latestGlucose}
            profile={profile}
            onAddInsulinClick={() => setIsInsulinModalOpen(true)}
            onDeleteLog={handleDeleteInsulin}
            onApplyCalculatedBolus={handleApplyCalculatedBolus}
          />
        )}

        {activeTab === 'diet_finder' && (
          <DietAlternativeFinder
            profile={profile}
            onAskAi={handleAskAiFromAnywhere}
          />
        )}

        {activeTab === 'report' && (
          <ClinicalReportModal
            isOpen={true}
            onClose={() => setActiveTab('monitor')}
            glucoseLogs={glucoseLogs}
            insulinLogs={insulinLogs}
            profile={profile}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 py-4 text-center text-xs text-slate-500 bg-slate-950/60">
        <p>GlucoGuía — Aplicación de Cuidado Diabético Inteligente y Diario Clínico Personal.</p>
        <p className="text-[11px] text-slate-600 mt-0.5">
          Desarrollado bajo estándares clínicos ADA. Los datos se almacenan localmente en su dispositivo.
        </p>
      </footer>

      {/* Modals */}
      <AddGlucoseModal
        isOpen={isGlucoseModalOpen}
        onClose={() => setIsGlucoseModalOpen(false)}
        onSave={handleAddGlucose}
      />

      <AddInsulinModal
        isOpen={isInsulinModalOpen}
        onClose={() => setIsInsulinModalOpen(false)}
        onSave={handleAddInsulin}
        profile={profile}
        latestGlucose={latestGlucose}
      />

      <EmergencyModal
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        profile={profile}
        latestGlucose={latestGlucose}
        onAskAi={handleAskAiFromAnywhere}
      />

      <ProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={profile}
        onSaveProfile={setProfile}
      />

    </div>
  );
}
