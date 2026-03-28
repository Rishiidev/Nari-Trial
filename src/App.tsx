import React, { useState, useMemo } from 'react';
import { 
  Calendar as CalendarIcon, 
  Settings as SettingsIcon, 
  Plus, 
  Droplets, 
  Info,
  ChevronRight,
  ShieldCheck,
  Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, isSameDay, parseISO, differenceInDays } from 'date-fns';
import { CycleEntry } from './lib/db';

import { useCycle } from './hooks/useCycle';
import { Calendar } from './components/Calendar';
import { QuickLog } from './components/QuickLog';
import { Onboarding } from './components/Onboarding';
import { Settings } from './components/Settings';
import { LockScreen } from './components/LockScreen';
import { PredictionExplanation } from './components/PredictionExplanation';
import { generateFakeEntries } from './lib/decoy';
import { cn } from './lib/utils';
import { getCycleDay, getStatusMessage, isDateInPeriod } from './lib/predictions';

export default function App() {
  const { 
    entries, 
    settings, 
    predictions, 
    loading, 
    addEntry, 
    updateEntry, 
    updateSettings, 
    clearData 
  } = useCycle();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isLogOpen, setIsLogOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isDecoyMode, setIsDecoyMode] = useState(false);
  const [isExitingDecoy, setIsExitingDecoy] = useState(false);
  const [decoyEntries, setDecoyEntries] = useState<CycleEntry[]>([]);

  // Initial lock check
  React.useEffect(() => {
    if (settings.isAppLocked) {
      setIsLocked(true);
    }
  }, [settings.isAppLocked]);

  const handleUnlock = (isDecoy: boolean) => {
    setIsLocked(false);
    setIsExitingDecoy(false);
    setIsDecoyMode(isDecoy);
    if (isDecoy) {
      setDecoyEntries(generateFakeEntries());
    }
  };

  const currentEntries = isDecoyMode ? decoyEntries : entries;
  const selectedEntry = useMemo(() => {
    return currentEntries.find(e => isSameDay(parseISO(e.date), selectedDate));
  }, [currentEntries, selectedDate]);

  const cycleDay = useMemo(() => {
    return getCycleDay(new Date(), currentEntries);
  }, [currentEntries]);

  const isPeriodActive = useMemo(() => {
    return isDateInPeriod(new Date(), currentEntries);
  }, [currentEntries]);

  if (loading) return (
    <div className="fixed inset-0 bg-bg-warm flex items-center justify-center">
      <motion.div 
        animate={{ scale: [1, 1.1, 1] }}
        transition={{ repeat: Infinity, duration: 2 }}
        className="text-brand-500"
      >
        <Droplets size={48} />
      </motion.div>
    </div>
  );

  if (!settings.onboardingComplete) {
    return (
      <Onboarding 
        onComplete={(cycle, period) => {
          updateSettings({ 
            averageCycleLength: cycle, 
            averagePeriodLength: period, 
            onboardingComplete: true 
          });
        }} 
      />
    );
  }

  if (isLocked) {
    return <LockScreen onUnlock={handleUnlock} settings={settings} isExitDecoyMode={isExitingDecoy} onUpdateSettings={updateSettings} />;
  }

  if (isDecoyMode) {
    return (
      <div className="min-h-screen bg-bg-warm flex flex-col max-w-md mx-auto relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full bg-red-500 text-white text-center py-1 text-xs z-[100]">
          Decoy Mode Active
        </div>
        <Calendar 
          entries={decoyEntries} 
          predictions={null}
          selectedDate={selectedDate} 
          onDateSelect={setSelectedDate} 
        />
        <button 
          onClick={() => {
            setIsExitingDecoy(true);
            setIsLocked(true);
          }}
          className="absolute bottom-6 right-6 p-4 bg-brand-900 text-white rounded-full shadow-lg"
        >
          <Lock size={24} />
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-warm flex flex-col max-w-md mx-auto relative overflow-hidden">
      {/* Header */}
      <header className="p-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif text-brand-900">Nari</h1>
          <div className="flex items-center gap-1.5 text-brand-400 bg-brand-50 px-2 py-0.5 rounded-full w-fit">
            <ShieldCheck size={12} className="text-brand-500" />
            <span className="text-[9px] uppercase tracking-widest font-bold">Local Only</span>
          </div>
        </div>
        <button 
          onClick={() => setIsSettingsOpen(true)}
          className="p-3 bg-white rounded-2xl shadow-sm border border-brand-50 text-brand-600 active:scale-95 transition-transform"
        >
          <SettingsIcon size={20} />
        </button>
      </header>

      <main className="flex-1 px-6 space-y-6 pb-32 overflow-y-auto">
        {/* Status Card */}
        <section className="bg-gradient-to-br from-white to-brand-50/50 rounded-[40px] p-8 shadow-lg shadow-brand-100/50 border border-brand-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Droplets size={120} />
          </div>
          <div className="relative z-10 space-y-6">
            <div>
              <p className="text-brand-400 text-xs uppercase tracking-widest font-bold mb-2">Current Status</p>
              <h2 className="text-4xl sm:text-5xl font-serif text-brand-900 leading-tight tracking-tight">
                {getStatusMessage(cycleDay, currentEntries, predictions)}
              </h2>
            </div>
            
            {predictions && predictions.confidence !== 'none' && (
              <div className="bg-white/80 backdrop-blur-sm p-5 rounded-3xl border border-brand-100 flex flex-col gap-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-brand-400 text-[10px] uppercase tracking-widest font-bold">Next Period</p>
                      <div className={cn(
                        "px-1.5 py-0.5 rounded-full text-[8px] uppercase tracking-widest font-bold",
                        predictions.confidence === 'high' ? "bg-green-100 text-green-700" :
                        predictions.confidence === 'medium' ? "bg-yellow-100 text-yellow-700" :
                        "bg-brand-100 text-brand-700"
                      )}>
                        {predictions.confidence} Confidence
                      </div>
                    </div>
                    <p className="text-brand-900 font-serif text-xl">
                      {predictions.isVariable 
                        ? `${format(predictions.nextPeriodStartRange[0], 'MMM d')} - ${format(predictions.nextPeriodStartRange[1], 'MMM d')}`
                        : format(predictions.nextPeriodStartRange[0], 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-brand-500 font-bold text-2xl">
                      {differenceInDays(predictions.nextPeriodStartRange[0], new Date()) > 0 
                        ? differenceInDays(predictions.nextPeriodStartRange[0], new Date())
                        : 0}
                      {predictions.isVariable && differenceInDays(predictions.nextPeriodStartRange[1], new Date()) > differenceInDays(predictions.nextPeriodStartRange[0], new Date()) && `-${differenceInDays(predictions.nextPeriodStartRange[1], new Date())}`}
                    </p>
                    <p className="text-brand-400 text-[10px] uppercase tracking-widest font-bold">Days Away</p>
                  </div>
                </div>
                
                <div className="pt-3 border-t border-brand-100/50">
                  <p className="text-xs text-brand-600 font-medium">{predictions.message}</p>
                  {predictions.helperText && (
                    <p className="text-[10px] text-brand-400 mt-1">{predictions.helperText}</p>
                  )}
                  {predictions.isVariable && predictions.recentCycleLengths.length > 0 && (
                    <p className="text-[10px] text-brand-400 mt-1">
                      Your last cycles: {predictions.recentCycleLengths.join(', ')} days
                    </p>
                  )}
                </div>
              </div>
            )}
            {predictions && predictions.confidence === 'none' && (
              <div className="bg-white/80 backdrop-blur-sm p-5 rounded-3xl border border-brand-100 shadow-sm">
                <p className="text-sm text-brand-600 font-medium">{predictions.message}</p>
              </div>
            )}

            <div className="flex gap-3">
              <button 
                onClick={() => {
                  setSelectedDate(new Date());
                  addEntry({
                    date: format(new Date(), 'yyyy-MM-dd'),
                    type: isPeriodActive ? 'period_end' : 'period_start',
                    flow: isPeriodActive ? 'none' : 'medium',
                    symptoms: [],
                    moods: [],
                    notes: ''
                  });
                }}
                className="flex-1 bg-gradient-to-r from-brand-500 to-brand-600 text-white px-6 py-4 rounded-2xl font-medium shadow-lg shadow-brand-500/30 flex items-center justify-center gap-2 active:scale-95 transition-all hover:shadow-xl hover:from-brand-600 hover:to-brand-700"
              >
                <Plus size={20} />
                <span>{isPeriodActive ? 'End Period' : 'Start Period'}</span>
              </button>
              <button 
                onClick={() => {
                  setSelectedDate(new Date());
                  setIsLogOpen(true);
                }}
                className="px-6 py-4 bg-white border border-brand-200 text-brand-700 rounded-2xl font-medium text-sm shadow-sm active:scale-95 transition-all hover:bg-brand-50"
              >
                Log Symptoms
              </button>
            </div>
          </div>
        </section>

        {/* Calendar */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-lg font-serif text-brand-900">Calendar</h3>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-brand-200 rounded-full" />
                <span className="text-[10px] text-brand-400 uppercase font-bold">Logged</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 border border-dashed border-brand-300 rounded-full" />
                <span className="text-[10px] text-brand-400 uppercase font-bold">Predicted</span>
              </div>
            </div>
          </div>
          <Calendar 
            entries={entries} 
            predictions={predictions}
            selectedDate={selectedDate} 
            onDateSelect={(date) => {
              setSelectedDate(date);
              setIsLogOpen(true);
            }} 
          />
        </section>

        {/* Quick Insights */}
        <section className="grid grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-brand-100 space-y-2">
            <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center text-brand-500">
              <CalendarIcon size={16} />
            </div>
            <p className="text-xs text-brand-400 font-medium">Avg Cycle</p>
            <p className="text-xl font-serif text-brand-900">{settings.averageCycleLength} days</p>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-brand-100 space-y-2">
            <div className="w-8 h-8 bg-brand-100 rounded-full flex items-center justify-center text-brand-500">
              <Droplets size={16} />
            </div>
            <p className="text-xs text-brand-400 font-medium">Avg Period</p>
            <p className="text-xl font-serif text-brand-900">{settings.averagePeriodLength} days</p>
          </div>
        </section>

        {/* Prediction Explanation */}
        <section>
          <PredictionExplanation entries={entries} />
        </section>
      </main>

      {/* Navigation / Quick Action */}
      <nav className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-bg-warm via-bg-warm to-transparent pointer-events-none">
        <div className="max-w-md mx-auto flex justify-center pointer-events-auto">
          <button 
            onClick={() => {
              setSelectedDate(new Date());
              setIsLogOpen(true);
            }}
            className="w-16 h-16 bg-brand-900 text-white rounded-full shadow-2xl flex items-center justify-center active:scale-90 transition-transform"
          >
            <Plus size={32} />
          </button>
        </div>
      </nav>

      {/* Modals */}
      <QuickLog 
        isOpen={isLogOpen}
        onClose={() => setIsLogOpen(false)}
        onSave={(entry) => {
          addEntry(entry);
        }}
        settings={settings}
      />

      <AnimatePresence>
        {isSettingsOpen && (
          <Settings 
            settings={settings}
            entries={entries}
            onUpdateSettings={updateSettings}
            onClearData={clearData}
            onBack={() => setIsSettingsOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
