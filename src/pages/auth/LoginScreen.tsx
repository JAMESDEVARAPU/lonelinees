import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const LoginScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Sign in to your MindCare AI account</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Login form will be implemented in Phase 2</p>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginScreen;
