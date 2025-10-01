import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Mic, MicOff } from "lucide-react";
import { useVoiceInput } from "@/hooks/useVoiceInput";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  language: 'en' | 'hi' | 'te';
}

const VoiceInput = ({ onTranscript, language }: VoiceInputProps) => {
  const { toast } = useToast();
  const [isRecording, setIsRecording] = useState(false);
  const { startRecording, stopRecording } = useVoiceInput();

  const handleToggleRecording = async () => {
    if (isRecording) {
      setIsRecording(false);
      const audioBlob = await stopRecording();
      
      if (audioBlob) {
        try {
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = async () => {
            const base64Audio = reader.result?.toString().split(',')[1];
            if (base64Audio) {
              const { data, error } = await supabase.functions.invoke('transcribe-audio', {
                body: { audio: base64Audio, language }
              });

              if (error) throw error;
              if (data?.text) {
                onTranscript(data.text);
              }
            }
          };
        } catch (error) {
          console.error('Transcription error:', error);
          toast({
            title: "Error",
            description: "Failed to transcribe audio",
            variant: "destructive",
          });
        }
      }
    } else {
      try {
        await startRecording();
        setIsRecording(true);
      } catch (error) {
        toast({
          title: "Error",
          description: "Microphone access denied",
          variant: "destructive",
        });
      }
    }
  };

  return (
    <Button
      variant={isRecording ? "destructive" : "outline"}
      size="icon"
      onClick={handleToggleRecording}
    >
      {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
    </Button>
  );
};

export default VoiceInput;
