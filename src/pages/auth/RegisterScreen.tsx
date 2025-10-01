import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const RegisterScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Create Account</CardTitle>
          <CardDescription>Join MindCare AI to start your wellness journey</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Registration form will be implemented in Phase 2</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegisterScreen;
