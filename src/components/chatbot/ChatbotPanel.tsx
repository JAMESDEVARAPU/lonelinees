import { useState, useRef, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Send, Volume2, VolumeX } from "lucide-react";
import VoiceInput from "./VoiceInput";
import RecommendationCard from "@/components/recommendations/RecommendationCard";
import { useChat } from "@/hooks/useChat";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";

type Language = 'en' | 'hi' | 'te';

const ChatbotPanel = () => {
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState<Language>('en');
  const [autoPlay, setAutoPlay] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const { messages, sendMessage, isLoading } = useChat(language);
  const { speak, stop, isSpeaking } = useTextToSpeech();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    const lastMessage = messages[messages.length - 1];
    if (autoPlay && lastMessage?.role === 'assistant' && !isSpeaking) {
      speak(lastMessage.content, language);
    }
  }, [messages, autoPlay]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    await sendMessage(input);
    setInput("");
  };

  const handleVoiceInput = async (text: string) => {
    await sendMessage(text);
  };

  const languageNames = {
    en: 'English',
    hi: 'हिंदी',
    te: 'తెలుగు'
  };

  // Stub media recommendations - will be AI-generated in future phases
  const stubRecommendations = [];

  return (
    <Card className="flex flex-col h-[600px] w-full max-w-2xl mx-auto">
      <div className="p-4 border-b flex items-center justify-between">
        <h2 className="text-xl font-semibold">MindCare AI Assistant</h2>
        <div className="flex items-center gap-2">
          <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">{languageNames.en}</SelectItem>
              <SelectItem value="hi">{languageNames.hi}</SelectItem>
              <SelectItem value="te">{languageNames.te}</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (isSpeaking) {
                stop();
              }
              setAutoPlay(!autoPlay);
            }}
          >
            {autoPlay ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-4">
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              <p className="text-lg mb-2">Welcome to MindCare AI</p>
              <p className="text-sm">How can I support you today?</p>
            </div>
          )}
          {messages.map((message, index) => (
            <div key={index}>
              <div className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    message.role === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted'
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                </div>
              </div>
              
              {message.role === 'assistant' && stubRecommendations.length > 0 && index === messages.length - 1 && (
                <div className="mt-3 space-y-2">
                  {stubRecommendations.map((rec: any, recIndex: number) => (
                    <RecommendationCard
                      key={recIndex}
                      title={rec.title}
                      description={rec.description}
                      source={rec.source}
                      url={rec.url}
                      thumbnail={rec.thumbnail}
                    />
                  ))}
                </div>
              )}
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted rounded-lg p-3">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-foreground/50 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                  <div className="w-2 h-2 bg-foreground/50 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t">
        <div className="flex gap-2">
          <VoiceInput onTranscript={handleVoiceInput} language={language} />
          <Input
            placeholder="Type your message..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            disabled={isLoading}
          />
          <Button onClick={handleSend} disabled={isLoading || !input.trim()}>
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default ChatbotPanel;
