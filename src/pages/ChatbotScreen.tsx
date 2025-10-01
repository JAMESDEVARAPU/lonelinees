import { useState } from "react";
import Layout from "@/components/Layout";
import { ChatbotPanel } from "@/components/chatbot/ChatbotPanel";
import { TextInput } from "@/components/chatbot/TextInput";
import { VoiceInput } from "@/components/chatbot/VoiceInput";
import { LanguageToggle } from "@/components/chatbot/LanguageToggle";
import { useChat } from "@/hooks/useChat";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { useTextToSpeech } from "@/hooks/useTextToSpeech";
import { Button } from "@/components/ui/button";
import { Volume2, VolumeX } from "lucide-react";

const ChatbotScreen = () => {
  const { messages, isLoading, language, setLanguage, sendMessage } = useChat();
  const { transcribeAudio, isTranscribing } = useVoiceInput();
  const { speak, stop, isSpeaking } = useTextToSpeech(language);
  const [autoSpeak, setAutoSpeak] = useState(false);

  const handleSendMessage = async (content: string) => {
    await sendMessage(content);
  };

  const handleVoiceRecording = async (audioBlob: Blob) => {
    const transcription = await transcribeAudio(audioBlob);
    if (transcription) {
      await sendMessage(transcription);
    }
  };

  const handlePlayAudio = (text: string) => {
    if (isSpeaking) {
      stop();
    } else {
      speak(text);
    }
  };

  const placeholderText = {
    en: "Type your message...",
    te: "మీ సందేశాన్ని టైప్ చేయండి...",
    hi: "अपना संदेश टाइप करें...",
  };

  return (
    <Layout>
      <div className="flex flex-col h-full bg-background">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b bg-card">
          <div>
            <h1 className="text-xl font-semibold">AI Support Chat</h1>
            <p className="text-sm text-muted-foreground">
              Mental health support in your language
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                setAutoSpeak(!autoSpeak);
                if (isSpeaking) stop();
              }}
            >
              {autoSpeak ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </Button>
            <LanguageToggle 
              currentLanguage={language}
              onLanguageChange={setLanguage}
            />
          </div>
        </div>

        {/* Chat Messages */}
        <ChatbotPanel 
          messages={messages}
          isLoading={isLoading || isTranscribing}
          onPlayAudio={handlePlayAudio}
        />

        {/* Input Area */}
        <div className="border-t bg-card">
          <div className="flex items-end gap-2 p-4">
            <VoiceInput 
              onRecordingComplete={handleVoiceRecording}
              disabled={isLoading || isTranscribing}
            />
            <div className="flex-1">
              <TextInput 
                onSend={handleSendMessage}
                disabled={isLoading || isTranscribing}
                placeholder={placeholderText[language]}
              />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ChatbotScreen;
