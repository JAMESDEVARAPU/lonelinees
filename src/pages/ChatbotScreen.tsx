import Layout from "@/components/Layout";
import ChatbotPanel from "@/components/chatbot/ChatbotPanel";

const ChatbotScreen = () => {
  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground">AI Assistant</h1>
          <p className="text-muted-foreground mt-2">
            Chat with our AI assistant for mental health support in your language
          </p>
        </div>
        <ChatbotPanel />
      </div>
    </Layout>
  );
};

export default ChatbotScreen;
