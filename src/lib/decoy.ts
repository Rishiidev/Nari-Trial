import { CycleEntry } from './db';
import { format, subDays } from 'date-fns';

export const generateFakeEntries = (): CycleEntry[] => {
  const entries: CycleEntry[] = [];
  const today = new Date();
  
  // Generate 3 cycles with varied lengths (26-32 days)
  let currentDay = today;
  for (let cycle = 0; cycle < 3; cycle++) {
    const cycleLength = 26 + Math.floor(Math.random() * 7);
    const periodLength = 3 + Math.floor(Math.random() * 3);
    
    for (let day = 0; day < cycleLength; day++) {
      const date = subDays(currentDay, day);
      
      let type: CycleEntry['type'] = 'spotting';
      let symptoms: string[] = [];
      let moods: string[] = [];
      
      if (day < periodLength) {
        type = 'period_start';
        symptoms = Math.random() > 0.5 ? ['cramps', 'fatigue'] : ['headache'];
        moods = ['irritable', 'sad'];
      } else if (day === Math.floor(cycleLength / 2)) {
        type = 'ovulation';
        moods = ['happy', 'energetic'];
      } else {
        moods = ['calm', 'happy'];
      }
      
      entries.push({
        date: format(date, 'yyyy-MM-dd'),
        type,
        flow: type === 'period_start' ? 'medium' : 'none',
        symptoms,
        moods,
        notes: type === 'period_start' ? 'Fake period' : 'Fake day',
        symptomIntensities: {}
      });
    }
    currentDay = subDays(currentDay, cycleLength);
  }
  return entries;
};
