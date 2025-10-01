export type Language = 'en' | 'te' | 'hi';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  audioUrl?: string;
}

export interface MediaRecommendation {
  id: string;
  type: 'video' | 'music' | 'article';
  title: string;
  thumbnail?: string;
  url: string;
  description?: string;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  isSpeaking: boolean;
  language: Language;
}
