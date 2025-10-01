import { useState } from 'react';
import { MOOD_SCALE, EMOTION_TAGS } from '@/utils/constants';

export interface MoodEntry {
  id: string;
  timestamp: Date;
  moodScore: number;
  emotionTags: string[];
  voiceNote?: string;
  textNote?: string;
  transcription?: string;
}

export const useMood = () => {
  const [currentMood, setCurrentMood] = useState<number>(5);
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);
  const [moodHistory, setMoodHistory] = useState<MoodEntry[]>([]);
  const [isRecording, setIsRecording] = useState(false);

  const addMoodEntry = (entry: Omit<MoodEntry, 'id' | 'timestamp'>) => {
    const newEntry: MoodEntry = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: new Date(),
    };
    setMoodHistory(prev => [newEntry, ...prev]);
    return newEntry;
  };

  const toggleEmotion = (emotion: string) => {
    setSelectedEmotions(prev =>
      prev.includes(emotion)
        ? prev.filter(e => e !== emotion)
        : [...prev, emotion]
    );
  };

  const getMoodColor = (score: number) => {
    if (score <= 3) return 'hsl(var(--destructive))';
    if (score <= 5) return 'hsl(var(--warning))';
    if (score <= 7) return 'hsl(var(--accent))';
    return 'hsl(var(--primary))';
  };

  const getMoodLabel = (score: number) => {
    if (score <= 2) return 'Very Low';
    if (score <= 4) return 'Low';
    if (score <= 6) return 'Moderate';
    if (score <= 8) return 'Good';
    return 'Excellent';
  };

  return {
    currentMood,
    setCurrentMood,
    selectedEmotions,
    setSelectedEmotions,
    toggleEmotion,
    moodHistory,
    addMoodEntry,
    isRecording,
    setIsRecording,
    getMoodColor,
    getMoodLabel,
  };
};
