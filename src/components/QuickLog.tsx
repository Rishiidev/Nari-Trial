import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Droplets, ChevronUp, X, Smile, Activity, MessageSquare, Calendar } from 'lucide-react';
import { format, subDays, parseISO } from 'date-fns';
import { CycleEntry, UserSettings } from '../lib/db';
import { cn } from '../lib/utils';

interface QuickLogProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: CycleEntry) => void;
  settings: UserSettings;
}

export const QuickLog: React.FC<QuickLogProps> = ({ isOpen, onClose, onSave, settings }) => {
  const [showDetails, setShowDetails] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [symptomIntensities, setSymptomIntensities] = useState<Record<string, number | null>>({});
  const [selectedMoods, setSelectedMoods] = useState<string[]>([]);
  const [selectedFlow, setSelectedFlow] = useState<'spotting' | 'light' | 'medium' | 'heavy' | 'none'>('none');
  const [selectedType, setSelectedType] = useState<'period_start' | 'period_end' | 'spotting' | 'ovulation' | 'none'>('none');
  const [notes, setNotes] = useState('');
  const [logDate, setLogDate] = useState(new Date());

  useEffect(() => {
    if (isOpen) {
      setShowDetails(false);
      setSelectedSymptoms([]);
      setSymptomIntensities({});
      setSelectedMoods([]);
      setSelectedFlow('none');
      setSelectedType('none');
      setNotes('');
      setLogDate(new Date());
    }
  }, [isOpen]);

  const handleLog = () => {
    onSave({
      date: format(logDate, 'yyyy-MM-dd'),
      type: selectedType,
      flow: selectedFlow,
      symptoms: selectedSymptoms,
      symptomIntensities: symptomIntensities,
      moods: selectedMoods,
      notes,
    });
    setTimeout(onClose, 300);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          />
          <motion.div 
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 right-0 bg-bg-warm rounded-t-[40px] z-50 safe-bottom shadow-2xl max-h-[90vh] overflow-y-auto"
          >
            <div className="p-6">
              <div className="flex justify-between items-center mb-6 sticky top-0 bg-bg-warm z-10 py-2">
                <h3 className="text-2xl font-serif text-brand-900">Quick Log</h3>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setShowDetails(!showDetails)}
                    className="px-4 py-2 bg-brand-50 rounded-full text-brand-600 text-sm font-medium"
                  >
                    {showDetails ? 'Hide Details' : 'Add Details'}
                  </button>
                  <button onClick={onClose} className="p-2 bg-brand-100 rounded-full text-brand-600">
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* Past Period Log Input */}
              <div className="mb-6 flex items-center gap-2">
                <Calendar size={18} className="text-brand-400" />
                <input 
                  type="date" 
                  value={format(logDate, 'yyyy-MM-dd')}
                  onChange={(e) => setLogDate(parseISO(e.target.value))}
                  className="bg-white p-2 rounded-xl border border-brand-100 text-sm"
                />
              </div>

              {/* Type Selection Buttons */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <button 
                  onClick={() => {
                    if (selectedType === 'period_start') {
                      setSelectedType('none');
                      setSelectedFlow('none');
                    } else {
                      setSelectedType('period_start');
                      setSelectedFlow('medium');
                      setShowDetails(true);
                    }
                  }}
                  className={cn(
                    "py-6 rounded-3xl font-medium text-lg transition-all active:scale-95",
                    selectedType === 'period_start' 
                      ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20" 
                      : "bg-brand-50 text-brand-700 hover:bg-brand-100"
                  )}
                >
                  Start Period
                </button>
                <button 
                  onClick={() => {
                    if (selectedType === 'period_end') {
                      setSelectedType('none');
                    } else {
                      setSelectedType('period_end');
                      setSelectedFlow('none');
                      setShowDetails(true);
                    }
                  }}
                  className={cn(
                    "py-6 rounded-3xl font-medium text-lg transition-all active:scale-95",
                    selectedType === 'period_end' 
                      ? "bg-brand-500 text-white shadow-lg shadow-brand-500/20" 
                      : "bg-brand-50 text-brand-700 hover:bg-brand-100"
                  )}
                >
                  End Period
                </button>
              </div>

              {/* Optional Inputs */}
              <AnimatePresence>
                {showDetails && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-6 mb-6">
                      <div>
                        <p className="text-xs font-bold text-brand-400 uppercase mb-3">Flow Intensity</p>
                        <div className="flex gap-2 flex-wrap">
                          {(['spotting', 'light', 'medium', 'heavy'] as const).map(f => (
                            <button
                              key={f}
                              onClick={() => setSelectedFlow(f)}
                              className={cn(
                                "px-4 py-2 rounded-full text-xs font-medium transition-all capitalize",
                                selectedFlow === f ? "bg-brand-500 text-white" : "bg-white text-brand-400 border border-brand-100"
                              )}
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-brand-400 uppercase mb-3">Symptoms</p>
                        <div className="flex flex-wrap gap-2">
                          {settings.customSymptoms.map(s => (
                            <div key={s} className="flex flex-col gap-1">
                              <button
                                onClick={() => setSelectedSymptoms(prev => prev.includes(s) ? prev.filter(i => i !== s) : [...prev, s])}
                                className={cn(
                                  "px-4 py-2 rounded-full text-xs font-medium transition-all",
                                  selectedSymptoms.includes(s) ? "bg-brand-200 text-brand-900" : "bg-white text-brand-400 border border-brand-100"
                                )}
                              >
                                {s}
                              </button>
                              {selectedSymptoms.includes(s) && (
                                <div className="flex flex-col gap-1 mt-2">
                                  <div className="flex justify-between px-1 text-[10px] font-bold text-brand-400 uppercase tracking-widest">
                                    <span>Mild</span>
                                    <span>Moderate</span>
                                    <span>Severe</span>
                                  </div>
                                  <div className="flex gap-1 justify-between">
                                    {[1, 2, 3, 4, 5].map(i => (
                                      <button 
                                        key={i}
                                        onClick={() => setSymptomIntensities(prev => ({ ...prev, [s]: i }))}
                                        className={cn("flex-1 h-6 rounded-full transition-colors", symptomIntensities[s] === i ? "bg-brand-900" : "bg-brand-100")}
                                      />
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-brand-400 uppercase mb-3">Mood</p>
                        <div className="flex gap-2 flex-wrap">
                          {settings.customMoods.map(m => (
                            <button
                              key={m}
                              onClick={() => setSelectedMoods(prev => prev.includes(m) ? prev.filter(i => i !== m) : [...prev, m])}
                              className={cn(
                                "px-4 py-3 rounded-2xl text-xs font-medium transition-all",
                                selectedMoods.includes(m) ? "bg-brand-200 text-brand-900" : "bg-white text-brand-400 border border-brand-100"
                              )}
                            >
                              {m}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-brand-400 uppercase mb-3">Notes</p>
                        <textarea 
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="w-full p-4 rounded-2xl border border-brand-100 text-sm"
                          placeholder="Add notes..."
                        />
                      </div>
                      <button 
                        onClick={handleLog}
                        className="w-full py-4 bg-brand-900 text-white rounded-2xl font-medium text-lg active:scale-95 transition-transform mt-4"
                      >
                        Save Log
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
