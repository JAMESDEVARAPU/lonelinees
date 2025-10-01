import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const WelcomeScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Welcome to MindCare AI</CardTitle>
          <CardDescription>Your AI-powered mental wellness companion</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Onboarding flow will be implemented in Phase 2</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default WelcomeScreen;
