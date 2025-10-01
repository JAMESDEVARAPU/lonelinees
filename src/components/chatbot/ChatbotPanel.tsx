import { useEffect, useRef } from "react";
import { Message } from "@/types/chat";
import { MessageBubble } from "./MessageBubble";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2 } from "lucide-react";

interface ChatbotPanelProps {
  messages: Message[];
  isLoading?: boolean;
  onPlayAudio?: (audioUrl: string) => void;
}

export const ChatbotPanel = ({ messages, isLoading, onPlayAudio }: ChatbotPanelProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <ScrollArea className="flex-1 p-4" ref={scrollRef}>
      <div className="max-w-3xl mx-auto">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <h3 className="text-lg font-medium mb-2">Start a Conversation</h3>
            <p className="text-sm text-muted-foreground">
              Share how you're feeling or ask for support
            </p>
          </div>
        ) : (
          messages.map((message) => (
            <MessageBubble 
              key={message.id} 
              message={message}
              onPlayAudio={onPlayAudio}
            />
          ))
        )}
        
        {isLoading && (
          <div className="flex items-center gap-2 text-muted-foreground mb-4">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span className="text-sm">Thinking...</span>
          </div>
        )}
      </div>
    </ScrollArea>
  );
};
